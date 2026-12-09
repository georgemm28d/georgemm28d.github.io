import { qsa } from "./utils.js";
import { SITE } from "../data/site.js";

export function initClock() {
  const clocks = qsa("[data-clock]");
  if (!clocks.length) return;

  const formatter = new Intl.DateTimeFormat("es-CO", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: SITE.timezone,
  });

  const update = () => {
    const now = new Date();
    const time = formatter.format(now);
    clocks.forEach((clock) => {
      clock.textContent = time;
      clock.setAttribute("datetime", now.toISOString());
      clock.setAttribute("title", `Hora local en ${SITE.location}`);
    });
  };

  update();
  window.setInterval(update, 30_000);
}
