import { qs, qsa } from "./utils.js";

const REVEAL_SELECTORS = [
  ".section-head",
  ".index__bar",
  ".project-card",
  ".project-cta",
  ".manifesto__stage",
  ".manifesto__foot",
  ".profile__lead",
  ".profile__cols",
  ".principles li",
  ".profile__cta",
  ".contact__meta",
  ".contact__lead",
  ".contact__email",
  ".contact__links",
  ".contact__availability",
  ".field",
  ".contact-form__foot",
];

const COVER_SELECTORS = [".profile__figure", ".manifesto__img"];

/**
 * Observa elementos y les añade `is-inview` una sola vez.
 * Incluye un fallback para saltos de scroll (barra, anclas, teclado):
 * si un elemento quedó por encima del viewport sin haber intersectado,
 * se revela igualmente para que nunca quede oculto.
 */
export function observeOnce(targets, options = {}) {
  const { root = null, rootMargin = "0px 0px -8% 0px", threshold = 0.08, onReveal } = options;
  const list = [...targets];
  if (!list.length) return null;

  const mark = (element) => {
    element.classList.add("is-inview");
    onReveal?.(element);
  };

  if (!("IntersectionObserver" in window)) {
    list.forEach(mark);
    return null;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        mark(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { root, rootMargin, threshold },
  );

  list.forEach((element) => observer.observe(element));

  const scroller = root || window;
  let frame = 0;

  const checkSkipped = () => {
    frame = 0;
    const rootTop = root
      ? root.getBoundingClientRect().top
      : 0;

    list.forEach((element) => {
      if (element.classList.contains("is-inview")) return;
      // Solo resuelve elementos que ya pasaron por completo por encima.
      if (element.getBoundingClientRect().bottom < rootTop) {
        mark(element);
        observer.unobserve(element);
      }
    });

    if (list.every((element) => element.classList.contains("is-inview"))) {
      cleanup();
    }
  };

  const onScroll = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(checkSkipped);
  };

  const cleanup = () => {
    if (frame) window.cancelAnimationFrame(frame);
    scroller.removeEventListener("scroll", onScroll);
    observer.disconnect();
  };

  scroller.addEventListener("scroll", onScroll, { passive: true });

  // Cubre el caso de una carga directa con hash o un scroll previo al init.
  window.requestAnimationFrame(checkSkipped);

  return { disconnect: cleanup };
}

export function observeCovers(elements, root = null) {
  const targets = [...elements];
  if (!targets.length) return null;

  targets.forEach((element) => element.setAttribute("data-reveal-cover", ""));

  return observeOnce(targets, {
    root,
    rootMargin: "0px 0px -6% 0px",
    threshold: 0.06,
  });
}

export function initReveal() {
  const contact = qs("#contact");
  const contactTitle = qs(".contact__title");
  const covers = [];

  COVER_SELECTORS.forEach((selector) => {
    qsa(selector).forEach((element) => covers.push(element));
  });

  if (!("IntersectionObserver" in window)) {
    qsa("[data-reveal]").forEach((el) => el.classList.add("is-inview"));
    covers.forEach((el) => el.classList.add("is-inview"));
    contact?.classList.add("is-inview");
    return;
  }

  const targets = [];

  REVEAL_SELECTORS.forEach((selector) => {
    qsa(selector).forEach((element) => {
      if (!element.hasAttribute("data-reveal")) {
        element.setAttribute("data-reveal", "");
      }
      targets.push(element);
    });
  });

  targets.forEach((element, index) => {
    if (
      element.classList.contains("project-card") ||
      element.classList.contains("project-cta") ||
      element.matches(".principles li")
    ) {
      element.style.setProperty("--reveal-delay", `${Math.min(index % 6, 5) * 0.06}s`);
      element.addEventListener(
        "transitionend",
        () => element.style.removeProperty("--reveal-delay"),
        { once: true },
      );
    }
  });

  qsa(".contact-form .field").forEach((field, index) => {
    field.style.setProperty("--reveal-delay", `${index * 0.08}s`);
  });

  observeOnce(targets, {
    rootMargin: "0px 0px -8% 0px",
    threshold: 0.08,
  });

  observeCovers(covers);

  if (contact && contactTitle) {
    observeOnce([contactTitle], {
      rootMargin: "0px 0px -25% 0px",
      threshold: 0.05,
      onReveal: () => contact.classList.add("is-inview"),
    });
  }
}
