let operacoes = [];
let itens = [];
let usuarios = [];
let paginaAtual = 1;
const itensPorPagina = 10;

// Mostrar loading
function showLoading() {
  document.querySelector(".loading").style.display = "flex";
}

// Esconder loading
function hideLoading() {
  document.querySelector(".loading").style.display = "none";
}

// Função para exibir mensagem de erro
function showError(message) {
  alert("Erro: " + message);
}

function voltar() {
  window.location.href = "menu.html";
}

// Função para buscar todas as operações
async function carregarOperacoes() {
  showLoading();
  try {
    const response = await fetch("/operacoes");
    const data = await response.json();

    if (data.status && data.operacoes) {
      operacoes = data.operacoes;
      renderizarTabela();
      renderizarPaginacao();
    } else {
      showError(data.msg || "Erro ao carregar operações");
    }
  } catch (error) {
    console.error("Erro ao carregar operações:", error);
    showError("Erro ao conectar com o servidor");
  } finally {
    hideLoading();
  }
}

// Função para buscar todos os itens
async function carregarItens() {
  try {
    const response = await fetch("/itens");
    const data = await response.json();

    if (data.status && data.itens) {
      itens = data.itens;
      const select = document.getElementById("inputItem");
      select.innerHTML = "";

      itens.forEach((item) => {
        const option = document.createElement("option");
        option.value = item.idtblItens;
        option.textContent = item.strNome;
        select.appendChild(option);
      });
    }
  } catch (error) {
    console.error("Erro ao carregar itens:", error);
  }
}

// Função para buscar todos os usuários
async function carregarUsuarios() {
  try {
    const response = await fetch("/usuarios");
    const data = await response.json();

    if (data.status && data.usuarios) {
      usuarios = data.usuarios;
      const select = document.getElementById("inputUsuario");
      select.innerHTML = "";

      usuarios.forEach((usuario) => {
        const option = document.createElement("option");
        option.value = usuario.idTblUsuario;
        option.textContent = usuario.strNome;
        select.appendChild(option);
      });
    }
  } catch (error) {
    console.error("Erro ao carregar usuários:", error);
  }
}

function renderizarTabela() {
  const tbody = document.getElementById("tabelaOperacoes");
  tbody.innerHTML = "";

  const inicio = (paginaAtual - 1) * itensPorPagina;
  const fim = inicio + itensPorPagina;
  const operacoesPagina = operacoes.slice(inicio, fim);

  operacoesPagina.forEach((op) => {
    const tr = document.createElement("tr");

    // Encontrar item correspondente
    const item = itens.find(
      (i) => i.idtblItens === op.tblItens_idtblItens) || {
      strNome: "Desconhecido",
    };
    // Encontrar usuário correspondente
    const usuario = usuarios.find(
      (u) => u.idTblUsuario === op.tblUsuarios_idTblUsuario,
    ) || { strNome: "Desconhecido" };
    tr.innerHTML = `
          <td>${item.strNome}</td>
          <td>${usuario.strNome}</td>
          <td>${op.strCodigoEvento}</td>
          <td>${new Date(op.datDataOperacao).toLocaleString()}</td>
        `;
    tbody.appendChild(tr);
  });
}

function renderizarPaginacao() {
  const ul = document.getElementById("paginacao");
  ul.innerHTML = "";

  const totalPaginas = Math.ceil(operacoes.length / itensPorPagina);

  for (let i = 1; i <= totalPaginas; i++) {
    const li = document.createElement("li");
    li.className = `page-item ${i === paginaAtual ? "active" : ""}`;
    li.innerHTML = `<a class="page-link" href="javascript:mudarPagina(${i})">${i}</a>`;
    ul.appendChild(li);
  }
}

function mudarPagina(pagina) {
  paginaAtual = pagina;
  renderizarTabela();
  renderizarPaginacao();
}

function abrirModalCriar() {
  const modal = new bootstrap.Modal(document.getElementById("modalCriar"));
  modal.show();
}

async function salvarOperacao(event) {
  event.preventDefault();
  showLoading();

  const tipoOperacao = document.getElementById("inputTipo").value;
  const itemId = document.getElementById("inputItem").value;
  const usuarioId = document.getElementById("inputUsuario").value;
  const operacaoData = {
    operacao: {
      item: { idItem: parseInt(itemId) },
      usuario: { idUsuario: parseInt(usuarioId) },
      codigoEvento: tipoOperacao,
    },
  };

  try {
    const response = await fetch("/operacoes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(operacaoData),
    });

    const data = await response.json();

    if (data.status) {
      // Fechar modal e recarregar dados
      const modal = bootstrap.Modal.getInstance(
        document.getElementById("modalCriar"),
      );
      modal.hide();
      await carregarOperacoes();
    } else {
      showError(data.msg || "Erro ao registrar operação");
    }
  } catch (error) {
    console.error("Erro ao salvar operação:", error);
    showError("Erro ao conectar com o servidor");
  } finally {
    hideLoading();
  }
}

// Carregar dados quando a página é carregada
document.addEventListener("DOMContentLoaded", async () => {
  await carregarItens();
  await carregarUsuarios();
  await carregarOperacoes();
});
