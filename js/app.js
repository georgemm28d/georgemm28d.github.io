/* ==========================================================================
   APP — índice, vista previa, drawer de caso y reveals
   ========================================================================== */

import {
  PROJECTS,
  getNextProject,
  getProject,
} from "./data.js";
import "./contact.js";

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* Tamaños intrínsecos para reservar espacio y evitar layout shift. */
const IMAGE_SIZES = {
  "assets/img/shot-home-dark.webp": [1440, 1000],
  "assets/img/shot-booking-calendar.webp": [1440, 1000],
  "assets/img/preview-panel.webp": [1280, 900],
  "assets/img/shot-review.webp": [1440, 1000],
  "assets/img/preview-mobile.webp": [390, 844],
  "assets/img/dashboard-detail.webp": [1600, 1000],
  "assets/img/dashboard-wide.webp": [1600, 1000],
  "assets/img/orbital-gameplay.png": [1600, 1000],
  "assets/img/orbital-title.png": [1600, 1000],
  "assets/img/vantix-detail.webp": [1600, 1000],
  "assets/img/vantix-wide.webp": [1600, 1000],
};

const sizeFor = (src, portrait) =>
  IMAGE_SIZES[src] || (portrait ? [390, 844] : [1600, 1000]);

/* ==========================================================================
   Utilidades
   ========================================================================== */
function initYear() {
  const year = $("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
}

function initLoadState() {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => document.body.classList.add("is-loaded"));
  });
}

/* ==========================================================================
   Índice
   ========================================================================== */
function renderIndex() {
  const list = $("[data-project-list]");
  if (!list) return;

  list.innerHTML = PROJECTS.map(
    (project) => `
      <li class="project-row">
        <button
          class="project-row__button"
          type="button"
          data-project-id="${project.id}"
          data-reveal="fade"
          aria-haspopup="dialog"
          aria-label="Abrir caso de estudio: ${project.title}, ${project.category}, ${project.year}"
        >
          <span class="project-row__number">${project.number}</span>
          <span class="project-row__title">${project.title}</span>
          <span class="project-row__category">${project.category}</span>
          <span class="project-row__year">${project.year}</span>
          <span class="project-row__arrow" aria-hidden="true">↗</span>
        </button>
      </li>`
  ).join("");
}

/* ==========================================================================
   Vista previa flotante (puntero fino)
   ========================================================================== */
function initPreview() {
  const preview = $("[data-preview]");
  const image = $("[data-preview-img]", preview || document);
  const list = $("[data-project-list]");
  if (!preview || !image || !list) return;

  const finePointer = window.matchMedia("(pointer: fine)");
  let raf = 0;
  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;
  let active = false;

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  const position = (eventX, eventY) => {
    const margin = preview.offsetWidth / 2 + 16;
    targetX = clamp(eventX, margin, window.innerWidth - margin);
    targetY = clamp(eventY, margin, window.innerHeight - margin);
    if (reduceMotion.matches) {
      x = targetX;
      y = targetY;
      apply();
    }
  };

  const apply = () => {
    preview.style.setProperty("--px", `${x.toFixed(1)}px`);
    preview.style.setProperty("--py", `${y.toFixed(1)}px`);
  };

  const tick = () => {
    x += (targetX - x) * 0.18;
    y += (targetY - y) * 0.18;
    apply();
    raf = window.requestAnimationFrame(tick);
  };

  const start = () => {
    if (active) return;
    active = true;
    window.cancelAnimationFrame(raf);
    if (reduceMotion.matches) {
      x = targetX;
      y = targetY;
      apply();
      return;
    }
    raf = window.requestAnimationFrame(tick);
  };

  const stop = () => {
    active = false;
    window.cancelAnimationFrame(raf);
    raf = 0;
  };

  const show = (project, event) => {
    if (!finePointer.matches) return;
    image.src = project.cover;
    image.alt = "";
    image.width = 800;
    image.height = 600;
    preview.classList.toggle("is-pixel", Boolean(project.coverPixel));
    position(event.clientX, event.clientY);
    preview.classList.add("is-active");
    start();
  };

  const hide = () => {
    preview.classList.remove("is-active");
    stop();
  };

  list.addEventListener("pointermove", (event) => {
    if (!active) return;
    position(event.clientX, event.clientY);
  });

  list.addEventListener("pointerover", (event) => {
    const button = event.target.closest("[data-project-id]");
    if (!button) return;
    const project = getProject(button.dataset.projectId);
    if (project) show(project, event);
  });

  list.addEventListener("pointerout", (event) => {
    const button = event.target.closest("[data-project-id]");
    if (!button) return;
    if (button.contains(event.relatedTarget)) return;
    hide();
  });

  list.addEventListener("focusin", (event) => {
    const button = event.target.closest("[data-project-id]");
    if (!button) return;
    hide();
  });

  window.addEventListener("scroll", hide, { passive: true });
  window.addEventListener("resize", hide);

  finePointer.addEventListener?.("change", (event) => {
    if (!event.matches) hide();
  });

  return { hide };
}

/* ==========================================================================
   Drawer / caso de estudio
   ========================================================================== */
function initDrawer(previewApi) {
  const drawer = $("[data-drawer]");
  if (!drawer) return;

  const panel = $(".drawer__panel", drawer);
  const scroll = $("[data-case-scroll]", drawer);
  const closeButton = $("[data-drawer-close]", drawer);
  const main = $("#main");
  const footer = $(".footer");
  const skipLink = $(".skip-link");

  const fields = {
    number: $("[data-case-number]", drawer),
    category: $("[data-case-category]", drawer),
    title: $("[data-case-title]", drawer),
    summary: $("[data-case-summary]", drawer),
    role: $("[data-case-role]", drawer),
    year: $("[data-case-year]", drawer),
    status: $("[data-case-status]", drawer),
    stack: $("[data-case-stack]", drawer),
    links: $("[data-case-links]", drawer),
    gallery: $("[data-case-gallery]", drawer),
    note: $("[data-case-note]", drawer),
    nextName: $("[data-case-next-name]", drawer),
    nextBottom: $("[data-case-next-bottom]", drawer),
    nextBar: $("[data-drawer-next]", drawer),
    nextBarLabel: $("[data-drawer-next-label]", drawer),
  };

  let activeId = null;
  let isOpen = false;
  let historyOwned = false;
  let lastTrigger = null;
  let closeTimer = 0;

  const focusables = () =>
    $$(
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      panel
    ).filter((element) => element.offsetParent !== null);

  function render(project) {
    const next = getNextProject(project.id);

    fields.number.textContent = project.number;
    fields.category.textContent = project.category;
    fields.title.textContent = project.title;
    fields.summary.textContent = project.summary;
    fields.role.textContent = project.role;
    fields.year.textContent = project.year;
    fields.status.textContent = project.status;
    fields.note.textContent = project.note;
    fields.nextName.textContent = next.title;

    fields.stack.innerHTML = project.stack
      .map((item) => `<li>${item}</li>`)
      .join("");

    fields.links.innerHTML = project.links
      .map((link) => {
        const attrs = link.external
          ? ' target="_blank" rel="noopener noreferrer"'
          : "";
        return `<a href="${link.href}"${attrs}><span>${link.label}</span><span aria-hidden="true">↗</span></a>`;
      })
      .join("");

    fields.gallery.innerHTML = project.gallery
      .map((image, index) => {
        const [width, height] = sizeFor(image.src, image.portrait);
        const classes = [
          "case-figure",
          image.portrait ? "is-portrait" : "",
          image.pixel ? "is-pixel" : "",
        ]
          .filter(Boolean)
          .join(" ");

        return `
          <figure class="${classes}">
            <div class="case-figure__media">
              <img
                src="${image.src}"
                alt="${image.alt}"
                width="${width}"
                height="${height}"
                loading="${index === 0 ? "eager" : "lazy"}"
                decoding="async"
              >
            </div>
            <figcaption>
              <span>${image.caption}</span>
              <span class="case-figure__index">${String(index + 1).padStart(2, "0")} / ${String(project.gallery.length).padStart(2, "0")}</span>
            </figcaption>
          </figure>`;
      })
      .join("");

    const nextHref = `#/proyecto/${next.id}`;
    fields.nextBar.href = nextHref;
    fields.nextBottom.href = nextHref;
    fields.nextBarLabel.textContent = next.title;

    fields.nextBar.dataset.nextId = next.id;
    fields.nextBottom.dataset.nextId = next.id;
  }

  function lock() {
    document.documentElement.classList.add("is-locked");
    main.inert = true;
    footer.inert = true;
    if (skipLink) skipLink.inert = true;
  }

  function unlock() {
    document.documentElement.classList.remove("is-locked");
    main.inert = false;
    footer.inert = false;
    if (skipLink) skipLink.inert = false;
  }

  function show(project) {
    window.clearTimeout(closeTimer);
    drawer.hidden = false;
    drawer.setAttribute("aria-hidden", "false");
    if (scroll) scroll.scrollTop = 0;
    lock();
    previewApi?.hide?.();

    requestAnimationFrame(() => {
      drawer.classList.add("is-open");
      closeButton?.focus({ preventScroll: true });
    });

    isOpen = true;
    activeId = project.id;
  }

  function openCase(id, { history = "push" } = {}) {
    const project = getProject(id);
    if (!project) return;

    const wasOpen = isOpen;
    if (!wasOpen) {
      lastTrigger =
        document.activeElement?.closest?.("[data-project-id]") || null;
    }

    render(project);

    if (!wasOpen) {
      show(project);
    } else {
      activeId = project.id;
      if (scroll) scroll.scrollTop = 0;
      panel.focus({ preventScroll: true });
    }

    const url = `#/proyecto/${project.id}`;
    if (history === "push") {
      window.history.pushState({ case: project.id }, "", url);
      historyOwned = true;
    } else if (history === "replace") {
      window.history.replaceState({ case: project.id }, "", url);
    }
  }

  function closeCase({ history = true } = {}) {
    if (!isOpen) return;

    isOpen = false;
    activeId = null;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    unlock();

    if (lastTrigger) {
      lastTrigger.focus({ preventScroll: true });
      lastTrigger = null;
    }

    const hadState = Boolean(window.history.state?.case);

    if (history && historyOwned && hadState) {
      window.history.back();
      historyOwned = false;
    } else if (history) {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
      historyOwned = false;
    }

    closeTimer = window.setTimeout(() => {
      if (!isOpen) drawer.hidden = true;
    }, reduceMotion.matches ? 0 : 800);
  }

  function syncFromHash() {
    const match = window.location.hash.match(/^#\/proyecto\/([\w-]+)$/);
    if (match && getProject(match[1])) {
      openCase(match[1], { history: false });
    } else {
      closeCase({ history: false });
    }
  }

  $$("[data-project-list]").forEach((list) => {
    list.addEventListener("click", (event) => {
      const button = event.target.closest("[data-project-id]");
      if (!button) return;
      openCase(button.dataset.projectId, { history: "push" });
    });
  });

  $$("[data-drawer-close]").forEach((button) => {
    button.addEventListener("click", () => closeCase());
  });

  [fields.nextBar, fields.nextBottom].forEach((link) => {
    link?.addEventListener("click", (event) => {
      event.preventDefault();
      closePreview();
      openCase(link.dataset.nextId, { history: "replace" });
    });
  });

  function closePreview() {
    previewApi?.hide();
  }

  document.addEventListener("keydown", (event) => {
    if (!isOpen) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeCase();
      return;
    }

    if (event.key !== "Tab") return;

    const items = focusables();
    if (!items.length) return;

    const first = items[0];
    const last = items[items.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  window.addEventListener("popstate", syncFromHash);

  closeButton?.addEventListener("focus", () => {
    if (!isOpen) closeButton.blur();
  });

  panel.setAttribute("tabindex", "-1");

  return { syncFromHash, openCase };
}

/* ==========================================================================
   Hero inmersivo — el panel se encoge y revela la barra superior
   ========================================================================== */
function initHeroShrink() {
  const hero = $("[data-hero]");
  const header = $("[data-site-header]");
  if (!hero) return;

  if (reduceMotion.matches) {
    header?.classList.add("is-visible");
    return;
  }

  const THRESHOLD = 0.8;
  const DURATION = 420;
  const ENGAGE = 0.42;
  const RELEASE = 0.3;
  const TITLE_OUT = 0.06;
  const TITLE_BACK = 0.02;

  const easeInOut = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  let span = Math.max(hero.offsetHeight - window.innerHeight, 1);
  let engaged = false;
  let titleOut = false;
  let titleTarget = 0;
  let titleCurrent = 0;
  let current = 0;
  let from = 0;
  let to = 0;
  let start = 0;
  let running = false;
  let needsMeasure = true;
  let first = true;
  let raf = 0;

  const paint = () => {
    hero.style.setProperty("--hero-progress", current.toFixed(4));
    const visible = current > THRESHOLD;
    if (header && header.classList.contains("is-visible") !== visible) {
      header.classList.toggle("is-visible", visible);
    }
  };

  const tick = (now = performance.now()) => {
    if (needsMeasure) {
      const scrolled = -hero.getBoundingClientRect().top;
      if (!titleOut && scrolled > span * TITLE_OUT) titleOut = true;
      else if (titleOut && scrolled < span * TITLE_BACK) titleOut = false;
      titleTarget = titleOut ? 1 : 0;

      if (!engaged && scrolled > span * ENGAGE) engaged = true;
      else if (engaged && scrolled < span * RELEASE) engaged = false;

      const desired = engaged ? 1 : 0;
      needsMeasure = false;

      if (first || desired !== to) {
        from = first ? desired : current;
        to = desired;
        start = now;
        running = true;
        if (first) {
          current = desired;
          running = false;
          first = false;
        }
      }
    }

    if (running) {
      const t = Math.min((now - start) / DURATION, 1);
      current = from + (to - from) * easeInOut(t);
      if (t >= 1) {
        current = to;
        running = false;
      }
    }

    titleCurrent += (titleTarget - titleCurrent) * 0.32;
    if (Math.abs(titleTarget - titleCurrent) < 0.001) titleCurrent = titleTarget;
    hero.style.setProperty("--hero-title-out", titleCurrent.toFixed(3));

    paint();
    raf =
      running || titleCurrent !== titleTarget
        ? requestAnimationFrame(tick)
        : 0;
  };

  const request = () => {
    needsMeasure = true;
    if (!raf) raf = requestAnimationFrame(tick);
  };

  const onResize = () => {
    span = Math.max(hero.offsetHeight - window.innerHeight, 1);
    request();
  };

  tick();
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", onResize);
}

/* ==========================================================================
   Método — escena fijada: cada caja sube según el progreso de scroll
   ========================================================================== */
function initWay() {
  const way = $("[data-way]");
  if (!way || reduceMotion.matches) return;

  const lines = $$("[data-way-line]", way);
  const cards = $$("[data-way-card]", way);
  const statement = $("[data-way-statement]", way);

  const clamp01 = (value) => Math.min(1, Math.max(0, value));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  let top = 0;
  let span = 1;
  let target = 0;
  let current = 0;
  let raf = 0;

  const measure = () => {
    top = way.getBoundingClientRect().top + window.scrollY;
    span = Math.max(way.offsetHeight - window.innerHeight, 1);
  };

  const paint = (p) => {
    const fade = 1 - clamp01((p - 0.55) / 0.2);
    const lift = (() => {
      const t = clamp01((p - 0.55) / 0.4);
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    })();
    way.style.setProperty("--way-fade", fade.toFixed(3));
    way.style.setProperty("--way-lift", `${(-lift * window.innerHeight * 0.7).toFixed(1)}px`);
    way.style.setProperty("--way-st-lift", `${(-lift * window.innerHeight * 0.45).toFixed(1)}px`);

    lines.forEach((line, index) => {
      const t = easeOut(clamp01((p + 0.06 - index * 0.03) / 0.16));
      line.style.setProperty("--way-w-o", t.toFixed(3));
      line.style.setProperty("--way-w-y", `${((1 - t) * 26).toFixed(1)}px`);
    });

    cards.forEach((card, index) => {
      const start = 0.06 + index * 0.11;
      const t = easeOut(clamp01((p - start) / 0.32));
      card.style.setProperty(
        "--way-y",
        `${((1 - t) * window.innerHeight * 0.62).toFixed(1)}px`
      );
      card.style.setProperty("--way-o", clamp01(t * 1.5).toFixed(3));
      card.style.setProperty("--way-s", (0.985 + 0.015 * t).toFixed(4));
    });

    if (statement) {
      const t = easeOut(clamp01((p - 0.62) / 0.18));
      statement.style.setProperty("--way-st-o", t.toFixed(3));
      statement.style.setProperty("--way-st-y", `${((1 - t) * 24).toFixed(1)}px`);
    }
  };

  const tick = () => {
    current += (target - current) * 0.18;
    if (Math.abs(target - current) < 0.001) current = target;
    paint(current);
    raf = current !== target ? requestAnimationFrame(tick) : 0;
  };

  const request = () => {
    target = clamp01((window.scrollY - top) / span);
    if (!raf) raf = requestAnimationFrame(tick);
  };

  const onResize = () => {
    measure();
    target = current = clamp01((window.scrollY - top) / span);
    paint(current);
  };

  measure();
  target = current = clamp01((window.scrollY - top) / span);
  paint(current);

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", onResize);
}

/* ==========================================================================
   Reveals
   ========================================================================== */
function initReveals() {
  const elements = $$("[data-reveal]:not(.is-inview)");
  if (!elements.length) return;

  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-inview"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-inview");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );

  elements.forEach((element) => observer.observe(element));
}

/* ==========================================================================
   Bootstrap
   ========================================================================== */
initLoadState();
initYear();
renderIndex();

const previewApi = initPreview();
const drawerApi = initDrawer(previewApi);

initHeroShrink();
initWay();
initReveals();
drawerApi?.syncFromHash();
