/*
 * script.js — Inventário Arcano de Valdrik
 * Componente Curricular: Desenvolvimento Web Front-End
 * SENAI Ribeirão Preto — 1º Semestre
 * Professor: Heber Castro
 *
 * Alunos: [Inserir nomes do grupo aqui]
 *
 * Descrição: Lógica completa do Sistema de Inventário Arcano de Valdrik.
 * Abrange: Classes/Objetos, Eventos DOM, Métodos de Array e Controle de Fluxo.
 */

// ── Requisito 1.1 / 1.2 / 1.3 — Classe Item ──────────────────────────────────

class Item {
  constructor(id, nome, preco, categoria, quantidade, imagem) {
    this.id        = id;
    this.nome      = nome;
    this.preco     = preco;
    this.categoria = categoria;
    this.quantidade = quantidade;
    this.imagem    = imagem;
  }

  // Requisito 1.3 — Retorna o subtotal deste item (preço × quantidade)
  calcularSubtotal() {
    return this.preco * this.quantidade;
  }
}

// ── Requisito 1.4 — Inventário inicial (imutável) ─────────────────────────────

const inventarioOriginal = [
  new Item(1, "Machado de Chama Dracônica",  500, "Armas",      1,  "2.png"),
  new Item(2, "Estus Flask — Chama Dourada", 180, "Poções",     4,  "3.png"),
  new Item(3, "Estus Flask — Mana Glacial",   50, "Poções",    10,  "4.png"),
  new Item(4, "Escudo da Tartaruga Negra",    75, "Armaduras",  2,  "5.png"),
];

// Cópia mutável que será manipulada durante o jogo
let mochilaExibicao = [...inventarioOriginal];

// Contador para gerar IDs únicos nos novos itens adicionados
let proximoId = inventarioOriginal.length + 1;

// Largura da janela capturada pelo Requisito 2.3
let larguraAtual = window.innerWidth;

// ── Emojis para categorias (quando não há imagem disponível) ─────────────────
const emojiCategoria = {
  "Armas":      "⚔️",
  "Armaduras":  "🛡️",
  "Poções":     "🧪",
  "Acessórios": "💍",
};

// ── Requisito 3.1 — Função para desenhar os cards na tela (.forEach) ─────────

function desenharMochilaNaTela(listaItens) {
  const gradeItens = document.getElementById("gradeItens");
  gradeItens.innerHTML = ""; // Limpa a grade antes de redesenhar

  // Percorre obrigatoriamente com .forEach()
  listaItens.forEach((item) => {
    const card = document.createElement("div");
    card.classList.add("card-item");

    // Requisito 4.1 — Alerta de escassez: injeta classe .critico se qtd < 3
    if (item.quantidade < 3) {
      card.classList.add("critico");
    }

    // Requisito 4.2 — Tag "ACABANDO!" resolvida com operador ternário
    const tagPerigo = item.quantidade < 3
      ? `<span class="tag-critico">⚠️ ACABANDO!</span>`
      : "";

    // Escolhe emoji de fallback para a categoria
    const emojiFallback = emojiCategoria[item.categoria] || "📦";

    // Constrói a área da imagem (exibe emoji se não houver arquivo de imagem)
    const blocoImagem = item.imagem
      ? `<div class="card-imagem"><img src="${item.imagem}" alt="${item.nome}" onerror="this.parentElement.innerHTML='${emojiFallback}'" /></div>`
      : `<div class="card-imagem-placeholder">${emojiFallback}</div>`;

    // Formata preço e subtotal com separador de moeda
    const precoFormatado    = item.preco.toFixed(2);
    const subtotalFormatado = item.calcularSubtotal().toFixed(2);

    // Monta HTML interno do card
    card.innerHTML = `
      ${tagPerigo}
      ${blocoImagem}
      <div class="card-corpo">
        <span class="card-nome">${item.nome}</span>
        <span class="card-categoria">${item.categoria}</span>
        <div class="card-linha">
          <span>💰 <span class="card-preco">${precoFormatado} ouros</span></span>
          <span>×${item.quantidade}</span>
        </div>
        <div class="card-linha">
          <span class="card-subtotal">Subtotal: ${subtotalFormatado} ouros</span>
        </div>
      </div>
    `;

    gradeItens.appendChild(card);
  });
}

// ── Requisito 2.1 — Formulário: Comprar e Guardar ────────────────────────────

document.getElementById("btnAdicionar").addEventListener("click", function (evento) {
  // Bloqueia comportamento padrão (caso estivesse dentro de um form)
  evento.preventDefault();

  // Lê valores dos campos
  const nomeDigitado     = document.getElementById("nomeItem").value.trim();
  const precoDigitado    = document.getElementById("precoItem").value;
  const categoriaDigitada = document.getElementById("categoriaItem").value;
  const quantidadeDigitada = document.getElementById("quantidadeItem").value;
  const imagemDigitada   = document.getElementById("imagemItem").value.trim();

  // Validação básica
  if (!nomeDigitado || !precoDigitado || !quantidadeDigitada) {
    alert("⚠️ Preencha pelo menos Nome, Preço e Quantidade!");
    return;
  }

  // Requisito 2.2 — Converte explicitamente para Number()
  const precoConvertido    = Number(precoDigitado);
  const quantidadeConvertida = Number(quantidadeDigitada);

  // Cria novo item usando a classe Item
  const novoItem = new Item(
    proximoId++,
    nomeDigitado,
    precoConvertido,
    categoriaDigitada,
    quantidadeConvertida,
    imagemDigitada
  );

  // Adiciona ao inventário em exibição
  mochilaExibicao.push(novoItem);

  // Redesenha a tela
  desenharMochilaNaTela(mochilaExibicao);

  // Limpa os campos do formulário
  document.getElementById("nomeItem").value     = "";
  document.getElementById("precoItem").value    = "";
  document.getElementById("quantidadeItem").value = "";
  document.getElementById("imagemItem").value   = "";
});

// ── Requisito 3.2 — Pechincha Arcana: desconto de 10% com .map() ─────────────

document.getElementById("btnDesconto").addEventListener("click", function () {
  // .map() cria um novo array sem corromper o original
  mochilaExibicao = mochilaExibicao.map((item) => {
    // Cria instância nova com preço reduzido em 10%
    return new Item(
      item.id,
      item.nome,
      item.preco * 0.9,   // 10% de desconto
      item.categoria,
      item.quantidade,
      item.imagem
    );
  });

  desenharMochilaNaTela(mochilaExibicao);
});

// ── Requisito 3.3 — Visão Alquímica: filtrar Poções com .filter() ─────────────

document.getElementById("btnFiltro").addEventListener("click", function () {
  // .filter() retorna apenas itens da categoria "Poções"
  const apenasPoções = mochilaExibicao.filter(
    (item) => item.categoria === "Poções"
  );
  desenharMochilaNaTela(apenasPoções);
});

// ── Botão Restaurar — volta ao estado do mochilaExibicao completo ─────────────

document.getElementById("btnRestaurar").addEventListener("click", function () {
  desenharMochilaNaTela(mochilaExibicao);
  document.getElementById("resultadoOuro").textContent = "";
  document.getElementById("resultadoOuro").classList.remove("erro");
});

// ── Requisito 4.3 / 4.4 — Contar Ouro (for clássico + porta lógica &&) ───────

document.getElementById("btnOuro").addEventListener("click", function () {
  const divResultado = document.getElementById("resultadoOuro");

  // Requisito 4.4 — Trava lógica composta: mochila com itens E janela > 480px
  if (mochilaExibicao.length > 0 && larguraAtual > 480) {
    let totalOuro = 0;

    // Requisito 4.3 — Loop clássico for obrigatório
    for (let i = 0; i < mochilaExibicao.length; i++) {
      totalOuro += mochilaExibicao[i].calcularSubtotal(); // Acumula com +=
    }

    divResultado.classList.remove("erro");
    divResultado.textContent = `💰 Total de Ouro na Mochila: ${totalOuro.toFixed(2)} ouros`;
  } else if (larguraAtual <= 480) {
    // Janela muito pequena — estado de erro
    divResultado.classList.add("erro");
    divResultado.textContent = "Erro: Tela muito pequena para abrir o baú!";
  } else {
    // Mochila vazia
    divResultado.classList.remove("erro");
    divResultado.textContent = "⚠️ A mochila está vazia — adicione itens primeiro!";
  }
});

// ── Requisito 2.3 — Sensor de Janela (window.onresize) ───────────────────────

window.onresize = function () {
  // Captura e armazena dimensões atuais
  larguraAtual = window.innerWidth;
  const alturaAtual = window.innerHeight;

  // Atualiza painel no topo da interface
  document.getElementById("larguraJanela").textContent = larguraAtual;
  document.getElementById("alturaJanela").textContent  = alturaAtual;
};

// ── Inicialização ─────────────────────────────────────────────────────────────

// Define valores iniciais do painel de janela
document.getElementById("larguraJanela").textContent = window.innerWidth;
document.getElementById("alturaJanela").textContent  = window.innerHeight;

// Renderiza o inventário inicial ao carregar a página
desenharMochilaNaTela(mochilaExibicao);
