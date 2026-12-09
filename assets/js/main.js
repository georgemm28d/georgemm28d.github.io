import { initLoader } from "./modules/loader.js";
import { initClock } from "./modules/clock.js";
import { initHeader } from "./modules/header.js";
import { initProjectIndex } from "./modules/projects-index.js";
import { initReveal } from "./modules/reveal.js";
import { initCaseStudy } from "./modules/case-study.js";
import { initContact } from "./modules/contact.js";
import { initMotion } from "./modules/motion.js";

const boot = () => {
  initLoader();
  initClock();
  initHeader();
  initProjectIndex();
  initReveal();
  initCaseStudy();
  initContact();
  initMotion();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}
