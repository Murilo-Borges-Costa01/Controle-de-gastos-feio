// ==========================
// ESTADO GLOBAL
// ==========================

// Array principal do app.
// Aqui ficam TODOS os gastos do usuário enquanto o app estiver rodando.
// Primeiro tentamos buscar do localStorage (dados salvos anteriormente).
// Se não existir nada salvo ainda, usamos um array vazio.
let gastos = JSON.parse(localStorage.getItem("gastos")) || [];


// ==========================
// ELEMENTOS – INDEX
// ==========================

// Botão responsável por salvar um novo gasto no sistema
const botaoSalvar = document.getElementById("botao");

// Campos do formulário da página index
const descricaoInput = document.getElementById("descricao"); // descrição do gasto
const dataInput = document.getElementById("data");           // data do gasto
const valorInput = document.getElementById("valor");         // valor monetário
const tipoSelect = document.getElementById("tipo");          // entrada ou saída

// Corpo da tabela do histórico na página index
const corpoTabela = document.getElementById("corpo-tabela");

// Elementos responsáveis por mostrar os valores de saldo
const totalEntradasEl = document.getElementById("sim");   // total de entradas
const totalSaidasEl = document.getElementById("nao");     // total de saídas
const saldoFinalEl = document.getElementById("resto");    // saldo final


// ==========================
// ELEMENTOS – RELATÓRIO
// ==========================

// Corpo da tabela da página de relatório
const tabelaRelatorio = document.getElementById("corpo-tabela2");

// Input do tipo "month" para filtrar gastos por mês
const filtroMes = document.getElementById("filtroMes");


// ==========================
// FUNÇÕES AUXILIARES
// ==========================

// Converte o valor digitado pelo usuário em número válido
// Exemplo:
// "1.234,56" → 1234.56
// Remove pontos (milhar) e troca vírgula por ponto
function converterValor(valor) {
  return Number(valor.replace(/\./g, "").replace(",", "."));
}

// Salva o array "gastos" no localStorage
// JSON.stringify transforma o array em texto para poder ser armazenado
function salvarLocalStorage() {
  localStorage.setItem("gastos", JSON.stringify(gastos));
}

// Converte datas do formato:
// YYYY-MM-DD → DD/MM/YYYY
// Apenas para exibição mais amigável ao usuário
function formatarData(data) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}


// ==========================
// INDEX – ADICIONAR GASTO
// ==========================

function adicionarGasto() {

  // Captura e trata os valores digitados no formulário
  const descricao = descricaoInput.value.trim(); // remove espaços extras
  const data = dataInput.value;
  const valor = converterValor(valorInput.value);
  const tipo = tipoSelect.value;

  // Validação básica dos campos
  // Impede cadastro de gasto vazio ou inválido
  if (!descricao || !data || valor <= 0) {
    alert("Preencha todos os campos corretamente");
    return; // interrompe a função
  }

  // Cria o objeto gasto
  // Cada gasto é um objeto com propriedades bem definidas
  gastos.push({
    id: Date.now(), // ID único baseado no timestamp
    descricao,
    data,
    valor,
    tipo
  });

  // Persiste os dados
  salvarLocalStorage();

  // Atualiza a tabela da index
  renderizarIndex();

  // Limpa os campos do formulário
  limparFormulario();
}

// Limpa os inputs após salvar um gasto
function limparFormulario() {
  descricaoInput.value = "";
  dataInput.value = "";
  valorInput.value = "";
  tipoSelect.value = "entrada";
}


// ==========================
// INDEX – RENDERIZAÇÃO
// ==========================

// Responsável por montar a tabela de histórico da página index
function renderizarIndex() {

  // Se a página atual não tiver tabela (ex: relatório),
// a função simplesmente não executa
  if (!corpoTabela) return;

  // Limpa o conteúdo anterior da tabela
  corpoTabela.innerHTML = "";

  // Percorre todos os gastos e cria uma linha para cada um
  gastos.forEach(gasto => {
    const tr = document.createElement("tr");

    // Cria as células da tabela usando template string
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

    // Insere a linha na tabela
    corpoTabela.appendChild(tr);
  });

  // Atualiza os valores de saldo
  calcularSaldo();
}


// ==========================
// SALDO
// ==========================

// Calcula entradas, saídas e saldo final
function calcularSaldo() {

  // Se os elementos não existirem (ex: página relatório),
  // a função não faz nada
  if (!totalEntradasEl) return;

  let entradas = 0;
  let saidas = 0;

  // Soma valores conforme o tipo
  gastos.forEach(g => {
    g.tipo === "entrada"
      ? entradas += g.valor
      : saidas += g.valor;
  });

  const saldo = entradas - saidas;

  // Atualiza o DOM
  totalEntradasEl.textContent = `R$ ${entradas.toFixed(2)}`;
  totalSaidasEl.textContent = `R$ ${saidas.toFixed(2)}`;
  saldoFinalEl.textContent = `R$ ${saldo.toFixed(2)}`;

  // Muda a cor do saldo conforme o valor
  saldoFinalEl.style.color =
    saldo > 0 ? "green" : saldo < 0 ? "red" : "black";
}


// ==========================
// EXCLUIR (FUNCIONA NAS DUAS PÁGINAS)
// ==========================

// Remove um gasto pelo ID
function removerGasto(id) {

  // Filtra o array removendo o gasto selecionado
  gastos = gastos.filter(g => g.id !== id);

  // Atualiza o localStorage
  salvarLocalStorage();

  // Atualiza a página index (se existir)
  renderizarIndex();

  // Atualiza o relatório mantendo o filtro selecionado
  gerarRelatorioMensal(filtroMes?.value);
}


// ==========================
// RELATÓRIO
// ==========================

// Se estiver na página de relatório, gera o relatório inicial
if (tabelaRelatorio) {
  gerarRelatorioMensal();
}

// Listener para o filtro de mês
if (filtroMes) {
  filtroMes.addEventListener("change", e => {
    gerarRelatorioMensal(e.target.value);
  });
}

// Gera o relatório com base no mês selecionado
function gerarRelatorioMensal(mesSelecionado) {

  if (!tabelaRelatorio) return;

  tabelaRelatorio.innerHTML = "";

  // Se não houver mês selecionado, usa o mês atual
  const mes =
    mesSelecionado ||
    new Date().toISOString().slice(0, 7);

  // Filtra gastos pelo mês
  const filtrados = gastos.filter(g =>
    g.data.startsWith(mes)
  );

  // Caso não exista nenhum gasto
  if (filtrados.length === 0) {
    tabelaRelatorio.innerHTML = `
      <tr>
        <td colspan="5" style="text-align:center">
          Nenhum gasto neste mês
        </td>
      </tr>
    `;
    return;
  }

  // Monta a tabela do relatório
  filtrados.forEach(gasto => {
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
// EVENTOS
// ==========================

// Garante que o botão só recebe evento se existir
if (botaoSalvar) {
  botaoSalvar.addEventListener("click", adicionarGasto);
}

// Renderiza a página index ao carregar
renderizarIndex();
