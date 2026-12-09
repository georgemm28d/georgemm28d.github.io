import {
  qs,
  qsa,
  esc,
  pad2,
  prefersReducedMotion,
  setInert,
  focusableSelector,
} from "./utils.js";
import { PROJECTS, getProject, getNextProject } from "../data/projects.js";
import { observeCovers, observeOnce } from "./reveal.js";

const HASH_PATTERN = /^#\/proyecto\/([a-z0-9-]+)\/?$/i;

export function initCaseStudy() {
  const caseEl = qs("[data-case]");
  const content = qs("[data-case-content]");
  const scroll = qs("[data-case-scroll]");
  const closeBtn = qs("[data-case-close]");
  const nextBtn = qs("[data-case-next]");
  const nextLabel = qs("[data-case-next-label]");
  const barTitle = qs("[data-case-bar-title]");
  const counter = qs("[data-case-counter]");
  const progress = qs("[data-case-progress]");
  const main = qs("#main");
  const header = qs("[data-header]");
  const footer = qs(".site-footer");

  if (!caseEl || !content || !scroll || !closeBtn || !nextBtn) return;

  const baseTitle = document.title;
  const reduced = prefersReducedMotion();
  let isOpen = false;
  let currentId = null;
  let lastFocused = null;
  let closeTimer = 0;
  let progressFrame = 0;
  let caseRevealObserver = null;
  let caseCoverObserver = null;

  const idFromHash = () => {
    const match = window.location.hash.match(HASH_PATTERN);
    return match?.[1] ?? null;
  };

  const mediaMarkup = (media, project, index) => {
    if (!media) return "";
    return `
      <figure class="case-media">
        <div class="case-media__frame">
          <img
            src="${esc(media.src)}"
            alt="${esc(media.alt)}"
            loading="lazy"
            decoding="async"
            class="${media.pixel ? "is-pixel" : ""}"
          >
        </div>
        <figcaption>
          <span>${esc(media.caption)}</span>
          <span>FIG. ${esc(project.number)}.${index + 1}</span>
        </figcaption>
      </figure>
    `;
  };

  const galleryMarkup = (project) => {
    if (!project.gallery?.length) return "";

    const items = project.gallery
      .map(
        (item, index) => `
        <figure class="case-gallery__item${item.layout === "full" ? " case-gallery__item--full" : ""}${item.portrait ? " case-gallery__item--portrait" : ""}">
          <div class="case-gallery__media">
            <img
              src="${esc(item.src)}"
              alt="${esc(item.alt)}"
              loading="lazy"
              decoding="async"
              class="${item.pixel ? "is-pixel" : ""}"
            >
          </div>
          <figcaption class="case-gallery__caption">
            <span>${esc(item.caption)}</span>
            <span>FIG. ${esc(project.number)}.${index + 1}</span>
          </figcaption>
        </figure>
      `,
      )
      .join("");

    return `<div class="case-gallery" data-case-reveal>${items}</div>`;
  };

  const linksMarkup = (project) => {
    if (!project.links?.length) return "";

    return project.links
      .map((link) => {
        const external = link.external
          ? ' target="_blank" rel="noopener noreferrer"'
          : "";
        return `
          <a class="case-link" href="${esc(link.href)}"${external}>
            <span>${esc(link.label)}</span>
            <span aria-hidden="true">↗</span>
          </a>
        `;
      })
      .join("");
  };

  const approachMarkup = (project) => {
    if (!project.approach?.length) return "";

    return `
      <div class="case-approach" data-case-reveal>
        <span class="eyebrow">Alcance / Lo que construí</span>
        <ol class="case-approach__list">
          ${project.approach
            .map(
              (item, index) => `
              <li>
                <span>${pad2(index + 1)}</span>
                <p>${esc(item)}</p>
              </li>
            `,
            )
            .join("")}
        </ol>
      </div>
    `;
  };

  const render = (project) => {
    const next = getNextProject(project.id);

    content.innerHTML = `
      <header class="case-hero">
        <div class="case-hero__meta">
          <span class="eyebrow">${esc(project.number)} / ${esc(project.category)}</span>
          <span class="eyebrow">${esc(project.year)} · ${esc(project.status)}</span>
        </div>
        <h2 class="case-hero__title" id="case-title">${esc(project.title)}</h2>
        <p class="case-hero__sub">${esc(project.subtitle)}</p>
        <figure class="case-hero__figure">
          <div class="case-hero__media">
            <img
              src="${esc(project.hero)}"
              alt="${esc(project.heroAlt)}"
              decoding="async"
              fetchpriority="high"
              class="${project.heroPixel ? "is-pixel" : ""}"
            >
          </div>
          <figcaption class="case-hero__caption">
            <span>${esc(project.heroCaption)}</span>
            <span>FIG. ${esc(project.number)}</span>
          </figcaption>
        </figure>
      </header>

      <div class="case-grid">
        <aside class="case-aside">
          <div class="case-aside__inner">
            <p class="case-aside__summary">${esc(project.summary)}</p>

            <dl class="case-facts">
              <div><dt>Rol</dt><dd>${esc(project.role)}</dd></div>
              <div><dt>Año</dt><dd>${esc(project.timeline)}</dd></div>
              <div><dt>Estado</dt><dd>${esc(project.status)}</dd></div>
            </dl>

            <div class="case-block">
              <span class="eyebrow">Stack</span>
              <ul class="case-chips">
                ${project.stack.map((item) => `<li>${esc(item)}</li>`).join("")}
              </ul>
            </div>

            <div class="case-block">
              <span class="eyebrow">Enlaces</span>
              <div class="case-links">${linksMarkup(project)}</div>
            </div>

            <div class="case-block case-block--challenge">
              <span class="eyebrow">Reto técnico</span>
              <p>${esc(project.challenge)}</p>
            </div>

            <p class="case-aside__note">${esc(project.note)}</p>
          </div>
        </aside>

        <div class="case-body">
          ${approachMarkup(project)}

          ${project.sections
            .map(
              (section, index) => `
              <article class="case-section" data-case-reveal>
                <span class="eyebrow">${esc(section.label)}</span>
                <h3>${esc(section.title)}</h3>
                <div class="case-prose">
                  ${section.body.map((paragraph) => `<p>${esc(paragraph)}</p>`).join("")}
                </div>
                ${mediaMarkup(section.media, project, index)}
              </article>
            `,
            )
            .join("")}

          ${
            project.quote
              ? `
              <blockquote class="case-quote" data-case-reveal>
                <p>${esc(project.quote.text)}</p>
                <cite>${esc(project.quote.source)}</cite>
              </blockquote>
            `
              : ""
          }

          ${galleryMarkup(project)}

          <div class="case-outcome" data-case-reveal>
            <span class="eyebrow">Resultado</span>
            <p>${esc(project.outcome)}</p>
          </div>

          <p class="case-note" data-case-reveal>${esc(project.note)}</p>
        </div>
      </div>

      <footer class="case-next">
        <span class="eyebrow">Siguiente proyecto</span>
        <a class="case-next__link" href="#/proyecto/${esc(next.id)}" data-project-link="${esc(next.id)}">
          <span class="case-next__title">${esc(next.title)}</span>
          <span class="case-next__arrow" aria-hidden="true">→</span>
        </a>
        <div class="case-next__meta">
          <span>${esc(next.number)} / ${pad2(PROJECTS.length)}</span>
          <span>${esc(next.category)}</span>
        </div>
      </footer>
    `;

    if (barTitle) barTitle.textContent = `${project.number} / ${project.title}`;
    if (counter) counter.textContent = `${project.number} / ${pad2(PROJECTS.length)}`;
    if (nextLabel) nextLabel.textContent = next.title;
    nextBtn.setAttribute("aria-label", `Abrir siguiente proyecto: ${next.title}`);
  };

  const observeCaseContent = () => {
    caseRevealObserver?.disconnect();
    caseCoverObserver?.disconnect();

    const reveals = qsa("[data-case-reveal]", content);
    const covers = qsa(
      ".case-hero__media, .case-media__frame, .case-gallery__media",
      content,
    );

    if (reduced) {
      reveals.forEach((element) => element.classList.add("is-inview"));
      return;
    }

    if ("IntersectionObserver" in window && reveals.length) {
      caseRevealObserver = observeOnce(reveals, {
        root: scroll,
        rootMargin: "0px 0px -6% 0px",
        threshold: 0.06,
      });
    } else {
      reveals.forEach((element) => element.classList.add("is-inview"));
    }

    caseCoverObserver = observeCovers(covers, scroll);
  };

  const updateProgress = () => {
    progressFrame = 0;
    if (!progress) return;
    const max = scroll.scrollHeight - scroll.clientHeight;
    const value = max > 0 ? scroll.scrollTop / max : 0;
    progress.style.transform = `scaleX(${Math.min(1, Math.max(0, value))})`;
  };

  const onScroll = () => {
    if (!isOpen) return;
    if (progressFrame) return;
    progressFrame = window.requestAnimationFrame(updateProgress);
  };

  const open = (id, { push = true } = {}) => {
    const project = getProject(id);
    if (!project) return;

    if (isOpen && currentId === id) return;

    if (!isOpen) {
      lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      document.body.classList.add("is-locked", "is-case-open");
      setInert(main, true);
      setInert(header, true);
      setInert(footer, true);
    }

    window.clearTimeout(closeTimer);
    currentId = id;
    render(project);
    caseEl.hidden = false;
    caseEl.setAttribute("aria-hidden", "false");
    scroll.scrollTop = 0;
    observeCaseContent();
    updateProgress();
    document.title = `${project.title} — George`;

    if (push && window.location.hash !== `#/proyecto/${id}`) {
      window.history.pushState({ project: id }, "", `#/proyecto/${id}`);
    }

    window.requestAnimationFrame(() => {
      caseEl.classList.add("is-open");
    });

    isOpen = true;

    window.setTimeout(
      () => closeBtn.focus({ preventScroll: true }),
      reduced ? 0 : 480,
    );
  };

  const close = ({ syncHistory = true, restoreFocus = true } = {}) => {
    if (!isOpen) return;

    isOpen = false;
    currentId = null;
    caseEl.classList.remove("is-open");
    document.body.classList.remove("is-locked", "is-case-open");
    setInert(main, false);
    setInert(header, false);
    setInert(footer, false);
    caseRevealObserver?.disconnect();
    caseCoverObserver?.disconnect();
    document.title = baseTitle;

    if (syncHistory && idFromHash()) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }

    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(
      () => {
        caseEl.hidden = true;
        caseEl.setAttribute("aria-hidden", "true");
      },
      reduced ? 0 : 860,
    );

    if (restoreFocus && lastFocused?.isConnected) {
      window.setTimeout(() => lastFocused.focus({ preventScroll: true }), reduced ? 0 : 120);
    }
  };

  const syncFromHash = () => {
    const id = idFromHash();
    if (id && getProject(id)) open(id, { push: false });
    else close({ syncHistory: false });
  };

  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-project-link]");
    if (!link) return;
    event.preventDefault();
    open(link.dataset.projectLink);
  });

  closeBtn.addEventListener("click", () => close());
  nextBtn.addEventListener("click", () => {
    if (!currentId) return;
    const next = getNextProject(currentId);
    open(next.id);
  });

  scroll.addEventListener("scroll", onScroll, { passive: true });

  document.addEventListener("keydown", (event) => {
    if (!isOpen) return;

    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }

    if (event.key !== "Tab") return;

    const focusable = qsa(focusableSelector, caseEl).filter(
      (element) => element.getClientRects().length > 0,
    );
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (!caseEl.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
      return;
    }

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  window.addEventListener("popstate", syncFromHash);
  window.addEventListener("hashchange", syncFromHash);

  // Abre un caso si la URL ya trae un hash válido.
  const initial = idFromHash();
  if (initial && getProject(initial)) open(initial, { push: false });
}
