import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile, access } from 'node:fs/promises';
import { load } from 'cheerio';

const guia = await readFile('static/script/guia-groq.js', 'utf8');
test('três modais e popup oferecem diálogo separado e link direto independente', async () => {
    for (const arquivo of ['templates/index.html', 'templates/resultado.html', 'templates/historico.html', 'extension/popup/index.html']) {
        const $ = load(await readFile(arquivo, 'utf8'));
        assert.equal($('button.abrir-guia-groq[aria-haspopup="dialog"]').length, 1);
        assert.equal($('a[href="https://console.groq.com/keys"][target="_blank"]').length, 1);
        assert.equal($('script[src$="/guia-groq.js"]').length, 1);
    }
});
test('guia carrega imagens locais e devolve o foco ao campo habilitado nos dois modos', async () => {
    for (const popup of [false, true]) {
        let foco, temporario = false;
        const nodes = new Map();
        function node(nome) {
            if (!nodes.has(nome)) nodes.set(nome, {
                dataset: {}, setAttribute(k,v) { this[k] = v; },
                addEventListener(k,v) { this[k] = v; }, focus() { foco = nome; },
            });
            return nodes.get(nome);
        }
        const abrir = node('abrir');
        abrir.dataset.contexto = popup ? 'extensao' : 'site';
        const dialogo = node('dialogo');
        let aberto = false;
        dialogo.querySelector = node;
        dialogo.showModal = () => { aberto = true; };
        const escutar = dialogo.addEventListener;
        dialogo.addEventListener = (k,v) => escutar.call(dialogo, 'on' + k,v);
        dialogo.close = () => { aberto = false; dialogo.onclose(); };
        vm.runInNewContext(guia, { document: {
            body: { append() {} }, querySelectorAll: () => [abrir], createElement: () => dialogo,
            getElementById: id => Object.assign(node(id), { disabled: temporario }),
        } });
        for (temporario of [false, true]) {
            abrir.click(); assert.ok(aberto); assert.equal(node('.anterior').disabled, true);
            for (let i = 0; i < 4; i++) {
                assert.equal(node('small').textContent, (i+1) + ' / 4');
                const { src, alt } = node('img');
                assert.ok(alt);
                assert.ok(src.startsWith((popup ? '../assets/' : '/static/img/') + 'groq-0' + (i + 1) + '-'));
                const arquivo = 'static/img/' + src.split('/').pop();
                await access(arquivo);
                const png = await readFile(arquivo);
                assert.equal(png.readUInt32BE(16), 1366);
                assert.equal(png.readUInt32BE(20), 742);
                assert.equal(node('figure').className, 'passo-' + (i + 1));
                node('.proximo').click();
            }
            assert.equal(aberto, false);
            assert.equal(foco, temporario ? (popup ? 'temporary' : 'apiKeyTemporary') : (popup ? 'key' : 'apiKeyInput'));
        }
        abrir.click(); node('.proximo').click(); node('.anterior').click();
        assert.equal(node('small').textContent, '1 / 4');
        node('.tour-fechar').click(); assert.equal(foco,'abrir');
    }
});
