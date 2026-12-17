const $ = (s) => document.querySelector(s),
  app = $("#app"),
  box = $("#box");
let S = {
    level: 0,
    beginner: false,
    intro: false,
    hero: 0,
    set: initial.slice(),
    wins: 0,
    loss: 0,
    hands: 0,
    blocks: 0,
    sound: true,
    music: 45,
    fx: 70,
  },
  g,
  timer,
  audio,
  tab = 0,
  screen = "",
  volatile = false;
try {
  Object.assign(S, JSON.parse(localStorage.getItem("espadas.1")) || {});
} catch {
  volatile = true;
}
g = S.game;
function save() {
  if (!g?.practice) S.game = g;
  try {
    localStorage.setItem("espadas.1", JSON.stringify(S));
  } catch {
    volatile = true;
  }
}
const btn = (label, fn, cls = "", disabled = false) =>
  `<button class="${cls}" onclick="${fn.replaceAll('"', "&quot;")}" ${disabled ? "disabled" : ""}>${label}</button>`;
const portrait = (i) =>
  `<i class="portrait" style="background-position:${((i % 4) * 100) / 3}% ${(Math.floor(i / 4) * 100) / 3}%"></i>`;
const floor = (id) =>
  id === 60
    ? "Desafio secreto"
    : towers[Math.floor(id / 10)] + " · Andar " + ((id % 10) + 1);
const current = () => Math.min(60, S.level);
const unlocked = () => unlockOrder.slice(0, 8 + Math.ceil(S.level / 2));
const soundBtn = () =>
  btn(
    "♫ Som" + (soundTrouble() ? " ⚠" : ""),
    "unlockAudio();helpPage(4)",
    "flat",
  );
const helpBtn = () => btn("? Ajuda", "helpPage()", "flat gold");
function header(title = "") {
  return `<header>${btn("♠ <span>Torre de Espadas</span>", "home()", "brand")}<small>${title}</small><nav>${localeButton()}${soundBtn()}${helpBtn()}${btn(title ? "Voltar" : "Perfil", title ? "home()" : "profile()", "flat")}</nav></header>`;
}
function modal(title, html) {
  box.innerHTML =
    '<div class="modalTools">' +
    localeButton() +
    helpBtn() +
    soundBtn() +
    btn("Fechar ×", "closeBox()", "flat") +
    "</div>" +
    "<h2>" +
    title +
    "</h2>" +
    html;
  localize(box);
  if (!box.open) box.showModal();
  box.scrollTop = 0;
}
function closeBox() {
  if (box.querySelector(".welcomeArt")) {
    S.intro = true;
    save();
  }
  box.close();
  if (screen === "play" && !g.pending) render();
}
box.oncancel = (e) => {
  e.preventDefault();
  closeBox();
};
function page(id, html) {
  clearTimeout(timer);
  box.close();
  screen = id;
  document.body.className =
    id + (S.four ? " four" : "") + (S.motion ? " still" : "");
  app.innerHTML = html;
  localize(app);
  scrollTo(0, 0);
}
function home() {
  if (g?.practice) g = S.game;
  if (g?.finished) g = null;
  save();
  page(
    "home",
    header() +
      `<main class="hero"><div class="over">♦ &nbsp; TEXAS HOLD’EM &nbsp; / &nbsp; CAMPANHA SOLO</div>
 <h1>Torre <em>de</em><br>Espadas</h1>
 <div class="rule">◆</div>
 <p>Domine o blefe. Conquiste as seis torres.<br>Seu próximo rival é <b>${names[g?.id ?? current()]}</b>.</p>
 <div class="menu">${btn((g ? "Retomar duelo" : S.level ? "Continuar campanha" : "Iniciar campanha") + " <span>→</span>", g ? "play()" : "preview(current())", "gold")}
 ${btn(bi("Learn to play · Academy", "Aprenda a jogar · Academia"), "academy()", "schoolHome")}
 ${btn("♜ &nbsp; Torres", "tower()")}${btn("♧ &nbsp; Baralho", "collection()")}${btn("Personagens", "characters()")}${btn("Duelo livre", "freePlay()")}</div></main>
 <footer><span>Jogo gratuito • Fichas fictícias, sem prêmios ou saques.</span>
 ${volatile ? "Salvamento indisponível." : S.level + " / 61 rivais vencidos"}
 <a href="guide.html">Guia do jogador</a><a href="privacy.html">Privacidade</a></footer>`,
  );
}
function profile() {
  modal(
    "Seu perfil",
    `<div class="row">${portrait(heroes[S.hero][1])}<h3>${heroes[S.hero][0]}</h3></div>
 <p>${S.wins} vitórias • ${S.loss} derrotas • ${S.hands} mãos<br>${S.blocks} defesas • ${unlocked().length} / 36 poderes</p>
 ${["Primeiro duelo", "Primeira vitória", "Sentinela • 10 defesas", "Uma torre conquistada", "Veterano • 100 mãos", "Mestre das torres"].map((x, i) => "<p>" + ([S.hands, S.wins, S.blocks >= 10, S.level >= 10, S.hands >= 100, S.level === 61][i] ? "◆ " : "◇ ") + x + "</p>").join("")}
 ${btn(bi("Save & transfer progress", "Salvar e transferir progresso"), "saveBox()", "gold")} ${modeButton()} ${btn("Quatro cores " + (S.four ? "✓" : ""), "S.four=!S.four;home();profile()")}${btn("Reduzir movimento " + (S.motion ? "✓" : ""), "S.motion=!S.motion;home();profile()")}`,
  );
}
function freePlay() {
  modal(
    "Duelo livre",
    "<p>Enfrente um rival já alcançado. Esses duelos não avançam a campanha.</p>" +
      Array.from({ length: current() + 1 }, (_, i) =>
        btn(names[i], "preview(" + i + ",1)"),
      ).join(""),
  );
}
function tower(t = Math.floor(current() / 10)) {
  let ids = Array.from(
    { length: t === 6 ? 1 : 10 },
    (_, i) => 10 * t + i,
  ).reverse();
  page(
    "panel",
    header("Campanha") +
      `<main class="wrap"><div class="over">CAMPANHA &nbsp; ◆ &nbsp; ${S.level} / 61</div><h2>${t === 6 ? "" : "Torre • "}${towers[t]}</h2>
 <div class="tabs">${towers.map((x, i) => btn(x, "tower(" + i + ")", t === i ? "on" : "")).join("")}</div>
 <div class="ladder">${ids.map((i) => btn(portrait(pics[i]) + "<span><small>" + (i === 60 ? "SECRETO" : i % 10 === 9 ? "CHEFE" : i % 10 === 4 ? "SUBCHEFE" : "ANDAR " + ((i % 10) + 1)) + "</small><br>" + names[i] + "</span><b>" + (i < S.level ? "✓" : i === current() ? "Jogar →" : "Bloqueado") + "</b>", "preview(" + i + ")", i === current() ? "on" : "", i > current())).join("")}</div></main>`,
  );
}
function preview(id, mode = 0) {
  if (id > current()) return;
  modal(
    names[id],
    `<div class="row">${portrait(pics[id])}<div>${floor(id)}<p>${styles[id % 4]} • ${id % 10 === 9 || id === 60 ? "Chefe" : "Rival"}</p></div></div>
 <p>“${["Deixe as cartas falarem.", "Quanto vale a sua paciência?", "Acredita em tudo que vê?", "Não vou deixar uma ficha para trás."][id % 4]}”</p>
 ${!mode && S.beginner && id < 10 ? mentor(bi(...floorTopics[id])) : ""}<h3>Poderes do rival</h3><p>${
   guidedSets(id, mode)[1]
     .map((i) => powers[i][0])
     .join(" • ") || bi("No powers", "Sem poderes")
 }</p>
 <p>Você joga como <b>${heroes[S.hero][0]}</b>. ${heroes[S.hero][2]}</p>
 ${g && !g.finished ? '<p class="alert">Iniciar outro duelo substitui a partida em andamento.</p>' + btn("Retomar " + names[g.id], "play()") : ""}
 ${!mode && S.beginner && id < 6 ? bi("Training deck selected automatically.", "Baralho de treino selecionado automaticamente.") + "<br>" : btn("Preparar baralho", "collection()")}${btn("Iniciar duelo", "start(" + id + "," + mode + ")", "gold", S.set.length !== 8 && (mode || !S.beginner || id >= 6))}${S.set.length !== 8 && (mode || !S.beginner || id >= 6) ? "<p>Equipe 8 poderes antes de jogar.</p>" : ""}`,
  );
}
function characters() {
  page(
    "panel",
    header("Personagens") +
      '<main class="wrap"><h2>Escolha seu personagem</h2><p>Válido para novos duelos.</p><div class="grid">' +
      heroes
        .map(([name, p, desc], i) => {
          const need = Math.max(0, (i - 2) * 8);
          return btn(
            portrait(p) +
              "<h3>" +
              name +
              "</h3>" +
              desc +
              "<p>" +
              (need > S.level
                ? "Vença " + need + " rivais"
                : i === S.hero
                  ? "◆ Selecionado"
                  : "Selecionar") +
              "</p>",
            "S.hero=" + i + ";save();characters()",
            S.hero === i ? "on" : "",
            need > S.level,
          );
        })
        .join("") +
      "</div></main>",
  );
}
function toggle(k) {
  let p = S.set.indexOf(k);
  if (p >= 0) S.set.splice(p, 1);
  else if (S.set.length < 8) S.set.push(k);
  save();
  collection();
}
function collection() {
  let y = screen === "deck" ? scrollY : 0;
  page(
    "deck",
    header("Coleção") +
      `<main class="wrap"><h2>Baralho de poderes</h2><p>Selecione 8 poderes para o próximo duelo. Remova um equipado para trocar.</p><div class="tabs sticky"><b>${S.set.length} / 8 &nbsp;</b>${btn("Restaurar", "S.set=initial.slice();save();collection()")}${btn("Campanha", "preview(current())", "gold", S.set.length !== 8)}</div>
 <div class="grid">${powers
   .map(([n, c, d], k) => {
     let on = S.set.includes(k),
       locked = !unlocked().includes(k);
     return btn(
       "<small>" +
         typeNames[kind(k)] +
         " • " +
         c +
         " ◆</small><h3>" +
         n +
         "</h3>" +
         d +
         "<p>" +
         (locked
           ? "Vença " + ((unlockOrder.indexOf(k) - 8) * 2 + 1) + " rivais"
           : on
             ? "✓ Equipado"
             : "Equipar") +
         "</p>",
       "toggle(" + k + ")",
       "type" + kind(k) + (on ? " on" : ""),
       locked || (!on && S.set.length === 8),
     );
   })
   .join("")}</div></main>`,
  );
  scrollTo(0, y);
}
function start(id, free, practice = false) {
  if (
    (!practice && S.set.length !== 8 && (free || !S.beginner || id >= 6)) ||
    id > current()
  )
    return;
  g = {
    id,
    free,
    hero: S.hero,
    practice,
    guided: !free && S.beginner && id < 10,
    set: practice ? [initial.slice(), loadout(0)] : guidedSets(id, free),
    stack: [1000, 1000],
    energy: [S.hero === 1 ? 6 : S.hero === 6 ? 7 : 4, 4],
    poison: [0, 0],
    bonus: [0, 0],
    charged: [false, false],
    hand: 0,
    folds: 0,
  };
  deal(g);
  cue("deal");
  play();
}
function play() {
  page("play", "");
  render();
}
function card(c, exposed = false) {
  if (c == null) return '<div class="card blank"></div>';
  if (c < 0) return '<div class="card back">♠</div>';
  let s = (c / 13) | 0;
  return `<div class="card suit${s}">${ranks[c % 13].replace("T", "10")}<strong>${suits[s]}</strong>${exposed ? "<small>VISTA</small>" : ""}</div>`;
}
function status(i) {
  const h = heroes[g.hero],
    list = ["Veneno", "Geada", "Silêncio", "Eclipse", "Fortaleza"].filter(
      (_, a) => [g.poison, g.weak, g.silence, g.blocked, g.aura][a][i],
    );
  return `<div class="player">${portrait(i ? pics[g.id] : h[1])}<div><b>${i ? names[g.id] : h[0]}${i === g.button ? " Ⓓ" : ""}</b>
 <div class="chips">◉ ${g.stack[i]} &nbsp; <span>◆ ${g.energy[i]}/10</span></div><small>${list.join(" • ") || "Na rodada " + g.bet[i]}</small></div></div>`;
}
function outcome() {
  if (!g.over || g.counted === g.hand) return;
  g.counted = g.hand;
  if (!g.practice) S.hands++;
  if (!Math.min(...g.stack)) {
    g.finished = true;
    if (g.stack[0]) {
      if (!g.practice) S.wins++;
      if (!g.free && S.level === g.id) {
        S.level++;
        g.advance = true;
      }
    } else if (!g.practice) S.loss++;
  }
  cue(
    g.finished
      ? g.stack[0]
        ? "win"
        : "lose"
      : g.winner === -1
        ? "tie"
        : "pot",
  );
}
let lastBoard = 0;
function render() {
  clearTimeout(timer);
  if (g.board.length > lastBoard) cue("flip");
  lastBoard = g.board.length;
  outcome();
  save();
  const { call, max } = limits(g),
    active = !g.over && !g.turn && !g.pending;
  const stage = ["Pré-flop", "", "", "Flop", "Turn", "River"][g.board.length];
  let controls = g.over
    ? g.finished
      ? btn("Revanche", "start(g.id,g.free,g.practice)") +
        btn(
          g.advance && S.level < 61 ? "Próximo rival →" : "Voltar ao início",
          g.advance && S.level < 61 ? "preview(current())" : "home()",
          "gold",
        )
      : btn("Próxima mão →", "deal(g);cue('deal');render()", "gold")
    : g.pending
      ? btn("Escolher defesa", "defenseBox()", "gold")
      : g.turn
        ? '<span class="wait">Rival pensando…</span>'
        : btn("Desistir" + explain(0), "foldAsk()", "fold") +
          btn(
            call ? "Pagar " + call + explain(2) : "Passar" + explain(1),
            "callBet()",
            "gold",
          ) +
          btn(
            call ? "Aumentar" + explain(3) : "Apostar" + explain(4),
            "raiseBox()",
            "",
            max <= call,
          );
  app.innerHTML =
    header(g.practice ? bi("Practice", "Treino") : floor(g.id)) +
    `<main class="arena"><div class="line"><small>${g.id === 59 ? `Fase ${phase(g)} • ` : ""}Mão ${g.hand} • Blinds ${g.bb / 2}/${g.bb}</small>${btn("Histórico", "historyBox()", "flat")}</div>
 ${g.practice ? '<div class="roundTip">' + bi("Practice • No progress saved", "Treino • Sem salvar progresso") + "</div>" : g.guided && g.hand === 1 ? '<div class="roundTip">' + bi(...floorTopics[g.id]) + "</div>" : ""}<section class="felt"><div class="seat">${status(1)}<div class="cards mini">${g.hole[1].map((c) => painted(g.show || g.seen[0] === c ? c : -1, 1)).join("")}</div></div>
 <div class="pot">${stage} &nbsp; ◆ &nbsp; ${g.over ? "Fim da mão" : "Pote " + g.pot}</div>
 <div class="cards">${Array.from({ length: 5 }, (_, i) => painted(g.board[i])).join("")}</div>
 <div class="pot">${assist() ? rankPanel() : category(g.hole[0].concat(g.board))} ${g.hint ? " • " + g.hint : ""}</div>
 <div class="seat">${status(0)}<div class="cards">${g.hole[0].map((c) => painted(c, 0, g.seen[1] === c)).join("")}</div></div></section>
 <div class="notice" role="status">${g.finished ? (g.stack[0] ? (S.level === 61 && g.advance ? "Mestre supremo!" : "Duelo vencido!") : "Derrota") + " • " : ""}${g.over ? g.result : g.log[0] || "Blinds na mesa"}${g.advance && S.level % 2 && S.level <= 55 ? " • Novo poder: " + powers[unlockOrder[7 + Math.ceil(S.level / 2)]][0] : ""}</div>
 <div class="controls">${controls}</div>
 ${coachPanel(active)}
 <div class="line">${g.practice ? btn(bi("End practice", "Sair do treino"), "home()", "flat") : modeButton()}<small>${!g.set[0].length ? bi("Classic hand", "Mão clássica") : active ? "Sua vez • Poderes opcionais" : "Poderes"} </small><small>◆ Energia</small></div>
 <div class="skills">${g.set[0].map((k) => btn("<small>" + ["✦", "◈", "✧"][kind(k)] + " " + typeNames[kind(k)] + " · " + cost(g, 0, k) + " ◆</small><br>" + powers[k][0], "inspect(" + k + ")", "type" + kind(k) + (active && available(g, 0, k) && kind(k) !== 1 ? "" : " muted"))).join("")}</div></main>`;
  localize(app);
  if (g.pending && !box.open) defenseBox();
  if (!g.over && g.turn && !g.pending && !box.open)
    timer = setTimeout(aiMove, S.motion ? 100 : 690);
}
function phase(g) {
  return g.id !== 59 ? 1 : g.stack[1] > 700 ? 1 : g.stack[1] > 300 ? 2 : 3;
}
function aiMove() {
  if (
    screen !== "play" ||
    help.open ||
    box.open ||
    g.over ||
    !g.turn ||
    g.pending
  )
    return;
  const opts = g.set[1].filter((k) => available(g, 1, k));
  let a = opts.filter((k) => k < 8);
  if (
    a.length &&
    Math.random() <
      (assist() ? 0.25 : 0.43) + g.id * 0.008 + (phase(g) - 1) * 0.06
  ) {
    cast(g, 1, g.id === 59 ? a[(phase(g) - 1) % a.length] : a[0]);
    cue("attack");
    render();
    return;
  }
  let u = opts.filter((k) => k >= 20);
  if (u.length && Math.random() < 0.38) {
    cast(g, 1, u[0]);
    cue("power");
    render();
    return;
  }
  let n = robot(g);
  if (assist()) {
    const { call, min } = limits(g);
    if (n > call) n = Math.random() < 0.55 ? call : min;
    else if (n === call && call > 0 && Math.random() < 0.13) n = -1;
  }
  cue(n > 0 ? "chips" : n < 0 ? "fold" : "check");
  action(g, n);
  render();
}
function move(n) {
  if (g.turn || g.over || g.pending) return;
  box.close();
  cue(n > 0 ? "chips" : n < 0 ? "fold" : "check");
  if (n === -1) g.folds++;
  action(g, n);
  render();
}
function callBet() {
  const n = limits(g).call;
  if (n && n === g.stack[0])
    modal(
      "Pagar em all-in?",
      btn("Cancelar", "closeBox()") +
        btn("Pagar " + n, "move(" + n + ")", "gold"),
    );
  else move(n);
}
function foldAsk() {
  modal(
    "Desistir desta mão?",
    "<p>O rival ganha o pote de " +
      g.pot +
      " fichas.</p>" +
      btn("Continuar", "closeBox()") +
      btn("Desistir", "move(-1)", "fold"),
  );
}
function raiseBox() {
  const { min, max, call } = limits(g),
    base = g.bet[0];
  modal(
    call ? "Aumentar para" : "Apostar",
    `<p>Valor total nesta rodada</p><input id="num" type="number" min="${min + base}" max="${max + base}" value="${min + base}" oninput="adjust(this.value,true)"><input aria-label="Valor" id="range" type="range" min="${min + base}" max="${max + base}" value="${min + base}" oninput="adjust(this.value)">
 <div class="tabs">${[0.25, 0.5, 0.75, 1].map((x) => btn(100 * x + "%", "adjust(" + Math.round(base + call + (g.pot + call) * x) + ")")).join("")}${btn("Máximo", "adjust(" + (base + max) + ")")}</div>
 <p id="balance"></p><button class="gold" id="confirmBet" onclick="confirmBet()">Confirmar</button>`,
  );
  adjust(min + base);
}
function adjust(v, edit = false) {
  let r = $("#range");
  r.value = v;
  if (!edit) $("#num").value = r.value;
  let n = Number($("#num").value) - g.bet[0];
  $("#confirmBet").disabled =
    !Number.isInteger(n) || n < limits(g).min || n > limits(g).max;
  $("#balance").textContent = $("#confirmBet").disabled
    ? "Escolha de " + r.min + " a " + r.max
    : "Adicionar " + n + " • Saldo " + (g.stack[0] - n);
  localize($("#balance"));
}
function confirmBet() {
  let n = Number($("#num").value) - g.bet[0];
  if (n === g.stack[0])
    modal(
      "All-in?",
      "<p>Apostar todas as suas " +
        n +
        " fichas restantes?</p>" +
        btn("Cancelar", "closeBox()") +
        btn("Confirmar all-in", "move(" + n + ")", "gold"),
    );
  else move(n);
}
function inspect(k) {
  modal(
    powers[k][0],
    "<p>" +
      typeNames[kind(k)] +
      " • " +
      cost(g, 0, k) +
      " ◆</p><p>" +
      powers[k][2] +
      "</p>" +
      (kind(k) === 1
        ? "Defesa disponível em resposta a um ataque compatível."
        : btn(
            "Usar poder",
            "box.close();cast(g,0," + k + ");cue('power');render()",
            "gold",
            g.over || !!g.turn || !!g.pending || !available(g, 0, k),
          )),
  );
}
function defenseBox() {
  let k = g.pending.k;
  modal(
    "Ataque • " + powers[k][0],
    "<p>" +
      names[g.id] +
      " tenta usar este poder contra você.</p><p>" +
      powers[k][2] +
      "</p>" +
      (assist()
        ? mentor(
            bi(
              "Block with a highlighted defense or take the hit to save energy. A grey button means insufficient energy or the wrong defense.",
              "Use uma defesa disponível ou aceite o ataque para poupar energia. Botão apagado indica energia insuficiente ou defesa incompatível.",
            ),
          )
        : "") +
      "<h3>Sua defesa • " +
      g.energy[0] +
      " ◆</h3>" +
      g.set[0]
        .filter((d) => kind(d) === 1)
        .map((d) =>
          btn(
            powers[d][0] +
              " • " +
              cost(g, 0, d) +
              " ◆<br><small>" +
              powers[d][2] +
              "</small>",
            "respond(" + d + ")",
            "type1 wide",
            !available(g, 0, d),
          ),
        )
        .join("") +
      btn("Aceitar ataque", "respond(null)", "wide"),
  );
}
function respond(d) {
  if (!g.practice && d != null) S.blocks++;
  box.close();
  defend(g, d);
  cue(d == null ? "attack" : "shield");
  render();
}
function historyBox() {
  modal(
    "Mão " + g.hand,
    "<p>" +
      [...g.log, "Blinds " + g.bb / 2 + " / " + g.bb].join("</p><p>") +
      "</p>",
  );
}
if (g?.finished) g = null;
home();

if (["#help", "#ajuda"].includes(location.hash)) helpPage();
else if (location.hash === "#academy") academy();
else if (!S.intro && !g && !S.hands && !S.level) welcome();
