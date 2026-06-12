const modal = document.getElementById('modal-funcionario');
const form = document.getElementById('form-funcionario');
const tabela = document.getElementById('tabela-funcionarios');
const modalTitle = document.querySelector('.modal-header h2');

// Variável para controlar se estamos editando (-1 significa "Novo")
let editIndex = -1;

// Lista de Funcionários persistida
let listaFuncionarios = JSON.parse(localStorage.getItem('funcionarios')) || [];

function abrirModal(index = -1) {
    editIndex = index;
    modal.style.display = 'flex';

    if (index === -1) {
        modalTitle.textContent = "Novo Usuário";
        form.reset();
    } else {
        modalTitle.textContent = "Editar Usuário";
        preencherModal(index);
    }
}

function fecharModal() {
    modal.style.display = 'none';
    form.reset();
    editIndex = -1;
}

// Preenche os campos para edição
function preencherModal(index) {
    const func = listaFuncionarios[index];
    document.getElementById('modal-nome').value = func.nome;
    document.getElementById('modal-cpf').value = func.cpf;
    document.getElementById('modal-tel').value = func.tel;
    document.getElementById('modal-nascimento').value = func.nascimento;
    document.getElementById('modal-tipo').value = func.tipo;
    document.getElementById('modal-email').value = func.usuario || '';
    document.getElementById('modal-senha').value = func.senha || '';
}

// Salvar (Criação ou Edição)
form.addEventListener('submit', (e) => {
    e.preventDefault();

    const dadosFunc = {
        nome: document.getElementById('modal-nome').value,
        cpf: document.getElementById('modal-cpf').value,
        tel: document.getElementById('modal-tel').value,
        nascimento: document.getElementById('modal-nascimento').value,
        tipo: document.getElementById('modal-tipo').value,
        usuario: document.getElementById('modal-email').value,
        senha: document.getElementById('modal-senha').value
    };

    if (editIndex === -1) {
        // Create
        listaFuncionarios.push(dadosFunc);
    } else {
        // Update
        listaFuncionarios[editIndex] = dadosFunc;
    }

    localStorage.setItem('funcionarios', JSON.stringify(listaFuncionarios));
    renderizarTabela();
    fecharModal();
});

function renderizarTabela() {
    tabela.innerHTML = '';
    listaFuncionarios.forEach((func, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${func.nome}</td>
            <td>${func.cpf}</td>
            <td>${func.tel}</td>
            <td><span class="badge ${func.tipo === 'Gerente' ? 'badge-purple' : 'badge-blue'}">${func.tipo}</span></td>
            <td class="actions text-right">
                <button class="btn-icon edit" title="Editar" onclick="abrirModal(${index})">
                    <i class="fa-solid fa-pencil"></i>
                </button>
                <button class="btn-icon delete" title="Excluir" onclick="excluirFuncionario(${index})">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;
        tabela.appendChild(tr);
    });
}

function excluirFuncionario(index) {
    if (confirm("Deseja realmente excluir este funcionário?")) {
        listaFuncionarios.splice(index, 1);
        localStorage.setItem('funcionarios', JSON.stringify(listaFuncionarios));
        renderizarTabela();
    }
}

// Funções de Máscara (Mantenha as que já criamos)
function mascaraCPF(i) { /* ... */ }
function mascaraTelefone(i) { /* ... */ }

renderizarTabela();


function exportarPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Título do Documento
    doc.setFontSize(18);
    doc.text("Relatório de Usuários - PontoSync", 14, 20);
    
    // Data da exportação
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Gerado em: ${new Date().toLocaleDateString()} às ${new Date().toLocaleTimeString()}`, 14, 28);

    // Gerando a tabela
    // Substitua 'minhaTabela' pelo ID ou classe da sua tabela
    doc.autoTable({
        startY: 35,
        head: [['NOME', 'EMAIL', 'CPF', 'TELEFONE', 'TIPO']],
        body: Array.from(document.querySelectorAll("table tbody tr")).map(tr => {
            return Array.from(tr.cells).slice(0, 5).map(cell => cell.innerText);
        }),
        headStyles: { fillColor: [37, 99, 235] }, // Cor azul do seu projeto (#2563eb)
        theme: 'striped'
    });

    // Salva o arquivo
    doc.save("usuarios_pontosync.pdf");
}