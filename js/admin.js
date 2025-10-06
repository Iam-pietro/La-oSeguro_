// ========== SISTEMA ADMIN - LAÇO SEGURO ==========

// Elementos DOM Admin
const adminMedicalForm = document.getElementById('adminMedicalForm');
const adminProfilesContainer = document.getElementById('adminProfilesContainer');
const adminFormBtn = document.getElementById('adminFormBtn');
const adminViewModal = document.getElementById('adminViewModal');
const adminModalTitle = document.getElementById('adminModalTitle');
const adminModalBody = document.getElementById('adminModalBody');
const closeModal = document.querySelector('.close-modal');

// Elementos de estatísticas
const totalPulseiras = document.getElementById('totalPulseiras');
const totalResponsaveis = document.getElementById('totalResponsaveis');
const totalQRCodes = document.getElementById('totalQRCodes');

// Inicialização do sistema Admin
document.addEventListener('DOMContentLoaded', function() {
    loadAdminDashboard();
    setupAdminEvents();
    console.log('Sistema Admin Laço Seguro carregado!');
});

// Configurar eventos do Admin
function setupAdminEvents() {
    // Formulário de cadastro
    adminMedicalForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        await createPulseira();
    });

    // Fechar modal
    closeModal.addEventListener('click', function() {
        adminViewModal.style.display = 'none';
    });

    // Fechar modal ao clicar fora
    window.addEventListener('click', function(e) {
        if (e.target === adminViewModal) {
            adminViewModal.style.display = 'none';
        }
    });

    // Formatação automática do telefone
    document.getElementById('adminTelefone').addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length <= 11) {
            value = value.replace(/(\d{2})(\d{0,5})(\d{0,4})/, '($1) $2-$3').trim();
        }
        e.target.value = value;
    });
}

// Função para criar nova pulseira
async function createPulseira() {
    // Coletar dados do formulário
    const nome = document.getElementById('adminNome').value;
    const telefone = document.getElementById('adminTelefone').value;
    const tipoSanguineo = document.getElementById('adminTipoSanguineo').value;
    const responsavel = document.getElementById('adminResponsavel').value;
    
    // Validações básicas
    if (!nome || !telefone || !tipoSanguineo || !responsavel) {
        showAlert('admin-alerts', 'Por favor, preencha todos os campos obrigatórios.', 'error');
        return;
    }

    if (!validatePhone(telefone)) {
        showAlert('admin-alerts', 'Telefone inválido.', 'error');
        return;
    }

    setLoading(adminFormBtn, true);

    // Simular processamento
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Gerar código único para a pulseira
    const pulseiraCode = generatePulseiraCode();

    // Criar objeto do perfil
    const profileData = {
        id: pulseiraCode,
        nome: nome,
        telefone: formatPhone(telefone),
        tipoSanguineo: tipoSanguineo,
        responsavel: responsavel,
        alergias: document.getElementById('adminAlergias').value || 'Nenhuma alergia conhecida',
        medicamentos: document.getElementById('adminMedicamentos').value || 'Nenhum medicamento em uso',
        condicoes: document.getElementById('adminCondicoes').value || 'Nenhuma condição médica informada',
        dataCriacao: new Date().toLocaleDateString('pt-BR'),
        dataAtualizacao: new Date().toISOString(),
        pulseiraCode: pulseiraCode,
        criadoPor: 'admin' // Marcar que foi criado pelo admin
    };

    // Salvar pulseira
    savePulseira(profileData);

    // Limpar formulário
    adminMedicalForm.reset();

    showAlert('admin-alerts', `Pulseira criada com sucesso! Código: ${pulseiraCode}`, 'success');
    setLoading(adminFormBtn, false);
}

// Função para salvar pulseira no localStorage
function savePulseira(pulseira) {
    let pulseiras = JSON.parse(localStorage.getItem('lacoSeguroPulseiras')) || [];
    
    // Verificar se já existe pulseira com mesmo código
    const existingIndex = pulseiras.findIndex(p => p.id === pulseira.id);
    if (existingIndex !== -1) {
        pulseiras[existingIndex] = pulseira; // Atualizar
    } else {
        pulseiras.push(pulseira); // Adicionar novo
    }
    
    localStorage.setItem('lacoSeguroPulseiras', JSON.stringify(pulseiras));
    
    // Atualizar dashboard
    loadAdminDashboard();
}

// Função para carregar dashboard admin
function loadAdminDashboard() {
    const pulseiras = JSON.parse(localStorage.getItem('lacoSeguroPulseiras')) || [];
    
    // Atualizar estatísticas
    totalPulseiras.textContent = pulseiras.length;
    totalResponsaveis.textContent = new Set(pulseiras.map(p => p.responsavel)).size;
    totalQRCodes.textContent = pulseiras.length;
    
    // Carregar lista de pulseiras
    loadPulseirasList(pulseiras);
}

// Função para carregar lista de pulseiras
function loadPulseirasList(pulseiras) {
    adminProfilesContainer.innerHTML = '';
    
    if (pulseiras.length === 0) {
        adminProfilesContainer.innerHTML = `
            <div class="card" style="text-align: center; grid-column: 1 / -1;">
                <i class="fas fa-bracelet" style="font-size: 3rem; color: var(--text-light); margin-bottom: 20px;"></i>
                <h3>Nenhuma Pulseira Cadastrada</h3>
                <p>Use o formulário acima para criar sua primeira pulseira.</p>
            </div>
        `;
        return;
    }
    
    pulseiras.forEach(pulseira => {
        const pulseiraElement = document.createElement('div');
        pulseiraElement.className = 'profile-item';
        pulseiraElement.innerHTML = `
            <div class="profile-item-header">
                <div class="profile-item-name">${pulseira.nome}</div>
                <div class="pulseira-code-badge">${pulseira.pulseiraCode}</div>
            </div>
            <div class="profile-item-details">
                <p><strong>Responsável:</strong> ${pulseira.responsavel}</p>
                <p><strong>Contato:</strong> ${pulseira.telefone}</p>
                <p><strong>Tipo Sanguíneo:</strong> ${pulseira.tipoSanguineo}</p>
                <p><strong>Cadastrado em:</strong> ${pulseira.dataCriacao}</p>
            </div>
            <div class="admin-actions">
                <button class="btn btn-secondary" onclick="viewPulseira('${pulseira.id}')">
                    <i class="fas fa-eye"></i> Visualizar
                </button>
                <button class="btn btn-admin" onclick="generatePulseiraQR('${pulseira.id}')">
                    <i class="fas fa-qrcode"></i> QR Code
                </button>
                <button class="btn btn-outline" onclick="sharePulseiraCode('${pulseira.id}')">
                    <i class="fas fa-share"></i> Compartilhar
                </button>
            </div>
        `;
        
        adminProfilesContainer.appendChild(pulseiraElement);
    });
}

// Função para visualizar pulseira
function viewPulseira(pulseiraId) {
    const pulseiras = JSON.parse(localStorage.getItem('lacoSeguroPulseiras')) || [];
    const pulseira = pulseiras.find(p => p.id === pulseiraId);
    
    if (!pulseira) return;
    
    adminModalTitle.textContent = `Pulseira - ${pulseira.nome}`;
    adminModalBody.innerHTML = `
        <div style="text-align: center;">
            <div style="background: linear-gradient(135deg, #2c7da0, #01497c); color: white; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
                <h4 style="margin-bottom: 10px;">${pulseira.nome}</h4>
                <div style="font-size: 1.5rem; font-weight: bold; background: white; color: #01497c; padding: 10px; border-radius: 5px;">
                    ${pulseira.pulseiraCode}
                </div>
            </div>
            
            <div class="info-grid">
                <div class="info-item">
                    <div class="info-label">Responsável</div>
                    <div class="info-value">${pulseira.responsavel}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Telefone</div>
                    <div class="info-value">${pulseira.telefone}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Tipo Sanguíneo</div>
                    <div class="info-value">${pulseira.tipoSanguineo}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Alergias</div>
                    <div class="info-value">${pulseira.alergias}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Medicamentos</div>
                    <div class="info-value">${pulseira.medicamentos}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Condições Médicas</div>
                    <div class="info-value">${pulseira.condicoes}</div>
                </div>
            </div>
            
            <div style="margin-top: 20px; display: flex; gap: 10px; justify-content: center;">
                <button class="btn btn-admin" onclick="generatePulseiraQR('${pulseira.id}')">
                    <i class="fas fa-qrcode"></i> Gerar QR Code
                </button>
                <button class="btn btn-secondary" onclick="window.open('emergencia.html?codigo=${pulseira.pulseiraCode}', '_blank')">
                    <i class="fas fa-external-link-alt"></i> Testar Emergência
                </button>
            </div>
        </div>
    `;
    
    adminViewModal.style.display = 'flex';
}

// Função para gerar QR Code da pulseira
function generatePulseiraQR(pulseiraId) {
    const pulseiras = JSON.parse(localStorage.getItem('lacoSeguroPulseiras')) || [];
    const pulseira = pulseiras.find(p => p.id === pulseiraId);
    
    if (!pulseira) return;
    
    const emergencyURL = `${window.location.origin}${window.location.pathname.replace('admin.html', '')}emergencia.html?codigo=${pulseira.pulseiraCode}`;
    
    adminModalTitle.textContent = `QR Code - ${pulseira.nome}`;
    adminModalBody.innerHTML = `
        <div style="text-align: center;">
            <div style="background: #e9f5f9; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
                <h4 style="color: var(--dark-blue); margin-bottom: 10px;">${pulseira.nome}</h4>
                <div style="font-size: 1.2rem; font-weight: bold; color: var(--primary-blue);">
                    ${pulseira.pulseiraCode}
                </div>
            </div>
            
            <div id="admin-qrcode" style="margin: 20px 0;"></div>
            
            <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin: 15px 0;">
                <p style="margin: 0; font-size: 0.9rem;">
                    <strong>Instruções:</strong><br>
                    1. Imprima este QR Code e cole na pulseira<br>
                    2. O código ${pulseira.pulseiraCode} também deve estar visível<br>
                    3. Compartilhe o código com o responsável
                </p>
            </div>
            
            <div style="margin-top: 15px;">
                <small style="color: var(--text-light);">
                    <strong>URL de emergência:</strong><br>
                    ${emergencyURL}
                </small>
            </div>
            
            <div style="margin-top: 20px; display: flex; gap: 10px; justify-content: center;">
                <button class="btn btn-admin" onclick="printQRCode()">
                    <i class="fas fa-print"></i> Imprimir
                </button>
                <button class="btn btn-secondary" onclick="sharePulseiraCode('${pulseira.id}')">
                    <i class="fas fa-share"></i> Compartilhar Código
                </button>
            </div>
        </div>
    `;
    
    // Gerar QR Code
    setTimeout(() => {
        const qrContainer = document.getElementById('admin-qrcode');
        if (qrContainer) {
            const qr = qrcode(0, 'M');
            qr.addData(emergencyURL);
            qr.make();
            qrContainer.innerHTML = qr.createImgTag(5);
        }
    }, 100);
    
    adminViewModal.style.display = 'flex';
}

// Função para compartilhar código da pulseira
function sharePulseiraCode(pulseiraId) {
    const pulseiras = JSON.parse(localStorage.getItem('lacoSeguroPulseiras')) || [];
    const pulseira = pulseiras.find(p => p.id === pulseiraId);
    
    if (!pulseira) return;
    
    const message = `Código da Pulseira Laço Seguro\n\nPaciente: ${pulseira.nome}\nCódigo: ${pulseira.pulseiraCode}\n\nUse este código para acessar as informações em caso de emergência.`;
    
    if (navigator.share) {
        navigator.share({
            title: `Pulseira - ${pulseira.nome}`,
            text: message
        });
    } else {
        // Fallback para copiar para área de transferência
        navigator.clipboard.writeText(message).then(() => {
            showAlert('admin-alerts', 'Código copiado para a área de transferência!', 'success');
        });
    }
}

// Função para imprimir QR Code
function printQRCode() {
    window.print();
}

// Função para gerar código único da pulseira
function generatePulseiraCode() {
    return 'LJ' + Math.random().toString(36).substr(2, 6).toUpperCase();
}

// Alertas específicos do admin
function showAlert(containerId, message, type = 'success') {
    const container = document.getElementById(containerId);
    const alert = document.createElement('div');
    alert.className = `alert ${type}`;
    alert.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'exclamation-triangle' : 'info-circle'}"></i>
        ${message}
    `;
    container.appendChild(alert);
    
    setTimeout(() => {
        alert.remove();
    }, 5000);
}