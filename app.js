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
    cancelEditBtn: document.getElementById('cancelEdit')
};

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

    // Validação básica
    const titulo = elementos.titulo.value.trim();
    const descricao = elementos.descricao.value.trim();
    const solicitante = elementos.solicitante.value.trim();

    if (!titulo || !descricao || !solicitante) {
        mostrarFeedback('Por favor, preencha todos os campos obrigatórios.', 'error');
        return;
    }

    // Criar novo chamado
    const dados = {
        solicitante: solicitante,
        titulo: titulo,
        descricao: descricao,
        prioridade: elementos.prioridade.value
    };

    criarChamado(dados);

    // Limpar formulário
    elementos.formulario.reset();
    elementos.prioridade.value = PRIORIDADE.MEDIA;

    // Feedback visual
    mostrarFeedback('Chamado registrado com sucesso!', 'success');
});

// Funções placeholder para as próximas tarefas
function renderizarChamados() {
    // Será implementado na Task 1.4
    console.log('renderizarChamados será implementado na Task 1.4');
}

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    carregarChamados();
    atualizarDashboard();
    console.log('EasyDesk inicializado - Task 1.3 completa');
});