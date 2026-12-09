import { qs, qsa, esc, pad2, prefersReducedMotion } from "./utils.js";
import { PROJECTS } from "../data/projects.js";
import { FILTERS } from "../data/site.js";

export function initProjectIndex() {
  const list = qs("[data-project-list]");
  const filterBar = qs("[data-filters]");
  const count = qs("[data-project-count]");

  if (!list || !filterBar) return;

  const countFor = (filterId) =>
    filterId === "all"
      ? PROJECTS.length
      : PROJECTS.filter((project) => project.filter === filterId).length;

  filterBar.innerHTML = FILTERS.map(
    (filter, index) => `
      <button
        class="filter${index === 0 ? " is-active" : ""}"
        type="button"
        data-filter="${esc(filter.id)}"
        aria-pressed="${index === 0 ? "true" : "false"}"
      >
        ${esc(filter.label)}
        <span class="filter__count">${pad2(countFor(filter.id))}</span>
      </button>
    `,
  ).join("");

  list.innerHTML = PROJECTS.map(
    (project) => `
      <a
        class="project-card"
        href="#/proyecto/${esc(project.id)}"
        data-project-link="${esc(project.id)}"
        data-category="${esc(project.filter)}"
        aria-label="Abrir caso de estudio: ${esc(project.title)}, ${esc(project.category)}, ${esc(project.year)}"
      >
        <span class="project-card__media">
          <img
            src="${esc(project.cover)}"
            alt=""
            loading="lazy"
            decoding="async"
            class="${project.coverPixel ? "is-pixel" : ""}"
          >
          <span class="project-card__num">${esc(project.number)}</span>
          <span class="project-card__view">Ver caso <span aria-hidden="true">↗</span></span>
        </span>
        <span class="project-card__body">
          <span class="project-card__top">
            <span class="project-card__text">
              <span class="project-card__title">${esc(project.title)}</span>
              <span class="project-card__sub">${esc(project.subtitle)}</span>
            </span>
            <span class="project-card__arrow" aria-hidden="true">↗</span>
          </span>
          <span class="project-card__meta">
            <span>${esc(project.category)}</span>
            <span>${esc(project.year)}</span>
          </span>
        </span>
      </a>
    `,
  ).join("");

  // Tarjeta de contacto que cierra la retícula y mantiene el ritmo de tres columnas.
  list.insertAdjacentHTML(
    "beforeend",
    `
      <a class="project-cta" href="#contact">
        <span class="project-cta__eyebrow">Siguiente paso</span>
        <span class="project-cta__title">¿Tu proyecto es el siguiente?</span>
        <span class="project-cta__foot">
          <span>Hablemos</span>
          <span class="project-cta__arrow" aria-hidden="true">↗</span>
        </span>
      </a>
    `,
  );

  const updateCount = (visible) => {
    list.dataset.visible = String(visible);
    if (!count) return;
    count.textContent = `${pad2(visible)} / ${pad2(PROJECTS.length)}`;
  };

  updateCount(PROJECTS.length);

  let filterTimer = 0;

  const applyFilter = (filterId) => {
    const reduced = prefersReducedMotion();
    list.classList.add("is-switching");

    const commit = () => {
      let visible = 0;

      qsa("[data-project-link]", list).forEach((card) => {
        const matches = filterId === "all" || card.dataset.category === filterId;
        card.hidden = !matches;
        if (matches) visible += 1;
      });

      updateCount(visible);
      list.classList.remove("is-switching");
    };

    window.clearTimeout(filterTimer);
    if (reduced) commit();
    else filterTimer = window.setTimeout(commit, 160);
  };

  filterBar.addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;

    qsa("[data-filter]", filterBar).forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("is-active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });

    applyFilter(button.dataset.filter);
  });
}
