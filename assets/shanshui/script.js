const languages = document.querySelector(".languages");
const turn = document.querySelector(".turn");
const translations = [...document.querySelectorAll("[data-zh]")].map((element) => ({
  element,
  en: element.textContent,
  "zh-CN": element.dataset.zh,
}));

function setLanguage(language) {
  document.documentElement.lang = language;
  turn.setAttribute("aria-label", language === "en" ? "Next landscape" : "换一幅山水");
  for (const item of translations) item.element.textContent = item[language];
  for (const control of languages.querySelectorAll("button")) {
    control.setAttribute("aria-pressed", control.dataset.lang === language);
  }
}

languages.hidden = false;
for (const control of languages.querySelectorAll("button")) {
  control.addEventListener("click", () => setLanguage(control.dataset.lang));
}

const paintings = document.querySelectorAll("#landscapes figure");
let current = 0;
function changePainting(step) {
  paintings[current].inert = true;
  paintings[current].setAttribute("aria-hidden", "true");
  current = (current + step + paintings.length) % paintings.length;
  paintings[current].inert = false;
  paintings[current].setAttribute("aria-hidden", "false");
}

turn.hidden = false;
turn.addEventListener("keydown", (event) => {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  changePainting(event.key === "ArrowRight" ? 1 : -1);
});

// One gesture turns one page, even if the browser sends a click after a swipe.
let start;
let swiped = false;
turn.addEventListener("pointerdown", (event) => {
  swiped = false;
  start = event.isPrimary ? { x: event.clientX, y: event.clientY } : null;
});
turn.addEventListener("pointercancel", () => {
  start = null;
});
turn.addEventListener("pointerup", (event) => {
  if (!start) return;
  const dx = event.clientX - start.x;
  const dy = event.clientY - start.y;
  start = null;
  swiped = Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5;
  if (swiped) changePainting(dx < 0 ? 1 : -1);
});
turn.addEventListener("click", (event) => {
  if (!swiped || event.detail === 0) changePainting(1);
});
