import { PROJECTS } from "./data.js?v=35";
import { initHeroCanvas } from "./hero-canvas.js?v=35";
import { initHeroMascot } from "./mascot.js?v=35";
import { initBinaryText } from "./binary-text.js?v=35";

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)");

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const lerp = (a, b, t) => a + (b - a) * t;
const smootherstep = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const cosineEase = (t) => 0.5 - Math.cos(t * Math.PI) / 2;

const HERO_PHASE_CLASSES = [
  "site-header--home-hero-intro",
  "site-header--home-hero-logo-exit",
  "site-header--home-hero-frame-shrink",
  "site-header--home-hero-nav-enter",
  "site-header--home-hero-nav-surface",
];

function splitWordsIntoSpans(element, className) {
  const text = element.textContent.trim();
  const words = text.split(/\s+/);
  element.textContent = "";
  const spans = [];

  words.forEach((word, index) => {
    const span = document.createElement("span");
    span.className = className;
    span.style.setProperty("--word-index", String(index));
    span.textContent = word;
    element.appendChild(span);
    if (index < words.length - 1) {
      element.appendChild(document.createTextNode(" "));
    }
    spans.push(span);
  });

  return spans;
}

function renderProjects() {
  const grid = document.querySelector("[data-project-grid]");
  if (!grid) return;

  const fragment = document.createDocumentFragment();

  PROJECTS.forEach((project, index) => {
    const card = document.createElement("a");
    card.className = "project-card card-reveal-card";
    card.href = project.url;
    if (!project.url.startsWith("mailto:")) {
      card.target = "_blank";
      card.rel = "noopener noreferrer";
    }
    card.style.setProperty("--card-index", String(index));

    const tagsHtml = project.tags
      .map(
        (tag) =>
          `<span class="project-card__tag project-card__tag--${tag.variant}">${tag.label}</span>`
      )
      .join("");

    card.innerHTML = `
      <div class="project-card__media">
        <img src="${project.image}" alt="${project.title} — ${project.location}" loading="lazy" decoding="async">
      </div>
      <div class="project-card__content">
        <div class="project-card__tags">${tagsHtml}</div>
        <div class="project-card__text">
          <div class="project-card__footer">
            <h3>${project.title}</h3>
            <span class="project-card__location">${project.location}</span>
          </div>
          <p class="project-card__description">${project.description}</p>
        </div>
        <span class="project-card__arrow" aria-hidden="true">→</span>
      </div>
    `;

    fragment.appendChild(card);
  });

  grid.appendChild(fragment);
}

function initNavigationOverlay() {
  const header = document.querySelector("[data-site-header]");
  const toggle = document.querySelector("[data-nav-toggle]");
  const overlay = document.querySelector("[data-nav-overlay]");
  if (!header || !toggle || !overlay) return;

  let closeTimer = null;
  let isOpen = false;
  const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

  const setOpen = () => {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    isOpen = true;
    overlay.hidden = false;
    overlay.setAttribute("aria-hidden", "false");
    toggle.setAttribute("aria-expanded", "true");
    header.classList.add("site-header--menu-open");
    document.body.style.overflow = "hidden";

    requestAnimationFrame(() => {
      overlay.classList.remove("is-closing");
      overlay.classList.add("is-open");
      const firstLink = overlay.querySelector(focusableSelector);
      firstLink?.focus();
    });
  };

  const setClosed = (immediate = false, restoreFocus = false) => {
    if (!isOpen) return;
    isOpen = false;
    toggle.setAttribute("aria-expanded", "false");
    header.classList.remove("site-header--menu-open");
    document.body.style.overflow = "";

    const delay = immediate || REDUCED_MOTION.matches ? 0 : 160;
    overlay.classList.remove("is-open");
    overlay.classList.add("is-closing");

    closeTimer = window.setTimeout(() => {
      overlay.hidden = true;
      overlay.setAttribute("aria-hidden", "true");
      overlay.classList.remove("is-closing");
      closeTimer = null;
      if (restoreFocus) toggle.focus();
    }, delay);
  };

  toggle.addEventListener("click", () => {
    if (isOpen) {
      setClosed(false, false);
    } else {
      setOpen();
    }
  });

  overlay.querySelectorAll("[data-nav-close], [data-nav-link]").forEach((el) => {
    el.addEventListener("click", () => setClosed(false, false));
  });

  window.addEventListener("keydown", (event) => {
    if (!isOpen) return;
    if (event.key === "Escape") {
      setClosed(true, true);
      return;
    }
    if (event.key === "Tab") {
      const focusables = [toggle, ...Array.from(overlay.querySelectorAll(focusableSelector))];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  // Ensure #top links always scroll cleanly to y = 0
  document.querySelectorAll('a[href="#top"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: REDUCED_MOTION.matches ? "auto" : "smooth" });
    });
  });
}

function getHeroPhase(progress) {
  if (progress < 0.12) return "intro";
  if (progress < 0.34) return "logo-exit";
  if (progress < 0.62) return "frame-shrink";
  if (progress < 0.78) return "nav-enter";
  return "nav-surface";
}

function initHeroScrollAndHeader() {
  const heroSection = document.querySelector("[data-hero-shrink]");
  const header = document.querySelector("[data-site-header]");
  if (!heroSection || !header) return;

  let smoothed = 0;
  let currentPhase = "intro";
  let rafId = null;

  const applyPhase = (phase) => {
    if (phase === currentPhase) return;
    currentPhase = phase;
    HERO_PHASE_CLASSES.forEach((cls) => header.classList.remove(cls));
    header.classList.add(`site-header--home-hero-${phase}`);

    const snappedProgress =
      phase === "frame-shrink" || phase === "nav-enter" || phase === "nav-surface" ? 1 : 0;
    heroSection.style.setProperty("--hero-scroll-progress", String(snappedProgress));
  };

  const update = () => {
    rafId = null;
    header.classList.toggle("site-header--scrolled", window.scrollY > 18);

    const rect = heroSection.getBoundingClientRect();
    const scrollDistance = Math.max(heroSection.offsetHeight - window.innerHeight, 1);
    const activeRange = Math.max(scrollDistance * (1 - 0.18), 1);
    const traveled = Math.max(-rect.top, 0);
    const target = clamp(traveled / activeRange, 0, 1);

    if (REDUCED_MOTION.matches) {
      smoothed = target;
    } else {
      smoothed += (target - smoothed) * 0.16;
      if (Math.abs(target - smoothed) < 0.002) {
        smoothed = target;
      }
    }

    applyPhase(getHeroPhase(smoothed));

    if (Math.abs(target - smoothed) >= 0.002 && !REDUCED_MOTION.matches) {
      rafId = requestAnimationFrame(update);
    }
  };

  const schedule = () => {
    if (rafId === null) {
      rafId = requestAnimationFrame(update);
    }
  };

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  update();
}

function initConwestWayScroll() {
  const section = document.querySelector("[data-conwest-way]");
  const headline = document.querySelector("[data-conwest-way-headline]");
  const row = document.querySelector("[data-conwest-way-row]");
  const copy = document.querySelector("[data-conwest-way-copy]");
  const statement = document.querySelector("[data-conwest-way-statement]");
  if (!section || !headline || !row || !copy || !statement) return;

  const headlineWords = splitWordsIntoSpans(headline, "conwest-way__word");
  splitWordsIntoSpans(statement, "animated-word");
  const cards = Array.from(section.querySelectorAll("[data-conwest-way-card]"));

  let rafId = null;

  const update = () => {
    rafId = null;
    if (REDUCED_MOTION.matches) return;

    const vh = window.innerHeight || 900;
    const rect = section.getBoundingClientRect();
    const enterOffset = vh * 0.86;
    const scrollSpan = Math.max(rect.height - vh, 1);
    const tailTrim = Math.min(vh * 0.45, scrollSpan * 0.22);
    const totalTrack = Math.max(scrollSpan + enterOffset - tailTrim, 1);
    const rawPos = enterOffset - rect.top;
    const progress = clamp(rawPos / totalTrack, 0, 1);

    const wordCount = headlineWords.length;
    const wordStep = Math.min(0.07, Math.max(0.045, 0.2 / wordCount));
    const wordWindow = Math.min(0.2, Math.max(0.14, 0.42 / wordCount));
    let maxWordOpacity = 0;

    headlineWords.forEach((wordEl, idx) => {
      const p = smootherstep(clamp((progress - (0.04 + idx * wordStep)) / wordWindow, 0, 1));
      if (p > maxWordOpacity) maxWordOpacity = p;
      wordEl.style.setProperty("--conwest-way-word-opacity", p.toFixed(4));
      wordEl.style.setProperty("--conwest-way-word-y", `${lerp(34, 0, p).toFixed(2)}px`);
    });

    const titleFadeOut = smootherstep(clamp((progress - 0.72) / 0.07, 0, 1));
    const titleOpacity = maxWordOpacity * (1 - titleFadeOut);
    headline.style.setProperty("--conwest-way-title-opacity", titleOpacity.toFixed(4));
    headline.setAttribute("data-conwest-way-title-visible", maxWordOpacity > 0.02 ? "true" : "false");

    const rowSettle = cosineEase(clamp((progress - 0.22) / 0.46, 0, 1));
    const rowParallax = (progress * 2 - 1) * -18 * (1 - rowSettle);
    row.style.setProperty("--conwest-way-row-y", `${rowParallax.toFixed(2)}px`);

    cards.forEach((cardEl, idx) => {
      const p = cosineEase(clamp((progress - (0.2 + idx * 0.045)) / 0.43, 0, 1));
      const startY = vh * (1.02 + idx * 0.075);
      const y = lerp(startY, 0, p);
      const opacity = smootherstep(clamp(p * 1.18, 0, 1));
      const scale = lerp(0.982, 1, p);

      cardEl.style.setProperty("--card-y", `${y.toFixed(2)}px`);
      cardEl.style.setProperty("--card-opacity", opacity.toFixed(4));
      cardEl.style.setProperty("--card-scale", scale.toFixed(4));
    });

    const liftStart = totalTrack * 0.735;
    let rowLift = 0;
    if (rawPos > liftStart) {
      const rowHeight = row.getBoundingClientRect().height || vh * 0.76;
      const liftMultiplier = clamp(0.68 + Math.max(0, rowHeight / vh - 0.9) * 1.28, 0.68, 1.36);
      rowLift = -(rawPos - liftStart) * liftMultiplier;
    }
    row.style.setProperty("--conwest-way-media-row-lift", `${rowLift.toFixed(2)}px`);

    const copyProgress = smootherstep(clamp((progress - 0.82) / 0.08, 0, 1));
    copy.style.setProperty("--conwest-way-copy-opacity", copyProgress.toFixed(4));
    copy.style.setProperty("--conwest-way-copy-y", `${lerp(28, 0, copyProgress).toFixed(2)}px`);
    copy.setAttribute("data-conwest-way-copy-visible", copyProgress > 0.08 ? "true" : "false");
  };

  const schedule = () => {
    if (rafId === null) {
      rafId = requestAnimationFrame(update);
    }
  };

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  update();
}

function initWordAndScrollReveals() {
  document.querySelectorAll("[data-animate-words]").forEach((el) => {
    splitWordsIntoSpans(el, "animated-word");

    if (el.dataset.animateWords === "hero") {
      requestAnimationFrame(() => {
        el.classList.add("is-type-revealed");
      });
    }
  });

  if (REDUCED_MOTION.matches || !("IntersectionObserver" in window)) {
    document
      .querySelectorAll("[data-animate-words], [data-reveal-support], [data-card-reveal-group]")
      .forEach((el) => {
        el.classList.add("is-type-revealed", "is-revealed");
      });
    return;
  }

  const wordObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-type-revealed");
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -12% 0px" }
  );

  document.querySelectorAll('[data-animate-words="scroll"]').forEach((el) => {
    wordObserver.observe(el);
  });

  const blockObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: "0px 0px -2% 0px" }
  );

  const revealTargets = document.querySelectorAll("[data-reveal-support], .card-reveal-card");
  revealTargets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      el.classList.add("is-revealed");
    } else {
      blockObserver.observe(el);
    }
  });
}

function bootstrap() {
  initHeroCanvas();
  initHeroMascot();
  initBinaryText();
  renderProjects();
  initNavigationOverlay();
  initHeroScrollAndHeader();
  initConwestWayScroll();
  initWordAndScrollReveals();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
} else {
  bootstrap();
}
