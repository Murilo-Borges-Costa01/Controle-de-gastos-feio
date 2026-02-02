// ==========================
// ESTADO GLOBAL
// ==========================

// Busca os gastos salvos no localStorage
let gastos = JSON.parse(localStorage.getItem("gastos")) || [];


// ==========================
// ELEMENTOS – RELATÓRIO
// ==========================

const tabelaRelatorio = document.getElementById("corpo-tabela2");
const filtroMes = document.getElementById("filtroMes");

const entradasMesEl = document.getElementById("entradas-mes");
const saidasMesEl = document.getElementById("saidas-mes");
const saldoMesEl = document.getElementById("saldo-mes");


// ==========================
// FUNÇÕES AUXILIARES
// ==========================

// Formata data YYYY-MM-DD → DD/MM/YYYY
function formatarData(data) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

// Salva alterações no localStorage
function salvarLocalStorage() {
  localStorage.setItem("gastos", JSON.stringify(gastos));
}


// ==========================
// RELATÓRIO MENSAL
// ==========================

function gerarRelatorioMensal(mesSelecionado) {
  if (!tabelaRelatorio) return;

  // Usa mês selecionado ou mês atual
  const mes =
    mesSelecionado ||
    new Date().toISOString().slice(0, 7);

  // Filtra gastos do mês
  const gastosDoMes = gastos.filter(g =>
    g.data.startsWith(mes)
  );

  // ==========================
  // CÁLCULO DO SALDO DO MÊS
  // ==========================

  let entradas = 0;
  let saidas = 0;

  gastosDoMes.forEach(g => {
    if (g.tipo === "entrada") {
      entradas += g.valor;
    } else {
      saidas += g.valor;
    }
  });

  const saldo = entradas - saidas;

  // Atualiza resumo mensal
  entradasMesEl.textContent = `R$ ${entradas.toFixed(2)}`;
   entradasMesEl.style.color = "green";
  saidasMesEl.textContent = `R$ ${saidas.toFixed(2)}`;
  saidasMesEl.style.color = "Crimson";
  saldoMesEl.textContent = `R$ ${saldo.toFixed(2)}`;

  // Cor do saldo
  saldoMesEl.style.color =
    saldo > 0 ? "green" :
    saldo < 0 ? "red" :
    "black";


  // ==========================
  // TABELA DO RELATÓRIO
  // ==========================

  tabelaRelatorio.innerHTML = "";

  if (gastosDoMes.length === 0) {
    tabelaRelatorio.innerHTML = `
      <tr>
        <td colspan="5" style="text-align:center">
          Nenhum gasto neste mês
        </td>
      </tr>
    `;
    return;
  }

  gastosDoMes.forEach(gasto => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${gasto.descricao}</td>
      <td>${formatarData(gasto.data)}</td>
      <td>R$ ${gasto.valor.toFixed(2)}</td>
      <td style="color:${gasto.tipo === "entrada" ? "green" : "red"}">
        ${gasto.tipo}
      </td>
      <td>
        <button class="btn btn-danger btn-sm"
          onclick="removerGasto(${gasto.id})">
          Excluir
        </button>
      </td>
    `;

    tabelaRelatorio.appendChild(tr);
  });
}


// ==========================
// EXCLUIR GASTO
// ==========================

function removerGasto(id) {
  gastos = gastos.filter(g => g.id !== id);
  salvarLocalStorage();
  gerarRelatorioMensal(filtroMes.value);
}


// ==========================
// EVENTOS
// ==========================

// Mudança do mês
if (filtroMes) {
  filtroMes.addEventListener("change", e => {
    gerarRelatorioMensal(e.target.value);
  });
}

function imprimirRelatorio() {
  window.print();
}

// Gera relatório ao abrir a página
gerarRelatorioMensal();
