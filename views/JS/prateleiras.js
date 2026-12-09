let linhaEditando = null;
let prateleiraEditando = null;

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

// Função para buscar todas as prateleiras
async function carregarPrateleiras() {
  showLoading();
  try {
    const response = await fetch("/prateleiras");
    const data = await response.json();

    if (data.status && data.prateleiras) {
      const tbody = document.getElementById("tabelaPrateleiras");
      tbody.innerHTML = "";

      data.prateleiras.forEach((p) => {
        const linha = document.createElement("tr");
        linha.setAttribute("data-id", p.idTblPrateleiras);
        linha.innerHTML = `
            <td>${p.idtblPrateleiras}</td>
            <td>${p.strDescricao}</td>
            <td>${p.intQuadra}</td>
            <td>${p.intLote}</td>
            <td>
            <button class="btn btn-sm btn-warning me-1" onclick="abrirModalEditar(this)">Editar</button>
            <button class="btn btn-sm btn-danger" onclick="excluirPrateleira(this)">Excluir</button>
            </td>
        `;
        tbody.appendChild(linha);
      });
    } else {
      showError(data.msg || "Erro ao carregar prateleiras");
    }
  } catch (error) {
    console.error("Erro ao carregar prateleiras:", error);
    showError("Erro ao conectar com o servidor");
  } finally {
    hideLoading();
  }
}

function voltar() {
  window.location.href = "menu.html";
}

function filtrarTabela() {
  const filtro = document.getElementById("filtroNome").value.toLowerCase();
  const linhas = document.querySelectorAll("#tabelaPrateleiras tr");
  linhas.forEach((linha) => {
    const descricao = linha.querySelector("td").textContent.toLowerCase();
    linha.style.display = descricao.includes(filtro) ? "" : "none";
  });
}

function abrirModalCriar() {
  linhaEditando = null;
  prateleiraEditando = null;
  document.getElementById("inputId").value = "";
  document.getElementById("inputDescricao").value = "";
  document.getElementById("inputQuadra").value = "";
  document.getElementById("inputLote").value = "";
  document.getElementById("modalCriarLabel").textContent = "Criar Prateleira";
  const modal = new bootstrap.Modal(document.getElementById("modalCriar"));
  modal.show();
}

function abrirModalEditar(botaoEditar) {
  const linha = botaoEditar.closest("tr");
  const id = linha.cells[0].textContent; //linha.getAttribute('data-id');
  const descricao = linha.cells[1].textContent;
  const quadra = linha.cells[2].textContent;
  const lote = linha.cells[3].textContent;

  document.getElementById("inputId").value = id;
  document.getElementById("inputDescricao").value = descricao;
  document.getElementById("inputQuadra").value = quadra;
  document.getElementById("inputLote").value = lote;

  document.getElementById("modalCriarLabel").textContent = "Editar Prateleira";
  linhaEditando = linha;
  prateleiraEditando = { id, descricao, quadra, lote };

  const modal = new bootstrap.Modal(document.getElementById("modalCriar"));
  modal.show();
}

async function salvarPrateleira(event) {
  event.preventDefault();
  showLoading();

  const id = document.getElementById("inputId").value;
  const descricao = document.getElementById("inputDescricao").value;
  const quadra = document.getElementById("inputQuadra").value;
  const lote = document.getElementById("inputLote").value;

  const prateleiraData = {
    prateleira: {
      ID: parseInt(id),
      strDescricao: descricao,
      intQuadra: parseInt(quadra),
      intLote: parseInt(lote),
    },
  };

  try {
    let response;
    if (id) {
      // Edição
      response = await fetch(`/prateleiras/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(prateleiraData),
      });
    } else {
      // Criação
      response = await fetch("/prateleiras", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(prateleiraData),
      });
    }

    const data = await response.json();

    if (data.status) {
      carregarPrateleiras();
      const modal = bootstrap.Modal.getInstance(
        document.getElementById("modalCriar"),
      );
      modal.hide();
    } else {
      showError(data.msg || "Erro ao salvar prateleira");
    }
  } catch (error) {
    console.error("Erro ao salvar prateleira:", error);
    showError("Erro ao conectar com o servidor");
  } finally {
    hideLoading();
  }
}

async function excluirPrateleira(botaoExcluir) {
  if (!confirm("Tem certeza que deseja excluir esta prateleira?")) {
    return;
  }

  const linha = botaoExcluir.closest("tr");
  const id = linha.cells[0].textContent;
  console.log("Excluindo prateleira com ID:", id);
  showLoading();
  try {
    const response = await fetch(`/prateleiras/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    const data = await response.json();

    if (data.status) {
      carregarPrateleiras();
    } else {
      showError(data.msg || "Erro ao excluir prateleira");
    }
  } catch (error) {
    console.error("Erro ao excluir prateleira:", error);
    showError("Erro ao conectar com o servidor");
  } finally {
    hideLoading();
  }
}

// Carrega as prateleiras quando a página é carregada
document.addEventListener("DOMContentLoaded", carregarPrateleiras);
