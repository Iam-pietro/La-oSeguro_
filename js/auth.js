// ========== SISTEMA DE AUTENTICAÇÃO SIMPLIFICADO ==========

// Elementos DOM
const loginContainer = document.getElementById('login-container');
const mainApp = document.getElementById('main-app');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const showRegister = document.getElementById('show-register');
const showLogin = document.getElementById('show-login');
const loginUserForm = document.getElementById('loginUserForm');
const registerUserForm = document.getElementById('registerUserForm');
const userCodeContainer = document.getElementById('userCodeContainer');
const userCodeDisplay = document.getElementById('userCodeDisplay');
const welcomeUser = document.getElementById('welcomeUser');
const headerUserCode = document.getElementById('headerUserCode');
const logoutBtn = document.getElementById('logoutBtn');
const mainContent = document.querySelector('.main-content');
const footer = document.querySelector('footer');

// Botões
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');

// Remover formulário de recuperação de senha (não é mais necessário)
if (document.getElementById('forgot-password-form')) {
    document.getElementById('forgot-password-form').remove();
}
if (document.getElementById('show-forgot-password')) {
    document.getElementById('show-forgot-password').remove();
}

// Alternar entre formulários
showRegister.addEventListener('click', function(e) {
    e.preventDefault();
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
    userCodeContainer.style.display = 'none';
});

showLogin.addEventListener('click', function(e) {
    e.preventDefault();
    registerForm.style.display = 'none';
    loginForm.style.display = 'block';
    userCodeContainer.style.display = 'none';
});

// MODIFICADO: Login apenas com código
loginUserForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const userCode = document.getElementById('loginUsername').value.toUpperCase().trim();
    
    // Validações
    if (!userCode) {
        showAlert('login-alerts', 'Por favor, informe seu código de acesso.', 'error');
        return;
    }
    
    if (!validateUserCode(userCode)) {
        showAlert('login-alerts', 'Código inválido. Formato correto: LJ + 6 caracteres (ex: LJABC123)', 'error');
        return;
    }
    
    setLoading(loginBtn, true);
    
    // Simular processamento
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Verificar se código existe
    const users = JSON.parse(localStorage.getItem('lacoSeguroUsers')) || [];
    const user = users.find(u => u.userCode === userCode);
    
    if (user) {
        // Login bem-sucedido
        handleSuccessfulLogin(user);
    } else {
        showAlert('login-alerts', 'Código não encontrado. Verifique ou crie uma nova conta.', 'error');
    }
    
    setLoading(loginBtn, false);
});

// MODIFICADO: Cadastro simplificado (sem senha)
registerUserForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const username = document.getElementById('registerUsername').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    
    // Validações
    let isValid = true;
    
    // Limpar erros anteriores
    clearFormErrors(registerUserForm);
    
    if (username.length < 2) {
        document.getElementById('registerUsernameError').textContent = 'Nome deve ter pelo menos 2 caracteres';
        document.getElementById('registerUsernameError').style.display = 'block';
        document.getElementById('registerUsername').classList.add('error');
        isValid = false;
    }
    
    if (!validateEmail(email)) {
        document.getElementById('registerEmailError').textContent = 'Email inválido';
        document.getElementById('registerEmailError').style.display = 'block';
        document.getElementById('registerEmail').classList.add('error');
        isValid = false;
    }
    
    if (!isValid) return;
    
    setLoading(registerBtn, true);
    
    // Simular processamento
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    // Verificar se email já existe
    const users = JSON.parse(localStorage.getItem('lacoSeguroUsers')) || [];
    const userExists = users.find(user => user.email === email);
    
    if (userExists) {
        showAlert('register-alerts', 'Este email já está cadastrado.', 'error');
        setLoading(registerBtn, false);
        return;
    }
    
    const userCode = generateUserCode();
    
    // Salvar novo usuário (SEM SENHA)
    const newUser = {
        username,
        email,
        userCode, // O código É a senha
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('lacoSeguroUsers', JSON.stringify(users));
    
    // Mostrar código do usuário
    userCodeDisplay.textContent = userCode;
    userCodeContainer.style.display = 'block';
    
    // Limpar formulário
    registerUserForm.reset();
    
    showAlert('register-alerts', `Cadastro realizado! Seu código de acesso é: ${userCode}`, 'success');
    setLoading(registerBtn, false);
});

// Logout
logoutBtn.addEventListener('click', function() {
    sessionStorage.removeItem('currentUser');
    loginContainer.style.display = 'flex';
    mainApp.style.display = 'none';
    loginUserForm.reset();
    showAlert('login-alerts', 'Logout realizado com sucesso!', 'success');
});

// Função para lidar com login bem-sucedido
function handleSuccessfulLogin(user) {
    loginContainer.style.display = 'none';
    mainApp.style.display = 'block';
    mainContent.style.display = 'block';
    footer.style.display = 'block';
    
    // Atualizar informações do usuário
    welcomeUser.textContent = `Bem-vindo, ${user.username}!`;
    headerUserCode.textContent = user.userCode;
    
    // Salvar usuário atual na sessão
    sessionStorage.setItem('currentUser', JSON.stringify(user));
    
    // Carregar perfis do usuário
    if (typeof loadProfiles === 'function') {
        loadProfiles();
    }
    
    // Carregar dashboard
    if (typeof loadDashboard === 'function') {
        loadDashboard();
    }
    
    showAlert('main-alerts', `Acesso concedido! Bem-vindo, ${user.username}.`, 'success');
}

// Verificar se já está logado ao carregar a página
function checkUserOnLoad() {
    const currentUser = getCurrentUser();
    if (currentUser) {
        loginContainer.style.display = 'none';
        mainApp.style.display = 'block';
        mainContent.style.display = 'block';
        footer.style.display = 'block';
        welcomeUser.textContent = `Bem-vindo, ${currentUser.username}!`;
        headerUserCode.textContent = currentUser.userCode;
        
        if (typeof loadProfiles === 'function') {
            loadProfiles();
        }
        
        if (typeof loadDashboard === 'function') {
            loadDashboard();
        }
    }
}

// Auto-formatar código para uppercase
document.getElementById('loginUsername')?.addEventListener('input', function(e) {
    this.value = this.value.toUpperCase();
});