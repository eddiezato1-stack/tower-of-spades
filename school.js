// Separate learning screens. They never mutate the campaign hand.
const bi = (en, pt) =>
  `<span class="dual"><span lang="en">${en}</span><span lang="pt-BR">${pt}</span></span>`;
const mentor = (msg) =>
  `<aside class="mentor"><i></i><div><strong>Lady Eleanor</strong><div>${msg}</div></div></aside>`;
const learnLink = (en, pt, click, cls = "") =>
  btn(bi(en, pt), click, "lessonLink " + cls);
function welcome() {
  modal(
    bi("Welcome to the tower", "Boas-vindas à torre"),
    `<div class="welcomeArt"></div>` +
      mentor(
        bi(
          "I’ll teach you at the table. Three short hands, no campaign chips at stake.",
          "Vou ensinar na mesa. Três mãos rápidas, sem arriscar suas fichas da campanha.",
        ),
      ) +
      learnLink(
        "Teach me how to play",
        "Quero aprender a jogar",
        "lesson(0)",
        "gold",
      ) +
      learnLink(
        "I know poker · Teach me powers",
        "Já jogo pôquer · Ensine os poderes",
        "lesson(9)",
      ) +
      learnLink("Skip tutorial", "Pular tutorial", "skipLesson()", "flat"),
  );
}
function skipLesson() {
  S.intro = true;
  save();
  home();
}
function assist() {
  return g?.practice || S.beginner;
}
function toolsMenu() {
  return (
    '<div class="schoolGrid">' +
    [
      ["Learn to play", "Aprenda a jogar", "lesson(0)"],
      ["Practice table", "Mesa de treino", "start(0,1,true)"],
      ["Poker school", "Escola de pôquer", "quiz(0,0)"],
      ["Power training", "Treino de poderes", "lab()"],
    ]
      .map(([a, b, f]) => btn(bi(a, b), f))
      .join("") +
    "</div>"
  );
}
function modeButton() {
  return btn(
    bi("Beginner mode", "Modo iniciante") +
      " · " +
      (S.beginner ? bi("On", "Ligado") : bi("Off", "Desligado")),
    "toggleMode()",
    "modeBtn",
  );
}
function toggleMode() {
  S.beginner = !S.beginner;
  save();
  if (screen === "play") render();
  else if (screen === "academy") academy();
  else profile();
}
function academy() {
  page(
    "academy",
    header(bi("Academy", "Academia")) +
      `<main class="camp">
 <div class="welcomeArt"></div><h2>${bi("The card academy", "Academia de cartas")}</h2>
 ${mentor(bi("Pick a lesson or play a full practice duel. Your saved match and record stay untouched.", "Escolha uma aula ou um duelo de treino. A partida salva e as estatísticas ficam intactas."))}
 ${toolsMenu()}${modeButton()}<p>${bi("Beginner mode adds advice, equity estimates and gentler opponents. First-tower lessons apply to new duels. Practice always includes hints.", "O modo iniciante oferece conselhos, estimativas e rivais mais tolerantes. As lições da primeira torre valem para novos duelos. O treino sempre oferece dicas.")}</p></main>`,
  );
}
const unpack = (s) =>
  s.split(" ").map((x) => ranks.indexOf(x[0]) + 13 * "shdc".indexOf(x[1]));
function trainingState() {
  const state = {
    id: 0,
    hand: 0,
    hero: 0,
    stack: [100, 100],
    energy: [4, 4],
    bonus: [0, 0],
    charged: [false, false],
    poison: [0, 0],
    set: [initial.slice(), [0]],
    folds: 0,
  };
  deal(state);
  return state;
}
function arrange(s, str) {
  const cards = unpack(str);
  s.hole = [cards.slice(0, 2), cards.slice(2, 4)];
  s.pack = deck()
    .filter((x) => !cards.includes(x))
    .concat(cards.slice(4).reverse());
}
const lessonSteps = [
  [
    "Your cards",
    "Suas cartas",
    "These two cards are yours. Use them with the shared cards to make the best five-card hand. Tap your cards.",
    "Estas duas cartas são suas. Combine-as com as da mesa para formar a melhor mão de cinco cartas. Toque nas suas cartas.",
    "cards",
  ],
  [
    "The pot",
    "O pote",
    "We start with 100 chips each in training. You posted 10 and I posted 20. Tap the pot. Win all my chips to win the duel.",
    "Cada um começa com 100 fichas no treino. Você colocou 10 e eu 20. Toque no pote. Ganhe todas as minhas fichas para vencer o duelo.",
    "pot",
  ],
  [
    "Fold",
    "Desistir",
    "A seven and a two of different suits are a weak start. Fold now to keep the other 90 chips.",
    "Sete e dois de naipes diferentes são um começo fraco. Desista para guardar as outras 90 fichas.",
    "fold",
  ],
  [
    "A fresh deal",
    "Nova mão",
    "You lost only 10. Now I’ve matched your big blind. Check to see three shared cards for free.",
    "Você perdeu apenas 10. Agora igualei seu blind maior. Passe para ver três cartas da mesa sem pagar mais.",
    "check",
  ],
  [
    "The flop",
    "O flop",
    "Your king matches the king on the table. Tap the pair. The stronger five-card hand wins if we both stay.",
    "Seu rei combina com o rei da mesa. Toque no par. Vence a melhor mão de cinco cartas se ambos continuarmos.",
    "pair",
  ],
  [
    "Bet 20",
    "Apostar 20",
    "Nobody has bet on this flop. Bet 20 with your pair and I’ll call, matching your bet.",
    "Ninguém apostou neste flop. Aposte 20 com seu par. Vou pagar o mesmo valor.",
    "bet",
  ],
  [
    "The turn",
    "O turn",
    "The fourth shared card is a nine. Check to keep the pot small. I’ll check too.",
    "A quarta carta da mesa é um nove. Passe para manter o pote pequeno. Também vou passar.",
    "check",
  ],
  [
    "The river",
    "O river",
    "The fifth card is the last. Check to compare hands. I’ll check behind.",
    "A quinta carta é a última. Passe para comparar as mãos. Também vou passar.",
    "check",
  ],
  [
    "Showdown",
    "Comparação",
    "Your kings beat my sevens. You won 80 chips in the pot. Start the final hand to learn magic.",
    "Seu par de reis bateu meu par de setes. Você levou as 80 fichas do pote. Comece a mão final para aprender magia.",
    "next",
  ],
  [
    "Call 10",
    "Pagar 10",
    "You hold two aces. Match my 20 by adding 10. You now have 8 energy, up by 2 each new hand, capped at 10.",
    "Você tem dois ases. Coloque mais 10 para igualar meus 20. Agora são 8 de energia, com ganho de 2 por nova mão até 10.",
    "call",
  ],
  [
    "Eagle Eye",
    "Olho de Águia",
    "I checked. Spend 3 energy as the Detective to see one of my cards. You may attack once each hand.",
    "Passei a vez. Como Detetive, gaste 3 de energia para revelar uma carta minha. Você pode atacar uma vez por mão.",
    "attack",
  ],
  [
    "Check",
    "Passar",
    "One card is known, the other stays hidden. Check to see the turn. Save 3 energy for a Shield.",
    "Uma carta é conhecida, a outra continua oculta. Passe para ver o turn. Guarde 3 de energia para o Escudo.",
    "check",
  ],
  [
    "Shield",
    "Escudo",
    "I’m trying to see your card. Block Eagle Eye with Shield before deciding how to bet.",
    "Estou tentando ver sua carta. Bloqueie o Olho de Águia com o Escudo antes de apostar.",
    "defense",
  ],
  [
    "Raise to 50",
    "Aumentar para 50",
    "Blocked! I bet 20. You have three aces. Raise to 50 total, the most I can cover. I’ll call all-in.",
    "Bloqueado! Apostei 20. Você tem uma trinca de ases. Aumente para 50 no total, o máximo que posso cobrir. Vou pagar em all-in.",
    "raise",
  ],
  [
    "First victory",
    "Primeira vitória",
    "Three aces beat my pair of kings. You collected all 200 training chips. Real duels start with 1,000 each and a shuffled deck.",
    "Três ases venceram meu par de reis. Você ganhou as 200 fichas do treino. Os duelos reais começam com 1.000 para cada um e baralho embaralhado.",
    "end",
  ],
];
// Rebuild each frame with the real betting engine so Back is deterministic.
function replay(step) {
  let s = trainingState();
  arrange(s, "7s 2h Qh Qc 3d 4d 6c 9s 2s");
  if (step >= 3) {
    action(s, -1);
    deal(s);
    arrange(s, "Ks Qh 7s Jc Kh 7c 3d 9d 2s");
    action(s, 10);
  }
  if (step >= 4) action(s, 0);
  if (step >= 6) {
    action(s, 20);
    action(s, 20);
  }
  if (step >= 7) {
    action(s, 0);
    action(s, 0);
  }
  if (step >= 8) {
    action(s, 0);
    action(s, 0);
  }
  if (step >= 9) {
    deal(s);
    arrange(s, "As Ah Kh Qd Kc 7h 3s Ad 2c");
  }
  if (step >= 10) {
    action(s, 10);
    action(s, 0);
    action(s, 0);
  }
  if (step >= 11) {
    cast(s, 0, 0);
    s.seen[0] = s.hole[1][0];
  }
  if (step >= 12) {
    action(s, 0);
    cast(s, 1, 0);
  }
  if (step >= 13) {
    defend(s, 10);
    action(s, 20);
  }
  if (step >= 14) {
    action(s, 50);
    action(s, 30);
  }
  return s;
}
function lesson(step) {
  S.intro = true;
  save();
  let s = replay(step),
    [en, pt, e, p, target] = lessonSteps[step],
    go = "lesson(" + (step + 1) + ")";
  const focus = (k, html) => (target === k ? btn(html, go, "spot") : html);
  const alternatives = {
    fold: ["fold", "call", "raise"],
    check: ["check", "bet"],
    bet: ["check", "bet"],
    raise: ["fold", "call", "raise"],
    call: ["fold", "call", "raise"],
  };
  const labels = {
    fold: ["Fold", "Desistir"],
    check: ["Check", "Passar"],
    call: ["Call", "Pagar"],
    raise: ["Raise", "Aumentar"],
    bet: ["Bet", "Apostar"],
  };
  function studyCard(c) {
    if (target === "pair" && c != null && c % 13 === 11)
      return btn(card(c), go, "spot pairTarget");
    return card(c);
  }
  const focusAction = ["cards", "pair", "pot"].includes(target);
  page(
    "lesson",
    header(bi("Guided duel", "Duelo guiado")) +
      `<main class="camp">
 <div class="line"><small>${step + 1} / 15</small><progress max="15" value="${step + 1}"></progress>${btn(bi("Skip", "Pular"), "skipLesson()", "flat")}</div>
 ${mentor("<h3>" + bi(en, pt) + "</h3>" + bi(e, p))}
 <section class="lessonTable">
 <div>Lady Eleanor · ◉ ${s.stack[1]}</div>
 <div class="cards mini">${s.hole[1].map((c) => card(s.show || s.seen[0] === c ? c : -1)).join("")}</div>
 ${focus("pot", bi("Pot", "Pote") + " ◉ " + (s.over ? 0 : s.pot))}
 <div class="cards">${Array.from({ length: 5 }, (_, i) => studyCard(s.board[i])).join("")}</div>
 <div class="cards">${focus("cards", s.hole[0].map(studyCard).join(""))}</div>
 <div>${bi("You", "Você")} · ◉ ${s.stack[0]} · ◆ ${s.energy[0]}/10</div>
 </section>
 <div class="choices">${step === 14 ? btn(bi("Continue with hints", "Continuar com dicas"), "finishLesson()", "gold") + btn(bi("Practice", "Treinar"), "start(0,1,true)") : focusAction ? "" : (alternatives[target] || [target]).map((k) => btn(k === target ? bi(en, pt) : bi(...labels[k]), go, k === target ? "gold" : "", k !== target)).join("")}</div>
 ${step ? btn(bi("← Previous", "← Anterior"), "lesson(" + (step - 1) + ")", "flat") : ""}
 </main>`,
  );
  cue(
    step === 14
      ? "win"
      : step === 12
        ? "attack"
        : step === 13
          ? "shield"
          : step === 11
            ? "power"
            : [0, 3, 9].includes(step)
              ? "deal"
              : "flip",
  );
}
function finishLesson() {
  S.beginner = true;
  S.intro = true;
  save();
  home();
  if (!g) preview(current());
}
// Evaluate all 5-card subsets (at most 21) for highlighting and tie breaks.
function bestFive(cards) {
  if (cards.length <= 5) return cards;
  let top = -1,
    chosen;
  for (let i = 0; i < cards.length; i++) {
    const subset = bestFive(cards.filter((_, j) => j !== i)),
      v = score(subset);
    if (v > top) {
      top = v;
      chosen = subset;
    }
  }
  return chosen;
}
function handInfo(cards) {
  const best = bestFive(cards),
    v = score(best),
    rank = Math.floor(v / 15 ** 5);
  const digits = [4, 3, 2, 1, 0].map((i) => Math.floor(v / 15 ** i) % 15);
  return { best, v, rank, digits };
}
const pip = (v) => ranks[v - 2]?.replace("T", "10");
function compareText(a, b) {
  if (a.v === b.v)
    return bi(
      "Equal best five. Suits never break a tie. The pot is split.",
      "As melhores cinco cartas empatam. Naipes não desempatam. O pote é dividido.",
    );
  const [x, y] = a.v > b.v ? [a, b] : [b, a];
  if (x.rank !== y.rank)
    return bi(
      toEnglish(hands[x.rank]) +
        " beats " +
        toEnglish(hands[y.rank]).toLowerCase() +
        ".",
      hands[x.rank] + " vence " + hands[y.rank].toLowerCase() + ".",
    );
  const i = x.digits.findIndex((d, j) => d !== y.digits[j]),
    kicker = [1, 2, 3, 7].includes(x.rank) && i >= (x.rank === 2 ? 2 : 1);
  const reason = kicker
    ? bi("Deciding kicker", "Carta de desempate")
    : bi("Deciding rank", "Valor decisivo");
  return reason + " · " + pip(x.digits[i]) + " > " + pip(y.digits[i]);
}
function summaryRow(title, x) {
  return (
    '<div class="resultRow"><small>' +
    title +
    "</small><b>" +
    hands[x.rank] +
    '</b><div class="cards mini">' +
    x.best
      .slice()
      .sort((a, b) => (b % 13) - (a % 13))
      .map((c) => card(c))
      .join("") +
    "</div></div>"
  );
}
function showdown(g) {
  if (!g.show)
    return mentor(
      g.winner
        ? bi(
            "You folded. Your opponent takes the pot without showing their cards.",
            "Você desistiu. O rival leva o pote sem mostrar as cartas.",
          )
        : bi(
            "Your opponent folded. You take the pot without showing your cards.",
            "O rival desistiu. Você leva o pote sem mostrar suas cartas.",
          ),
    );
  const [a, b] = g.hole.map((h) => handInfo(h.concat(g.board)));
  return (
    mentor(compareText(a, b)) +
    '<div class="showdown">' +
    summaryRow(bi("You", "Você"), a) +
    summaryRow(bi("Opponent", "Rival"), b) +
    "</div>"
  );
}
function painted(c, side = 0, exposed = false) {
  if (c == null || c < 0 || !assist()) return card(c, exposed);
  const pool = g.hole[side].concat(g.board);
  const good =
    pool.length >= 5
      ? bestFive(pool).includes(c)
      : pool.filter((x) => x % 13 === c % 13).length > 1;
  return good
    ? card(c, exposed).replace('class="card ', 'class="card chosen ')
    : card(c, exposed);
}
function rankPanel() {
  const cards = g.hole[0].concat(g.board),
    h = handInfo(cards);
  const symbols = h.digits
    .filter(Boolean)
    .slice(0, [1, 1, 2, 1, 1, 1, 2, 1, 1, 1][h.rank])
    .map((v, i) =>
      Array([1, 2, 2, 3, 1, 1, i ? 2 : 3, 4, 1, 1][h.rank])
        .fill(pip(v))
        .join(" "),
    )
    .join(" + ");
  return (
    '<div class="rankPanel">' +
    bi("Hand rank", "Categoria") +
    " " +
    (h.rank + 1) +
    "/10 · " +
    hands[h.rank] +
    " (" +
    symbols +
    ') <meter min="0" max="10" value="' +
    (h.rank + 1) +
    '"></meter> ' +
    (cards.length < 5
      ? bi("Before the flop", "Antes do flop")
      : bi(
          "Gold outlines mark your best five",
          "Contorno dourado nas suas cinco melhores",
        )) +
    "</div>"
  );
}
let estimateCache = {};
function estimate() {
  const known = g.seen[0] == null ? [] : [g.seen[0]],
    board = g.board.slice();
  if (g.future[0] != null && !board.includes(g.future[0]))
    board.push(g.future[0]);
  const key = JSON.stringify([g.hole[0], board, known]);
  if (estimateCache.key !== key)
    estimateCache = { key, value: equity(g.hole[0], board, known, 800) };
  return estimateCache.value;
}
function suggestion() {
  const p = estimate(),
    { call, max } = limits(g),
    price = call / (g.pot + call);
  const choice =
    call && p < price
      ? "Desistir"
      : p > 0.72 && max > call
        ? call
          ? "Aumentar"
          : "Apostar"
        : call
          ? "Pagar " + call
          : "Passar";
  const why =
    call && p < price
      ? bi(
          "Calling costs too much for this estimate. Keep your remaining chips.",
          "Pagar custa caro para esta estimativa. Preserve as fichas restantes.",
        )
      : p > 0.72 && max > call
        ? bi(
            "You have a strong estimate. A small bet or raise can build the pot. Watch for a re-raise.",
            "A estimativa é favorável. Uma aposta ou aumento pequeno pode ampliar o pote. Cuidado com um novo aumento.",
          )
        : call
          ? bi(
              "Your estimated share covers the call at the current price. Later bets can change that.",
              "Sua parcela estimada cobre o custo de pagar agora. Apostas futuras podem mudar isso.",
            )
          : bi(
              "Checking costs nothing. Stay in the hand without increasing the pot.",
              "Passar é grátis. Continue na mão sem aumentar o pote.",
            );
  modal(
    bi("What should I do?", "O que devo fazer?"),
    mentor("<h3>" + choice + "</h3>" + why) +
      "<p>" +
      bi("Estimated equity", "Equidade estimada") +
      " ≈ " +
      Math.round(p * 100) +
      "%" +
      (call
        ? " · " +
          bi(
            "Break-even share for a final call",
            "Parcela mínima se for o último pagamento",
          ) +
          " " +
          (100 * price).toFixed(1) +
          "%"
        : "") +
      "</p><p>" +
      bi(
        "800 simulated deals against random cards. Ties count as half a pot. Uses only what you can see, including revealed cards. No bluff or future bet prediction.",
        "800 simulações contra cartas aleatórias. Empates contam meio pote. Só usa informações visíveis, incluindo cartas reveladas. Não prevê blefes nem apostas futuras.",
      ) +
      "</p>" +
      btn(bi("My decision", "Vou decidir"), "closeBox()", "gold"),
  );
}
function coachPanel(active) {
  if (g.over) return showdown(g);
  if (!assist() || !active) return "";
  const { call } = limits(g);
  return (
    '<div class="coach">' +
    mentor(
      bi("Estimated equity", "Equidade estimada") +
        " ≈ " +
        Math.round(estimate() * 100) +
        "%<br><small>" +
        bi(
          "Average share of the pot against random cards",
          "Parcela média do pote contra cartas aleatórias",
        ) +
        "</small>",
    ) +
    btn(bi("What should I do?", "O que devo fazer?"), "suggestion()") +
    "</div>"
  );
}
const hints = [
  ["Give up this hand", "Abandonar a mão"],
  ["Stay for free", "Continuar grátis"],
  ["Match the bet", "Igualar a aposta"],
  ["Increase the bet", "Aumentar o valor"],
  ["Open the betting", "Começar as apostas"],
];
const explain = (i) =>
  assist() ? "<small>" + bi(...hints[i]) + "</small>" : "";
const floorTopics = [
  [
    "Classic poker. Win chips without powers.",
    "Pôquer puro. Ganhe fichas sem poderes.",
  ],
  [
    "Eagle Eye reveals one hidden card. Use it before betting.",
    "Olho de Águia revela uma carta. Use antes de apostar.",
  ],
  [
    "Shield stops a peek. Keep 3 energy in reserve.",
    "Escudo impede a revelação. Reserve 3 de energia.",
  ],
  [
    "Energy returns each hand. Vampirism can steal 2.",
    "A energia volta a cada mão. Vampirismo pode roubar 2.",
  ],
  [
    "Save energy for defense after attacking. Smoke blocks peeks cheaply.",
    "Guarde energia após atacar. Fumaça bloqueia espionagem por pouco.",
  ],
  [
    "Try support before betting. Foresight shows the next card.",
    "Use suporte antes de apostar. Clarividência revela a próxima carta.",
  ],
  [
    "Build your deck. For a counterattack, equip Mirror.",
    "Monte o baralho. Para contra-atacar, equipe Espelho.",
  ],
  [
    "Mirror reflects an attack. Keep 5 energy available.",
    "Espelho reflete um ataque. Reserve 5 de energia.",
  ],
  [
    "Combine one support, one attack and one defense.",
    "Combine um suporte, um ataque e uma defesa.",
  ],
  [
    "The Baron can reflect your attack. Choose your timing.",
    "O Barão pode refletir seu ataque. Escolha o momento.",
  ],
];
function guidedSets(id, free) {
  if (free || !S.beginner || id >= 10) return [S.set.slice(), loadout(id)];
  const player = [
    [],
    [0],
    [0, 10],
    [0, 1, 10],
    [0, 1, 10, 12],
    [0, 1, 10, 12, 20, 21],
  ];
  const opponents = [
    [],
    [],
    [0],
    [0, 1],
    [0, 1, 10],
    [0, 1, 10, 20],
    [0, 1, 10, 20],
    [0, 1, 10, 11],
  ];
  return [player[id] || S.set.slice(), opponents[id] || loadout(id)];
}

const challenges = [
  "As Qd 7s 2d Kc 7h 4s 9d 3c",
  "9d 3c Ah 4c 9s 3h Ad 6c 2h",
  "Qd Qs Js 2c Jh Jd 3h 7s 4d",
  "2h 3h 7d 7c 4d 5s 6c 7s 8d",
  "As 5s Jh Jd 9s 8s 7s Tc 2d",
  "Ad Td Kh Ks Kc Ah Ac 7d 6h",
  "4s 4h 9s 9h Ad Kd Qd Jd Td",
  "As Jh Qd Tc Kc Kh 8s 4d 2h",
  "Qh Qc As 2s 3h 4d 5s Jd 9s",
  "Ts 9s Ad Ah 8s 7s 6s Ac As",
];
function quiz(q, points, pick = null) {
  if (q === challenges.length)
    return page(
      "quiz",
      header(bi("Poker school", "Escola de pôquer")) +
        '<main class="camp">' +
        mentor(
          bi("Lesson complete", "Lição concluída") + " · " + points + " / " + q,
        ) +
        learnLink("Try again", "Tentar novamente", "quiz(0,0)", "gold") +
        learnLink("Academy", "Academia", "academy()") +
        "</main>",
    );
  const cards = unpack(challenges[q]),
    board = cards.slice(4),
    a = handInfo(cards.slice(0, 2).concat(board)),
    b = handInfo(cards.slice(2, 4).concat(board));
  const ans = a.v === b.v ? 2 : a.v > b.v ? 0 : 1,
    done = pick !== null;
  const opts = ["A", "B", bi("Tie", "Empate")];
  page(
    "quiz",
    header(bi("Poker school", "Escola de pôquer")) +
      `<main class="camp">
 <div class="over">${q + 1} / 10 &nbsp; • &nbsp; ${bi("Score", "Acertos")} ${points}</div><h2>${bi("Who wins?", "Quem vence?")}</h2>
 <section class="lessonTable">${bi("Shared cards", "Cartas da mesa")}<div class="cards">${board.map((c) => card(c)).join("")}</div>
 <div class="showdown">${[0, 1]
   .map(
     (i) =>
       "<div><b>" +
       opts[i] +
       '</b><div class="cards">' +
       cards
         .slice(i * 2, i * 2 + 2)
         .map((c) => card(c))
         .join("") +
       "</div></div>",
   )
   .join("")}</div></section>
 ${done ? mentor((pick === ans ? bi("Correct!", "Acertou!") : bi("Answer", "Resposta") + " · " + opts[ans]) + "<br>" + compareText(a, b)) + '<div class="showdown">' + summaryRow("A", a) + summaryRow("B", b) + "</div>" + learnLink("Continue", "Continuar", "quiz(" + (q + 1) + "," + (points + Number(pick === ans)) + ")", "gold") : '<div class="choices">' + opts.map((x, i) => btn(x, "quiz(" + q + "," + points + "," + i + ")")).join("") + "</div>"}
 </main>`,
  );
}
function lab(group = 0) {
  page(
    "lab",
    header(bi("Power training", "Treino de poderes")) +
      '<main class="camp"><h2>' +
      bi("Power training", "Treino de poderes") +
      "</h2>" +
      mentor(
        bi(
          "All powers are available here. Each test starts with a suitable situation and uses the real effect.",
          "Todos os poderes estão disponíveis aqui. Cada teste começa em uma situação adequada e usa o efeito real.",
        ),
      ) +
      '<div class="choices">' +
      typeNames
        .map((x, i) => btn(x, "lab(" + i + ")", i === group ? "on" : ""))
        .join("") +
      '</div><div class="labGrid">' +
      powers
        .map(([name, c], k) =>
          group === kind(k)
            ? btn(
                name + " · " + c + " ◆",
                "experiment(" + k + ")",
                "type" + group,
              )
            : "",
        )
        .join("") +
      "</div></main>",
  );
}
function experiment(k, run = false) {
  const s = trainingState();
  s.hero = 1;
  s.set = [[k], [0, 1, 2, 3, 5, 10, 12, 20]];
  arrange(s, "Ac Jh Kd Kc 4d 6s 8h Ts 9h");
  s.energy = [6, 6];
  if (k < 10) s.set[1] = [0, 1, 2];
  if (kind(k) === 1) s.pending = { i: 1, k: { 13: 1, 16: 3, 17: 2 }[k] ?? 0 };
  if (k === 19) s.energy[0] = 1;
  if (k === 23) s.poison[0] = 2;
  if (k === 34) {
    s.silence[0] = true;
    s.tapped[0] = [0];
  }
  if (k === 30) s.stack[0] = 45;
  if (k === 35) {
    s.board = s.pack.splice(0, 5);
    s.bet = [0, 0];
  }
  const situation = s.pending
    ? bi("Incoming attack", "Ataque recebido") + " · " + powers[s.pending.k][0]
    : k === 23
      ? bi("Poisoned", "Sob veneno")
      : k === 34
        ? bi("Silenced and sabotaged", "Silêncio e sabotagem")
        : k === 30
          ? bi("You have fewer chips", "Você tem menos fichas")
          : k === 35
            ? "River"
            : bi("Facing a bet before the flop", "Aposta antes do flop");
  const before = s.energy.slice();
  if (run) {
    if (s.pending) defend(s, k);
    else cast(s, 0, k);
    if (k === 29) {
      s.turn = 1;
      cast(s, 1, 0);
    }
    cue(["attack", "shield", "power"][kind(k)]);
  }
  const effect =
    [
      null,
      null,
      ["Opponent cannot attack", "Rival sem ataque"],
      ["Two hands of reduced recovery", "Recuperação reduzida por duas mãos"],
      null,
      null,
      ["Opponent costs +2", "Custos do rival +2"],
      ["Opponent support disabled", "Suporte rival bloqueado"],
    ][k] ||
    {
      23: ["Poison removed", "Veneno removido"],
      24: ["Remaining powers cost 2 less", "Outros poderes custam 2 a menos"],
      25: ["Attack forfeited", "Ataque renunciado"],
      34: ["Powers restored", "Poderes restaurados"],
    }[k];
  modal(
    powers[k][0],
    mentor(powers[k][2]) +
      "<p>" +
      situation +
      '</p><div class="cards mini">' +
      s.hole[0].map((c) => card(c)).join("") +
      " · " +
      s.hole[1].map((c) => card(s.seen[0] === c ? c : -1)).join("") +
      "</div><p>" +
      [bi("You", "Você"), bi("Opponent", "Rival")]
        .map((v, i) => v + " ◆ " + before[i] + (run ? " → " + s.energy[i] : ""))
        .join(" &nbsp; ") +
      "</p>" +
      (run
        ? "<p>" +
          s.log.join("<br>") +
          "</p>" +
          (effect ? bi(...effect) : "") +
          (s.bonus[0]
            ? bi("Next hand bonus", "Bônus na próxima mão") + " +" + s.bonus[0]
            : "") +
          learnLink("New example", "Novo exemplo", "experiment(" + k + ")") +
          learnLink(
            "Choose another power",
            "Escolher outro poder",
            "closeBox()",
            "gold",
          )
        : learnLink(
            "Try this power",
            "Testar poder",
            "experiment(" + k + ",true)",
            "gold",
          )),
  );
}
// 1.4.1 — Exportar e importar o progresso (sem servidor).
function saveCode() {
  const data = JSON.stringify(Object.assign({}, S, { game: S.game ?? null }));
  return "TOS1." + btoa(unescape(encodeURIComponent(data)));
}
function saveBox(msg = "") {
  const code = saveCode();
  modal(
    bi("Save & transfer progress", "Salvar e transferir progresso"),
    mentor(
      bi(
        "Your progress lives only in this browser. Copy this code to keep a backup, or paste it on another device or browser to continue there.",
        "Seu progresso fica só neste navegador. Copie este código para guardar uma cópia, ou cole em outro aparelho ou navegador para continuar lá.",
      ),
    ) +
      (msg ? '<p class="audio ' + msg[0] + '" role="status">' + msg[1] + "</p>" : "") +
      "<h3>" + bi("1. Your save code", "1. Seu código de progresso") + "</h3>" +
      '<textarea id="saveOut" readonly rows="4" style="width:100%;font:12px monospace;background:#0b1416;color:#f7eddb;border:1px solid #92704599;border-radius:8px;padding:8px">' +
      code +
      "</textarea>" +
      btn(bi("Copy code", "Copiar código"), "copySave()", "gold") +
      btn(bi("Download as file", "Baixar como arquivo"), "downloadSave()") +
      "<h3>" + bi("2. Load a save code", "2. Carregar um código") + "</h3>" +
      '<textarea id="saveIn" rows="4" placeholder="TOS1..." style="width:100%;font:12px monospace;background:#0b1416;color:#f7eddb;border:1px solid #92704599;border-radius:8px;padding:8px"></textarea>' +
      btn(bi("Load progress", "Carregar progresso"), "loadSave(false)") +
      "<p><small>" +
      bi(
        "Loading a code replaces the progress in this browser.",
        "Carregar um código substitui o progresso deste navegador.",
      ) +
      "</small></p>",
  );
}
function copySave() {
  const t = document.getElementById("saveOut");
  t.select();
  const ok = () =>
    saveBox(["ok", bi("Code copied. Keep it somewhere safe.", "Código copiado. Guarde em um lugar seguro.")]);
  try {
    navigator.clipboard.writeText(t.value).then(ok, () => {
      document.execCommand("copy");
      ok();
    });
  } catch {
    document.execCommand("copy");
    ok();
  }
}
function downloadSave() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([saveCode()], { type: "text/plain" }));
  a.download = "tower-of-spades-save.txt";
  document.body.append(a);
  a.click();
  a.remove();
}
function readSave(raw) {
  const text = (raw || "").trim();
  if (!text.startsWith("TOS1.")) return null;
  try {
    const d = JSON.parse(decodeURIComponent(escape(atob(text.slice(5)))));
    if (typeof d !== "object" || typeof d.level !== "number" || !Array.isArray(d.set)) return null;
    return d;
  } catch {
    return null;
  }
}
function loadSave(confirmed) {
  const box2 = document.getElementById("saveIn");
  const raw = confirmed ? window.__pendingSave : box2 && box2.value;
  const d = readSave(raw);
  if (!d)
    return saveBox(["bad", bi("This code is not valid. Copy the whole code, starting with TOS1.", "Este código não é válido. Copie o código inteiro, começando por TOS1.")]);
  if (!confirmed) {
    window.__pendingSave = raw;
    return modal(
      bi("Replace progress?", "Substituir o progresso?"),
      mentor(
        bi("The code has ", "O código tem ") + d.level + bi(" floors cleared and ", " andares vencidos e ") + (d.wins || 0) + bi(" wins. Your current progress in this browser will be replaced.", " vitórias. O progresso atual deste navegador será substituído."),
      ) +
        btn(bi("Yes, load it", "Sim, carregar"), "loadSave(true)", "gold") +
        btn(bi("Cancel", "Cancelar"), "saveBox()"),
    );
  }
  try {
    localStorage.setItem("espadas.1", JSON.stringify(d));
    location.reload();
  } catch {
    saveBox(["bad", bi("This browser is blocking saved data, so the code could not be loaded here.", "Este navegador está bloqueando dados salvos, então o código não pôde ser carregado aqui.")]);
  }
}
