import express from 'express';
import { configurarAnalytics } from './analytics.js';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { executarVerificacao } from './checker.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

if (process.env.TRUST_PROXY === '1') {
    app.set('trust proxy', 1);
}

// 'unsafe-inline' é necessário porque os templates usam handlers onclick inline.
app.use(helmet({
    contentSecurityPolicy: {
        useDefaults: false,
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            fontSrc: ["'self'", 'https://fonts.gstatic.com'],
            imgSrc: ["'self'", 'data:'],
            connectSrc: ["'self'"],
            objectSrc: ["'none'"],
            frameAncestors: ["'none'"],
            baseUri: ["'self'"],
            formAction: ["'self'"],
            ...(process.env.NODE_ENV === 'production' ? { upgradeInsecureRequests: [] } : {}),
        },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'same-origin' },
}));

// Sem CORS_ORIGIN, apenas a própria origem consome a API.
const origensPermitidas = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((origem) => origem.trim())
    .filter(Boolean);

app.use(cors(origensPermitidas.length > 0
    ? { origin: origensPermitidas }
    : { origin: false }));

app.use(express.json({ limit: '1mb' }));

// Assets padronizados em /static/* (mesmo caminho usado no build estático).
app.use('/static', express.static(path.join(__dirname, 'static')));

// Compatibilidade com URLs antigas (/style/*, /img/*, /script/*) usadas em links
// salvos ou cache antigo. Pode ser removido quando não houver mais referências.
app.use(express.static(path.join(__dirname, 'static')));

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { erro: 'Muitas requisições. Tente novamente mais tarde.' },
});

const checkLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 8,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { erro: 'Muitas verificações solicitadas em pouco tempo. Aguarde um minuto.' },
});

app.use('/api/', apiLimiter);
configurarAnalytics(app);

const pendingJobs = new Map();
const JOB_TTL_MS = 2 * 60 * 1000;
const MAX_PENDING_JOBS = 150;
let jobsAtivos = 0;
const MAX_NOTICIA_CHARS = 20000;

const MODELOS_PERMITIDOS = new Set(['openai/gpt-oss-120b', 'openai/gpt-oss-20b']);
const IDIOMAS_PERMITIDOS = new Set(['auto', 'pt', 'en']);
const RESUMOS_PERMITIDOS = new Set(['curto', 'medio', 'detalhado']);

function normalizarOpcoes(opcoes) {
    const entrada = (opcoes && typeof opcoes === 'object') ? opcoes : {};

    const maxArtigos = ['string', 'number'].includes(typeof entrada.max_artigos) ? Number.parseInt(entrada.max_artigos, 10) : NaN;

    return {
        max_artigos: Number.isFinite(maxArtigos)
            ? Math.min(Math.max(maxArtigos, 3), 20)
            : 10,
        idioma_forca: IDIOMAS_PERMITIDOS.has(entrada.idioma_forca) ? entrada.idioma_forca : 'auto',
        tamanho_resumo: RESUMOS_PERMITIDOS.has(entrada.tamanho_resumo) ? entrada.tamanho_resumo : 'medio',
        modelo: MODELOS_PERMITIDOS.has(entrada.modelo) ? entrada.modelo : 'openai/gpt-oss-120b',
        rigoroso: entrada.rigoroso === true,
    };
}

for (const arquivo of ['robots.txt', 'sitemap.xml']) {
    app.get('/' + arquivo, (req, res) => res.sendFile(path.join(__dirname, 'templates', arquivo)));
}

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'templates', 'index.html'));
});

app.get('/historico', (req, res) => {
    res.sendFile(path.join(__dirname, 'templates', 'historico.html'));
});

app.get('/resultado', (req, res) => {
    res.sendFile(path.join(__dirname, 'templates', 'resultado.html'));
});

app.get('/sobre', (req, res) => {
    res.sendFile(path.join(__dirname, 'templates', 'sobre.html'));
});

app.post('/api/check/start', checkLimiter, (req, res) => {
    const { noticia, opcoes, apiKey } = req.body || {};

    if (!apiKey || typeof apiKey !== 'string' || apiKey.length > 512 || !apiKey.trim().startsWith('gsk_')) {
        return res.status(401).json({ erro: 'Chave da API Groq (API-KEY) inválida ou ausente. Insira sua chave no pop-up.' });
    }

    if (!noticia || typeof noticia !== 'string' || !noticia.trim()) {
        return res.status(400).json({ erro: "Campo 'noticia' é obrigatório e não pode estar vazio." });
    }

    const noticiaLimpa = noticia.trim();

    if (noticiaLimpa.length > MAX_NOTICIA_CHARS) {
        return res.status(413).json({
            erro: `O texto da notícia excede o limite de ${MAX_NOTICIA_CHARS} caracteres.`,
        });
    }

    if (pendingJobs.size + jobsAtivos >= MAX_PENDING_JOBS) {
        return res.status(503).json({ erro: 'Servidor ocupado no momento. Tente novamente em instantes.' });
    }

    const token = uuidv4();

    const timeoutId = setTimeout(() => {
        pendingJobs.delete(token);
    }, JOB_TTL_MS);

    pendingJobs.set(token, {
        noticia: noticiaLimpa,
        opcoes: normalizarOpcoes(opcoes),
        apiKey: apiKey.trim(),
        timeoutId,
    });

    res.setHeader('Cache-Control', 'no-store');
    res.json({ token });
});

app.get('/api/check/stream/:token', (req, res) => {
    const { token } = req.params;
    const job = pendingJobs.get(token);

    if (!job) {
        return res.status(404).json({ erro: 'Token inválido ou expirado.' });
    }

    pendingJobs.delete(token);
    clearTimeout(job.timeoutId);

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-store, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    jobsAtivos++;
    const controller = new AbortController();
    const desconectar = () => controller.abort();
    res.once('close', desconectar);
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(10 * 60 * 1000)]);

    const emit = (event) => {
        if (res.destroyed || res.writableEnded) return;
        res.write(`data: ${JSON.stringify(event)}\n\n`);
    };

    (async () => {
        try {
            const resultado = await executarVerificacao(job.noticia, job.opcoes, job.apiKey, emit, signal);
            if (resultado) {
                emit({ type: 'result', ...resultado });
            } else {
                emit({ type: 'error', msg: 'A verificação não retornou resultado.' });
            }
        } catch (exc) {
            if (controller.signal.aborted) return;
            // Objetos de erro do SDK podem conter headers e credenciais da requisição.
            console.error('Falha na verificação; detalhes omitidos para proteger credenciais.');
            let msg = 'Não foi possível concluir a apuração. Confira a cota Groq e a disponibilidade das fontes.';
            const detalhes = {};
            if (exc.status === 401) {
                detalhes.codigo = 'groq_chave';
                msg = 'A Groq recusou a chave. Confira se ela foi copiada por inteiro e se ainda está ativa.';
            } else if (exc.status === 429) {
                detalhes.codigo = 'groq_limite';
                detalhes.diario = exc.headers?.['x-ratelimit-remaining-requests'] === '0';
                const espera = exc.headers?.['retry-after'];
                msg = detalhes.diario ? 'As requisições diárias disponíveis na Groq acabaram. Aguarde a renovação da cota.' :
                    'Você atingiu um limite de uso da Groq. Aguarde a renovação antes de iniciar outra checagem.';
                if (typeof espera === 'string' && /^\d{1,7}$/.test(espera) && Number(espera) > 0) {
                    detalhes.esperaSegundos = Number(espera);
                    msg += ` Tente novamente após ${detalhes.esperaSegundos} segundos.`;
                }
            } else if (exc.message === 'Não foi possível extrair o conteúdo da URL informada. Verifique se o endereço é público, acessível e não está protegido por paywall.') {
                msg = exc.message;
            }
            emit({ type: 'error', msg, ...detalhes });
        } finally {
            jobsAtivos--;
            res.off('close', desconectar);
            if (!res.destroyed && !res.writableEnded) res.end();
        }
    })();
});

app.use('/api', (req, res) => {
    res.status(404).json({ erro: 'Rota não encontrada.' });
});

app.use((err, req, res, next) => {
    if (!err) return next();

    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ erro: 'JSON inválido no corpo da requisição.' });
    }

    if (err.type === 'entity.too.large') {
        return res.status(413).json({ erro: 'Corpo da requisição muito grande.' });
    }

    console.error('Erro interno; detalhes omitidos para proteger dados da requisição.');

    if (req.path.startsWith('/api/')) {
        return res.status(500).json({ erro: 'Erro interno do servidor.' });
    }

    res.status(500).send('Erro interno do servidor.');
});

app.listen(PORT, () => {
    console.log(`\n🚀 VerificaAI rodando em: http://localhost:${PORT}\n`);
});
