// Variáveis globais
let modoEdicao = false;
let usuarioAtual = null;
let usuarioParaExcluir = null;
let todosUsuarios = [];
let usuariosFiltrados = [];
let paginaAtual = 1;
const itensPorPagina = 10;
const modalConfirmacao = new bootstrap.Modal(
  document.getElementById("confirmacaoExclusao"),
);

// Função para voltar ao menu principal
function voltarAoMenu() {
  window.location.href = "menu.html";
}

// Função para carregar tipos de usuário
async function carregarTiposDeUsuario() {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch("http://localhost:80/tipos-usuarios", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();
    const tiposUsuarios = data.tiposUsuarios;

    if (!response.ok || !Array.isArray(tiposUsuarios)) {
      console.error("Erro ao carregar tipos de usuário:", data);
      return;
    }

    const select = document.getElementById("tipoUsuario");
    select.innerHTML = '<option value="">Selecione</option>';

    tiposUsuarios.forEach((tipo) => {
      const option = document.createElement("option");
      option.value = tipo.idtblTipoUsuarios;
      option.textContent = tipo.strDescricao;
      select.appendChild(option);
    });
  } catch (err) {
    console.error("Erro ao carregar tipos:", err);
    alert("Erro ao conectar com o servidor ao buscar tipos de usuário.");
  }
}

// Função para carregar usuários na tabela
async function carregarUsuarios() {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch("http://localhost:80/usuarios", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok || !Array.isArray(data.usuarios)) {
      console.error("Erro ao carregar usuários:", data);
      return;
    }

    todosUsuarios = data.usuarios;
    usuariosFiltrados = [...todosUsuarios];
    paginaAtual = 1;
    atualizarTabela();
    atualizarPaginacao();
  } catch (err) {
    console.error("Erro ao carregar usuários:", err);
    alert("Erro ao conectar com o servidor ao buscar usuários.");
  }
}

// Função para filtrar usuários pelo nome
function filtrarUsuarios(termo) {
  if (!termo) {
    usuariosFiltrados = [...todosUsuarios];
  } else {
    const termoLower = termo.toLowerCase();
    usuariosFiltrados = todosUsuarios.filter((usuario) =>
      usuario.strNome.toLowerCase().includes(termoLower),
    );
  }
  paginaAtual = 1;
  atualizarTabela();
  atualizarPaginacao();
}

// Função para atualizar a tabela com os usuários filtrados e paginados
function atualizarTabela() {
  const tabela = document.getElementById("tabelaUsuarios");
  tabela.innerHTML = "";

  if (usuariosFiltrados.length === 0) {
    tabela.innerHTML =
      '<tr><td colspan="6" class="text-center">Nenhum usuário encontrado</td></tr>';
    return;
  }

  // Calcular índices para paginação
  const inicio = (paginaAtual - 1) * itensPorPagina;
  const fim = inicio + itensPorPagina;
  const usuariosPagina = usuariosFiltrados.slice(inicio, fim);

  // Mapear tipos de usuário para fácil acesso
  const tiposMap = {};
  const selectTipos = document.getElementById("tipoUsuario");
  Array.from(selectTipos.options).forEach((option) => {
    if (option.value) {
      tiposMap[option.value] = option.text;
    }
  });

  usuariosPagina.forEach((usuario) => {
    const row = document.createElement("tr");

    row.innerHTML = `
        <td>${usuario.idTblUsuario}</td>
        <td>${usuario.strNome}</td>
        <td>${usuario.strEmail}</td>
        <td>${usuario.strCPF || "Não informado"}</td>
        <td>${tiposMap[usuario.tblTipoUsuarios_idtblTipoUsuarios] || "Desconhecido"}</td>
        <td class="actions-column">
          <button class="btn btn-sm btn-primary btn-editar" data-id="${usuario.idTblUsuario}">
            <i class="bi bi-pencil"></i> Editar
          </button>
          <button class="btn btn-sm btn-danger btn-excluir" data-id="${usuario.idTblUsuario}">
            <i class="bi bi-trash"></i> Excluir
          </button>
        </td>
      `;

    tabela.appendChild(row);
  });

  // Adicionar event listeners aos botões
  document.querySelectorAll(".btn-editar").forEach((btn) => {
    btn.addEventListener("click", () => editarUsuario(btn.dataset.id));
  });

  document.querySelectorAll(".btn-excluir").forEach((btn) => {
    btn.addEventListener("click", () => confirmarExclusao(btn.dataset.id));
  });
}

// Função para atualizar a paginação
function atualizarPaginacao() {
  const totalPaginas = Math.ceil(usuariosFiltrados.length / itensPorPagina);
  const paginacao = document.getElementById("paginacao");
  paginacao.innerHTML = "";

  if (totalPaginas <= 1) return;

  // Botão Anterior
  const liAnterior = document.createElement("li");
  liAnterior.className = `page-item ${paginaAtual === 1 ? "disabled" : ""}`;
  liAnterior.innerHTML = `<a class="page-link" href="#" aria-label="Previous" id="paginaAnterior">
      <span aria-hidden="true">&laquo;</span>
    </a>`;
  paginacao.appendChild(liAnterior);

  // Números das páginas
  for (let i = 1; i <= totalPaginas; i++) {
    const li = document.createElement("li");
    li.className = `page-item ${paginaAtual === i ? "active" : ""}`;
    li.innerHTML = `<a class="page-link" href="#" data-pagina="${i}">${i}</a>`;
    paginacao.appendChild(li);
  }

  // Botão Próximo
  const liProximo = document.createElement("li");
  liProximo.className = `page-item ${paginaAtual === totalPaginas ? "disabled" : ""}`;
  liProximo.innerHTML = `<a class="page-link" href="#" aria-label="Next" id="paginaProxima">
      <span aria-hidden="true">&raquo;</span>
    </a>`;
  paginacao.appendChild(liProximo);

  // Adicionar event listeners
  document.querySelectorAll("[data-pagina]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      paginaAtual = parseInt(link.dataset.pagina);
      atualizarTabela();
      atualizarPaginacao();
    });
  });

  document.getElementById("paginaAnterior").addEventListener("click", (e) => {
    e.preventDefault();
    if (paginaAtual > 1) {
      paginaAtual--;
      atualizarTabela();
      atualizarPaginacao();
    }
  });

  document.getElementById("paginaProxima").addEventListener("click", (e) => {
    e.preventDefault();
    if (paginaAtual < totalPaginas) {
      paginaAtual++;
      atualizarTabela();
      atualizarPaginacao();
    }
  });
}

// Função para carregar dados de um usuário específico
async function carregarUsuario(idUsuario) {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`http://localhost:80/usuarios/${idUsuario}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok || !data.usuario) {
      console.error("Erro ao carregar usuário:", data);
      return null;
    }

    return data.usuario;
  } catch (err) {
    console.error("Erro ao carregar usuário:", err);
    alert("Erro ao conectar com o servidor ao buscar usuário.");
    return null;
  }
}

// Função para editar usuário
async function editarUsuario(idUsuario) {
  const usuario = await carregarUsuario(idUsuario);
  if (usuario) {
    usuarioAtual = usuario;
    modoEdicao = true;
    preencherFormulario(usuario);
    atualizarUI();

    // Rolagem suave para o formulário
    document
      .querySelector(".form-container")
      .scrollIntoView({ behavior: "smooth" });
  }
}

// Função para confirmar exclusão
function confirmarExclusao(idUsuario) {
  usuarioParaExcluir = idUsuario;
  modalConfirmacao.show();
}

// Função para excluir usuário
async function excluirUsuario(idUsuario) {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`http://localhost:80/usuarios/${idUsuario}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();

    if (response.ok && result.status !== false) {
      alert("Usuário excluído com sucesso!");
      await carregarUsuarios();

      // Se estava editando o usuário excluído, limpa o formulário
      if (
        modoEdicao &&
        usuarioAtual &&
        usuarioAtual.idTblUsuario == idUsuario
      ) {
        limparFormulario();
      }
    } else {
      alert(result.msg || "Erro ao excluir o usuário.");
    }
  } catch (err) {
    console.error("Erro ao excluir usuário:", err);
    alert("Erro ao conectar com o servidor.");
  }
}

// Função para preencher o formulário com dados do usuário
function preencherFormulario(usuario) {
  document.getElementById("idUsuario").value = usuario.idTblUsuario;
  document.getElementById("nomeUsuario").value = usuario.strNome;
  document.getElementById("email").value = usuario.strEmail;
  document.getElementById("cpf").value = usuario.strCPF || "";
  document.getElementById("tipoUsuario").value =
    usuario.TblTipoUsuarios_idtblTipoUsuarios;

  // Senha não é preenchida por questões de segurança
  document.getElementById("senha").value = "";
  document.getElementById("senha").required = false;
}

// Função para limpar o formulário
function limparFormulario() {
  document.getElementById("formUsuario").reset();
  document.getElementById("idUsuario").value = "";
  document.getElementById("senha").required = true;
  modoEdicao = false;
  usuarioAtual = null;
  atualizarUI();
}

// Função para atualizar a UI conforme o modo (edição/criação)
function atualizarUI() {
  const titulo = document.getElementById("tituloFormulario");
  const btnSubmit = document.getElementById("btnSubmit");
  const btnCancelar = document.getElementById("btnCancelar");

  if (modoEdicao) {
    titulo.textContent = "Editar Usuário";
    btnSubmit.textContent = "Atualizar Usuário";
    btnCancelar.style.display = "block";
  } else {
    titulo.textContent = "Criar Novo Usuário";
    btnSubmit.textContent = "Criar Usuário";
    btnCancelar.style.display = "none";
  }
}

// Event listener para o formulário
document
  .getElementById("formUsuario")
  .addEventListener("submit", async function (event) {
    event.preventDefault();

    const token = localStorage.getItem("token");
    const idUsuario = document.getElementById("idUsuario").value;
    const nome = document.getElementById("nomeUsuario").value;
    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;
    const cpf = document.getElementById("cpf").value;
    const tipoUsuarioId = document.getElementById("tipoUsuario").value;

    // Validação básica no cliente
    if (nome.length < 3) {
      alert("O nome deve ter pelo menos 3 caracteres");
      return;
    }

    if (!/^\d{11}$/.test(cpf)) {
      alert("CPF deve conter exatamente 11 dígitos");
      return;
    }

    // Preparar payload no formato esperado pelo backend
    const payload = {
      usuario: {
        nomeUsuario: nome,
        email: email,
        cpf: cpf,
        senha: senha,
        tipoUsuario: {
          idtblTipoUsuarios: parseInt(tipoUsuarioId),
        },
      },
    };

    try {
      let url = "http://localhost:80/usuarios";
      let method = "POST";

      if (modoEdicao && idUsuario) {
        console.log("uriel:" + JSON.stringify(payload));
        url += `/${idUsuario}`;
        method = "PUT";
      }

      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok && result.status !== false) {
        alert(
          modoEdicao
            ? "Usuário atualizado com sucesso!"
            : "Usuário criado com sucesso!",
        );
        limparFormulario();
        await carregarUsuarios();
      } else {
        alert(
          result.msg ||
            (modoEdicao
              ? "Erro ao atualizar usuário."
              : "Erro ao criar usuário."),
        );
      }
    } catch (err) {
      console.error("Erro ao enviar formulário:", err);
      alert("Erro ao conectar com o servidor.");
    }
  });

// Event listener para o botão de cancelar
document.getElementById("btnCancelar").addEventListener("click", function () {
  limparFormulario();
});

// Event listener para o botão de confirmar exclusão
document
  .getElementById("btnConfirmarExclusao")
  .addEventListener("click", function () {
    if (usuarioParaExcluir) {
      excluirUsuario(usuarioParaExcluir);
      modalConfirmacao.hide();
      usuarioParaExcluir = null;
    }
  });

// Event listener para o botão de busca
document.getElementById("btnBuscar").addEventListener("click", function () {
  const termo = document.getElementById("inputBusca").value.trim();
  filtrarUsuarios(termo);
});

// Event listener para limpar busca
document
  .getElementById("btnLimparBusca")
  .addEventListener("click", function () {
    document.getElementById("inputBusca").value = "";
    filtrarUsuarios("");
  });

// Event listener para buscar ao pressionar Enter
document.getElementById("inputBusca").addEventListener("keyup", function (e) {
  if (e.key === "Enter") {
    const termo = this.value.trim();
    filtrarUsuarios(termo);
  }
});

// Event listener para o botão Voltar
document.getElementById("btnVoltar").addEventListener("click", voltarAoMenu);

// Executa as funções ao carregar a página
window.addEventListener("DOMContentLoaded", function () {
  carregarTiposDeUsuario();
  carregarUsuarios();
});
