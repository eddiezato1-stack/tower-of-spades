const powers = [
  ["Olho de Águia", 4, "Veja uma carta oculta do rival até o fim da mão."],
  ["Vampirismo", 3, "Roube até 2 de energia."],
  ["Silêncio", 3, "Impeça o ataque especial do rival nesta mão."],
  ["Veneno", 3, "O rival recupera só 1 de energia nas próximas duas mãos."],
  ["Sabotagem", 2, "Desative uma habilidade disponível do rival nesta mão."],
  ["Exaustão", 3, "O rival perde até 3 de energia."],
  ["Geada", 2, "Aumente em 2 o custo dos poderes rivais nesta mão."],
  ["Eclipse", 3, "Bloqueie novos suportes do rival nesta mão."],
  ["Marca", 2, "Veja o naipe da primeira carta rival."],
  ["Presságio", 2, "Descubra se o rival recebeu um par."],
  ["Escudo", 3, "Cancele qualquer ataque."],
  ["Espelho", 5, "Devolva o ataque sem permitir outra reflexão."],
  ["Fumaça", 1, "Bloqueie Olho de Águia, Marca ou Presságio."],
  ["Cofre", 1, "Bloqueie Vampirismo ou Exaustão."],
  ["Absorção", 4, "Bloqueie um ataque e recupere 2 de energia."],
  ["Retaliação", 4, "Bloqueie e retire 2 de energia do atacante."],
  ["Purificação", 2, "Bloqueie Veneno, Geada ou Eclipse."],
  ["Vontade", 2, "Bloqueie Silêncio ou Sabotagem."],
  ["Santuário", 4, "Bloqueie e receba 2 de energia extra na próxima mão."],
  ["Última luz", 0, "Bloqueie se sua energia for 1 ou menos."],
  ["Clarividência", 5, "Veja a próxima carta da mesa sem mudar a ordem."],
  ["Calculista", 2, "Estime sua chance na etapa atual em 400 simulações."],
  ["Reserva", 1, "Receba 3 de energia extra na próxima mão."],
  ["Antídoto", 1, "Elimine o veneno e o aumento de custo."],
  ["Foco", 1, "Reduza o custo dos seus próximos poderes em 2 nesta mão."],
  ["Meditação", 0, "Ganhe 2 de energia e renuncie ao ataque nesta mão."],
  ["Bússola", 1, "Descubra a cor da próxima carta da mesa."],
  ["Paridade", 1, "Descubra se a próxima carta vale 10 ou mais."],
  ["Recarga", 0, "Recupere 3 de energia uma vez por duelo."],
  ["Fortaleza", 5, "Bloqueie automaticamente o próximo ataque desta mão."],
  [
    "Ritual",
    1,
    "Troque 1 de energia por 4 extras na próxima mão se tiver menos fichas.",
  ],
  ["Oráculo", 3, "Descubra o naipe da próxima carta comunitária."],
  ["Arquivo", 1, "Consulte os nomes de todos os poderes equipados pelo rival."],
  ["Sangue frio", 0, "Ganhe 2 de energia se estiver enfrentando uma aposta."],
  ["Libertação", 1, "Remova o silêncio e reative habilidades sabotadas."],
  ["Pacto", 0, "No river, recupere 3 de energia."],
];
const kind = (k) => (k < 10 ? 0 : k < 20 ? 1 : 2);
const typeNames = ["Ataque", "Defesa", "Suporte"];
const initial = [0, 1, 2, 10, 11, 12, 20, 21];
const unlockOrder = initial.concat(
  powers.map((_, i) => i).filter((k) => !initial.includes(k)),
);
const towers = [
  "Aprendizes",
  "Trapaceiros",
  "Sombras",
  "Conquistadores",
  "Imortais",
  "Abismo",
  "Trono Supremo",
];
const names = [
  "Zeca Sete|Velho Jack|Lola Veneno|Montana|Capitão Ferro|A Vidente|Billy Sorriso|O Coveiro|Madame Rubi|O Barão",
  "Dante|Vera Fina|Dama do Véu|Doutor Névoa|O Falsário|Corvo|Cássia|Dom Asher|A Marquesa|Viúva Negra",
  "Íris|Mestre Cinza|Lince|O Exilado|Rei Pálido|Nara|Vulto|Carmim|A Esfinge|Senhor dos Espelhos",
  "Caio|Duque Rubro|Dama de Aço|General Sol|O Regente|Valéria|O Carrasco|Gael|Condessa|Imperador de Fogo",
  "Azura|Belial|Lua Nova|Orion|A Eterna|Lorde Gelo|O Patriarca|Aria|Véspera|A Oráculo",
  "O Condenado|Lorde da Dor|A Sombra|O Abade|O Devorador|Lilith|O Maldito|Barão das Cinzas|A Imperatriz|Rei do Abismo",
  "Primeiro Mestre",
]
  .join("|")
  .split("|");
const pics = [
  0, 1, 2, 0, 3, 4, 6, 5, 7, 9, 0, 2, 11, 1, 6, 8, 4, 9, 7, 12, 14, 1, 8, 3, 10,
  11, 5, 12, 4, 6, 0, 9, 2, 3, 1, 7, 5, 8, 12, 13, 14, 5, 11, 3, 4, 10, 1, 2,
  12, 11, 8, 10, 14, 5, 15, 12, 6, 9, 7, 15, 10,
];
const styles = ["Equilibrado", "Cauteloso", "Blefador", "Agressivo"];
const heroes = [
  ["Detetive", 8, "Olho de Águia custa 1 a menos."],
  ["Feiticeira", 4, "Começa com 6 de energia."],
  ["Guardião", 3, "Escudo custa 1 a menos."],
  ["Oráculo", 11, "Clarividência custa 2 a menos."],
  ["Vampira", 12, "Vampirismo custa 1 a menos."],
  ["Monge", 5, "Calculista é gratuito."],
  ["Rainha", 7, "Começa com 7 de energia."],
  ["Ilusionista", 6, "Espelho custa 2 a menos."],
  ["Alquimista", 1, "Suportes custam 1 a menos."],
  ["Imperador", 13, "Ataques custam 1 a menos."],
];
function loadout(id) {
  const special = [0, 3, 4, 5, 0, 6, 1][Math.floor(id / 10)];
  return [
    ...new Set([
      id % 10 === 9 || id === 60 ? special : id % 10,
      0,
      10,
      id % 10 === 9 ? 11 : 12 + (id % 8),
      20,
      22,
      1,
      5,
      2,
      3,
    ]),
  ].slice(0, 8);
}
function cost(g, i, k) {
  let h = i ? -1 : g.hero;
  let reduction =
    [
      k === 0,
      0,
      k === 10,
      k === 20 ? 2 : 0,
      k === 1,
      k === 21 ? 2 : 0,
      0,
      k === 11 ? 2 : 0,
      k >= 20,
      k < 10,
    ][h] || 0;
  return Math.max(
    0,
    powers[k][1] + (g.weak[i] ? 2 : 0) - g.discount[i] - reduction,
  );
}
function available(g, i, k) {
  if (
    !g.set[i].includes(k) ||
    g.tapped[i].includes(k) ||
    cost(g, i, k) > g.energy[i]
  )
    return false;
  if (k < 10) return !g.used[i] && !g.silence[i];
  if (k < 20) {
    const a = g.pending?.k;
    if (a == null || g.pending.i === i) return false;
    return (
      { 12: [0, 8, 9], 13: [1, 5], 16: [3, 6, 7], 17: [2, 4] }[k]?.includes(
        a,
      ) ??
      (k !== 19 || g.energy[i] <= 1)
    );
  }
  if (g.extra[i] || g.blocked[i]) return false;
  if ([20, 26, 27, 31].includes(k)) return g.board.length < 5;
  if (k === 28) return !g.charged[i];
  if (k === 30) return g.stack[i] < g.stack[1 - i];
  if (k === 33) return g.bet[i] < g.bet[1 - i];
  if (k === 35) return g.board.length === 5;
  if (k === 25) return !g.used[i];
  return true;
}
function energy(g, i, n) {
  g.energy[i] = Math.max(0, Math.min(10, g.energy[i] + n));
}
function hit(g, i, k) {
  const j = 1 - i,
    h = g.hole[j],
    n = Math.min(2, g.energy[j], 10 - g.energy[i]);
  let msg = "";
  switch (k) {
    case 0:
      g.seen[i] = h[Math.random() < 0.5 ? 0 : 1];
      msg = i
        ? "O rival viu " + label(g.seen[i])
        : "Você viu " + label(g.seen[i]);
      break;
    case 1:
      energy(g, i, n);
      energy(g, j, -n);
      break;
    case 2:
      g.silence[j] = true;
      break;
    case 3:
      g.poison[j] = 2;
      break;
    case 4: {
      let x = shuffle(g.set[j].filter((a) => !g.tapped[j].includes(a)))[0];
      if (x != null) {
        g.tapped[j].push(x);
        msg = powers[x][0] + " indisponível";
      }
      break;
    }
    case 5:
      energy(g, j, -3);
      break;
    case 6:
      g.weak[j] = true;
      break;
    case 7:
      g.blocked[j] = true;
      break;
    case 8:
      msg = "Primeiro naipe " + suits[(h[0] / 13) | 0];
      break;
    case 9:
      msg = h[0] % 13 === h[1] % 13 ? "Há um par" : "Sem par";
      break;
  }
  g.log.unshift(
    (i ? "Rival" : "Você") + " usou " + powers[k][0] + (msg ? " · " + msg : ""),
  );
}
function defend(g, d) {
  let { i, k } = g.pending,
    j = 1 - i;
  if (d != null && !available(g, j, d)) return;
  g.pending = null;
  if (d == null) return hit(g, i, k);
  energy(g, j, -cost(g, j, d));
  if (d === 11) hit(g, j, k);
  if (d === 14) energy(g, j, 2);
  if (d === 15) energy(g, i, -2);
  if (d === 18) g.bonus[j] += 2;
  g.log.unshift(powers[k][0] + " bloqueado por " + powers[d][0]);
}
function cast(g, i, k) {
  if (
    g.pending ||
    g.over ||
    g.turn !== i ||
    kind(k) === 1 ||
    !available(g, i, k)
  )
    return;
  let j = 1 - i;
  energy(g, i, -cost(g, i, k));
  if (k < 10) {
    g.used[i] = true;
    if (g.aura[j]) {
      g.aura[j] = false;
      g.log.unshift("Fortaleza bloqueou " + powers[k][0]);
      return;
    }
    g.pending = { i, k };
    if (!i) {
      let d = g.set[1].filter((a) => kind(a) === 1 && available(g, 1, a));
      defend(g, Math.random() < 0.38 + g.id * 0.009 ? d.at(-1) : null);
    }
    return;
  }
  g.extra[i] = true;
  let next = g.pack.at(-1),
    msg = "";
  switch (k) {
    case 20:
      g.future[i] = next;
      msg = i ? "" : label(next);
      break;
    case 21: {
      let b = g.board.slice();
      if (g.future[i] != null && !b.includes(g.future[i])) b.push(g.future[i]);
      msg =
        Math.round(
          equity(g.hole[i], b, g.seen[i] == null ? [] : [g.seen[i]], 400) * 100,
        ) + "% de equidade estimada";
      break;
    }
    case 22:
      g.bonus[i] += 3;
      break;
    case 23:
      g.poison[i] = 0;
      g.weak[i] = false;
      break;
    case 24:
      g.discount[i] = 2;
      break;
    case 25:
      energy(g, i, 2);
      g.used[i] = true;
      break;
    case 26:
      msg = [1, 2].includes((next / 13) | 0) ? "Vermelha" : "Preta";
      break;
    case 27:
      msg = next % 13 >= 8 ? "10 ou superior" : "Abaixo de 10";
      break;
    case 28:
      energy(g, i, 3);
      g.charged[i] = true;
      break;
    case 29:
      g.aura[i] = true;
      break;
    case 30:
      g.bonus[i] += 4;
      break;
    case 31:
      msg = suits[(next / 13) | 0];
      break;
    case 32:
      msg = g.set[j].map((a) => powers[a][0]).join(", ");
      break;
    case 33:
      energy(g, i, 2);
      break;
    case 34:
      g.silence[i] = false;
      g.tapped[i] = [];
      break;
    case 35:
      energy(g, i, 3);
      break;
  }
  if (msg && !i) g.hint = msg;
  g.log.unshift(
    (i ? "Rival" : "Você") + " usou " + powers[k][0] + (msg ? " · " + msg : ""),
  );
}
