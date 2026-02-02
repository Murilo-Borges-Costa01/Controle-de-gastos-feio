// ==========================
// SELEÇÃO DOS ELEMENTOS
// ==========================

// Botão
const botaoSalvar = document.getElementById("botao");

// Campos do formulário
const descricaoInput = document.getElementById("descricao");
const dataInput = document.getElementById("data");
const valorInput = document.getElementById("valor");
const tipoSelect = document.getElementById("tipo");

// Tabela
const corpoTabela = document.getElementById("corpo-tabela");

// Saldo
const totalEntradasEl = document.getElementById("sim");
const totalSaidasEl = document.getElementById("nao");
const saldoFinalEl = document.getElementById("resto");


// A intenção é converter o valor digitado em número e virgula para ponto
function converterValor(valor) {
  return Number(
    valor
      .replace(/\./g, "") // remove pontos
      .replace(",", ".")  // troca vírgula por ponto
  );
}



// É pra mudar a cor do saldo final
function calcularSaldo() {
  let entradas = 0;
  let saidas = 0;
     if (isNaN(entradas) || isNaN(saidas)) return;

  gastos.forEach(gasto => {
    if (gasto.tipo === "entrada") {
      entradas += gasto.valor;
    } else {
      saidas += gasto.valor;
    }
  });

  const saldo = entradas - saidas;

  // Atualiza valores
  totalEntradasEl.textContent = `R$ ${entradas.toFixed(2)}`;
  totalSaidasEl.textContent = `R$ ${saidas.toFixed(2)}`;
  saldoFinalEl.textContent = `R$ ${saldo.toFixed(2)}`;

  // ==========================
  // COR DO SALDO FINAL
  // ==========================
  if (saldo > 0) {
    saldoFinalEl.style.color = "green";
  } else if (saldo < 0) {
    saldoFinalEl.style.color = "red";
  } else {
    saldoFinalEl.style.color = "black";
  }
}



// ==========================
// ESTADO DO APP
// ==========================

// Busca no localStorage ou cria array vazio
let gastos = JSON.parse(localStorage.getItem("gastos")) || [];

// ==========================
// FUNÇÕES PRINCIPAIS
// ==========================

// Salvar no localStorage
function salvarLocalStorage() {
  localStorage.setItem("gastos", JSON.stringify(gastos));
}

// Criar gasto
function adicionarGasto() {
  const descricao = descricaoInput.value.trim();
  const data = dataInput.value;
  const valor = converterValor(valorInput.value);
  const tipo = tipoSelect.value;

  // Validação simples
  if (descricao === "" || valor <= 0) {
    alert("Preencha descrição e valor corretamente.");
    return;
  }

  const novoGasto = {
    id: Date.now(), // id único
    descricao,
    data,
    valor,
    tipo
  };

  gastos.push(novoGasto);
  salvarLocalStorage();
  renderizar();
  limparFormulario();
}

// Limpa o formulário
function limparFormulario() {
  descricaoInput.value = "";
  dataInput.value = "";
  valorInput.value = "";
  tipoSelect.value = "entrada";
}

// Renderiza tabela e saldo
function renderizar() {
  corpoTabela.innerHTML = "";

  gastos.forEach(gasto => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${gasto.descricao}</td>
      <td>${gasto.data}</td>
      <td>R$ ${gasto.valor.toFixed(2)}</td>
      <td style="color: ${gasto.tipo === "entrada" ? "green" : "red"}">
        ${gasto.tipo}
      </td>
      <td>
        <button class="btn btn-danger btn-sm" onclick="removerGasto(${gasto.id})">
          Excluir
        </button>
      </td>
    `;

    corpoTabela.appendChild(tr);
  });

  calcularSaldo();
}

// Remove gasto
function removerGasto(id) {
  gastos = gastos.filter(gasto => gasto.id !== id);
  salvarLocalStorage();
  renderizar();
}


// ==========================
// EVENTOS
// ==========================
if (botaoSalvar) {
  botaoSalvar.addEventListener("click", adicionarGasto);
}


// ==========================
// INICIALIZAÇÃO
// ==========================

renderizar();



// Relatorio
// ==========================
const tabelaRelatorio = document.getElementById("corpo-tabela2");
const filtroMes = document.getElementById("filtroMes");

if (tabelaRelatorio) {
  gerarRelatorioMensal();
}

if (filtroMes) {
  filtroMes.addEventListener("change", e => {
    gerarRelatorioMensal(e.target.value);
  });
}

function gerarRelatorioMensal(mesSelecionado) {
  tabelaRelatorio.innerHTML = "";

  const mes =
    mesSelecionado ||
    new Date().toISOString().slice(0, 7);

  const filtrados = gastos.filter(g =>
    g.data.startsWith(mes)
  );

  if (filtrados.length === 0) {
    tabelaRelatorio.innerHTML = `
      <tr><td colspan="4" style="text-align:center">
        Nenhum gasto neste mês
      </td></tr>
    `;
    return;
  }

  filtrados.forEach(gasto => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${gasto.descricao}</td>
      <td>${formatarData(gasto.data)}</td>
      <td>R$ ${gasto.valor.toFixed(2)}</td>
      <td style="color:${gasto.tipo === "entrada" ? "green" : "red"}">
        ${gasto.tipo}
      </td>
    `;

    tabelaRelatorio.appendChild(tr);
  });
}

function formatarData(data) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

// ==========================
// EVENTOS
// ==========================

if (botaoSalvar) {
  botaoSalvar.addEventListener("click", adicionarGasto);
}

renderizar();












// const relatorio = document.gethElementById("historico");

// function gerarRelatorio() {
//   corpoTabela.innerHTML = "";

//   gastos.forEach(gasto => {
//     const tr = document.createElement("tr");

//     tr.innerHTML = `
//       <td>${gasto.descricao}</td>
//       <td>${gasto.data}</td>
//       <td>R$ ${gasto.valor.toFixed(2)}</td>
//       <td style="color: ${gasto.tipo === "entrada" ? "green" : "red"}">
//         ${gasto.tipo}
//       </td>
//       <td>
//         <button class="btn btn-danger btn-sm" onclick="removerGasto(${gasto.id})">
//           Excluir
//         </button>
//       </td>
//     `;

//     corpoTabela.appendChild(tr);
//   });

//   renderizar(relatorio)
// }