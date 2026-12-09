import { qs, prefersReducedMotion } from "./utils.js";

const INTRO_KEY = "george-portfolio-intro";

const hasSeenIntro = () => {
  try {
    return window.sessionStorage.getItem(INTRO_KEY) === "1";
  } catch {
    return false;
  }
};

const rememberIntro = () => {
  try {
    window.sessionStorage.setItem(INTRO_KEY, "1");
  } catch {
    /* sessionStorage no disponible: no pasa nada */
  }
};

export function initLoader() {
  const loader = qs("[data-loader]");
  if (!loader) {
    document.body.classList.add("is-loaded");
    return;
  }

  const count = qs("[data-loader-count]", loader);
  const bar = qs("[data-loader-bar]", loader);
  const reduced = prefersReducedMotion();
  const skip = reduced || hasSeenIntro();

  document.body.classList.add("is-locked");

  let finished = false;

  const finish = () => {
    if (finished) return;
    finished = true;
    document.body.classList.remove("is-locked");
    document.body.classList.add("is-loaded");
    loader.classList.add("is-done");
    rememberIntro();
    window.setTimeout(() => loader.remove(), 1000);
  };

  if (skip) {
    if (count) count.textContent = "100";
    if (bar) bar.style.transform = "scaleX(1)";
    window.setTimeout(finish, 120);
    return;
  }

  const duration = 980;
  const start = performance.now();

  const tick = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);

    if (count) count.textContent = String(Math.round(eased * 100)).padStart(2, "0");
    if (bar) bar.style.transform = `scaleX(${eased})`;

    if (progress < 1) {
      window.requestAnimationFrame(tick);
      return;
    }

    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    Promise.race([
      fontsReady,
      new Promise((resolve) => window.setTimeout(resolve, 450)),
    ]).then(() => window.setTimeout(finish, 120));
  };

  window.requestAnimationFrame(tick);

  // Red de seguridad: nunca dejar el loader bloqueando la página.
  window.setTimeout(finish, 3200);
}
