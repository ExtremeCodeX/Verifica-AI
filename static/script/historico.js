var historicoGlobal = [];
var historicoDataMap = Object.create(null);

document.addEventListener('DOMContentLoaded', function () {
    carregarHistorico();
});

function carregarHistorico() {
    var container = document.getElementById('historicoList');
    var btnClear = document.getElementById('btnClearHistory');
    if (!container) return;

    historicoGlobal = lerHistoricoLocal();

    if (historicoGlobal.length === 0) {
        container.innerHTML = '<div class="empty-state">Nenhuma verificação registrada no histórico até o momento.</div>';
        if (btnClear) btnClear.style.display = 'none';
        return;
    }

    if (btnClear) btnClear.style.display = 'block';
    container.innerHTML = '';

    historicoDataMap = Object.create(null);
    historicoGlobal.forEach(function (item) {
        historicoDataMap[item.id] = item;
        container.appendChild(criarCardHistorico(item));
    });
}

function criarCardHistorico(item) {
    var card = document.createElement('div');
    card.className = 'historico-card';

    var res = item.resultado || {};
    var veredicto = res.veredicto || 'NÃO ENCONTRADA NOS SITES';
    var grauStr = formatarGrau(res);

    var cssMap = {
        'VERDADEIRA': 'verdadeira',
        'FALSA': 'falsa',
        'PARCIALMENTE VERDADEIRA': 'parcial',
        'NÃO ENCONTRADA NOS SITES': 'nao-encontrada'
    };
    var labelMap = {
        'VERDADEIRA': 'Factual / Verídica',
        'FALSA': 'Falsa / Invenção',
        'PARCIALMENTE VERDADEIRA': 'Parcialmente Verdadeira',
        'NÃO ENCONTRADA NOS SITES': 'Dados Insuficientes'
    };

    var cssClass = cssMap[veredicto] || 'nao-encontrada';
    var labelTexto = labelMap[veredicto] || 'Verificação Realizada';

    var dataFormatada = 'Data desconhecida';
    try {
        var d = new Date(item.data);
        dataFormatada = d.toLocaleDateString('pt-BR') + ' às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    } catch (e) {}

    card.innerHTML =
        '<div class="card-top">' +
            '<span class="verdict-badge ' + cssClass + '">' + labelTexto + '</span>' +
            '<span class="card-date">' + dataFormatada + '</span>' +
        '</div>' +
        '<div class="card-noticia">"' + escaparHtmlLocal(item.noticia || '') + '"</div>' +
        '<div class="card-footer">' +
            '<span class="card-conf">Grau de Veracidade: <strong>' + grauStr + '</strong></span>' +
            '<div class="card-actions">' +
                '<button class="btn-sm" type="button">Detalhes</button>' +
                '<button class="btn-sm danger" type="button">Excluir</button>' +
            '</div>' +
        '</div>';

    card.querySelector('.btn-sm').addEventListener('click', () => verDetalhes(item.id));
    card.querySelector('.danger').addEventListener('click', () => deletarItem(item.id));
    return card;
}

function escaparHtmlLocal(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function verDetalhes(id) {
    var item = historicoDataMap[id];
    if (!item) return;

    var modal = document.getElementById('detalhesModal');
    var content = document.getElementById('detalhesContent');
    var titulo = document.getElementById('detalhesTitulo');
    if (!modal || !content) return;

    titulo.textContent = 'Detalhes da Verificação';
    var res = item.resultado || {};
    var grauStr = formatarGrau(res);

    var html =
        '<div class="detalhe-bloco"><h4>Notícia Verificada</h4><p><em>"' + escaparHtmlLocal(item.noticia || '') + '"</em></p></div>' +
        '<div class="detalhe-bloco"><h4>Veredicto</h4><p><strong>' + escaparHtmlLocal(res.veredicto || 'N/A') + '</strong> (Grau de Veracidade: ' + escaparHtmlLocal(grauStr) + ')</p></div>';

    if (res.resumo) {
        html += '<div class="detalhe-bloco"><h4>Resumo da Análise</h4><p>' + escaparHtmlLocal(res.resumo) + '</p></div>';
    }

    if (res.recomendacao) {
        html += '<div class="detalhe-bloco"><h4>Recomendação</h4><p>' + escaparHtmlLocal(res.recomendacao) + '</p></div>';
    }

    if (Array.isArray(res.artigos_relacionados) && res.artigos_relacionados.length > 0) {
        html += '<div class="detalhe-bloco"><h4>Artigos Consultados</h4><ul>';
        res.artigos_relacionados.forEach(function (art) {
            if (!art || typeof art !== 'object') return;
            var href = escaparHtmlLocal(urlSegura(art.url));
            html += '<li><a href="' + href + '" target="_blank" rel="noopener noreferrer" style="color:var(--ink); text-decoration: underline;">' + escaparHtmlLocal(art.titulo) + ' (' + escaparHtmlLocal(art.fonte || 'Fonte') + ')</a></li>';
        });
        html += '</ul></div>';
    }

    content.innerHTML = html;
    modal.style.display = 'flex';
}

function closeDetalhesModal() {
    var modal = document.getElementById('detalhesModal');
    if (modal) modal.style.display = 'none';
}

function deletarItem(id) {
    if (!confirm('Deseja excluir este item do histórico?')) return;

    var lista = lerHistoricoLocal().filter(function (item) {
        return item.id !== id;
    });

    if (!salvarHistoricoLocal(lista)) {
        alert('Não foi possível salvar o histórico neste navegador (armazenamento indisponível ou cheio).');
        return;
    }

    carregarHistorico();
}

function limparHistorico() {
    if (!confirm('Tem certeza que deseja apagar TODO o histórico de verificações deste navegador?')) return;

    if (!salvarHistoricoLocal([])) {
        alert('Não foi possível limpar o histórico neste navegador (armazenamento indisponível).');
        return;
    }

    carregarHistorico();
}
