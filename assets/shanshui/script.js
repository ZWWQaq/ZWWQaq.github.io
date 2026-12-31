const languages = document.querySelector(".languages");
const anthology = document.querySelector(".anthology");
const turn = anthology.querySelector(".turn");
const poems = [...anthology.querySelectorAll(".poem")];
const translations = [...document.querySelectorAll("[data-zh]")].map((element) => ({
  element,
  en: element.textContent,
  "zh-CN": element.dataset.zh,
}));
let current = 0;

function describeTurn() {
  const next = poems[(current + 1) % poems.length].querySelector("h2").textContent;
  const label = document.documentElement.lang === "en" ? "Next poem" : "换一阕";
  turn.setAttribute("aria-label", label + " · " + next);
}

function setLanguage(language) {
  document.documentElement.lang = language;
  for (const item of translations) item.element.textContent = item[language];
  for (const control of languages.querySelectorAll("button")) {
    control.setAttribute("aria-pressed", control.dataset.lang === language);
  }
  describeTurn();
}

for (const control of languages.querySelectorAll("button")) {
  control.addEventListener("click", () => setLanguage(control.dataset.lang));
}
languages.hidden = false;

function changePoem(step) {
  poems[current].inert = true;
  poems[current].setAttribute("aria-hidden", "true");
  current = (current + step + poems.length) % poems.length;
  poems[current].inert = false;
  poems[current].setAttribute("aria-hidden", "false");
  turn.style.setProperty("--page", current);
  describeTurn();
}

turn.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  changePoem(event.key === "ArrowRight" ? 1 : -1);
});

// Keep text selectable, and count a horizontal swipe and its follow-up click only once.
let start;
let swiped = false;
anthology.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary) return;
  swiped = false;
  start = event.pointerType === "mouse" ? null : { x: event.clientX, y: event.clientY };
});
anthology.addEventListener("pointercancel", () => {
  start = null;
});
anthology.addEventListener("pointerup", (event) => {
  if (!event.isPrimary || !start) return;
  const dx = event.clientX - start.x;
  const dy = event.clientY - start.y;
  start = null;
  swiped = Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5;
  if (swiped) changePoem(dx < 0 ? 1 : -1);
});
anthology.addEventListener("click", (event) => {
  if (event.detail && (swiped || (!turn.contains(event.target) && !window.getSelection().isCollapsed))) return;
  changePoem(1);
});
describeTurn();
turn.hidden = false;
