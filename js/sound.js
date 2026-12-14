let audioCtx = null;

function getContext() {
  if (typeof window === "undefined") return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    try {
      audioCtx = new AudioContextClass();
    } catch {
      return null;
    }
  }
  return audioCtx;
}

export function unlockAudio() {
  const ctx = getContext();
  if (ctx && ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
}

// Short rising 8-bit poke/bloop as the user pokes the mascot (pitch rises with combo)
export function playPokeSound(combo = 1) {
  const ctx = getContext();
  if (!ctx || ctx.state !== "running") return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  const baseFreq = 290 + Math.min(combo, 5) * 58;
  osc.type = "triangle";
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.065);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.09, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.095);
}

// Retro cartoon grumble/buzz when angry
export function playAngrySound() {
  const ctx = getContext();
  if (!ctx || ctx.state !== "running") return;

  const now = ctx.currentTime;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc1.type = "sawtooth";
  osc2.type = "square";
  osc1.frequency.setValueAtTime(210, now);
  osc1.frequency.exponentialRampToValueAtTime(108, now + 0.32);
  osc2.frequency.setValueAtTime(105, now);
  osc2.frequency.exponentialRampToValueAtTime(64, now + 0.32);

  // Fast growl vibrato
  lfo.type = "square";
  lfo.frequency.setValueAtTime(28, now);
  lfoGain.gain.setValueAtTime(22, now);
  lfo.connect(lfoGain);
  lfoGain.connect(osc1.frequency);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(980, now);
  filter.frequency.exponentialRampToValueAtTime(340, now + 0.32);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
  gain.gain.setValueAtTime(0.1, now + 0.22);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  lfo.start(now);
  osc1.start(now);
  osc2.start(now);
  lfo.stop(now + 0.37);
  osc1.stop(now + 0.37);
  osc2.stop(now + 0.37);
}

// Classic retro spiral-eyes dizzy wobble
export function playDizzySound() {
  const ctx = getContext();
  if (!ctx || ctx.state !== "running") return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.linearRampToValueAtTime(360, now + 0.45);
  osc.frequency.linearRampToValueAtTime(480, now + 0.85);

  lfo.type = "sine";
  lfo.frequency.setValueAtTime(11.5, now);
  lfoGain.gain.setValueAtTime(95, now);
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.095, now + 0.05);
  gain.gain.setValueAtTime(0.085, now + 0.65);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.92);

  osc.connect(gain);
  gain.connect(ctx.destination);

  lfo.start(now);
  osc.start(now);
  lfo.stop(now + 0.94);
  osc.stop(now + 0.94);
}
