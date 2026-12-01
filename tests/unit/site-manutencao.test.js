import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { IncomingMessage, ServerResponse } from 'node:http';
import { Duplex } from 'node:stream';
import express from 'express';
import { load } from 'cheerio';
import { Groq } from 'groq-sdk';
import axios from 'axios';
import { configurarAnalytics } from '../../analytics.js';

// O próprio Express recebe a mensagem HTTP, com um transporte em memória.
let site;
before(async () => {
    const listen = express.application.listen;
    try {
        express.application.listen = function () { site = this; };
        await import('../../server.js');
    } finally { express.application.listen = listen; }
});

async function requisitar(app, url, dados, headers = {}, aoIniciar) {
    const socket = new Duplex({ read() {}, write(chunk, encoding, cb) { cb(); } });
    socket.remoteAddress = '127.0.0.1';
    const req = new IncomingMessage(socket);
    req.method = dados === undefined ? 'GET' : 'POST';
    req.url = url;
    req.httpVersionMajor = 1;
    req.httpVersionMinor = 1;
    req.headers = { host: 'localhost', origin: 'http://localhost', ...headers };
    const corpo = typeof dados === 'string' ? dados : JSON.stringify(dados);
    if (corpo !== undefined) Object.assign(req.headers, { 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(corpo)) });
    const res = new ServerResponse(req);
    res.assignSocket(socket);
    const partes = [];
    for (const metodo of ['write', 'end']) {
        const original = res[metodo];
        res[metodo] = function (chunk, ...args) {
            if (chunk) partes.push(Buffer.from(chunk));
            return original.call(this, chunk, ...args);
        };
    }
    const concluido = new Promise(resolve => { res.once('finish', resolve); res.once('close', resolve); });
    app(req, res);
    aoIniciar?.(res);
    req.complete = true;
    if (corpo !== undefined) req.push(corpo);
    req.push(null);
    await concluido;
    return { status: res.statusCode, headers: res.getHeaders(), texto: Buffer.concat(partes).toString() };
}

test('Express serve robots, sitemap XML, metadados e status 404 reais', async () => {
    const origin = 'https://verifica-ai-five.vercel.app';
    const robots = await requisitar(site, '/robots.txt');
    assert.equal(robots.status, 200);
    assert.ok(robots.texto.includes('Sitemap: ' + origin + '/sitemap.xml'));
    const sitemap = await requisitar(site, '/sitemap.xml');
    assert.match(sitemap.headers['content-type'], /xml/);
    const xml = load(sitemap.texto, { xml: true });
    assert.deepEqual(xml('loc').map((i, el) => xml(el).text()).get(), [origin + '/', origin + '/sobre']);
    for (const rota of ['/', '/sobre', '/resultado', '/historico']) {
        const pagina = await requisitar(site, rota);
        assert.equal(pagina.status, 200);
        const $ = load(pagina.texto);
        if (['/', '/sobre'].includes(rota)) {
            assert.equal($('[rel=canonical]').attr('href'), origin + rota);
            assert.equal($('[property="og:url"]').attr('content'), origin + rota);
        } else assert.match($('[name=robots]').attr('content'), /noindex/);
        if (rota === '/') assert.equal(JSON.parse($('[type="application/ld+json"]').text())['@type'], 'WebApplication');
        assert.ok(pagina.headers['content-security-policy'].includes("connect-src 'self'"));
        assert.equal($('a[href="/sobre#privacidade"]').length, 1);
    }
    assert.equal((await requisitar(site, '/pagina-inexistente')).status, 404);
});
test('API responde a JSON inválido, falta de chave e notícia excessiva', async () => {
    assert.equal((await requisitar(site, '/api/check/start', '{')).status, 400);
    assert.equal((await requisitar(site, '/api/check/start', {})).status, 401);
    assert.equal((await requisitar(site, '/api/check/start', { apiKey: 'gsk_fixture', noticia: 'a'.repeat(20001) })).status, 413);
});
test('fluxo completo start e SSE consome token uma vez e termina inconclusivo', async t => {
    t.mock.method(Groq.Chat.Completions.prototype, 'create', async () => ({
        choices: [{ message: { content: JSON.stringify({ idioma: 'pt', queries: ['consulta'], keywords: ['boletim'] }) } }],
    }));
    t.mock.method(axios, 'get', async () => ({ status: 200, data: '<rss version="2.0"><channel><title>Teste</title></channel></rss>' }));
    const inicio = await requisitar(site, '/api/check/start', { apiKey: 'gsk_fixture', noticia: 'Boletim' });
    assert.equal(inicio.status, 200);
    assert.equal(inicio.headers['cache-control'], 'no-store');
    const caminho = '/api/check/stream/' + JSON.parse(inicio.texto).token;
    const stream = await requisitar(site, caminho);
    assert.match(stream.headers['content-type'], /text\/event-stream/);
    const eventos = stream.texto.trim().split('\n\n').map(quadro => JSON.parse(quadro.slice(6)));
    assert.equal(eventos.at(-1).type, 'result');
    assert.equal(eventos.at(-1).grau_veracidade, null);
    assert.equal(eventos.filter(e => e.type === 'result').length, 1);
    assert.equal((await requisitar(site, caminho)).status, 404);
});
function analytics(env, enviar) {
    const app = express();
    app.use(express.json());
    configurarAnalytics(app, env, enviar);
    return app;
}
const configTeste = { GA4_MEASUREMENT_ID: 'G-' + 'A'.repeat(10), GA4_API_SECRET: 'fixture' };
const visita = () => ({ pagina: 'sobre', consentimento: true, cliente: randomUUID() });
test('GA4 desativado sem configuração completa ou ID válido', async () => {
    for (const env of [{}, { GA4_MEASUREMENT_ID: configTeste.GA4_MEASUREMENT_ID }, { ...configTeste, GA4_MEASUREMENT_ID: 'inválido' }]) {
        const app = analytics(env, () => assert.fail('Envio inesperado'));
        assert.equal(JSON.parse((await requisitar(app, '/api/analytics/config')).texto).ativo, false);
        assert.equal((await requisitar(app, '/api/analytics/pageview', visita())).status, 204);
    }
});
test('GA4 transmite apenas página pública fixa, UUID analítico e publicidade negada', async () => {
    const recebidos = [];
    const app = analytics(configTeste, async (url, options) => {
        recebidos.push({ url, options });
        return { ok: true };
    });
    const dados = visita();
    const r = await requisitar(app, '/api/analytics/pageview', dados, { referer: 'https://referencia.test/?q=privado', cookie: 'preferencia=privada' });
    assert.equal(r.status, 204);
    assert.equal(recebidos.length, 1);
    assert.deepEqual(JSON.parse(recebidos[0].options.body), {
        client_id: dados.cliente, consent: { ad_user_data: 'DENIED', ad_personalization: 'DENIED' },
        events: [{ name: 'page_view', params: { page_location: 'https://verifica-ai-five.vercel.app/sobre' } }],
    });
    assert.deepEqual(recebidos[0].options.headers, { 'Content-Type': 'application/json' });
});
test('GA4 rejeita ausência de consentimento, tipos, campos extras e origem diferente', async () => {
    const app = analytics(configTeste, () => assert.fail('Envio inesperado'));
    for (const campos of [{ consentimento: false }, { cliente: {} }, { pagina: 'resultado' }, { noticia: 'texto' }]) {
        assert.equal((await requisitar(app, '/api/analytics/pageview', { ...visita(), ...campos })).status, 400);
    }
    assert.equal((await requisitar(app, '/api/analytics/pageview', visita(), { origin: 'https://outra.test' })).status, 403);
});
test('falha externa do GA4 fica isolada no endpoint de medição', async () => {
    const app = analytics(configTeste, async () => { throw new Error('Offline'); });
    assert.equal((await requisitar(app, '/api/analytics/pageview', visita())).status, 503);
    assert.equal((await requisitar(site, '/')).status, 200);
});
test('desconectar o consumidor cancela a chamada Groq em andamento', async t => {
    let iniciou;
    const sinalEmUso = new Promise(resolve => { iniciou = resolve; });
    t.mock.method(Groq.Chat.Completions.prototype, 'create', (pedido, { signal }) => new Promise((resolve, reject) => {
        iniciou(signal);
        signal.addEventListener('abort', () => reject(signal.reason), { once: true });
    }));
    const inicio = await requisitar(site, '/api/check/start', { apiKey: 'gsk_fixture', noticia: 'Boletim' });
    let resposta;
    const fim = requisitar(site, '/api/check/stream/' + JSON.parse(inicio.texto).token, undefined, {}, res => { resposta = res; });
    const signal = await sinalEmUso;
    resposta.destroy();
    await fim;
    assert.equal(signal.aborted, true);
});

test('SSE traduz a cota com e sem prazo confiável, sem repetir a chamada ou expor o erro bruto', async t => {
    let headers;
    const chamada = t.mock.method(Groq.Chat.Completions.prototype, 'create', () => {
        throw Object.assign(new Error('detalhe-privado'), { status: 429, headers });
    });
    for (const diario of [true, false]) {
        headers = diario ? { 'retry-after': '15', 'x-ratelimit-remaining-requests': '0' } : { 'retry-after': 'detalhe-privado' };
        const inicio = await requisitar(site, '/api/check/start', { apiKey: 'gsk_fixture', noticia: 'Teste' });
        const stream = await requisitar(site, '/api/check/stream/' + JSON.parse(inicio.texto).token);
        const erro = JSON.parse(stream.texto.trim().split('\n\n').at(-1).slice(6));
        assert.equal(erro.codigo, 'groq_limite');
        assert.equal(erro.diario, diario);
        assert.equal(erro.esperaSegundos, diario ? 15 : undefined);
        assert.equal(erro.msg.includes('diárias'), diario);
        assert.ok(!stream.texto.includes('detalhe-privado'));
    }
    assert.equal(chamada.mock.callCount(), 2);
});
