// Estado global da aplicação
let chamados = [];
let filtroAtual = 'todos';
let filtroPrioridade = 'todas';
let termoBusca = '';
let ordenacaoAtual = 'recentes';

// Constantes para status e prioridade
const STATUS = {
    PENDENTE: 'pendente',
    EM_PROGRESSO: 'em-progresso',
    CONCLUIDO: 'concluido'
};

const PRIORIDADE = {
    BAIXA: 'baixa',
    MEDIA: 'media',
    ALTA: 'alta'
};

// Constante para chave do LocalStorage
const STORAGE_KEY = 'easydesk_chamados';

// Elementos DOM
const elementos = {
    formulario: document.getElementById('ticketForm'),
    solicitante: document.getElementById('solicitante'),
    titulo: document.getElementById('titulo'),
    descricao: document.getElementById('descricao'),
    prioridade: document.getElementById('prioridade'),
    statusEdit: document.getElementById('statusEdit'),
    statusGroup: document.getElementById('statusGroup'),
    container: document.getElementById('ticketsContainer'),
    buscaInput: document.getElementById('searchInput'),
    filtroBtns: document.querySelectorAll('.filter-btn'),
    filtroPrioridade: document.getElementById('priorityFilter'),
    sortBy: document.getElementById('sortBy'),
    noResults: document.getElementById('noResults'),
    // Dashboard
    totalTickets: document.getElementById('totalTickets'),
    pendingTickets: document.getElementById('pendingTickets'),
    completedToday: document.getElementById('completedToday'),
    // Botões
    exportBtn: document.getElementById('exportBtn'),
    cancelEditBtn: document.getElementById('cancelEdit'),
    themeToggle: document.getElementById('themeToggle')
};

// Chave do LocalStorage para o tema
const THEME_KEY = 'easydesk_tema';

// Função para aplicar o tema (claro/escuro)
function aplicarTema(tema) {
    document.documentElement.setAttribute('data-theme', tema);
    try {
        localStorage.setItem(THEME_KEY, tema);
    } catch (error) {
        console.error('Erro ao salvar tema:', error);
    }
}

// Função para carregar o tema salvo ou seguir a preferência do sistema
function carregarTema() {
    let tema = null;

    try {
        tema = localStorage.getItem(THEME_KEY);
    } catch (error) {
        console.error('Erro ao carregar tema:', error);
    }

    if (!tema) {
        const prefereEscuro = window.matchMedia('(prefers-color-scheme: dark)').matches;
        tema = prefereEscuro ? 'dark' : 'light';
    }

    aplicarTema(tema);
}

// Alternar tema pelo botão do cabeçalho
elementos.themeToggle.addEventListener('click', function() {
    const temaAtual = document.documentElement.getAttribute('data-theme');
    aplicarTema(temaAtual === 'dark' ? 'light' : 'dark');
});

// Função para criar novo chamado
function criarChamado(dados) {
    const novoChamado = {
        id: Date.now(),
        solicitante: dados.solicitante.trim(),
        titulo: dados.titulo.trim(),
        descricao: dados.descricao.trim(),
        prioridade: dados.prioridade,
        status: STATUS.PENDENTE,
        dataCriacao: new Date().toISOString(),
        dataConclusao: null
    };

    chamados.push(novoChamado);
    salvarChamados();
    atualizarDashboard();
    renderizarChamados();

    return novoChamado;
}

// Função para atualizar status do chamado
function atualizarStatus(id, novoStatus) {
    const chamado = chamados.find(c => c.id === id);
    if (!chamado) return;

    chamado.status = novoStatus;

    if (novoStatus === STATUS.CONCLUIDO && !chamado.dataConclusao) {
        chamado.dataConclusao = new Date().toISOString();
    }

    salvarChamados();
    atualizarDashboard();
    renderizarChamados();
}

// Função para mover para em progresso
function moverParaProgresso(id) {
    atualizarStatus(id, STATUS.EM_PROGRESSO);
}

// Função para concluir chamado
function concluirChamado(id) {
    atualizarStatus(id, STATUS.CONCLUIDO);
}

// Função para excluir chamado
function excluirChamado(id) {
    const indice = chamados.findIndex(c => c.id === id);
    if (indice === -1) return;

    // Remover do array
    chamados.splice(indice, 1);

    // Atualizar storage e interface
    salvarChamados();
    atualizarDashboard();
    renderizarChamados();
}

// Função para editar chamado
function editarChamado(id) {
    const chamado = chamados.find(c => c.id === id);
    if (!chamado) return;

    // Preencher formulário com dados existentes
    elementos.solicitante.value = chamado.solicitante;
    elementos.titulo.value = chamado.titulo;
    elementos.descricao.value = chamado.descricao;
    elementos.prioridade.value = chamado.prioridade;
    elementos.statusEdit.value = chamado.status;

    // Mostrar campo de status durante edição
    elementos.statusGroup.style.display = 'block';

    // Alterar comportamento do formulário para edição
    elementos.formulario.dataset.editId = id;

    // Armazenar ID do chamado sendo editado
    elementos.formulario.dataset.editingTicketId = id;

    // Mudar texto do botão
    const submitBtn = elementos.formulario.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Atualizar Chamado';

    // Mostrar botão cancelar
    elementos.cancelEditBtn.style.display = 'inline-block';

    // Scroll até o formulário
    elementos.formulario.scrollIntoView({ behavior: 'smooth' });
}

// Função para salvar chamados no LocalStorage
function salvarChamados() {
    try {
        const dados = JSON.stringify(chamados);
        localStorage.setItem(STORAGE_KEY, dados);
    } catch (error) {
        console.error('Erro ao salvar chamados:', error);
        mostrarFeedback('Erro ao salvar dados. Tente novamente.', 'error');
    }
}

// Função para carregar chamados do LocalStorage
function carregarChamados() {
    try {
        const dados = localStorage.getItem(STORAGE_KEY);
        if (dados) {
            chamados = JSON.parse(dados);
        }
    } catch (error) {
        console.error('Erro ao carregar chamados:', error);
        chamados = [];
    }
}

// Função para atualizar dashboard
function atualizarDashboard() {
    const total = chamados.length;
    const pendentes = chamados.filter(c => c.status === STATUS.PENDENTE).length;

    // Contar concluídos hoje
    const hoje = new Date().toDateString();
    const concluidosHoje = chamados.filter(c => {
        return c.status === STATUS.CONCLUIDO && c.dataConclusao &&
               new Date(c.dataConclusao).toDateString() === hoje;
    }).length;

    elementos.totalTickets.textContent = total;
    elementos.pendingTickets.textContent = pendentes;
    elementos.completedToday.textContent = concluidosHoje;
}

// Função para mostrar feedback visual
function mostrarFeedback(mensagem, tipo = 'success') {
    const existingFeedback = document.querySelector('.feedback-message');
    if (existingFeedback) {
        existingFeedback.remove();
    }

    const feedback = document.createElement('div');
    feedback.className = `feedback-message ${tipo}`;
    feedback.textContent = mensagem;

    document.body.appendChild(feedback);

    setTimeout(() => {
        feedback.style.animation = 'slideOutRight 0.3s ease forwards';
        setTimeout(() => feedback.remove(), 300);
    }, 3000);
}

// Função para formatar status para exibição
function formatarStatus(status) {
    const statusMap = {
        'pendente': 'Pendente',
        'em-progresso': 'Em Progresso',
        'concluido': 'Concluído'
    };
    return statusMap[status] || status;
}

// Função para escapar HTML e prevenir XSS
function escapeHtml(texto) {
    const div = document.createElement('div');
    div.textContent = texto;
    return div.innerHTML;
}

// Validação em tempo real
elementos.titulo.addEventListener('input', function() {
    this.classList.remove('valid', 'invalid');
    this.classList.add(this.value.trim().length >= 3 ? 'valid' : 'invalid');
});

elementos.descricao.addEventListener('input', function() {
    this.classList.remove('valid', 'invalid');
    this.classList.add(this.value.trim().length >= 10 ? 'valid' : 'invalid');
});

elementos.solicitante.addEventListener('input', function() {
    this.classList.remove('valid', 'invalid');
    this.classList.add(this.value.trim().length >= 2 ? 'valid' : 'invalid');
});

// Event listener para submissão do formulário
elementos.formulario.addEventListener('submit', function(e) {
    e.preventDefault();

    const editId = elementos.formulario.dataset.editId;

    // Validação básica
    const titulo = elementos.titulo.value.trim();
    const descricao = elementos.descricao.value.trim();
    const solicitante = elementos.solicitante.value.trim();

    if (!titulo || !descricao || !solicitante) {
        mostrarFeedback('Por favor, preencha todos os campos obrigatórios.', 'error');
        return;
    }

    if (editId) {
        // Modo edição
        const id = parseInt(editId);
        const chamado = chamados.find(c => c.id === id);

        if (chamado) {
            const novoStatus = elementos.statusEdit.value;
            const statusAntigo = chamado.status;

            chamado.solicitante = solicitante;
            chamado.titulo = titulo;
            chamado.descricao = descricao;
            chamado.prioridade = elementos.prioridade.value;
            chamado.status = novoStatus;

            // Se mudou para concluído e não tinha data de conclusão
            if (novoStatus === STATUS.CONCLUIDO && statusAntigo !== STATUS.CONCLUIDO) {
                chamado.dataConclusao = new Date().toISOString();
            }
            // Se mudou de concluído para outro status, remover data de conclusão
            else if (novoStatus !== STATUS.CONCLUIDO && statusAntigo === STATUS.CONCLUIDO) {
                chamado.dataConclusao = null;
            }

            salvarChamados();
            atualizarDashboard();
            renderizarChamados();

            // Resetar formulário
            elementos.formulario.reset();
            elementos.prioridade.value = PRIORIDADE.MEDIA;
            elementos.statusGroup.style.display = 'none';
            delete elementos.formulario.dataset.editId;
            delete elementos.formulario.dataset.editingTicketId;

            const submitBtn = elementos.formulario.querySelector('button[type="submit"]');
            submitBtn.textContent = 'Registrar Chamado';
            elementos.cancelEditBtn.style.display = 'none';

            mostrarFeedback('Chamado atualizado com sucesso!', 'success');
        }
    } else {
        // Modo criação
        const dados = {
            solicitante: solicitante,
            titulo: titulo,
            descricao: descricao,
            prioridade: elementos.prioridade.value
        };

        criarChamado(dados);

        elementos.formulario.reset();
        elementos.prioridade.value = PRIORIDADE.MEDIA;

        mostrarFeedback('Chamado registrado com sucesso!', 'success');
    }
});

// Função principal de renderização
function renderizarChamados() {
    const container = elementos.container;
    container.innerHTML = '';

    let chamadosFiltrados = obterChamadosFiltrados();
    chamadosFiltrados = ordenarChamados(chamadosFiltrados);

    if (chamadosFiltrados.length === 0) {
        elementos.noResults.style.display = 'block';
        elementos.container.style.display = 'none';
        return;
    }

    elementos.noResults.style.display = 'none';
    elementos.container.style.display = 'grid';

    // Forçar visibilidade
    elementos.container.style.visibility = 'visible';
    elementos.container.style.opacity = '1';

    chamadosFiltrados.forEach(chamado => {
        const card = criarCardChamado(chamado);
        container.appendChild(card);
    });
}

// Função para obter chamados filtrados
function obterChamadosFiltrados() {
    return chamados.filter(chamado => {
        // Filtro por status
        const passouFiltroStatus = filtroAtual === 'todos' || chamado.status === filtroAtual;

        // Filtro por prioridade
        const passouFiltroPrioridade = filtroPrioridade === 'todas' || chamado.prioridade === filtroPrioridade;

        // Filtro por busca
        const passouFiltroBusca = termoBusca === '' ||
            chamado.titulo.toLowerCase().includes(termoBusca) ||
            chamado.descricao.toLowerCase().includes(termoBusca) ||
            chamado.solicitante.toLowerCase().includes(termoBusca);

        return passouFiltroStatus && passouFiltroPrioridade && passouFiltroBusca;
    });
}

// Função para ordenar chamados
function ordenarChamados(chamados) {
    const ordenados = [...chamados];

    switch(ordenacaoAtual) {
        case 'recentes':
            return ordenados.sort((a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao));
        case 'antigos':
            return ordenados.sort((a, b) => new Date(a.dataCriacao) - new Date(b.dataCriacao));
        case 'prioridade':
            const prioridadeValor = { 'alta': 3, 'media': 2, 'baixa': 1 };
            return ordenados.sort((a, b) => prioridadeValor[b.prioridade] - prioridadeValor[a.prioridade]);
        default:
            return ordenados;
    }
}

// Função para criar card HTML de chamado
function criarCardChamado(chamado) {
    const card = document.createElement('div');
    card.className = `ticket-card status-${chamado.status}`;
    card.dataset.id = chamado.id;

    const dataFormatada = new Date(chamado.dataCriacao).toLocaleString('pt-BR');

    card.innerHTML = `
        <div class="ticket-header">
            <div class="ticket-info">
                <div class="ticket-id">#${chamado.id}</div>
                <h3 class="ticket-title">${escapeHtml(chamado.titulo)}</h3>
                <div class="ticket-meta">
                    <span>Solicitante: ${escapeHtml(chamado.solicitante)}</span>
                    <span>Data: ${dataFormatada}</span>
                </div>
            </div>
            <div class="ticket-status-info">
                <span class="ticket-priority ${chamado.prioridade}">${chamado.prioridade}</span>
                <span class="ticket-status ${chamado.status}">${formatarStatus(chamado.status)}</span>
            </div>
        </div>
        <div class="ticket-body">
            <p class="ticket-description">${escapeHtml(chamado.descricao)}</p>
            <p class="ticket-solicitante">Solicitante: ${escapeHtml(chamado.solicitante)}</p>
        </div>
        <div class="ticket-actions">
            ${chamado.status !== STATUS.EM_PROGRESSO && chamado.status !== STATUS.CONCLUIDO ?
                '<button class="btn-progress" data-action="progresso">Em Progresso</button>' : ''}
            ${chamado.status !== STATUS.CONCLUIDO ?
                '<button class="btn-complete" data-action="concluir">Concluir</button>' : ''}
            <button class="btn-edit" data-action="editar">Editar</button>
            <button class="btn-delete" data-action="excluir">Excluir</button>
        </div>
    `;

    return card;
}

// Event delegation para botões de ação
elementos.container.addEventListener('click', function(e) {
    const botao = e.target.closest('button');
    if (!botao) return;

    const action = botao.dataset.action;
    const card = botao.closest('.ticket-card');
    const id = parseInt(card.dataset.id);

    switch(action) {
        case 'progresso':
            moverParaProgresso(id);
            mostrarFeedback('Chamado movido para Em Progresso', 'success');
            break;
        case 'concluir':
            concluirChamado(id);
            mostrarFeedback('Chamado concluído com sucesso!', 'success');
            break;
        case 'excluir':
            if (confirm('Tem certeza que deseja excluir este chamado?')) {
                // Se estava editando este chamado, cancelar edição
                const editingId = elementos.formulario.dataset.editingTicketId;
                if (editingId && parseInt(editingId) === id) {
                    elementos.cancelEditBtn.click();
                }
                excluirChamado(id);
                mostrarFeedback('Chamado excluído com sucesso!', 'success');
            }
            break;
        case 'editar':
            editarChamado(id);
            break;
    }
});

// Botão cancelar edição
elementos.cancelEditBtn.addEventListener('click', function() {
    elementos.formulario.reset();
    elementos.prioridade.value = PRIORIDADE.MEDIA;
    elementos.statusGroup.style.display = 'none';
    delete elementos.formulario.dataset.editId;
    delete elementos.formulario.dataset.editingTicketId;

    const submitBtn = elementos.formulario.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Registrar Chamado';

    this.style.display = 'none';
});

// Função para exportar chamados para CSV
function exportarCSV() {
    if (chamados.length === 0) {
        mostrarFeedback('Não há chamados para exportar.', 'error');
        return;
    }

    // Cabeçalho CSV com BOM para Excel reconhecer caracteres especiais
    const BOM = '﻿';
    const cabecalho = ['ID', 'Título', 'Descrição', 'Solicitante', 'Prioridade', 'Status', 'Data Criação', 'Data Conclusão'];

    // Linhas de dados
    const linhas = chamados.map(chamado => [
        chamado.id,
        `"${chamado.titulo.replace(/"/g, '""')}"`,
        `"${chamado.descricao.replace(/"/g, '""').replace(/\n/g, ' ')}"`, // Substituir quebras de linha
        `"${chamado.solicitante.replace(/"/g, '""')}"`,
        chamado.prioridade,
        formatarStatus(chamado.status),
        new Date(chamado.dataCriacao).toLocaleString('pt-BR'),
        chamado.dataConclusao ? new Date(chamado.dataConclusao).toLocaleString('pt-BR') : 'N/A'
    ]);

    // Combinar cabeçalho e dados usando ponto-e-vírgula (padrão Excel brasileiro)
    const csv = [cabecalho.join(';'), ...linhas.map(linha => linha.join(';'))].join('\n');

    // Criar blob com BOM para Excel
    const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `easydesk_chamados_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    mostrarFeedback('Arquivo CSV exportado com sucesso!', 'success');
}

// Event listener para exportação
elementos.exportBtn.addEventListener('click', exportarCSV);

// Função para configurar filtros
function configurarFiltros() {
    // Filtros de status
    elementos.filtroBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remover classe active de todos
            elementos.filtroBtns.forEach(b => b.classList.remove('active'));
            // Adicionar classe active ao clicado
            this.classList.add('active');

            filtroAtual = this.dataset.filter;
            renderizarChamados();
        });
    });

    // Filtro de prioridade
    elementos.filtroPrioridade.addEventListener('change', function() {
        filtroPrioridade = this.value;
        renderizarChamados();
    });

    // Barra de busca
    elementos.buscaInput.addEventListener('input', function() {
        termoBusca = this.value.toLowerCase();

        // Visual feedback
        if (termoBusca.length > 0) {
            this.style.borderColor = 'var(--color-primary)';
        } else {
            this.style.borderColor = '';
        }

        renderizarChamados();
    });

    // Ordenação
    elementos.sortBy.addEventListener('change', function() {
        ordenacaoAtual = this.value;
        renderizarChamados();
    });
}

// Aplicar tema o quanto antes para evitar "piscada" de cor
carregarTema();

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    carregarChamados();
    atualizarDashboard();
    renderizarChamados();
    configurarFiltros();
    console.log('EasyDesk inicializado');
});