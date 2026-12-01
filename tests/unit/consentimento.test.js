import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const codigo = await readFile(new URL('../../static/script/consentimento.js', import.meta.url), 'utf8');
const codigoSite = await readFile(new URL('../../static/script/script.js', import.meta.url), 'utf8');
const codigoHistorico = await readFile(new URL('../../static/script/historico.js', import.meta.url), 'utf8');

function elemento() {
    return { hidden: false, checked: false, attrs: {}, focus() { this.focado = true; },
        setAttribute(k, v) { this.attrs[k] = v; }, addEventListener() {} };
}
async function pagina({ ativo = true, pathname = '/', dados = new Map(), falha = false } = {}) {
    const elementos = new Map();
    const el = id => {
        if (!elementos.has(id)) elementos.set(id, elemento());
        return elementos.get(id);
    };
    let cookie = '';
    const eventos = {};
    const servidores = [];
    const document = { getElementById: el, body: { appendChild() {} },
        createElement() { return { ...el('painel'), querySelector: seletor => el(seletor) }; },
        get cookie() { return cookie; },
        set cookie(valor) { cookie = valor.includes('Max-Age=0') ? '' : valor.split(';')[0]; },
    };
    await vm.runInNewContext(codigo, {
        document, window: { addEventListener(k, fn) { eventos[k] = fn; } },
        location: { pathname, protocol: 'https:', search: '?consulta=privada', hash: '#privado' },
        localStorage: { getItem: k => dados.get(k), setItem: (k, v) => dados.set(k, v) },
        crypto: webcrypto, AbortController, setTimeout: () => 1, clearTimeout() {},
        fetch: async (url, opcoes) => {
            if (url.endsWith('/config')) return { ok: true, json: async () => ({ ativo }) };
            servidores.push({ url, opcoes });
            if (falha) throw new Error('Indisponível');
            return { ok: true };
        },
    });
    return { el, elementos, servidores, document, dados, eventos };
}
test('ID ausente não mostra banner nem dispara medição', async () => {
    const p = await pagina({ ativo: false });
    assert.equal(p.elementos.has('painel'), false);
    assert.equal(p.servidores.length, 0);
    assert.equal(p.document.cookie, '');
});
test('personalização começa desmarcada e a recusa persiste ao navegar', async () => {
    const p = await pagina();
    assert.equal(p.servidores.length, 0);
    p.el('#personalizarCookies').onclick();
    assert.equal(p.el('#consentirAnalytics').checked, false);
    p.el('#salvarCookies').onclick();
    assert.equal(p.document.cookie, '');
    assert.equal(p.servidores.length, 0);
    const outra = await pagina({ dados: p.dados });
    assert.equal(outra.el('preferenciasCookies').attrs['aria-expanded'], 'false');
    assert.equal(outra.servidores.length, 0);
});
test('apenas aceite explícito mede uma página pública, com corpo e cabeçalhos mínimos', async () => {
    const p = await pagina({ falha: true });
    p.el('#aceitarCookies').onclick();
    p.eventos.pageshow();
    assert.equal(p.servidores.length, 1);
    const { url, opcoes } = p.servidores[0];
    assert.equal(url, '/api/analytics/pageview');
    const corpo = JSON.parse(opcoes.body);
    assert.deepEqual(Object.keys(corpo).sort(), ['cliente', 'consentimento', 'pagina']);
    assert.equal(corpo.pagina, 'inicio');
    assert.equal(opcoes.credentials, 'omit');
    assert.equal(opcoes.referrerPolicy, 'no-referrer');
    assert.match(p.document.cookie, /^verificai_ga=/);
    p.el('preferenciasCookies').onclick();
    p.el('#rejeitarCookies').onclick();
    assert.equal(opcoes.signal.aborted, true);
    assert.equal(p.document.cookie, '');
    p.eventos.pageshow();
    assert.equal(p.servidores.length, 1);
});
test('resultado e histórico nunca medem; expiração e revogação entre abas são respeitadas', async () => {
    const p = await pagina();
    p.el('#aceitarCookies').onclick();
    for (const pathname of ['/resultado', '/historico']) {
        assert.equal((await pagina({ pathname, dados: p.dados })).servidores.length, 0);
    }
    p.dados.clear();
    p.eventos.storage({ key: null });
    assert.equal(p.document.cookie, '');
    p.dados.set('verificai_consentimento', JSON.stringify({ versao: 1, analiticos: true, data: Date.now() - 181 * 86400000 }));
    const vencida = await pagina({ dados: p.dados });
    assert.equal(vencida.servidores.length, 0);
    assert.equal(vencida.el('preferenciasCookies').attrs['aria-expanded'], 'true');
});
test('histórico legado apresenta grau válido e não interpreta campos como marcação', () => {
    const card = { querySelector: () => elemento() };
    const context = vm.createContext({
        localStorage: { getItem() { return null; } },
        document: { createElement: () => card, addEventListener() {}, documentElement: elemento(),
            getElementById: () => null, querySelectorAll: () => [] },
    });
    vm.runInContext(codigoSite, context);
    vm.runInContext(codigoHistorico, context);
    context.criarCardHistorico({ id: 'registro', noticia: '<em>Texto</em>', resultado: { veredicto: 'FALSA', grau_veracidade: '<em>valor</em>' } });
    assert.ok(card.innerHTML.includes('N/A') && !card.innerHTML.includes('<em>') && !card.innerHTML.includes('onclick'));
    assert.equal(context.formatarGrau({ veredicto: 'FALSA', pontuacao_confianca: '17' }), '17%');
    assert.equal(context.formatarGrau({ veredicto: 'NÃO ENCONTRADA NOS SITES', grau_veracidade: 0 }), 'N/A');
});
