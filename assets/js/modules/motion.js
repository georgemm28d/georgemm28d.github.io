import { qs, prefersReducedMotion } from "./utils.js";

/**
 * Movimiento ligado al scroll y progreso de página.
 * Solo toca transform / custom properties, dentro de un único rAF.
 */
export function initMotion() {
  const hero = qs(".hero");
  const progress = qs("[data-page-progress]");
  const desktop = window.matchMedia("(min-width: 941px)");
  const reduced = prefersReducedMotion();
  let frame = 0;

  const update = () => {
    frame = 0;

    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progress.style.transform = `scaleX(${value})`;
    }

    if (!hero) return;

    if (reduced || !desktop.matches) {
      hero.style.setProperty("--parallax", "0");
      return;
    }

    const value = Math.min(window.scrollY, hero.offsetHeight);
    hero.style.setProperty("--parallax", String(value));
  };

  const onScroll = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(update);
  };

  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  desktop.addEventListener?.("change", onScroll);
}
