const BINARY_CHARS = ["0", "1"];

export function initBinaryText() {
  const targets = Array.from(document.querySelectorAll("[data-binary-text]"));
  if (targets.length === 0) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  targets.forEach((el) => {
    const originalText = el.textContent.trim();
    const words = originalText.split(/\s+/);
    const charSlots = [];

    el.setAttribute("aria-label", originalText);
    el.textContent = "";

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

    if (reducedMotion.matches) return;

    let animRaf = null;
    let ambientTimer = null;
    let isDecoding = false;

    const randomBit = () => BINARY_CHARS[Math.random() < 0.5 ? 0 : 1];

    const runDecodeWave = ({ duration = 1350, scrambleStep = 42 } = {}) => {
      if (animRaf) cancelAnimationFrame(animRaf);
      isDecoding = true;

      const total = charSlots.length;
      const start = performance.now();
      let lastFlip = 0;

      // Start all characters in glowing binary state
      charSlots.forEach((slot) => {
        slot.el.textContent = randomBit();
        slot.el.classList.add("is-binary");
      });

      const step = (now) => {
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 2.2);
        const resolvedCount = Math.floor(eased * total);
        const shouldFlip = now - lastFlip >= scrambleStep;

        if (shouldFlip) {
          lastFlip = now;
        }

        for (let i = 0; i < total; i++) {
          const slot = charSlots[i];
          if (i < resolvedCount) {
            if (slot.el.classList.contains("is-binary")) {
              slot.el.textContent = slot.char;
              slot.el.classList.remove("is-binary");
            }
          } else if (shouldFlip) {
            slot.el.textContent = randomBit();
          }
        }

        if (progress < 1) {
          animRaf = requestAnimationFrame(step);
        } else {
          charSlots.forEach((slot) => {
            slot.el.textContent = slot.char;
            slot.el.classList.remove("is-binary");
          });
          animRaf = null;
          isDecoding = false;
        }
      };

      animRaf = requestAnimationFrame(step);
    };

    // Subtle generative binary pulses on 1-2 random chars every few seconds
    const scheduleAmbientPulse = () => {
      const delay = 2400 + Math.random() * 2600;
      ambientTimer = window.setTimeout(() => {
        if (!document.hidden && !isDecoding && charSlots.length > 0) {
          const count = Math.random() < 0.55 ? 2 : 1;
          for (let k = 0; k < count; k++) {
            const idx = Math.floor(Math.random() * charSlots.length);
            const slot = charSlots[idx];
            slot.el.classList.add("is-binary");
            slot.el.textContent = randomBit();

            window.setTimeout(() => {
              if (!isDecoding) slot.el.textContent = randomBit();
            }, 90);

            window.setTimeout(() => {
              if (!isDecoding) {
                slot.el.textContent = slot.char;
                slot.el.classList.remove("is-binary");
              }
            }, 220 + k * 70);
          }
        }
        scheduleAmbientPulse();
      }, delay);
    };

    // Replay quick binary decode wave on hover
    el.addEventListener("pointerenter", () => {
      if (!isDecoding) {
        runDecodeWave({ duration: 760, scrambleStep: 36 });
      }
    });

    runDecodeWave({ duration: 1450, scrambleStep: 42 });
    scheduleAmbientPulse();

    window.addEventListener("beforeunload", () => {
      if (ambientTimer) clearTimeout(ambientTimer);
      if (animRaf) cancelAnimationFrame(animRaf);
    });
  });
}
