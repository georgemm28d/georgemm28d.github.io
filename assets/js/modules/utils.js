/* ==========================================================================
   UTILIDADES COMPARTIDAS
   ========================================================================== */

export const qs = (selector, context = document) => context.querySelector(selector);

export const qsa = (selector, context = document) => [
  ...context.querySelectorAll(selector),
];

export const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );

export const pad2 = (value) => String(value).padStart(2, "0");

export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const finePointer = () =>
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;

export const setInert = (element, inert) => {
  if (!element) return;
  if (inert) element.setAttribute("inert", "");
  else element.removeAttribute("inert");
};

export const focusableSelector = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "textarea:not([disabled])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");
