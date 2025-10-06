// ========== SISTEMA PRINCIPAL ==========

// Inicialização da aplicação
document.addEventListener('DOMContentLoaded', function() {
    // Verificar se usuário está logado
    checkUserOnLoad();
    
    // Configurar navegação suave
    setupSmoothNavigation();
    
    // Configurar formatação automática do telefone
    setupPhoneFormatting();
    
    // Configurar eventos gerais
    setupGeneralEvents();
    
    console.log('Sistema Laço Seguro inicializado com sucesso!');
});

// Configurar navegação suave
function setupSmoothNavigation() {
    document.querySelectorAll('nav a, .btn[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Configurar formatação automática do telefone
function setupPhoneFormatting() {
    const telefoneInput = document.getElementById('telefone');
    if (telefoneInput) {
        telefoneInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length <= 11) {
                value = value.replace(/(\d{2})(\d{0,5})(\d{0,4})/, '($1) $2-$3').trim();
            }
            e.target.value = value;
        });
    }
}

// Configurar eventos gerais
function setupGeneralEvents() {
    // Prevenir envio de formulários com Enter em campos inválidos
    document.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            const target = e.target;
            if (target.classList.contains('form-control') && target.classList.contains('error')) {
                e.preventDefault();
                showAlert('main-alerts', 'Por favor, corrija os erros antes de enviar o formulário.', 'error');
            }
        }
    });
    
    // Fechar alertas ao clicar neles
    document.addEventListener('click', function(e) {
        if (e.target.closest('.alert')) {
            e.target.closest('.alert').remove();
        }
    });
    
    // Carregar dashboard quando usuário estiver logado
    if (isUserLoggedIn()) {
        loadDashboard();
    }
    
    // Limpar localStorage se necessário (para desenvolvimento)
    if (window.location.search.includes('clear')) {
        localStorage.clear();
        sessionStorage.clear();
        showAlert('main-alerts', 'Dados locais limpos para desenvolvimento.', 'warning');
    }
}

// ⭐ NOVO: Carregar dashboard de pulseiras
function loadDashboard() {
    const dashboard = document.getElementById('dashboard');
    const container = document.getElementById('dashboard-container');
    
    if (!dashboard || !container) return;
    
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const allProfiles = JSON.parse(localStorage.getItem('lacoSeguroProfiles')) || [];
    const userProfiles = allProfiles.filter(profile => profile.userId === currentUser.userCode);
    
    container.innerHTML = '';
    
    if (userProfiles.length === 0) {
        dashboard.style.display = 'block';
        return;
    }
    
    userProfiles.forEach(profile => {
        const pulseiraElement = document.createElement('div');
        pulseiraElement.className = 'profile-item';
        pulseiraElement.innerHTML = `
            <div class="profile-item-header">
                <div class="profile-item-name">${profile.nome}</div>
                <div style="color: var(--success);">
                    <i class="fas fa-check-circle"></i> Ativa
                </div>
            </div>
            <div class="profile-item-details">
                <p><strong>Código:</strong> ${profile.pulseiraCode || profile.id}</p>
                <p><strong>Contato:</strong> ${profile.telefone}</p>
                <p><strong>Última atualização:</strong> ${profile.dataCriacao}</p>
            </div>
            <div style="margin-top: 15px; display: flex; gap: 10px;">
                <button class="btn btn-secondary" style="flex: 1; padding: 8px;" onclick="window.open('emergencia.html?codigo=${profile.pulseiraCode || profile.id}', '_blank')">
                    <i class="fas fa-eye"></i> Ver Emergência
                </button>
            </div>
        `;
        
        container.appendChild(pulseiraElement);
    });
    
    dashboard.style.display = 'block';
}

// Função para verificar status do sistema
function checkSystemStatus() {
    const users = JSON.parse(localStorage.getItem('lacoSeguroUsers')) || [];
    const profiles = JSON.parse(localStorage.getItem('lacoSeguroProfiles')) || [];
    
    console.log(`Sistema: ${users.length} usuários, ${profiles.length} perfis`);
    return {
        users: users.length,
        profiles: profiles.length,
        currentUser: getCurrentUser()
    };
}

// Exportar funções para uso global (se necessário)
window.LacoSeguro = {
    checkSystemStatus,
    getCurrentUser,
    isUserLoggedIn,
    loadDashboard
};