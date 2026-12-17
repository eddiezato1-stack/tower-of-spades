// Som 1.3 — músicas originais e efeitos em arquivos MP3, com reserva sintetizada.
// A pasta dos arquivos pode ser trocada definindo window.TOS_AUDIO_BASE antes deste script.
const AUDIO_BASE = window.TOS_AUDIO_BASE || "audio/";
const LOOPS = [
  ["music-menu", 45.7143],
  ["music-duel", 36.9231],
  ["music-boss", 41.1429],
];
const FX_FILES = {
  win: ["sfx-win"],
  lose: ["sfx-lose"],
  tie: ["sfx-tie"],
  power: ["sfx-power"],
  shield: ["sfx-shield"],
  attack: ["sfx-attack"],
  check: ["sfx-check"],
  tap: ["sfx-tap"],
  chips: ["chips-1", "chips-2", "chips-3"],
  pot: ["pot-1", "pot-2"],
  deal: ["deal"],
  flip: ["flip-1", "flip-2", "flip-3"],
  fold: ["fold"],
};
const FX_GAIN = { tap: 0.35, check: 0.8, flip: 0.8 };
let musicBus,
  fxBus,
  meters = [],
  buffers = {},
  loading = null,
  loadFailed = 0,
  audioError = "",
  playingLoop = null,
  lastScene = -1,
  beat = 0,
  nextNote = 0,
  synthScene = -1;

function unlockAudio() {
  try {
    if (!audio) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) {
        audioError = "unsupported";
        return;
      }
      audio = new Ctx();
      musicBus = audio.createGain();
      fxBus = audio.createGain();
      for (let bus of [musicBus, fxBus]) {
        const m = audio.createAnalyser();
        m.fftSize = 512;
        bus.connect(m);
        bus.connect(audio.destination);
        meters.push(m);
      }
      mix();
      setInterval(tick, 120);
      loadSounds();
    }
    if (audio.state !== "running" && !document.hidden)
      audio.resume().then(
        () => (audioError = ""),
        (e) => (audioError = "blocked"),
      );
  } catch (e) {
    audioError = "failed";
  }
}
function decode(data) {
  return new Promise((ok, fail) => {
    const p = audio.decodeAudioData(data, ok, fail);
    if (p && p.then) p.then(ok, fail);
  });
}
function loadSounds() {
  if (loading) return loading;
  loadFailed = 0;
  const names = LOOPS.map((l) => l[0]).concat(...Object.values(FX_FILES));
  loading = Promise.all(
    names.map((n) =>
      buffers[n]
        ? null
        : fetch(window.inlineTracks?.[n] || AUDIO_BASE + n + ".mp3")
            .then((r) => {
              if (!r.ok) throw r.status;
              return r.arrayBuffer();
            })
            .then(decode)
            .then((b) => (buffers[n] = b))
            .catch(() => loadFailed++),
    ),
  ).then(() => {
    loading = null;
    lastScene = -1;
  });
  return loading;
}
function retryAudio() {
  audioError = "";
  unlockAudio();
  if (audio) {
    loadSounds();
    audio.resume().catch(() => (audioError = "blocked"));
  }
  setTimeout(() => helpPage(4), 600);
}
function mix() {
  if (!musicBus) return;
  musicBus.gain.setTargetAtTime(
    S.sound ? S.music / 100 : 0,
    audio.currentTime,
    0.025,
  );
  fxBus.gain.setTargetAtTime(
    S.sound ? S.fx / 100 : 0,
    audio.currentTime,
    0.015,
  );
}
function sceneNow() {
  if (screen !== "play" || !g) return 0;
  return g.id % 10 === 9 || g.id === 60 ? 2 : 1;
}
// Troca a trilha com transição suave. Calcula o atraso do MP3 para a volta ser contínua.
function startLoop(scene) {
  const [name, len] = LOOPS[scene],
    buf = buffers[name];
  if (!buf) return false;
  const src = audio.createBufferSource(),
    env = audio.createGain(),
    t = audio.currentTime;
  const extra = buf.duration - len;
  src.buffer = buf;
  src.loop = true;
  src.loopStart = extra > 0.005 ? Math.min(extra, 1105 / 44100) : 0;
  src.loopEnd = Math.min(buf.duration, src.loopStart + len);
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(1, t + 1.2);
  src.connect(env);
  env.connect(musicBus);
  src.start(t, src.loopStart);
  if (playingLoop) {
    const old = playingLoop;
    old.env.gain.cancelScheduledValues(t);
    old.env.gain.setValueAtTime(Math.max(old.env.gain.value, 0.0001), t);
    old.env.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    old.src.stop(t + 1.3);
  }
  playingLoop = { src, env };
  return true;
}
function tick() {
  if (!audio || audio.state !== "running" || document.hidden) return;
  const scene = sceneNow();
  if (scene !== lastScene && startLoop(scene)) lastScene = scene;
  if (!buffers[LOOPS[scene][0]]) schedule(scene);
}
// Reserva: trilha sintetizada, usada só se os arquivos não carregarem.
function note(bus, f, t, len, volume, wave = "sine", rise = 0.01, end = f) {
  const osc = audio.createOscillator(),
    env = audio.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(f, t);
  osc.frequency.exponentialRampToValueAtTime(end, t + len);
  env.gain.setValueAtTime(0.00001, t);
  env.gain.linearRampToValueAtTime(volume, t + rise);
  env.gain.exponentialRampToValueAtTime(0.00001, t + len);
  osc.connect(env);
  env.connect(bus);
  osc.start(t);
  osc.stop(t + len + 0.02);
}
const scorebook = [
  [[50, 46, 53, 48, 50, 43, 46, 45], [0, 7, 15, 19, 14, 7, 12, 7], 0.46],
  [[50, 48, 46, 45, 43, 46, 48, 45], [0, 12, 7, 15, 0, 19, 12, 7], 0.36],
  [[45, 46, 42, 43, 45, 41, 46, 40], [0, 7, 12, 7, 0, 15, 12, 19], 0.275],
];
function schedule(scene) {
  if (!S.sound || !S.music) return;
  if (scene !== synthScene) {
    beat = 0;
    synthScene = scene;
    nextNote = 0;
  }
  const [roots, pattern, step] = scorebook[scene],
    hz = (m) => 440 * 2 ** ((m - 69) / 12);
  nextNote = Math.max(nextNote, audio.currentTime + 0.025);
  while (nextNote < audio.currentTime + 0.25) {
    let i = beat % 8,
      bar = Math.floor(beat / 8) % 8,
      r = roots[bar],
      t = nextNote;
    if (!i)
      for (let q of [0, 7, 12])
        note(musicBus, hz(r + q), t, step * 11, 0.25, "triangle", 0.35);
    if (i !== 6 || bar % 2)
      note(musicBus, hz(r + 12 + pattern[i]), t, step * 3, 0.2, "triangle", 0.024);
    nextNote += step;
    beat++;
  }
}
function playFile(key) {
  const list = (FX_FILES[key] || []).filter((n) => buffers[n]);
  if (!list.length) return false;
  const src = audio.createBufferSource(),
    env = audio.createGain();
  src.buffer = buffers[list[(Math.random() * list.length) | 0]];
  src.playbackRate.value = key === "tap" ? 1 : 0.97 + Math.random() * 0.06;
  env.gain.value = FX_GAIN[key] || 1;
  src.connect(env);
  env.connect(fxBus);
  src.start();
  return true;
}
function rustle(t, len = 0.125, f = 2350) {
  let n = Math.floor(audio.sampleRate * len),
    buffer = audio.createBuffer(1, n, audio.sampleRate),
    data = buffer.getChannelData(0);
  for (let i = 0; i < n; i++)
    data[i] = (Math.random() - 0.5) * 0.9 * Math.sin((Math.PI * i) / n) ** 2;
  const source = audio.createBufferSource(),
    filter = audio.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = f;
  source.buffer = buffer;
  source.connect(filter);
  filter.connect(fxBus);
  source.start(t);
}
function cue(key) {
  if (!audio || !S.sound || !S.fx || document.hidden) return;
  if (audio.state !== "running") return;
  if (playFile(key)) return;
  const t = audio.currentTime + 0.01;
  if (["deal", "flip", "fold"].includes(key)) {
    rustle(t);
    if (key === "deal") rustle(t + 0.115);
    return;
  }
  if (key === "attack")
    return note(fxBus, 510, t, 0.46, 0.4, "triangle", 0.025, 74);
  const seq =
    {
      shield: [660, 990],
      win: [587, 740, 880, 1175],
      lose: [587, 466, 392],
      tie: [660, 660],
      power: [784, 1175, 1568],
      chips: [1568, 2070, 1620],
      pot: [1568, 2070, 1620, 1890],
      check: [424, 400],
      tap: [710],
    }[key] || [];
  const short = ["chips", "pot", "check", "tap"].includes(key);
  seq.forEach((f, i) =>
    note(
      fxBus,
      f,
      t + i * (short ? 0.048 : 0.12),
      short ? 0.105 : 0.64,
      short ? 0.2 : 0.3,
      "triangle",
      0.004,
    ),
  );
}
function soundSetting(k, v) {
  S[k] = v;
  save();
  mix();
}
// Diagnóstico mostrado ao jogador.
function audioStatus() {
  if (audioError === "unsupported")
    return ["bad", "Este navegador não oferece som para jogos."];
  if (audioError === "failed")
    return ["bad", "O navegador recusou iniciar o som. Toque em Tentar de novo."];
  if (!S.sound) return ["warn", "Som silenciado. Toque em Ativar som."];
  if (!audio) return ["warn", "O som começa no seu primeiro toque ou clique."];
  if (document.hidden) return ["warn", "Som pausado com a aba em segundo plano."];
  if (audio.state !== "running" || audioError === "blocked")
    return ["bad", "O navegador bloqueou o som. Toque em Tentar de novo."];
  if (loading) return ["warn", "Carregando músicas e efeitos…"];
  if (loadFailed)
    return ["warn", "Alguns arquivos de som não carregaram. Tocando sons simples. Toque em Tentar de novo."];
  if (!S.music && !S.fx) return ["warn", "Música e efeitos estão em zero."];
  return ["ok", "Som funcionando."];
}
function soundTrouble() {
  return S.sound && (audioError || (audio && audio.state !== "running"));
}
function audioPanel() {
  const [cls, text] = audioStatus();
  setTimeout(watchMeters, 50);
  return (
    "<h3>Som da mesa</h3>" +
    '<p class="audio ' +
    cls +
    '" role="status">' +
    text +
    "</p>" +
    btn(
      S.sound ? "Silenciar tudo" : "Ativar som",
      'soundSetting("sound",!S.sound);unlockAudio();helpPage(4)',
      "gold",
    ) +
    btn("Tentar de novo", "retryAudio()") +
    ["music", "fx"]
      .map(
        (k, i) =>
          "<p><label>" +
          (i ? "Efeitos" : "Música") +
          " · <output>" +
          S[k] +
          '%</output><input type="range" min="0" max="100" value="' +
          S[k] +
          '" oninput="soundSetting(\'' +
          k +
          "',+this.value);this.previousElementSibling.value=this.value+'%'\"></label>" +
          '<meter id="meter' +
          i +
          '" min="0" max="1" value="0"></meter></p>',
      )
      .join("") +
    "<p>" +
    btn("Testar fichas", 'cue("chips")') +
    btn("Testar cartas", 'cue("deal")') +
    btn("Testar ataque", 'cue("attack")') +
    btn("Testar escudo", 'cue("shield")') +
    btn("Testar vitória", 'cue("win")') +
    "</p>" +
    "<p>As barras mostram o sinal que sai do jogo. Se a barra mexe e você não ouve nada, confira o volume do aparelho, os fones e se a aba não está silenciada no navegador.</p>" +
    "<small>Músicas originais compostas para o jogo. Efeitos de cartas e fichas: Kenney (domínio público, CC0).</small>"
  );
}
function watchMeters() {
  const els = [0, 1].map((i) => document.getElementById("meter" + i));
  if (!els[0]) return;
  if (meters.length) {
    const data = new Uint8Array(256);
    meters.forEach((m, i) => {
      m.getByteTimeDomainData(data);
      let peak = 0;
      for (const v of data) peak = Math.max(peak, Math.abs(v - 128) / 128);
      els[i].value = Math.min(1, peak * 2.5);
    });
  }
  requestAnimationFrame(watchMeters);
}
document.addEventListener(
  "pointerdown",
  () => unlockAudio(),
  true,
);
document.addEventListener(
  "click",
  (e) => {
    unlockAudio();
    if (e.target.closest("button")) cue("tap");
  },
  true,
);
document.addEventListener("keydown", unlockAudio);
document.addEventListener("visibilitychange", () => {
  if (audio)
    (document.hidden ? audio.suspend() : audio.resume()).catch(() => {});
});
