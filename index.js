// ==========================
// ESTADO GLOBAL
// ==========================

let gastos = JSON.parse(localStorage.getItem("gastos")) || [];


// ==========================
// ELEMENTOS – INDEX
// ==========================

const botaoSalvar = document.getElementById("botao");
const descricaoInput = document.getElementById("descricao");
const dataInput = document.getElementById("data");
const valorInput = document.getElementById("valor");
const tipoSelect = document.getElementById("tipo");

const corpoTabela = document.getElementById("corpo-tabela");

const totalEntradasEl = document.getElementById("sim");
const totalSaidasEl = document.getElementById("nao");
const saldoFinalEl = document.getElementById("resto");


// ==========================
// FUNÇÕES AUXILIARES
// ==========================

function salvarLocalStorage() {
  localStorage.setItem("gastos", JSON.stringify(gastos));
}

function formatarData(data) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}


// ==========================
// ADICIONAR GASTO
// ==========================

function adicionarGasto() {
  const descricao = descricaoInput.value.trim();
  const data = dataInput.value;
  const valor = Number(valorInput.value);
  const tipo = tipoSelect.value;

  if (!descricao || !data || valor <= 0) {
    alert("Preencha todos os campos corretamente");
    return;
  }

  gastos.push({
    id: Date.now(),
    descricao,
    data,
    valor,
    tipo
  });

  salvarLocalStorage();
  renderizarIndex();
  limparFormulario();
}

function limparFormulario() {
  descricaoInput.value = "";
  dataInput.value = "";
  valorInput.value = "";
  tipoSelect.value = "entrada";
}


// ==========================
// EXCLUIR GASTO
// ==========================

function removerGasto(id) {
  gastos = gastos.filter(g => g.id !== id);
  salvarLocalStorage();
  renderizarIndex();
}


// ==========================
// RENDERIZAÇÃO
// ==========================

function renderizarIndex() {
  corpoTabela.innerHTML = "";

  let entradas = 0;
  let saidas = 0;

  if (gastos.length === 0) {
    corpoTabela.innerHTML = `
      <tr>
        <td colspan="4" style="text-align:center">
          Nenhum gasto cadastrado
        </td>
      </tr>
    `;
    totalEntradasEl.textContent = "R$ 0,00";
    totalSaidasEl.textContent = "R$ 0,00";
    saldoFinalEl.textContent = "R$ 0,00";
    return;
  }

  gastos.forEach(gasto => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${gasto.descricao}</td>
      <td>${formatarData(gasto.data)}</td>
      <td>R$ ${gasto.valor.toFixed(2)}</td>
      <td style="color:${gasto.tipo === "entrada" ? "green" : "red"}">
        ${gasto.tipo}
        <br>
        <button 
          class="btn btn-danger btn-sm mt-1"
          onclick="removerGasto(${gasto.id})">
          Excluir
        </button>
      </td>
    `;

    corpoTabela.appendChild(tr);

    if (gasto.tipo === "entrada") {
      entradas += gasto.valor;
    } else {
      saidas += gasto.valor;
    }
  });

  


  const saldo = entradas - saidas;

  totalEntradasEl.textContent = `R$ ${entradas.toFixed(2)}`;
  totalSaidasEl.textContent = `R$ ${saidas.toFixed(2)}`;
  saldoFinalEl.textContent = `R$ ${saldo.toFixed(2)}`;

  saldoFinalEl.style.color =
    saldo > 0 ? "green" :
    saldo < 0 ? "red" :
    "black";
}


// ==========================
// EVENTOS
// ==========================

botaoSalvar.addEventListener("click", adicionarGasto);

// Inicializa ao abrir a página
renderizarIndex();
