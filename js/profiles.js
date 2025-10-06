// ========== SISTEMA DE PERFIS MÉDICOS ATUALIZADO ==========

// Elementos DOM
const medicalForm = document.getElementById('medical-form');
const profileSection = document.getElementById('perfil-gerado');
const profilesContainer = document.getElementById('profiles-container');
const printBtn = document.getElementById('print-btn');
const newProfileBtn = document.getElementById('new-profile-btn');
const exportProfileBtn = document.getElementById('export-profile-btn');
const medicalFormBtn = document.getElementById('medicalFormBtn');

// Elementos do perfil
const profileName = document.getElementById('profile-name');
const profilePhone = document.getElementById('profile-phone');
const profileBlood = document.getElementById('profile-blood');
const profileResponsible = document.getElementById('profile-responsible');
const profileAllergies = document.getElementById('profile-allergies');
const profileMedications = document.getElementById('profile-medications');
const profileConditions = document.getElementById('profile-conditions');
const qrcodeContainer = document.getElementById('qrcode');

// Modal de exportação
const exportModal = document.getElementById('exportModal');
const closeModal = document.querySelector('.close-modal');
const exportPdfBtn = document.getElementById('exportPdfBtn');
const exportJsonBtn = document.getElementById('exportJsonBtn');

let currentProfile = null;

// MODIFICADO: Gerar código único para pulseira
function generatePulseiraCode() {
    return 'LJ' + Math.random().toString(36).substr(2, 6).toUpperCase();
}

// MODIFICADO: Envio do formulário médico com código de pulseira
medicalForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const currentUser = getCurrentUser();
    if (!currentUser) {
        showAlert('main-alerts', 'Você precisa estar logado para cadastrar um perfil médico.', 'error');
        return;
    }
    
    // Coletar e validar dados
    const nome = document.getElementById('nome').value;
    const telefone = document.getElementById('telefone').value;
    const tipoSanguineo = document.getElementById('tipo-sanguineo').value;
    const responsavel = document.getElementById('responsavel').value;
    
    // Validações
    let isValid = true;
    
    // Limpar erros anteriores
    clearFormErrors(medicalForm);
    
    if (!nome.trim()) {
        document.getElementById('nomeError').textContent = 'Nome é obrigatório';
        document.getElementById('nomeError').style.display = 'block';
        document.getElementById('nome').classList.add('error');
        isValid = false;
    }
    
    if (!validatePhone(telefone)) {
        document.getElementById('telefoneError').textContent = 'Telefone inválido';
        document.getElementById('telefoneError').style.display = 'block';
        document.getElementById('telefone').classList.add('error');
        isValid = false;
    }
    
    if (!tipoSanguineo) {
        document.getElementById('tipoSanguineoError').textContent = 'Tipo sanguíneo é obrigatório';
        document.getElementById('tipoSanguineoError').style.display = 'block';
        document.getElementById('tipo-sanguineo').classList.add('error');
        isValid = false;
    }
    
    if (!responsavel.trim()) {
        document.getElementById('responsavelError').textContent = 'Responsável é obrigatório';
        document.getElementById('responsavelError').style.display = 'block';
        document.getElementById('responsavel').classList.add('error');
        isValid = false;
    }
    
    if (!isValid) return;
    
    setLoading(medicalFormBtn, true);
    
    // Simular processamento
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // MODIFICADO: Gerar código único para a pulseira
    const pulseiraCode = generatePulseiraCode();
    
    // Coletar dados do formulário
    const formData = {
        id: pulseiraCode, // ⭐ AGORA o ID é o código da pulseira!
        userId: currentUser.userCode,
        nome: nome,
        telefone: formatPhone(telefone),
        tipoSanguineo: tipoSanguineo,
        responsavel: responsavel,
        alergias: document.getElementById('alergias').value || 'Nenhuma alergia conhecida',
        medicamentos: document.getElementById('medicamentos').value || 'Nenhum medicamento em uso',
        condicoes: document.getElementById('condicoes').value || 'Nenhuma condição médica informada',
        dataCriacao: new Date().toLocaleDateString('pt-BR'),
        dataAtualizacao: new Date().toISOString(),
        pulseiraCode: pulseiraCode // ⭐ Código específico para pulseira
    };
    
    // Salvar perfil
    saveProfile(formData);
    
    // Exibir perfil gerado
    displayProfile(formData);
    
    // Rolar para a seção do perfil
    profileSection.scrollIntoView({ behavior: 'smooth' });
    
    // Limpar formulário
    medicalForm.reset();
    
    showAlert('main-alerts', `Perfil médico de ${formData.nome} criado com sucesso! Código da pulseira: ${pulseiraCode}`, 'success');
    setLoading(medicalFormBtn, false);
});

// MODIFICADO: Função para salvar perfil no localStorage
function saveProfile(profile) {
    let profiles = JSON.parse(localStorage.getItem('lacoSeguroProfiles')) || [];
    
    // Verificar se já existe perfil com mesmo código
    const existingIndex = profiles.findIndex(p => p.id === profile.id);
    if (existingIndex !== -1) {
        profiles[existingIndex] = profile; // Atualizar
    } else {
        profiles.push(profile); // Adicionar novo
    }
    
    localStorage.setItem('lacoSeguroProfiles', JSON.stringify(profiles));
    
    // Atualizar lista de perfis
    loadProfiles();
    
    // Atualizar dashboard
    if (typeof loadDashboard === 'function') {
        loadDashboard();
    }
}

// MODIFICADO: Função para carregar perfis salvos
function loadProfiles() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const allProfiles = JSON.parse(localStorage.getItem('lacoSeguroProfiles')) || [];
    const userProfiles = allProfiles.filter(profile => profile.userId === currentUser.userCode);
    
    profilesContainer.innerHTML = '';
    
    if (userProfiles.length === 0) {
        profilesContainer.innerHTML = `
            <div class="card" style="text-align: center; grid-column: 1 / -1;">
                <p>Nenhum perfil cadastrado ainda.</p>
                <p>Use o formulário acima para criar seu primeiro perfil médico.</p>
            </div>
        `;
        return;
    }
    
    userProfiles.forEach(profile => {
        const profileElement = document.createElement('div');
        profileElement.className = 'profile-item';
        profileElement.innerHTML = `
            <div class="profile-actions">
                <button class="profile-action-btn export-single" title="Exportar">
                    <i class="fas fa-download"></i>
                </button>
                <button class="profile-action-btn view-emergency" title="Ver como Emergência">
                    <i class="fas fa-first-aid"></i>
                </button>
            </div>
            <div class="profile-item-header">
                <div class="profile-item-name">${profile.nome}</div>
                <div class="profile-item-qr"><i class="fas fa-qrcode"></i></div>
            </div>
            <div class="profile-item-details">
                <p><strong>Código Pulseira:</strong> ${profile.pulseiraCode || profile.id}</p>
                <p><strong>Tipo Sanguíneo:</strong> ${profile.tipoSanguineo}</p>
                <p><strong>Responsável:</strong> ${profile.responsavel}</p>
                <p><strong>Cadastrado em:</strong> ${profile.dataCriacao}</p>
            </div>
        `;
        
        profileElement.addEventListener('click', () => {
            displayProfile(profile);
            profileSection.scrollIntoView({ behavior: 'smooth' });
        });
        
        // Botão de exportação individual
        const exportBtn = profileElement.querySelector('.export-single');
        exportBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            currentProfile = profile;
            exportModal.style.display = 'flex';
        });
        
        // ⭐ NOVO: Botão para visualizar como emergência
        const emergencyBtn = profileElement.querySelector('.view-emergency');
        emergencyBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const code = profile.pulseiraCode || profile.id;
            window.open(`emergencia.html?codigo=${code}`, '_blank');
        });
        
        profilesContainer.appendChild(profileElement);
    });
}

// MODIFICADO: Função para exibir perfil
function displayProfile(profile) {
    currentProfile = profile;
    
    // Preencher informações do perfil
    profileName.textContent = profile.nome;
    profilePhone.textContent = profile.telefone;
    profileBlood.textContent = profile.tipoSanguineo;
    profileResponsible.textContent = profile.responsavel;
    profileAllergies.textContent = profile.alergias;
    profileMedications.textContent = profile.medicamentos;
    profileConditions.textContent = profile.condicoes;
    
    // MODIFICADO: Gerar QR Code com link para emergência
    generateQRCode(profile);
    
    // Exibir seção do perfil
    profileSection.style.display = 'block';
    
    // Adicionar botão da pulseira
    setTimeout(addPulseiraButton, 100);
}

// MODIFICADO: Função para gerar QR Code
function generateQRCode(profile) {
    // Limpar QR Code anterior
    qrcodeContainer.innerHTML = '';
    
    // MODIFICADO: Criar URL da página de emergência com código
    const emergencyURL = `${window.location.origin}${window.location.pathname.replace('index.html', '')}emergencia.html?codigo=${profile.pulseiraCode || profile.id}`;
    
    const qr = qrcode(0, 'M');
    qr.addData(emergencyURL);
    qr.make();
    
    // Adicionar QR Code ao container
    qrcodeContainer.innerHTML = qr.createImgTag(5);
    
    // ⭐ NOVO: Adicionar link abaixo do QR Code
    const linkElement = document.createElement('p');
    linkElement.style.marginTop = '10px';
    linkElement.innerHTML = `<small><strong>Link de emergência:</strong><br>${emergencyURL}</small>`;
    qrcodeContainer.appendChild(linkElement);
}

// ⭐ NOVO: Função para gerar visualização da pulseira
function generatePulseiraView(profile) {
    const pulseiraCode = profile.pulseiraCode || profile.id;
    const emergencyURL = `${window.location.origin}${window.location.pathname.replace('index.html', '')}emergencia.html?codigo=${pulseiraCode}`;
    
    return `
        <div style="text-align: center; padding: 20px; background: linear-gradient(135deg, #2c7da0, #01497c); color: white; border-radius: 15px; margin: 20px 0;">
            <h3 style="margin-bottom: 15px;"><i class="fas fa-bracelet"></i> Pulseira Laço Seguro</h3>
            
            <div style="background: white; padding: 20px; border-radius: 10px; color: #333; margin: 15px 0;">
                <h4 style="color: #2c7da0; margin-bottom: 10px;">${profile.nome}</h4>
                <div style="font-size: 1.8rem; font-weight: bold; color: #01497c; margin: 15px 0;">
                    ${pulseiraCode}
                </div>
                <div id="pulseira-qrcode" style="margin: 15px 0;"></div>
                <p style="font-size: 0.9rem; color: #666;">
                    <i class="fas fa-info-circle"></i> Escaneie em caso de emergência
                </p>
            </div>
            
            <div style="margin-top: 15px; font-size: 0.8rem; opacity: 0.9;">
                <p><strong>Contato:</strong> ${profile.telefone}</p>
                <p><strong>Responsável:</strong> ${profile.responsavel}</p>
            </div>
        </div>
    `;
}

// ⭐ NOVO: Botão para visualizar pulseira
function addPulseiraButton() {
    const actions = document.querySelector('.actions');
    if (actions && !document.getElementById('pulseira-btn')) {
        const pulseiraBtn = document.createElement('button');
        pulseiraBtn.id = 'pulseira-btn';
        pulseiraBtn.className = 'btn btn-secondary';
        pulseiraBtn.innerHTML = '<i class="fas fa-bracelet"></i> Visualizar Pulseira';
        pulseiraBtn.addEventListener('click', showPulseiraModal);
        actions.appendChild(pulseiraBtn);
    }
}

// ⭐ NOVO: Modal da pulseira
function showPulseiraModal() {
    if (!currentProfile) return;
    
    const pulseiraCode = currentProfile.pulseiraCode || currentProfile.id;
    const emergencyURL = `${window.location.origin}${window.location.pathname.replace('index.html', '')}emergencia.html?codigo=${pulseiraCode}`;
    
    // Criar modal dinamicamente
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'flex';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 400px;">
            <div class="modal-header">
                <h3 class="modal-title"><i class="fas fa-bracelet"></i> Pulseira Digital</h3>
                <button class="close-modal" onclick="this.closest('.modal').remove()">&times;</button>
            </div>
            <div class="modal-body">
                <div style="text-align: center;">
                    <div style="background: linear-gradient(135deg, #2c7da0, #01497c); color: white; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
                        <h4 style="margin-bottom: 10px;">${currentProfile.nome}</h4>
                        <div style="font-size: 1.5rem; font-weight: bold; background: white; color: #01497c; padding: 10px; border-radius: 5px; margin: 10px 0;">
                            ${pulseiraCode}
                        </div>
                    </div>
                    
                    <div id="modal-qrcode" style="margin: 15px 0;"></div>
                    
                    <div style="background: #e9f5f9; padding: 15px; border-radius: 8px; margin: 15px 0;">
                        <p style="margin: 0; font-size: 0.9rem;">
                            <strong>Como usar:</strong><br>
                            1. Este código deve estar na pulseira física<br>
                            2. Em emergências, escaneie o QR Code<br>
                            3. Ou acesse: emergencia.html?codigo=${pulseiraCode}
                        </p>
                    </div>
                    
                    <button class="btn btn-secondary" onclick="window.open('${emergencyURL}', '_blank')">
                        <i class="fas fa-external-link-alt"></i> Testar Página de Emergência
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Gerar QR Code no modal
    setTimeout(() => {
        const qrContainer = document.getElementById('modal-qrcode');
        if (qrContainer) {
            const qr = qrcode(0, 'M');
            qr.addData(emergencyURL);
            qr.make();
            qrContainer.innerHTML = qr.createImgTag(4);
        }
    }, 100);
    
    // Fechar modal ao clicar fora
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// Botão de impressão
printBtn.addEventListener('click', function() {
    window.print();
});

// Botão para novo cadastro
newProfileBtn.addEventListener('click', function() {
    profileSection.style.display = 'none';
    document.getElementById('cadastro').scrollIntoView({ behavior: 'smooth' });
});

// Botão de exportação
exportProfileBtn.addEventListener('click', function() {
    if (currentProfile) {
        exportModal.style.display = 'flex';
    }
});

// Fechar modal
closeModal.addEventListener('click', function() {
    exportModal.style.display = 'none';
});

// Exportar para PDF
exportPdfBtn.addEventListener('click', function() {
    if (currentProfile) {
        // Simular exportação PDF
        showAlert('main-alerts', `Exportando perfil de ${currentProfile.nome} para PDF...`, 'success');
        exportModal.style.display = 'none';
        
        // Em um sistema real, geraria um PDF
        setTimeout(() => {
            showAlert('main-alerts', `PDF do perfil ${currentProfile.nome} gerado com sucesso!`, 'success');
        }, 2000);
    }
});

// Exportar para JSON
exportJsonBtn.addEventListener('click', function() {
    if (currentProfile) {
        // Criar e baixar arquivo JSON
        const dataStr = JSON.stringify(currentProfile, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `perfil-${currentProfile.nome}-${Date.now()}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        showAlert('main-alerts', `Perfil ${currentProfile.nome} exportado como JSON!`, 'success');
        exportModal.style.display = 'none';
    }
});

// Fechar modal ao clicar fora
window.addEventListener('click', function(e) {
    if (e.target === exportModal) {
        exportModal.style.display = 'none';
    }
});