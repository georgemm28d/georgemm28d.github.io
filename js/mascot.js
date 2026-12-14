import {
  playAngrySound,
  playDizzySound,
  playPokeSound,
  unlockAudio,
} from "./sound.js?v=27";

export function initHeroMascot() {
  const mascot = document.querySelector("[data-hero-mascot]");
  if (!mascot) return;

  const head = mascot.querySelector("[data-mascot-head]");
  const pupils = Array.from(mascot.querySelectorAll("[data-mascot-pupil]"));
  const eyelids = Array.from(mascot.querySelectorAll("[data-mascot-eyelid]"));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const pointer = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.5,
    active: false,
  };

  // Spring physics for head (handles cursor parallax, scroll inertia, and mobile shake)
  const headState = {
    x: 0,
    y: 0,
    rot: 0,
    tx: 0,
    ty: 0,
    trot: 0,
    vx: 0,
    vy: 0,
    vrot: 0,
    sx: 0,
    sy: 0,
    srot: 0,
  };

  // Spring physics for pupils (eye tracking + idle glance + shake/scroll recoil)
  const pupilStates = pupils.map((el) => ({
    el,
    maxX: Number(el.dataset.maxX || 18),
    maxY: Number(el.dataset.maxY || 14),
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    vx: 0,
    vy: 0,
  }));

  let rafId = null;
  let blinkTimer = null;
  let idleTimer = null;
  let dizzyTimer = null;
  let angryTimer = null;
  let motionBound = false;
  let hasSensorData = false;
  let isInView = true;
  let isDizzy = false;
  let isAngry = false;
  let pokeCount = 0;
  let lastPokeTime = 0;
  let shakeEnergy = 0;
  let lastEnergyDecay = performance.now();
  let lastPointerX = null;
  let lastPointerDir = 0;
  let lastShakeBoop = 0;
  let lastScrollY = window.scrollY;
  let lastInteraction = 0;

  // Low-pass gravity filter for devices that only expose accelerationIncludingGravity
  const gravity = { x: 0, y: 0, z: 0, initialized: false };

  const clamp = (val, min, max) => Math.min(max, Math.max(min, val));

  // Optional subtle hint badge only on devices requiring explicit iOS permission
  const needsExplicitPermission =
    typeof DeviceMotionEvent !== "undefined" &&
    typeof DeviceMotionEvent.requestPermission === "function";

  let hintEl = null;
  if (needsExplicitPermission && !reducedMotion.matches) {
    hintEl = document.createElement("span");
    hintEl.className = "hero-mascot__hint";
    hintEl.textContent = "TOCA PARA ACTIVAR MOVIMIENTO";
    mascot.appendChild(hintEl);
  }

  const dismissHint = () => {
    if (!hintEl) return;
    hintEl.classList.add("is-hidden");
    window.setTimeout(() => {
      hintEl?.remove();
      hintEl = null;
    }, 260);
  };

  const triggerBlink = () => {
    if (reducedMotion.matches || eyelids.length === 0) return;
    mascot.classList.add("is-blinking");
    window.setTimeout(() => {
      mascot.classList.remove("is-blinking");
    }, 145);
  };

  const triggerBoop = () => {
    if (reducedMotion.matches) return;
    mascot.classList.remove("is-booped");
    void mascot.offsetWidth;
    mascot.classList.add("is-booped");
    triggerBlink();
  };

  const triggerDizzy = (durationMs = 3600) => {
    if (reducedMotion.matches || !isInView) return;
    if (isAngry) {
      isAngry = false;
      mascot.classList.remove("is-angry");
      if (angryTimer) clearTimeout(angryTimer);
    }
    isDizzy = true;
    shakeEnergy = 0;
    mascot.classList.add("is-dizzy");
    playDizzySound();
    if (navigator.vibrate) {
      try {
        navigator.vibrate([35, 45, 35]);
      } catch {
        // Ignore vibration block
      }
    }
    if (dizzyTimer) clearTimeout(dizzyTimer);
    dizzyTimer = window.setTimeout(() => {
      isDizzy = false;
      mascot.classList.remove("is-dizzy");
      triggerBlink();
      dizzyTimer = null;
    }, durationMs);
  };

  const triggerAngry = (durationMs = 3200) => {
    if (reducedMotion.matches) return;
    if (isDizzy) {
      isDizzy = false;
      mascot.classList.remove("is-dizzy");
      if (dizzyTimer) clearTimeout(dizzyTimer);
    }
    isAngry = true;
    pokeCount = 0;
    mascot.classList.add("is-angry");
    playAngrySound();
    if (navigator.vibrate) {
      try {
        navigator.vibrate([25, 30, 55]);
      } catch {
        // Ignore vibration block
      }
    }
    if (angryTimer) clearTimeout(angryTimer);
    angryTimer = window.setTimeout(() => {
      isAngry = false;
      mascot.classList.remove("is-angry");
      triggerBlink();
      angryTimer = null;
    }, durationMs);
  };

  const addShakeEnergy = (amount) => {
    if (!isInView) {
      shakeEnergy = 0;
      return;
    }
    const now = performance.now();
    const dt = (now - lastEnergyDecay) * 0.001;
    lastEnergyDecay = now;
    shakeEnergy = Math.max(0, shakeEnergy - dt * 22) + amount;
    if (shakeEnergy >= 46 && !isDizzy) {
      triggerDizzy(3600);
    }
  };

  const updatePointerTargets = () => {
    if (!pointer.active) return;
    const rect = mascot.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const dx = pointer.x - cx;
    const dy = pointer.y - cy;

    const normX = clamp(dx / (window.innerWidth * 0.45), -1, 1);
    const normY = clamp(dy / (window.innerHeight * 0.45), -1, 1);
    headState.tx = normX * 11;
    headState.ty = normY * 8;
    headState.trot = normX * 4.5;

    pupilStates.forEach((p) => {
      const eyeGroup = p.el.closest("[data-mascot-eye]");
      const eyeRect = (eyeGroup || mascot).getBoundingClientRect();
      const ex = eyeRect.left + eyeRect.width * 0.5;
      const ey = eyeRect.top + eyeRect.height * 0.5;
      const edx = pointer.x - ex;
      const edy = pointer.y - ey;
      const dist = Math.hypot(edx, edy);
      const angle = Math.atan2(edy, edx);
      const strength = Math.min(1, dist / 140);

      p.tx = Math.cos(angle) * p.maxX * strength;
      p.ty = Math.sin(angle) * p.maxY * strength;
    });
  };

  const tick = () => {
    rafId = null;
    if (reducedMotion.matches) return;

    updatePointerTargets();

    // Smooth pointer/tilt/idle tracking
    headState.x += (headState.tx - headState.x) * 0.09;
    headState.y += (headState.ty - headState.y) * 0.09;
    headState.rot += (headState.trot - headState.rot) * 0.09;

    // Elastic spring return for shake & scroll impulses
    const stiffness = 0.14;
    const damping = 0.82;
    headState.vx = (headState.vx - headState.sx * stiffness) * damping;
    headState.vy = (headState.vy - headState.sy * stiffness) * damping;
    headState.vrot = (headState.vrot - headState.srot * stiffness) * damping;
    headState.sx += headState.vx;
    headState.sy += headState.vy;
    headState.srot += headState.vrot;

    const totalX = clamp(headState.x + headState.sx, -56, 56);
    const totalY = clamp(headState.y + headState.sy, -44, 44);
    const totalRot = clamp(headState.rot + headState.srot, -24, 24);

    if (head) {
      head.style.transform = `translate3d(${totalX.toFixed(2)}px, ${totalY.toFixed(2)}px, 0) rotate(${totalRot.toFixed(2)}deg)`;
    }

    let moving =
      Math.abs(headState.tx - headState.x) > 0.05 ||
      Math.abs(headState.ty - headState.y) > 0.05 ||
      Math.abs(headState.sx) > 0.08 ||
      Math.abs(headState.sy) > 0.08 ||
      Math.abs(headState.vx) > 0.08 ||
      Math.abs(headState.vy) > 0.08;

    pupilStates.forEach((p) => {
      p.vx = (p.vx + (p.tx - p.x) * 0.18) * 0.72;
      p.vy = (p.vy + (p.ty - p.y) * 0.18) * 0.72;
      p.x = clamp(p.x + p.vx, -p.maxX * 1.15, p.maxX * 1.15);
      p.y = clamp(p.y + p.vy, -p.maxY * 1.15, p.maxY * 1.15);
      p.el.setAttribute("transform", `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`);

      if (
        Math.abs(p.tx - p.x) > 0.05 ||
        Math.abs(p.ty - p.y) > 0.05 ||
        Math.abs(p.vx) > 0.05 ||
        Math.abs(p.vy) > 0.05
      ) {
        moving = true;
      }
    });

    if (moving) {
      rafId = requestAnimationFrame(tick);
    }
  };

  const scheduleTick = () => {
    if (rafId === null && !reducedMotion.matches) {
      rafId = requestAnimationFrame(tick);
    }
  };

  const handleDeviceMotion = (event) => {
    if (reducedMotion.matches || !isInView) return;

    let ax = 0;
    let ay = 0;
    let az = 0;

    if (event.acceleration && event.acceleration.x !== null) {
      ax = event.acceleration.x || 0;
      ay = event.acceleration.y || 0;
      az = event.acceleration.z || 0;
    } else if (event.accelerationIncludingGravity) {
      const gx = event.accelerationIncludingGravity.x || 0;
      const gy = event.accelerationIncludingGravity.y || 0;
      const gz = event.accelerationIncludingGravity.z || 0;
      if (!gravity.initialized) {
        gravity.x = gx;
        gravity.y = gy;
        gravity.z = gz;
        gravity.initialized = true;
        return;
      }
      const alpha = 0.82;
      gravity.x = alpha * gravity.x + (1 - alpha) * gx;
      gravity.y = alpha * gravity.y + (1 - alpha) * gy;
      gravity.z = alpha * gravity.z + (1 - alpha) * gz;
      ax = gx - gravity.x;
      ay = gy - gravity.y;
      az = gz - gravity.z;
    }

    const magnitude = Math.hypot(ax, ay, az);
    if (magnitude < 1.35) return;

    hasSensorData = true;
    lastInteraction = performance.now();
    dismissHint();

    headState.vx = clamp(headState.vx + ax * 2.4, -36, 36);
    headState.vy = clamp(headState.vy - ay * 2.2, -30, 30);
    headState.vrot = clamp(headState.vrot + ax * 1.45, -18, 18);

    pupilStates.forEach((p) => {
      p.vx = clamp(p.vx - ax * 1.6, -p.maxX, p.maxX);
      p.vy = clamp(p.vy + ay * 1.2, -p.maxY, p.maxY);
    });

    const now = performance.now();
    if (magnitude > 9.5) {
      addShakeEnergy(magnitude * 0.85);
    }
    if (magnitude > 12 && !isDizzy && now - lastShakeBoop > 650) {
      lastShakeBoop = now;
      triggerBoop();
    }

    scheduleTick();
  };

  const handleDeviceOrientation = (event) => {
    if (reducedMotion.matches || !isInView || event.gamma === null || event.beta === null) return;
    hasSensorData = true;
    pointer.active = false;
    lastInteraction = performance.now();
    dismissHint();

    const normX = clamp(event.gamma / 32, -1, 1);
    const normY = clamp((event.beta - 45) / 35, -1, 1);

    headState.tx = normX * 14;
    headState.ty = normY * 10;
    headState.trot = normX * 7;

    pupilStates.forEach((p) => {
      p.tx = normX * p.maxX;
      p.ty = normY * p.maxY;
    });

    scheduleTick();
  };

  const bindMotionSensors = () => {
    if (motionBound) return;
    motionBound = true;
    window.addEventListener("devicemotion", handleDeviceMotion, { passive: true });
    window.addEventListener("deviceorientation", handleDeviceOrientation, { passive: true });
  };

  const requestMotionPermissionIfNeeded = async () => {
    if (motionBound) return;
    try {
      if (needsExplicitPermission) {
        const res = await DeviceMotionEvent.requestPermission();
        if (res === "granted") {
          bindMotionSensors();
          dismissHint();
        }
      } else {
        bindMotionSensors();
      }
    } catch {
      // Ignore permission rejection or non-HTTPS context gracefully
    }
  };

  // Auto-bind on Android/browsers that do not require explicit iOS permission
  if (!needsExplicitPermission) {
    bindMotionSensors();
  } else {
    // Request permission on the very first tap anywhere on the page (not only on the mascot)
    window.addEventListener("touchend", () => requestMotionPermissionIfNeeded(), {
      once: true,
      passive: true,
    });
  }

  // Scroll inertia: mascot reacts immediately when someone scrolls down/up even without sensors
  window.addEventListener(
    "scroll",
    () => {
      if (reducedMotion.matches) return;
      const currentY = window.scrollY;
      const delta = clamp(currentY - lastScrollY, -60, 60);
      lastScrollY = currentY;
      if (Math.abs(delta) < 1) return;

      lastInteraction = performance.now();
      headState.vy = clamp(headState.vy - delta * 0.22, -18, 18);
      headState.vrot = clamp(headState.vrot + delta * 0.06, -9, 9);

      if (!pointer.active && !hasSensorData) {
        const dirY = clamp(delta / 25, -1, 1);
        pupilStates.forEach((p) => {
          p.ty = dirY * p.maxY * 0.85;
        });
      }

      scheduleTick();
    },
    { passive: true }
  );

  window.addEventListener(
    "pointermove",
    (event) => {
      if (!isInView) return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
      lastInteraction = performance.now();

      // Detect rapid horizontal cursor shaking on desktop to trigger dizzy too
      if (lastPointerX !== null) {
        const dx = event.clientX - lastPointerX;
        const dir = dx > 14 ? 1 : dx < -14 ? -1 : 0;
        if (dir !== 0 && dir !== lastPointerDir) {
          lastPointerDir = dir;
          addShakeEnergy(11);
        }
      }
      lastPointerX = event.clientX;

      scheduleTick();
    },
    { passive: true }
  );

  window.addEventListener(
    "touchmove",
    (event) => {
      if (!isInView) return;
      const touch = event.touches[0];
      if (!touch) return;
      pointer.x = touch.clientX;
      pointer.y = touch.clientY;
      pointer.active = true;
      lastInteraction = performance.now();
      scheduleTick();
    },
    { passive: true }
  );

  // Unlock Web Audio on first user gesture anywhere on page
  window.addEventListener("pointerdown", unlockAudio, { once: true, passive: true });
  window.addEventListener("touchend", unlockAudio, { once: true, passive: true });

  // Keyboard activation (Enter / Space) for accessibility
  mascot.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      mascot.click();
    }
  });

  // Repeated pokes on the face make the mascot angry; also requests iOS sensor permission
  mascot.addEventListener("click", () => {
    unlockAudio();
    requestMotionPermissionIfNeeded();
    dismissHint();
    const now = performance.now();
    lastInteraction = now;

    if (now - lastPokeTime > 1600) {
      pokeCount = 1;
    } else {
      pokeCount += 1;
    }
    lastPokeTime = now;

    headState.vy -= 8;
    headState.vrot += (Math.random() > 0.5 ? 1 : -1) * 6;

    if (pokeCount >= 5) {
      triggerAngry(3200);
    } else if (!isDizzy && !isAngry) {
      playPokeSound(pokeCount);
      triggerBoop();
    }
    scheduleTick();
  });

  // Autonomous curious glances when idle (so mobile visitors notice it's alive immediately)
  const scheduleIdleGlance = () => {
    const nextIn = 2200 + Math.random() * 2400;
    idleTimer = window.setTimeout(() => {
      const idleMs = performance.now() - lastInteraction;
      if (!document.hidden && !hasSensorData && idleMs > 1800) {
        pointer.active = false;
        const gx = (Math.random() * 2 - 1) * 0.85;
        const gy = (Math.random() * 2 - 1) * 0.55;
        headState.tx = gx * 8;
        headState.ty = gy * 5;
        headState.trot = gx * 3.5;

        pupilStates.forEach((p) => {
          p.tx = gx * p.maxX;
          p.ty = gy * p.maxY;
        });
        scheduleTick();
      }
      scheduleIdleGlance();
    }, nextIn);
  };

  const scheduleBlink = () => {
    const nextIn = 3400 + Math.random() * 3400;
    blinkTimer = window.setTimeout(() => {
      if (!document.hidden) triggerBlink();
      scheduleBlink();
    }, nextIn);
  };

  if ("IntersectionObserver" in window) {
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        isInView = Boolean(entries[0]?.isIntersecting);
        if (!isInView) {
          shakeEnergy = 0;
          lastPointerX = null;
          lastPointerDir = 0;
        }
      },
      { threshold: 0.15 }
    );
    visibilityObserver.observe(mascot);
  }

  if (!reducedMotion.matches) {
    scheduleBlink();
    scheduleIdleGlance();
  }

  window.addEventListener("beforeunload", () => {
    if (blinkTimer) clearTimeout(blinkTimer);
    if (idleTimer) clearTimeout(idleTimer);
  });
}
