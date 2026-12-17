const help = document.createElement("dialog");
help.id = "help";
help.setAttribute("aria-label", "Central de ajuda e som");
document.body.append(help);
const exemplos = [
  ["Royal flush", "A♠ K♠ Q♠ J♠ 10♠", "Do dez ao ás no mesmo naipe."],
  [
    "Straight flush",
    "9♥ 8♥ 7♥ 6♥ 5♥",
    "Cinco valores seguidos no mesmo naipe.",
  ],
  ["Quadra", "8♣ 8♦ 8♠ 8♥ A♠", "Quatro cartas de mesmo valor."],
  [
    "Full house",
    "Q♣ Q♦ Q♠ 5♥ 5♠",
    "Uma trinca e um par. Compare a trinca primeiro.",
  ],
  [
    "Flush",
    "K♦ J♦ 8♦ 5♦ 2♦",
    "Cinco do mesmo naipe. Compare da maior para a menor.",
  ],
  [
    "Sequência",
    "5♣ 4♥ 3♠ 2♦ A♣",
    "Cinco em ordem. O ás vale baixo aqui ou alto depois do rei.",
  ],
  ["Trinca", "7♦ 7♠ 7♣ J♥ 4♦", "Três do mesmo valor."],
  [
    "Dois pares",
    "K♥ K♠ 4♣ 4♦ 9♠",
    "Compare o par maior, depois o menor e então a carta restante.",
  ],
  [
    "Um par",
    "J♠ J♥ A♣ 8♦ 3♥",
    "Duas de mesmo valor. As três restantes desempatarão se necessário.",
  ],
  [
    "Carta alta",
    "A♥ Q♠ 9♦ 7♣ 2♠",
    "Sem combinação. Compare os valores em ordem decrescente.",
  ],
];
function contextHelp() {
  if (screen === "lesson")
    return mentor(
      bi(
        "Tap the highlighted choice to advance. Previous lets you replay a step. Training cards are fixed and never affect your campaign.",
        "Toque na opção iluminada para avançar. Anterior repete uma etapa. As cartas do treino são fixas e não afetam a campanha.",
      ),
    );
  if (screen === "quiz")
    return mentor(
      bi(
        "Pick A, B or Tie. Both players share the five cards above them. Use the Hands tab to check the rankings.",
        "Escolha A, B ou Empate. Ambos compartilham as cinco cartas de cima. Consulte a aba Mãos para ver a classificação.",
      ),
    );
  if (screen === "lab")
    return mentor(
      bi(
        "Choose a category, select a card and test its effect in a safe example.",
        "Escolha uma categoria, selecione uma carta e teste seu efeito em um exemplo seguro.",
      ),
    );

  if (screen !== "play")
    return "<h3>Seu primeiro duelo</h3><p>Escolha Iniciar campanha e depois Iniciar duelo. Cada rival começa com 1.000 fichas fictícias. Para subir um andar, ganhe todas as fichas dele, mesmo que precise de várias mãos.</p><p>Durante a partida, abra esta aba para entender a sua decisão. Se quiser treinar, escolha Duelo livre. Começar um novo duelo substitui o anterior.</p>";
  if (g.pending) {
    const ds = g.set[0].filter((d) => kind(d) === 1 && available(g, 0, d));
    return (
      "<h3>Responda a " +
      powers[g.pending.k][0] +
      "</h3><p>O efeito a favor do rival é este — " +
      powers[g.pending.k][2] +
      "</p><p>Você tem " +
      g.energy[0] +
      " de energia. Aceitar o ataque conserva energia e deixa o efeito acontecer.</p>" +
      (ds
        .map(
          (k) =>
            "<p><b>" +
            powers[k][0] +
            " · " +
            cost(g, 0, k) +
            " ◆</b><br>" +
            powers[k][2] +
            "</p>",
        )
        .join("") ||
        "<p>Nenhuma defesa equipada é compatível e acessível agora. Aceite o ataque para continuar.</p>")
    );
  }
  if (g.over)
    return (
      "<h3>" +
      g.result +
      "</h3><p>" +
      (g.show
        ? "Você formou " +
          category(g.hole[0].concat(g.board)) +
          ". O rival formou " +
          category(g.hole[1].concat(g.board)) +
          ". Se a categoria for igual, compare as cinco melhores cartas."
        : "Quem desistiu entregou o pote sem precisar mostrar as cartas.") +
      "</p><p>" +
      (g.finished
        ? "O duelo terminou. Escolha o próximo desafio ou jogue de novo."
        : "Selecione Próxima mão para receber novas cartas.") +
      "</p>"
    );
  if (g.turn)
    return (
      "<h3>Vez de " +
      names[g.id] +
      "</h3><p>O rival está pensando. Ele continuará quando você fechar a ajuda.</p>"
    );
  let { call, min, max } = limits(g);
  return (
    "<h3>Sua vez • " +
    category(g.hole[0].concat(g.board)) +
    "</h3><p>O pote tem " +
    g.pot +
    " fichas. " +
    (call
      ? "Pagar custa " +
        call +
        " e deixa " +
        (g.stack[0] - call) +
        " na sua pilha."
      : "Passar custa zero e mantém você na disputa.") +
    " Desistir entrega o pote.</p><p>" +
    (max > call
      ? "Para apostar ou aumentar, escolha o total da rodada entre " +
        (min + g.bet[0]) +
        " e " +
        (max + g.bet[0]) +
        ". Você já colocou " +
        g.bet[0] +
        " nesta rodada."
      : "O rival já está no limite da aposta que vocês podem cobrir.") +
    "</p><p>Você tem " +
    g.energy[0] +
    " ◆. Poderes ativos disponíveis agora — " +
    (g.set[0]
      .filter((k) => kind(k) !== 1 && available(g, 0, k))
      .map((k) => powers[k][0])
      .join(", ") || "nenhum") +
    ".</p>"
  );
}
function helpPage(i = 0) {
  clearTimeout(timer);
  const pages = [
    contextHelp,
    () => `<h3>Ganhe o pote de duas maneiras</h3><p>Faça o rival desistir ou mostre a melhor mão no final. Use cinco cartas entre as duas da sua mão e as cinco da mesa. Pode usar ambas, uma ou nenhuma das suas.</p>
 <h3>As quatro rodadas</h3><ol><li>Pré-flop — duas cartas privadas. O marcador D paga o blind menor e age primeiro. O outro paga o maior.</li><li>Flop — três cartas comunitárias. A partir daqui, quem está sem D age primeiro.</li><li>Turn — a quarta carta abre.</li><li>River — a quinta e última carta abre. Com apostas igualadas, compare as mãos.</li></ol>
 <h3>Qual botão escolher?</h3><p><b>Passar</b> mantém você na mão sem gastar. <b>Pagar</b> iguala o valor do oponente. <b>Apostar</b> abre a aposta. <b>Aumentar</b> eleva o total. <b>Desistir</b> preserva o saldo, mas entrega o pote.</p>
 <p><b>All-in</b> compromete todas as fichas restantes. O jogo limita a aposta ao que ambos conseguem cobrir. Se o rival pagar, as cartas que faltam abrem automaticamente.</p>
 <p>Exemplo — você colocou 10 e o rival colocou 20. Pague mais 10 para igualar. Para aumentar para 60, adicione 50. O seletor mostra o total da rodada.</p><p>Os blinds dobram a cada seis mãos, até 500 e 1.000. D alterna a cada mão.</p>`,
    () =>
      "<p>Da mais forte para a mais fraca. Nenhum naipe vence outro. Se os cinco valores relevantes empatarem, o pote é dividido.</p>" +
      exemplos
        .map(
          ([n, c, t], j) =>
            "<article><b>" +
            (j + 1) +
            ". " +
            n +
            '</b><div class="sample">' +
            c
              .split(" ")
              .map(
                (x) =>
                  '<span class="suit' +
                  suits.indexOf(x.at(-1)) +
                  '">' +
                  x +
                  "</span>",
              )
              .join("") +
            "</div>" +
            t +
            "</article>",
        )
        .join(""),
    () =>
      `<h3>Torres e progressão</h3><p>São seis torres de dez andares e um desafio secreto. Derrotas permitem tentar novamente. O modo livre serve para treinar e não libera andares. O progresso fica no navegador.</p><p>Escolha um personagem pela habilidade passiva. Em Baralho, remova uma carta equipada e escolha outra até completar oito. Mudanças valem no próximo duelo. Você libera um poder no primeiro andar vencido e depois a cada dois novos andares até o 55º.</p>
 <h3>Energia ◆ e fichas ◉</h3><p>Fichas pagam apostas. Energia paga poderes. Em geral você começa com 4 de energia e recupera 2 por mão até 10. Os custos da mesa incluem os descontos do personagem e os efeitos ativos.</p><p>Seus oito poderes ficam disponíveis conforme o custo e a situação. Por mão, use até um ataque e um suporte na sua vez, antes da ação de pôquer. Defesa só entra em resposta a um ataque. Toque numa carta para ler e depois confirme.</p><p>Por exemplo, Fumaça bloqueia uma tentativa de ver suas cartas por 1 ◆. Espelho custa 5 ◆ e devolve o ataque. Se aparecer VISTA, o rival conhece aquela carta até o fim da mão. A Clarividência revela a próxima carta da mesa sem alterar o baralho.</p>
 <h3>Os 36 poderes • custo básico</h3>` +
      powers
        .map(
          ([n, c, d], k) =>
            "<details><summary>" +
            n +
            " · " +
            c +
            " ◆</summary>" +
            typeNames[kind(k)] +
            " — " +
            d +
            "</details>",
        )
        .join(""),
    audioPanel,
  ];
  help.innerHTML =
    '<div class="helpTop"><div class="line"><b>Central de ajuda</b>' +
    localeButton() +
    btn("Fechar ×", "help.close()", "flat") +
    '</div><div class="helpTabs">' +
    ["Agora", "Pôquer", "Mãos", "Jogo e poderes", "Áudio"]
      .map((x, j) => btn(x, "helpPage(" + j + ")", j === i ? "on" : ""))
      .join("") +
    "</div></div><section>" +
    pages[i]() +
    "</section>";
  localize(help);
  if (!help.open) help.showModal();
  help.scrollTop = 0;
  help.querySelector(".on").focus({ preventScroll: true });
}
help.onclose = () => {
  if (
    !help.open &&
    screen === "play" &&
    !box.open &&
    g.turn &&
    !g.over &&
    !g.pending
  ) {
    clearTimeout(timer);
    timer = setTimeout(aiMove, 690);
  }
};
document.addEventListener("keydown", (e) => {
  if (e.key === "?" || e.key === "F1") {
    e.preventDefault();
    help.open ? help.close() : helpPage();
  }
});
