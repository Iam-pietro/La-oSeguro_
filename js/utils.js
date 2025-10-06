// ========== SISTEMA DE UTILITÁRIOS ==========

// Função para hash de senha (básica - em produção usar bcrypt)
function hashPassword(password) {
    // Em um sistema real, isso seria mais seguro
    return btoa(unescape(encodeURIComponent(password)));
}

// Função para validar email
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Função para validar telefone brasileiro
function validatePhone(phone) {
    const phoneRegex = /^\(?\d{2}\)?[\s-]?\d{4,5}-?\d{4}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}

// Função para formatar telefone
function formatPhone(phone) {
    const numbers = phone.replace(/\D/g, '');
    if (numbers.length === 11) {
        return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
    return numbers.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
}

// Função para mostrar alertas
function showAlert(containerId, message, type = 'success') {
    const container = document.getElementById(containerId);
    const alert = document.createElement('div');
    alert.className = `alert ${type}`;
    alert.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'exclamation-triangle' : 'info-circle'}"></i>
        ${message}
    `;
    container.appendChild(alert);
    
    // Remover alerta após 5 segundos
    setTimeout(() => {
        alert.remove();
    }, 5000);
}

// Função para mostrar/ocultar loading
function setLoading(button, isLoading) {
    if (isLoading) {
        button.classList.add('loading');
        button.disabled = true;
    } else {
        button.classList.remove('loading');
        button.disabled = false;
    }
}

// Função para gerar código único para usuário
function generateUserCode() {
    return 'LJ' + Math.random().toString(36).substr(2, 6).toUpperCase();
}

// Função para validar código de usuário
function validateUserCode(code) {
    const codeRegex = /^LJ[A-Z0-9]{6}$/;
    return codeRegex.test(code);
}

// Função para debounce (otimização de performance)
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Função para validar força da senha
function validatePasswordStrength(password) {
    const strongRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return strongRegex.test(password);
}

// Função para limpar erros de formulário
function clearFormErrors(formElement) {
    const errorMessages = formElement.querySelectorAll('.error-message');
    errorMessages.forEach(error => {
        error.style.display = 'none';
    });
    
    const errorInputs = formElement.querySelectorAll('.form-control.error');
    errorInputs.forEach(input => {
        input.classList.remove('error');
    });
}

// Função para verificar se usuário está logado
function isUserLoggedIn() {
    return sessionStorage.getItem('currentUser') !== null;
}

// Função para obter usuário atual
function getCurrentUser() {
    const user = sessionStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}