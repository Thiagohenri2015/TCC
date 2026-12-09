let tipoUsuarioParaExcluir = null;

document.addEventListener("DOMContentLoaded", () => {
  const token = getToken();
  if (!token) {
    alert("Sessão expirada. Faça login novamente.");
    window.location.href = "login.html";
    return;
  }
  carregarTiposUsuario();
});

function voltarParaMenu() {
  window.location.href = "menu.html";
}

function getToken() {
  return localStorage.getItem("token");
}

async function carregarTiposUsuario() {
  try {
    const response = await fetch("http://localhost:80/tipos-usuarios", {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });

    if (response.status === 401 || response.status === 403) {
      alert("Sessão inválida ou expirada. Faça login novamente.");
      window.location.href = "login.html";
      return;
    }

    const data = await response.json();
    if (data.status) {
      preencherTabelaTiposUsuario(data.tiposUsuarios);
    } else {
      alert("Erro: " + data.msg);
    }
  } catch (error) {
    console.error("Erro:", error);
    alert("Erro ao carregar tipos de usuário");
  }
}

function preencherTabelaTiposUsuario(tiposUsuario) {
  const tabela = document.getElementById("tabelaTiposUsuario");
  tabela.innerHTML = "";
  if (tiposUsuario && tiposUsuario.length > 0) {
    tiposUsuario.forEach((tipo) => {
      const linha = document.createElement("tr");
      linha.innerHTML = `
            <td>${tipo.idtblTipoUsuarios}</td>
            <td>${tipo.strDescricao}</td>
            <td>
              <button class="btn btn-primary btn-sm" onclick="editarTipoUsuario(${tipo.idtblTipoUsuarios})">
                <i class="fas fa-edit"></i>
              </button>
              <button class="btn btn-danger btn-sm" onclick="confirmarExclusao(${tipo.idtblTipoUsuarios})">
                <i class="fas fa-trash"></i>
              </button>
            </td>
          `;
      tabela.appendChild(linha);
    });
  } else {
    tabela.innerHTML =
      '<tr><td colspan="3" class="text-center">Nenhum tipo de usuário encontrado</td></tr>';
  }
}

function abrirModalNovoTipoUsuario() {
  document.getElementById("modalTipoUsuarioLabel").textContent =
    "Novo Tipo de Usuário";
  document.getElementById("idTipoUsuario").value = "";
  document.getElementById("nomeTipoUsuario").value = "";
  new bootstrap.Modal(document.getElementById("modalTipoUsuario")).show();
}

async function editarTipoUsuario(id) {
  try {
    const response = await fetch(`http://localhost:80/tipos-usuarios/${id}`, {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });

    if (response.status === 401 || response.status === 403) {
      alert("Sessão inválida ou expirada. Faça login novamente.");
      window.location.href = "login.html";
      return;
    }

    const data = await response.json();
    if (data.status && data.tipoUsuario) {
      const tipo = data.tipoUsuario[0];
      document.getElementById("modalTipoUsuarioLabel").textContent =
        "Editar Tipo de Usuário";
      document.getElementById("idTipoUsuario").value = tipo.idtblTipoUsuarios;
      document.getElementById("nomeTipoUsuario").value = tipo.strDescricao;
      new bootstrap.Modal(document.getElementById("modalTipoUsuario")).show();
    } else {
      alert("Tipo de usuário não encontrado");
    }
  } catch (error) {
    console.error("Erro:", error);
    alert("Erro ao carregar tipo de usuário");
  }
}

async function salvarTipoUsuario() {
  const id = document.getElementById("idTipoUsuario").value;
  const descricao = document.getElementById("nomeTipoUsuario").value.trim();

  if (!descricao) {
    alert("Preencha a descrição");
    return;
  }

  const tipoUsuario = {
    tipoUsuario: {
      nomeTipoUsuario: descricao,
    },
  };

  let url = "http://localhost:80/tipos-usuarios";
  let method = "POST";

  if (id) {
    url += `/${id}`;
    method = "PUT";
  }

  try {
    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify(tipoUsuario),
    });

    if (response.status === 401 || response.status === 403) {
      alert("Sessão inválida ou expirada. Faça login novamente.");
      window.location.href = "login.html";
      return;
    }

    const data = await response.json();
    if (data.status) {
      alert(data.msg);
      const modal = bootstrap.Modal.getInstance(
        document.getElementById("modalTipoUsuario"),
      );
      modal.hide();
      carregarTiposUsuario();
    } else {
      alert("Erro: " + data.msg);
    }
  } catch (error) {
    console.error("Erro:", error);
    console.log("Enviando para backend:", corpoRequisicao);
    alert("Erro ao salvar tipo de usuário");
  }
}

function confirmarExclusao(id) {
  tipoUsuarioParaExcluir = id;
  new bootstrap.Modal(document.getElementById("modalConfirmacao")).show();
}

document
  .getElementById("btnConfirmarExclusao")
  .addEventListener("click", async () => {
    if (!tipoUsuarioParaExcluir) return;

    try {
      const response = await fetch(
        `http://localhost:80/tipos-usuarios/${tipoUsuarioParaExcluir}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
        },
      );

      if (response.status === 401 || response.status === 403) {
        alert("Sessão inválida ou expirada. Faça login novamente.");
        window.location.href = "login.html";
        return;
      }

      const data = await response.json();
      if (data.status) {
        alert(data.msg);
        carregarTiposUsuario();
        new bootstrap.Modal(document.getElementById("modalConfirmacao")).hide();
        tipoUsuarioParaExcluir = null;
      } else {
        alert("Erro: " + data.msg);
      }
    } catch (error) {
      console.error("Erro:", error);
      alert("Erro ao excluir tipo de usuário");
    }
  });
