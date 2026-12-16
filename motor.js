// Cartas 0..51. Cada grupo de 13 representa um naipe.
const ranks = "23456789TJQKA",
  suits = "♠♥♦♣",
  deck = () => Array.from({ length: 52 }, (_, i) => i);
const label = (c) => ranks[c % 13].replace("T", "10") + suits[(c / 13) | 0];
const hands = [
  "Carta alta",
  "Um par",
  "Dois pares",
  "Trinca",
  "Sequência",
  "Flush",
  "Full house",
  "Quadra",
  "Straight flush",
  "Royal flush",
];
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
// Codificação lexicográfica em base 15. Desempate pelas cinco melhores cartas.
function score(cards) {
  const count = Array(15).fill(0),
    colors = [[], [], [], []];
  for (let c of cards) {
    let r = (c % 13) + 2;
    count[r]++;
    colors[(c / 13) | 0].push(r);
  }
  let high = [],
    pairs = [],
    tris = [],
    four = [];
  for (let i = 14; i >= 2; i--)
    if (count[i]) {
      high.push(i);
      [null, null, pairs, tris, four][count[i]]?.push(i);
    }
  function straight(a) {
    let n = 0;
    for (let i = 14; i >= 1; i--) {
      n = a.includes(i === 1 ? 14 : i) ? n + 1 : 0;
      if (n === 5) return i + 4;
    }
  }
  const val = (k, ...v) =>
    [0, 1, 2, 3, 4].reduce((s, i) => 15 * s + (v[i] || 0), k);
  const rest = (...exclude) => high.filter((x) => !exclude.includes(x));
  let flush = colors.find((a) => a.length >= 5),
    sf = flush && straight(flush);
  if (sf) return val(sf === 14 ? 9 : 8, sf);
  if (four.length) return val(7, four[0], rest(four[0])[0]);
  if (tris.length && (tris[1] || pairs.length))
    return val(6, tris[0], Math.max(tris[1] || 0, pairs[0] || 0));
  if (flush) return val(5, ...flush.sort((a, b) => b - a));
  if (straight(high)) return val(4, straight(high));
  if (tris.length) return val(3, tris[0], ...rest(tris[0]).slice(0, 2));
  if (pairs.length > 1)
    return val(2, pairs[0], pairs[1], rest(...pairs.slice(0, 2))[0]);
  if (pairs.length) return val(1, pairs[0], ...rest(pairs[0]).slice(0, 3));
  return val(0, ...high);
}
const category = (a) => hands[Math.floor(score(a) / 15 ** 5)];
// A simulação só recebe informações conhecidas pelo participante.
function equity(own, board, known = [], runs = 100) {
  let pool = deck().filter((c) => ![...own, ...board, ...known].includes(c)),
    wins = 0;
  for (let t = 0; t < runs; t++) {
    const p = shuffle(pool.slice()),
      other = known.slice(),
      b = board.slice();
    while (other.length < 2) other.push(p.pop());
    while (b.length < 5) b.push(p.pop());
    wins += (1 + Math.sign(score(own.concat(b)) - score(other.concat(b)))) / 2;
  }
  return wins / runs;
}
function deal(g) {
  g.hand++;
  const bb = Math.min(1000, 20 * 2 ** Math.floor((g.hand - 1) / 6)),
    d = shuffle(deck());
  const button = g.hand % 2 ? 0 : 1;
  Object.assign(g, {
    bb,
    button,
    turn: button,
    bet: [0, 0],
    pot: 0,
    hole: [d.splice(0, 2), d.splice(0, 2)],
    pack: d,
    board: [],
    acted: [false, false],
    step: bb,
    over: false,
    show: false,
    log: [],
    seen: [null, null],
    used: [false, false],
    blocked: [false, false],
    future: [null, null],
    hint: "",
    pending: null,
    weak: [false, false],
    silence: [false, false],
    discount: [0, 0],
    aura: [false, false],
    tapped: [[], []],
    extra: [false, false],
  });
  for (let i of [0, 1]) {
    if (g.hand > 1)
      g.energy[i] = Math.min(
        10,
        g.energy[i] + (g.poison[i] ? 1 : 2) + g.bonus[i],
      );
    g.poison[i] = Math.max(0, g.poison[i] - 1);
    g.bonus[i] = 0;
  }
  const cap = Math.min(...g.stack);
  pay(g, button, Math.min(cap, bb / 2));
  pay(g, 1 - button, Math.min(cap, bb));
  if (!g.stack[button]) settle(g);
}
function pay(g, i, n) {
  g.stack[i] -= n;
  g.bet[i] += n;
  g.pot += n;
}
function limits(g) {
  const i = g.turn,
    j = 1 - i,
    call = g.bet[j] - g.bet[i],
    max = Math.min(g.stack[i], g.stack[j] + call);
  return { call, max, min: Math.min(max, call + g.step) };
}
function settle(g, fold) {
  g.show = fold === undefined;
  if (g.show) while (g.board.length < 5) g.board.push(g.pack.pop());
  const v = g.hole.map((h) => score(h.concat(g.board)));
  const winner = g.show ? (v[0] === v[1] ? -1 : v[0] > v[1] ? 0 : 1) : 1 - fold;
  if (winner === -1) {
    g.stack[0] += g.pot / 2;
    g.stack[1] += g.pot / 2;
  } else g.stack[winner] += g.pot;
  g.result =
    (winner === -1 ? "Empate" : winner ? "Rival venceu" : "Você venceu") +
    " · " +
    g.pot +
    " fichas" +
    (g.show
      ? " · " + category(g.hole[Math.max(0, winner)].concat(g.board))
      : " · desistência");
  g.winner = winner;
  g.pot = 0;
  g.over = true;
}
function action(g, n) {
  if (g.over || g.pending) return;
  const i = g.turn,
    j = 1 - i,
    { call, min, max } = limits(g);
  if (n === -1) return settle(g, i);
  if (!Number.isInteger(n) || n > max || n < call || (n > call && n < min))
    throw Error("Aposta inválida");
  pay(g, i, n);
  g.log.unshift(
    (i ? "Rival" : "Você") +
      (n > call ? " aumentou para " + g.bet[i] : n ? " pagou " + n : " passou"),
  );
  if (n > call) {
    g.step = n - call;
    g.acted[j] = false;
  }
  g.acted[i] = true;
  g.turn = j;
  if (g.acted.every(Boolean) && g.bet[0] === g.bet[1]) {
    if (g.board.length === 5 || !Math.min(...g.stack)) return settle(g);
    let k = g.board.length ? 1 : 3;
    while (k--) g.board.push(g.pack.pop());
    g.bet = [0, 0];
    g.step = g.bb;
    g.acted = [false, false];
    g.turn = 1 - g.button;
    g.hint = "";
  }
}
function robot(g) {
  const { call, min, max } = limits(g),
    skill = (g.id + 5) / 65,
    style = g.id % 4;
  const b = g.board.slice();
  if (g.future[1] != null && !b.includes(g.future[1])) b.push(g.future[1]);
  const p = equity(
    g.hole[1],
    b,
    g.seen[1] == null ? [] : [g.seen[1]],
    35 + Math.round(skill * 135),
  );
  const read = p + (Math.random() - 0.5) * (0.48 - 0.42 * skill);
  const bluff =
    Math.random() <
    (style === 2 ? 0.23 : 0.055) +
      Math.min(0.1, (g.folds / (g.hand + 5)) * skill * 0.2);
  if (
    call &&
    !bluff &&
    read < call / (g.pot + call) + 0.06 + (style === 1 ? 0.08 : 0)
  )
    return -1;
  if (
    max > call &&
    (bluff || read > 0.69 - (style === 3 ? 0.13 : 0)) &&
    Math.random() < 0.68
  )
    return Math.min(
      max,
      Math.max(
        min,
        call + Math.round((g.pot + call) * (0.35 + Math.random() * 0.65)),
      ),
    );
  return call;
}
