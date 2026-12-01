(async function () {
    'use strict';
    const chave = 'verificai_consentimento';
    const cookie = 'verificai_ga';
    const validade = 180 * 24 * 60 * 60 * 1000;
    const gerenciar = document.getElementById('preferenciasCookies');
    const paginas = new Map([['/', 'inicio'], ['/sobre', 'sobre']]);
    let ativo = false;
    let medido = false;
    let pendente;
    let expiracao;

    function ler() {
        try {
            const escolha = JSON.parse(localStorage.getItem(chave));
            const idade = Date.now() - escolha?.data;
            return escolha?.versao === 1 && typeof escolha.analiticos === 'boolean' &&
                Number.isSafeInteger(escolha.data) && idade >= 0 && idade < validade ? escolha : null;
        } catch { return null; }
    }

    function apagarCookie() {
        document.cookie = cookie + '=; Path=/; Max-Age=0; SameSite=Strict';
    }

    function medir() {
        const pagina = paginas.get(location.pathname);
        if (!ativo || medido || !pagina || !ler()?.analiticos || !globalThis.crypto?.randomUUID) return;
        let cliente = document.cookie.split('; ').find(par => par.startsWith(cookie + '='))?.slice(cookie.length + 1);
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(cliente)) {
            cliente = crypto.randomUUID();
            document.cookie = cookie + '=' + cliente + '; Path=/; SameSite=Strict' + (location.protocol === 'https:' ? '; Secure' : '');
        }
        medido = true;
        pendente = new AbortController();
        fetch('/api/analytics/pageview', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pagina, cliente, consentimento: true }),
            credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', signal: pendente.signal,
        }).catch(() => { /* A indisponibilidade da medição não interrompe a página. */ });
    }

    try {
        const resposta = await fetch('/api/analytics/config', {
            credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', redirect: 'error',
        });
        ativo = resposta.ok && (await resposta.json()).ativo === true;
    } catch { /* Preferências anteriores continuam revogáveis offline. */ }
    if (!ativo) apagarCookie();
    if (!ativo && !ler()) return;

    const painel = document.createElement('section');
    painel.className = 'cookie-panel';
    painel.setAttribute('aria-labelledby', 'tituloCookies');
    painel.id = 'painelCookies';
    // Somente marcação estática. Dados de verificação não participam deste componente.
    painel.innerHTML = `
        <h2 id="tituloCookies" tabindex="-1">Preferências de cookies</h2>
        <p>O armazenamento funcional mantém suas escolhas e a checagem. Com sua autorização, medimos visitas às páginas públicas usando o Google Analytics. <a href="/sobre#privacidade">Política de privacidade</a></p>
        <div id="categoriasCookies" hidden>
            <label><input type="checkbox" id="consentirAnalytics"> Analíticos · contar visitas à Pesquisa e Sobre</label>
            <button type="button" id="salvarCookies">Salvar preferências</button>
        </div>
        <div class="cookie-actions">
            <button type="button" id="aceitarCookies">Aceitar todos</button>
            <button type="button" id="rejeitarCookies">Rejeitar não essenciais</button>
            <button type="button" id="personalizarCookies" aria-controls="categoriasCookies" aria-expanded="false">Personalizar preferências</button>
        </div>
        <p role="status" id="avisoCookies"></p>`;
    document.body.appendChild(painel);
    const campo = painel.querySelector('#consentirAnalytics');
    const categorias = painel.querySelector('#categoriasCookies');
    const personalizar = painel.querySelector('#personalizarCookies');
    gerenciar.hidden = false;
    gerenciar.setAttribute('aria-controls', painel.id);

    function mostrar(aberto, detalhes = false) {
        painel.hidden = !aberto;
        categorias.hidden = !detalhes;
        gerenciar.setAttribute('aria-expanded', String(aberto));
        personalizar.setAttribute('aria-expanded', String(detalhes));
        campo.checked = detalhes && ler()?.analiticos === true;
    }

    function sincronizar() {
        clearTimeout(expiracao);
        const escolha = ler();
        if (!escolha?.analiticos || !ativo) {
            pendente?.abort();
            apagarCookie();
        } else {
            medir();
        }
        mostrar(ativo && !escolha);
        // setTimeout aceita até 2^31-1 ms. Reavaliar também ao restaurar uma aba.
        if (escolha) expiracao = setTimeout(sincronizar, Math.min(2147483647, escolha.data + validade - Date.now()));
    }

    function salvar(analiticos) {
        if (!analiticos) { pendente?.abort(); apagarCookie(); }
        try {
            localStorage.setItem(chave, JSON.stringify({ versao: 1, data: Date.now(), analiticos }));
        } catch {
            painel.querySelector('#avisoCookies').textContent = 'Não foi possível salvar a escolha neste navegador. A medição desta página está desativada.';
            ativo = false;
            pendente?.abort();
            apagarCookie();
            return;
        }
        sincronizar();
        gerenciar.focus();
    }
    painel.querySelector('#aceitarCookies').disabled = !ativo;
    campo.disabled = !ativo;
    painel.querySelector('#aceitarCookies').onclick = () => salvar(true);
    painel.querySelector('#rejeitarCookies').onclick = () => salvar(false);
    painel.querySelector('#salvarCookies').onclick = () => salvar(ativo && campo.checked);
    personalizar.onclick = () => { mostrar(true, categorias.hidden); if (!categorias.hidden) campo.focus(); };
    gerenciar.onclick = () => {
        mostrar(painel.hidden, true);
        if (!painel.hidden) painel.querySelector('h2').focus();
    };
    window.addEventListener('storage', e => { if (e.key === chave || e.key === null) sincronizar(); });
    window.addEventListener('pageshow', sincronizar);
    sincronizar();
})();
