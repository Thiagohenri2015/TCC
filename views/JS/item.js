// Mapeamento de tamanhos para exibição
const tamanhosMap = {
  1: "P",
  2: "M",
  3: "G",
  4: "GG",
};

let itens = [],
  prateleiras = [],
  paginaAtual = 1,
  porPagina = 10;

function voltar() {
  window.location.href = "menu.html";
}

function limparCampos() {
  document.getElementById("inputIdItem").value = "";
  document.getElementById("inputNome").value = "";
  document.getElementById("inputTamanho").value = "1";
  document.getElementById("inputCodigo").value = "";
  document.getElementById("inputQuantidade").value = "";
  document.getElementById("inputPrateleira").value = "";
}

async function carregarPrateleiras() {
  try {
    const resp = await fetch("/prateleiras");
    const data = await resp.json();
    if (data.status && data.prateleiras) {
      prateleiras = data.prateleiras;
      const select = document.getElementById("inputPrateleira");
      select.innerHTML = "";

      // Ordena as prateleiras por descrição
      prateleiras.sort((a, b) => a.strDescricao.localeCompare(b.strDescricao));

      prateleiras.forEach((p) => {
        const option = document.createElement("option");
        option.value = p.idtblPrateleiras;
        option.textContent = `${p.strDescricao} (Q: ${p.intQuadra}, L: ${p.intLote})`;
        select.appendChild(option);
      });
    } else {
      console.error("Erro ao carregar prateleiras:", data.msg);
    }
  } catch (e) {
    console.error("Erro ao carregar prateleiras:", e);
  }
}

async function carregarItens() {
  try {
    const resp = await fetch("/itens");
    const data = await resp.json();
    if (data.status) {
      itens = data.itens;
      paginaAtual = 1;
      renderTabela();
      renderPagination();
    } else alert(data.msg);
  } catch (e) {
    console.error(e);
    alert("Erro conexão");
  }
}

function renderTabela() {
  const tbody = document.getElementById("tbodyItens");
  tbody.innerHTML = "";
  const inicio = (paginaAtual - 1) * porPagina;
  const subset = itens.slice(inicio, inicio + porPagina);
  subset.forEach((i) => {
    const tr = document.createElement("tr");

    // Encontra a prateleira correspondente
    const prateleira = prateleiras.find(
      (p) => p.idTblPrateleiras === i.TblPrateleiras_idTblPrateleiras,
    );
    const prateleiraText = prateleira
      ? `${prateleira.strDescricao} (Q: ${prateleira.intQuadra}, L: ${prateleira.intLote})`
      : i.TblPrateleiras_idTblPrateleiras;
    console.log("Renderizando item:", i.idtblItens, "Prateleira:", prateleira);
    tr.innerHTML = `
          <td>${i.idtblItens}</td>
          <td>${i.strNome}</td>
          <td>${tamanhosMap[i.intTamanho] || i.intTamanho}</td>
          <td>${i.strCodigoRastreio}</td>
          <td>${i.intQuantidade}</td>
          <td>${prateleiraText}</td>
          <td>
            <button class="btn btn-sm btn-warning" onclick="editarItem(${i.idtblItens})">Editar</button>
            <button class="btn btn-sm btn-danger" onclick="excluirItem(${i.idtblItens})">Excluir</button>
          </td>`;
    tbody.appendChild(tr);
  });
}

function renderPagination() {
  const totalPaginas = Math.ceil(itens.length / porPagina);
  const ul = document.getElementById("pagination");
  ul.innerHTML = "";
  for (let i = 1; i <= totalPaginas; i++) {
    const li = document.createElement("li");
    li.className = "page-item" + (i === paginaAtual ? " active" : "");
    li.innerHTML = `<a class="page-link" href="javascript:changePage(${i})">${i}</a>`;
    ul.appendChild(li);
  }
}

function changePage(n) {
  paginaAtual = n;
  renderTabela();
  renderPagination();
}

function filtrarTabelaItens() {
  const filtro = document.getElementById("filtroItem").value.toLowerCase();
  itens = itens.filter((i) => i.strNome.toLowerCase().includes(filtro));
  paginaAtual = 1;
  renderTabela();
  renderPagination();
}

async function salvarItem() {
  const id = document.getElementById("inputIdItem").value;
  const obj = {
    item: {
      //idtblItens: id,
      strNome: document.getElementById("inputNome").value,
      intTamanho: Number(document.getElementById("inputTamanho").value),
      strCodigoRastreio: document.getElementById("inputCodigo").value,
      intQuantidade: Number(document.getElementById("inputQuantidade").value),
      prateleira: {
        idTblPrateleiras: Number(
          document.getElementById("inputPrateleira").value,
        ),
      },
    },
  };

  try {
    const url = id ? `/itens/${id}` : "/itens";
    const method = id ? "PUT" : "POST";
    const resp = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(obj),
    });
    const data = await resp.json();
    if (data.status) {
      limparCampos();
      await carregarItens();
    } else alert(data.msg);
  } catch (e) {
    console.error(e);
    alert("Erro ao salvar");
  }
}

async function editarItem(id) {
  console.log("Editando item com ID:", id);
  try {
    const resp = await fetch(`/itens/${id}`);
    const data = await resp.json();
    if (data.status && data.item) {
      const i = data.item;
      document.getElementById("inputIdItem").value = id;
      document.getElementById("inputNome").value = i.strNome;
      document.getElementById("inputTamanho").value = i.intTamanho;
      document.getElementById("inputCodigo").value = i.strCodigoRastreio;
      document.getElementById("inputQuantidade").value = i.intQuantidade;
      document.getElementById("inputPrateleira").value =
        i.TblPrateleiras_idTblPrateleiras;
    } else {
      alert(data.msg);
    }
  } catch (e) {
    console.error(e);
    alert("Erro ao carregar item");
  }
}

async function excluirItem(id) {
  if (!confirm("Excluir este item?")) return;
  try {
    const resp = await fetch(`/itens/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    const data = await resp.json();
    if (data.status) carregarItens();
    else alert(data.msg);
  } catch (e) {
    console.error(e);
    alert("Erro ao excluir");
  }
}

// Carrega os dados quando a página é carregada
document.addEventListener("DOMContentLoaded", async () => {
  await carregarPrateleiras();
  await carregarItens();
});
