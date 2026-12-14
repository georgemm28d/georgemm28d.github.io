const RETRO_GLYPHS = ["0", "1", "0", "1", "0", "1", "░", "▒", "▓"];

export function initBinaryText() {
  const targets = Array.from(document.querySelectorAll("[data-binary-text]"));
  if (targets.length === 0) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  targets.forEach((el) => {
    if (reducedMotion.matches) return;

    const rawHtml = el.innerHTML.replace(/<br\s*\/?>/gi, "\n");
    const lines = rawHtml
      .split("\n")
      .map((line) => line.replace(/<[^>]+>/g, "").trim())
      .filter(Boolean);
    const originalText = lines.join(" ");
    const charSlots = [];

    el.setAttribute("aria-label", originalText);
    el.textContent = "";

    lines.forEach((line, lineIdx) => {
      const words = line.split(/\s+/);
      words.forEach((word, wordIdx) => {
        const wordSpan = document.createElement("span");
        wordSpan.className = "binary-word";
        wordSpan.setAttribute("aria-hidden", "true");

        for (const ch of word) {
          const charSpan = document.createElement("span");
          charSpan.className = "binary-char";
          charSpan.textContent = ch;
          wordSpan.appendChild(charSpan);
          charSlots.push({ el: charSpan, char: ch });
        }

        el.appendChild(wordSpan);
        if (wordIdx < words.length - 1) {
          el.appendChild(document.createTextNode(" "));
        }
      });

      if (lineIdx < lines.length - 1) {
        el.appendChild(document.createElement("br"));
      }
    });

    const cursorEl = document.createElement("span");
    cursorEl.className = "binary-cursor";
    cursorEl.setAttribute("aria-hidden", "true");
    el.appendChild(cursorEl);

    if (reducedMotion.matches) return;

    let animRaf = null;
    let ambientTimer = null;
    let isDecoding = false;

    const randomGlyph = () =>
      RETRO_GLYPHS[Math.floor(Math.random() * RETRO_GLYPHS.length)];

    const runDecodeWave = ({ duration = 1650, tickMs = 68 } = {}) => {
      if (animRaf) cancelAnimationFrame(animRaf);
      isDecoding = true;
      cursorEl.style.visibility = "hidden";

      const total = charSlots.length;
      const start = performance.now();
      let lastTick = 0;

      // Start all characters as stepped green CRT binary/pixel blocks
      charSlots.forEach((slot) => {
        slot.el.textContent = randomGlyph();
        slot.el.classList.add("is-binary");
        slot.el.classList.remove("is-cursor");
      });

      const step = (now) => {
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / duration);
        // Stepped linear feel like an old computer terminal typing out
        const resolvedCount = Math.floor(progress * total);

        if (now - lastTick >= tickMs || progress >= 1) {
          lastTick = now;

          for (let i = 0; i < total; i++) {
            const slot = charSlots[i];
            slot.el.classList.remove("is-cursor");

            if (i < resolvedCount) {
              if (slot.el.classList.contains("is-binary")) {
                slot.el.textContent = slot.char;
                slot.el.classList.remove("is-binary");
              }
            } else if (i === resolvedCount && progress < 1) {
              slot.el.classList.add("is-binary", "is-cursor");
              slot.el.textContent = Math.random() < 0.5 ? "0" : "1";
            } else {
              slot.el.classList.add("is-binary");
              slot.el.textContent = randomGlyph();
            }
          }
        }

        if (progress < 1) {
          animRaf = requestAnimationFrame(step);
        } else {
          charSlots.forEach((slot) => {
            slot.el.textContent = slot.char;
            slot.el.classList.remove("is-binary", "is-cursor");
          });
          cursorEl.style.visibility = "visible";
          animRaf = null;
          isDecoding = false;
        }
      };

      animRaf = requestAnimationFrame(step);
    };

    // Retro CRT micro-glitch pulses on 1-2 characters every few seconds
    const scheduleAmbientPulse = () => {
      const delay = 2200 + Math.random() * 2400;
      ambientTimer = window.setTimeout(() => {
        if (!document.hidden && !isDecoding && charSlots.length > 0) {
          const count = Math.random() < 0.6 ? 2 : 1;
          for (let k = 0; k < count; k++) {
            const idx = Math.floor(Math.random() * charSlots.length);
            const slot = charSlots[idx];
            slot.el.classList.add("is-binary", "is-cursor");
            slot.el.textContent = randomGlyph();

            window.setTimeout(() => {
              if (!isDecoding) {
                slot.el.classList.remove("is-cursor");
                slot.el.textContent = Math.random() < 0.5 ? "0" : "1";
              }
            }, 95);

            window.setTimeout(() => {
              if (!isDecoding) {
                slot.el.textContent = slot.char;
                slot.el.classList.remove("is-binary", "is-cursor");
              }
            }, 240 + k * 80);
          }
        }
        scheduleAmbientPulse();
      }, delay);
    };

    el.addEventListener("pointerenter", () => {
      if (!isDecoding) {
        runDecodeWave({ duration: 920, tickMs: 56 });
      }
    });

    runDecodeWave({ duration: 1650, tickMs: 68 });
    scheduleAmbientPulse();

    window.addEventListener("beforeunload", () => {
      if (ambientTimer) clearTimeout(ambientTimer);
      if (animRaf) cancelAnimationFrame(animRaf);
    });
  });
}
