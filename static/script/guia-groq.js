// Somente conteúdo editorial fixo. O guia não lê o valor do campo de chave.
for (const abrir of document.querySelectorAll('.abrir-guia-groq')) {
    const popup = abrir.dataset.contexto === 'extensao';
    const base = popup ? '../assets/' : '/static/img/';
    const passos = [
        ['Entre na Groq', 'Escolha como entrar na sua conta.', 'groq-01-entrar.png', 'Tela de login da Groq com as opções de entrada.'],
        ['Crie a chave', 'Clique em Create API Key.', 'groq-02-criar-chave.png', 'Página API Keys com o botão Create API Key no alto à direita.'],
        ['Configure a chave', 'Dê um nome, escolha a validade e clique em Submit.', 'groq-03-configurar-chave.png', 'Janela com os campos Display Name, Expiration e o botão Submit.'],
        ['Copie a chave', 'Clique em Copy e cole a chave no VerificaAI.', 'groq-04-copiar-chave.png', 'Confirmação de criação com a chave ocultada e o botão Copy à direita.'],
    ];
    const dialogo = document.createElement('dialog');
    dialogo.className = 'tour-groq';
    dialogo.setAttribute('aria-labelledby', 'tour-groq-titulo');
    dialogo.innerHTML = '<button type="button" class="tour-fechar" aria-label="Fechar guia">×</button><section aria-live="polite"><small></small><h2 id="tour-groq-titulo"></h2><figure><img width="1366" height="742"><span aria-hidden="true">➜</span></figure><p></p></section><a href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer">Abrir Groq em outra aba ↗</a><nav aria-label="Etapas do guia"><button type="button" class="anterior" aria-label="Etapa anterior">←</button><button type="button" class="proximo"></button></nav>';
    document.body.append(dialogo);
    const el = seletor => dialogo.querySelector(seletor);
    let etapa = 0;
    let concluido = false;
    function mostrar(indice) {
        etapa = indice;
        const [titulo, legenda, arquivo, descricao] = passos[etapa];
        el('small').textContent = (etapa + 1) + ' / ' + passos.length;
        el('h2').textContent = titulo;
        el('img').src = base + arquivo;
        el('img').alt = descricao;
        el('figure').className = 'passo-' + (etapa + 1);
        el('p').textContent = legenda;
        el('.anterior').disabled = etapa === 0;
        const fim = etapa === passos.length - 1;
        el('.proximo').textContent = fim ? 'Voltar ao formulário' : '→';
        el('.proximo').setAttribute('aria-label', fim ? 'Voltar ao formulário' : 'Próxima etapa');
    }
    abrir.addEventListener('click', () => { concluido = false; mostrar(0); dialogo.showModal(); });
    el('.tour-fechar').addEventListener('click', () => dialogo.close());
    el('.anterior').addEventListener('click', () => { if (etapa > 0) mostrar(etapa - 1); });
    el('.proximo').addEventListener('click', () => {
        if (etapa < passos.length - 1) return mostrar(etapa + 1);
        concluido = true;
        dialogo.close();
    });
    dialogo.addEventListener('close', () => {
        if (!concluido) return abrir.focus();
        const campo = document.getElementById(popup ? 'key' : 'apiKeyInput');
        (campo.disabled ? document.getElementById(popup ? 'temporary' : 'apiKeyTemporary') : campo).focus();
    });
}
