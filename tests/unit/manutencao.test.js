import test from 'node:test';
import assert from 'node:assert/strict';
import dns from 'node:dns';
import axios from 'axios';
import { Groq } from 'groq-sdk';
import { getUrlSeguro, validarUrlPublica } from '../../url-safety.js';
import { executarVerificacao, validarResultado } from '../../checker.js';

const artigo = { titulo: 'Boletim', fonte: 'Jornal', idioma: 'pt', url: 'https://fonte.test/materia' };
const dossie = {
    veredicto: 'FALSA', grau_veracidade: 15, resumo: 'O boletim refuta a alegação.', recomendacao: 'Leia o boletim.',
    artigos_relacionados: [artigo], comparacao_fontes: [{ fonte: 'Jornal', posicao: 'contradiz', resumo_posicao: 'O boletim corrige a data.' }],
    encontrada_em: ['Jornal'], partes_corretas: [], erros_encontrados: [],
};

test('somente referências fornecidas chegam ao dossiê com os metadados da coleta', () => {
    const falso = { ...artigo, fonte: 'Outra', url: 'https://outra.test/' };
    const resposta = validarResultado({ ...dossie, type: 'error', artigos_relacionados: [{ ...artigo, titulo: 'Outro' }, artigo, falso], encontrada_em: ['Outra', 'Jornal'] }, [artigo]);
    assert.deepEqual(resposta.artigos_relacionados, [artigo]);
    assert.deepEqual(resposta.encontrada_em, ['Jornal']);
    assert.equal(resposta.type, undefined);
});
test('veredito conclusivo exige referência válida, faixa compatível e estrutura íntegra', () => {
    for (const campos of [{ grau_veracidade: -1 }, { grau_veracidade: 70 }, { grau_veracidade: '15' }, { resumo: '' },
        { veredicto: 'HIPÓTESE' }, { artigos_relacionados: [] }, { recomendacao: null }, { comparacao_fontes: [] },
        { erros_encontrados: [null] }, { partes_corretas: {} }]) {
        assert.throws(() => validarResultado({ ...dossie, ...campos }, [artigo]));
    }
});
test('modo rigoroso exige três veículos citados na confirmação', () => {
    const resposta = { ...dossie, veredicto: 'VERDADEIRA', grau_veracidade: 80,
        comparacao_fontes: [{ ...dossie.comparacao_fontes[0], posicao: 'confirma' }] };
    assert.doesNotThrow(() => validarResultado(resposta, [artigo]));
    assert.throws(() => validarResultado(resposta, [artigo], true));
});

function simularBusca(t, obterRSS) {
    let consultasIA = 0;
    t.mock.method(Groq.Chat.Completions.prototype, 'create', async () => {
        consultasIA++;
        const dados = { idioma: 'pt', keywords: ['boletim'], queries: ['consulta ' + consultasIA] };
        return { choices: [{ message: { content: JSON.stringify(dados) } }] };
    });
    t.mock.method(axios, 'get', obterRSS);
    return () => consultasIA;
}
const rssVazio = '<rss version="2.0"><channel><title>Boletins</title></channel></rss>';
test('RSS vazio conclui sem nota e sem chamada para emitir veredito', async t => {
    const chamadas = simularBusca(t, async () => ({ status: 200, data: rssVazio }));
    const eventos = [];
    const r = await executarVerificacao('Boletim de teste', {}, 'teste', e => eventos.push(e));
    assert.equal(chamadas(), 3);
    assert.equal(r.veredicto, 'NÃO ENCONTRADA NOS SITES');
    assert.equal(r.grau_veracidade, null);
    assert.deepEqual(r.artigos_relacionados, []);
    assert.equal(eventos.find(e => e.type === 'articles_found').count, 0);
});
test('indisponibilidade de todas as buscas produz erro técnico', async t => {
    simularBusca(t, async () => { throw new Error('Fonte indisponível'); });
    await assert.rejects(executarVerificacao('Boletim de teste', {}, 'teste'), /indisponível/);
});
test('RSS com título sem conteúdo e extração indisponível é inconclusivo', async t => {
    simularBusca(t, async url => {
        if (!url.startsWith('https://news.google.com/')) throw new Error('Indisponível');
        return { status: 200, data: rssVazio.replace('</channel>', '<item><title>Boletim - Jornal</title><description>Boletim</description><link>https://fonte.test/materia</link></item></channel>') };
    });
    assert.equal((await executarVerificacao('Boletim de teste', {}, 'teste')).grau_veracidade, null);
});
test('autenticação rejeitada interrompe o processamento antes do RSS', async t => {
    t.mock.method(Groq.Chat.Completions.prototype, 'create', () => { throw Object.assign(new Error('Falha'), { status: 401 }); });
    const http = t.mock.method(axios, 'get', () => assert.fail('Consulta inesperada'));
    await assert.rejects(executarVerificacao('Boletim', {}, 'teste'), { status: 401 });
    assert.equal(http.mock.callCount(), 0);
});
test('cancelamento interrompe o trabalho antes do provedor', async t => {
    const provedor = t.mock.method(Groq.Chat.Completions.prototype, 'create', () => assert.fail());
    await assert.rejects(executarVerificacao('Boletim', {}, 'teste', null, AbortSignal.abort()), { name: 'AbortError' });
    assert.equal(provedor.mock.callCount(), 0);
});
test('URLs públicas aceitam endereços globais e recusam classes internas e credenciais', async () => {
    for (const u of ['http://127.0.0.1', 'http://[::1]', 'http://[ff02::1]', 'http://[::ffff:127.0.0.1]', 'http://10.0.0.1', 'ftp://fonte.test', 'https://nome@fonte.test', 'http://fonte.test:8080']) {
        await assert.rejects(validarUrlPublica(u));
    }
    assert.equal((await validarUrlPublica('https://[2606:4700:4700::1111]/')).protocol, 'https:');
});
test('cada salto passa pelo validador antes de qualquer nova requisição', async t => {
    const obter = t.mock.method(axios, 'get', async (url, opcoes) => {
        assert.equal(opcoes.proxy, false);
        assert.equal(opcoes.maxRedirects, 0);
        return { status: 302, headers: { location: '/outra' } };
    });
    await assert.rejects(getUrlSeguro('https://fonte.test', { bloquearDestino: url => url.endsWith('/outra') }), /restrita/);
    assert.equal(obter.mock.callCount(), 1);
    await assert.rejects(getUrlSeguro('https://fonte.test'), /Limite/);
    assert.equal(obter.mock.callCount(), 5);
});
test('o agente da conexão recusa resolução mista e mantém o formato all do Node', async t => {
    let registros = [{ address: '1.1.1.1', family: 4 }];
    t.mock.method(dns, 'lookup', (host, options, cb) => cb(null, registros));
    t.mock.method(axios, 'get', async (url, options) => {
        const lookup = options.httpsAgent.options.lookup;
        const enderecos = await new Promise((resolve, reject) => lookup('fonte.test', { all: true }, (erro, dados) => erro ? reject(erro) : resolve(dados)));
        assert.deepEqual(enderecos, registros);
        return { status: 200 };
    });
    await getUrlSeguro('https://fonte.test');
    registros = [...registros, { address: '10.0.0.1', family: 4 }];
    await assert.rejects(getUrlSeguro('https://fonte.test'), /bloqueado/);
});
test('buscas ampla e específica respeitam o limite global e o dossiê usa o material recuperado', async t => {
    const feeds = [];
    for (let fonte = 1; fonte <= 2; fonte++) {
        const itens = [1, 2, 3].map(n => `<item><title>Boletim ${n} - Jornal</title><description>O documento descreve os fatos.</description><link>https://fonte.test/${fonte}/${n}</link></item>`);
        feeds.push(rssVazio.replace('</channel>', itens.join('') + '</channel>'));
    }
    let chamadasRSS = 0, chamadasIA = 0;
    t.mock.method(axios, 'get', async url => url.startsWith('https://news.google.com/')
        ? { status: 200, data: feeds[chamadasRSS++] }
        : { status: 200, headers: { 'content-type': 'image/png' }, data: 'imagem' });
    t.mock.method(Groq.Chat.Completions.prototype, 'create', async pedido => {
        chamadasIA++;
        let resposta = { idioma: 'pt', queries: ['ampla', 'específica', 'excedente'], keywords: ['boletim'] };
        if (chamadasIA === 2) {
            const prompt = pedido.messages[1].content;
            assert.ok(prompt.includes('https://fonte.test/1/1') && prompt.includes('https://fonte.test/2/1'));
            assert.ok(prompt.includes('O documento descreve os fatos.') && !prompt.includes('URL: https://fonte.test/2/3'));
            resposta = { ...dossie, artigos_relacionados: [{ url: 'https://fonte.test/2/1' }] };
        }
        return { choices: [{ message: { content: JSON.stringify(resposta) } }] };
    });
    const eventos = [];
    const r = await executarVerificacao('Boletim', { max_artigos: 3 }, 'teste', e => eventos.push(e));
    assert.equal(r.veredicto, 'FALSA');
    assert.equal(r.artigos_relacionados[0].titulo, 'Boletim 1');
    assert.equal(eventos.filter(e => e.type === 'reading').length, 3);
    assert.equal(chamadasRSS, 2);
    assert.equal(chamadasIA, 2);
});
test('depuração que registra credenciais impede a chamada antes de instanciar o SDK', async t => {
    const anterior = process.env.DEBUG;
    t.after(() => { if (anterior === undefined) delete process.env.DEBUG; else process.env.DEBUG = anterior; });
    process.env.DEBUG = 'true';
    await assert.rejects(executarVerificacao('Boletim', {}, 'teste'), /depuração/);
});
test('resposta truncada do provedor não vira veredito mesmo com JSON legível', async t => {
    t.mock.method(axios, 'get', async url => url.includes('news.google.com')
        ? { status: 200, data: rssVazio.replace('</channel>', '<item><title>Boletim - Jornal</title><description>Resumo do documento.</description><link>https://fonte.test/materia</link></item></channel>') }
        : { status: 200, headers: { 'content-type': 'text/plain' }, data: 'Resumo do documento.' });
    t.mock.method(Groq.Chat.Completions.prototype, 'create', async pedido => {
        const final = pedido.messages[0].content.startsWith('Você é um verificador');
        return { choices: [{ finish_reason: final ? 'length' : 'stop', message: {
            content: JSON.stringify(final ? dossie : { idioma: 'pt', keywords: ['boletim'], queries: ['boletim'] }),
        } }] };
    });
    await assert.rejects(executarVerificacao('Boletim', {}, 'teste'), /incompleta/);
});
test('cancelamento entre as etapas de progresso e a extração evita até iniciar o SDK', async t => {
    const controller = new AbortController();
    const criar = t.mock.method(Groq.Chat.Completions.prototype, 'create', () => assert.fail('Chamada após cancelamento'));
    await assert.rejects(executarVerificacao('Boletim', {}, 'teste', e => {
        if (e.type === 'step' && e.step === 1) controller.abort();
    }, controller.signal), { name: 'AbortError' });
    assert.equal(criar.mock.callCount(), 0);
});
