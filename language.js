// Gameplay and saved logs keep their original values. Only visible text changes.
let locale = "en";
try {
  if (localStorage.getItem("spades.lang") === "pt-BR") locale = "pt-BR";
} catch {}
const gamePage = !!document.getElementById("app");
const sourceText = new WeakMap();
const portugueseText = Object.fromEntries(
  Object.entries(englishText).map(([pt, en]) => [en, pt]),
);
const escapeKey = (k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const phrases = new RegExp(
  "(?<![\\p{L}])(?:" +
    Object.keys(englishText)
      .filter((x) => x !== "de")
      .sort((a, b) => b.length - a.length)
      .map(escapeKey)
      .join("|") +
    ")(?![\\p{L}])",
  "gu",
);
function toEnglish(text) {
  const key = text.trim();
  if (Object.hasOwn(englishText, key))
    return text.replace(key, () => englishText[key]);
  return text
    .replace(phrases, (k) => englishText[k])
    .replace(/(\d+) e (\d+)/g, "$1 and $2")
    .replace(/(\d+) a (\d+)/g, "$1 to $2")
    .replace(/\b1 opponents\b/g, "1 opponent")
    .replace(/\b1 wins\b/g, "1 win")
    .replace(/\b1 losses\b/g, "1 loss")
    .replace(/\b1 hands\b/g, "1 hand")
    .replace(/\b1 defenses\b/g, "1 defense");
}
function localeButton() {
  return '<button class="language" onclick="switchLanguage()">PT-BR</button>';
}
function localize(root) {
  const en = locale === "en";
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (
      !node.data.trim() ||
      node.parentElement.closest(
        "script,style,textarea,.dual,.language,output,#publicidade,noscript",
      )
    )
      continue;
    if (!sourceText.has(node)) sourceText.set(node, node.data);
    const raw = sourceText.get(node);
    const fromEnglish = !gamePage || node.parentElement.closest(".manualEN");
    if (fromEnglish) {
      const key = raw.trim();
      node.data = en ? raw : raw.replace(key, () => portugueseText[key] ?? key);
    } else node.data = en ? toEnglish(raw) : raw;
  }
  root.querySelectorAll(".language").forEach((el) => {
    el.textContent = en ? "PT-BR" : "EN";
    el.title = en ? "Switch to Brazilian Portuguese" : "Mudar para inglês";
    el.setAttribute("aria-label", el.title);
  });
  const range = root.querySelector("#range");
  if (range) range.setAttribute("aria-label", en ? "Amount" : "Valor");
  if (root.id === "help")
    root.setAttribute(
      "aria-label",
      en ? "Help and audio" : "Central de ajuda e som",
    );
}
const baseTitle = document.title;
function applyLanguage() {
  document.documentElement.lang = locale;
  document.title =
    locale === "en"
      ? baseTitle
      : gamePage
        ? "Torre de Espadas • Pôquer de fantasia"
        : baseTitle.startsWith("Privacy")
          ? "Privacidade | Torre de Espadas"
          : "Guia do jogador | Torre de Espadas";
  localize(document.body);
}
function switchLanguage() {
  locale = locale === "en" ? "pt-BR" : "en";
  try {
    localStorage.setItem("spades.lang", locale);
  } catch {}
  applyLanguage();
}
applyLanguage();
