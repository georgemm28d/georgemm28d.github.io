const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_pointer;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p = rot * p * 2.02 + vec2(13.1, 7.7);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 pointer = (u_pointer - 0.5) * vec2(aspect, 1.0);

    float t = u_time * 0.14;

    // Cursor vector & smooth falloff
    vec2 toPointer = p - pointer;
    float distPointer = length(toPointer);
    float pointerFocus = exp(-distPointer * 3.1);
    float pointerWide = exp(-distPointer * 1.45);

    // Subtle organic ambient field
    vec2 q = vec2(
      fbm(p * 1.4 + vec2(t * 0.5, -t * 0.3)),
      fbm(p * 1.4 + vec2(-t * 0.35, t * 0.45) + vec2(5.2, 1.3))
    );
    float field = fbm(p * 1.65 + 1.05 * q + vec2(t * 0.22, -t * 0.18));

    // Interactive warped grid (gently bends & illuminates around cursor)
    vec2 warp = toPointer * (pointerFocus * 0.16);
    vec2 gridUv = (p - warp) * 10.5;
    vec2 cell = abs(fract(gridUv - 0.5) - 0.5);
    float line = 1.0 - smoothstep(0.0, 0.022, min(cell.x, cell.y));

    // Grid intersection dots that light up near the cursor
    vec2 nodeDist = abs(fract(gridUv) - 0.5);
    float node = 1.0 - smoothstep(0.035, 0.075, length(nodeDist - 0.5));

    // Topographic contours
    float contourWave = abs(fract(field * 8.0) - 0.5);
    float contour = smoothstep(0.03, 0.008, contourWave) * 0.045;

    // Palette: deep mascot indigo-purple + editorial sage/mint green + warm orange accent
    vec3 baseDark = vec3(0.071, 0.051, 0.129);
    vec3 slateMid = vec3(0.145, 0.106, 0.255);
    vec3 mistTint = vec3(0.680, 0.890, 0.800);
    vec3 warmAccent = vec3(1.0, 0.533, 0.0);

    vec3 col = mix(baseDark, slateMid, smoothstep(0.20, 0.84, field));

    // Base green-tinted grid + interactive orange/green highlight under cursor
    float gridIntensity = 0.075 + pointerWide * 0.17 + pointerFocus * 0.34;
    vec3 gridColor = mix(mistTint, warmAccent, pointerFocus * 0.58);
    col += gridColor * line * gridIntensity;

    // Illuminated nodes near cursor
    col += mix(mistTint, warmAccent, 0.50) * node * (0.045 + pointerFocus * 0.44);

    // Subtle ambient glow following cursor
    col += warmAccent * pointerFocus * 0.12;
    col += mistTint * pointerWide * 0.065;

    // Subtle contours + film grain
    col += mistTint * contour;
    float grain = (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.018;
    col += grain;

    // Gentle edge vignette
    float vignette = smoothstep(1.42, 0.30, length(p));
    col *= mix(0.72, 1.0, vignette);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function initHeroCanvas() {
  const canvas = document.querySelector("[data-hero-canvas]");
  if (!canvas) return;

  const gl =
    canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" }) ||
    canvas.getContext("experimental-webgl");

  if (!gl) {
    canvas.style.background =
      "radial-gradient(circle at 65% 38%, rgba(210,220,218,0.18), rgba(255,136,0,0.08) 38%, #111316 78%)";
    return;
  }

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vs || !fs) return;

  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const posLoc = gl.getAttribLocation(program, "a_position");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const resLoc = gl.getUniformLocation(program, "u_resolution");
  const timeLoc = gl.getUniformLocation(program, "u_time");
  const pointerLoc = gl.getUniformLocation(program, "u_pointer");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = { x: 0.5, y: 0.48, tx: 0.5, ty: 0.48 };
  let isVisible = true;
  let rafId = null;
  const startTime = performance.now();

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
  };

  const renderFrame = (now) => {
    rafId = null;
    if (!isVisible && !reducedMotion.matches) return;

    resize();
    pointer.x += (pointer.tx - pointer.x) * 0.1;
    pointer.y += (pointer.ty - pointer.y) * 0.1;

    const elapsed = (now - startTime) * 0.001;
    gl.uniform2f(resLoc, canvas.width, canvas.height);
    gl.uniform1f(timeLoc, elapsed);
    gl.uniform2f(pointerLoc, pointer.x, 1.0 - pointer.y);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    if (!reducedMotion.matches && isVisible && !document.hidden) {
      rafId = requestAnimationFrame(renderFrame);
    }
  };

  const start = () => {
    if (rafId === null) {
      rafId = requestAnimationFrame(renderFrame);
    }
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.tx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      pointer.ty = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    },
    { passive: true }
  );

  window.addEventListener(
    "resize",
    () => {
      resize();
      if (reducedMotion.matches) renderFrame(performance.now());
    },
    { passive: true }
  );

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && isVisible && !reducedMotion.matches) {
      start();
    }
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !reducedMotion.matches) {
          start();
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);
  }

  resize();
  start();
}
