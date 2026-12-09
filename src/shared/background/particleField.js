// Budgeted ambient particle field: raw WebGL2, a single POINTS draw call.
// Formations morph through a single uniform; no per-frame layout reads.
// Each point carries four random seeds: xyz place it, w picks its colour, size, twinkle and role.

const VERT = `#version 300 es
in vec4 aSeed;
uniform float uTime, uFrom, uTo, uMix, uAspect, uPointSize, uOffsetX, uPointerOn, uFormDim;
uniform vec2 uPointer;
uniform vec3 uColorA, uColorB, uColorC, uColorD;
out vec3 vColor;
out float vAlpha;
out float vSoft;
const float PI = 3.14159265;

vec3 shape(float id, vec3 s, float k) {
  float t = s.x * 2.0 * PI;
  if (id < 0.5) {
    // Open field: a third of the points flow along a slow ribbon, the rest drift as a star field
    // with nearer points (higher z) moving faster. x wraps just outside the frame.
    float ribbon = step(k, 0.34);
    float speed = mix(0.004 + 0.008 * s.z, 0.011 + 0.013 * s.z, ribbon);
    float fx = fract(s.x + uTime * speed) * 2.0 - 1.0;
    float spread = s.y * 2.0 - 1.0;
    float band = 0.34 * sin(fx * 2.6 + uTime * 0.11) + 0.16 * sin(fx * 5.3 - uTime * 0.07)
      + fx * 0.22 + spread * spread * spread * 0.42 - 0.12;
    return vec3((fx * 1.1 - uOffsetX) * uAspect * 1.2, mix(spread * 1.25, band, ribbon), s.z * 0.2 - 0.1);
  } else if (id < 1.5) {
    float phi = acos(s.y * 2.0 - 1.0);
    return vec3(sin(phi) * cos(t), sin(phi) * sin(t), cos(phi)) * (0.6 + 0.05 * s.z);
  } else if (id < 2.5) {
    float b = s.z * 2.0 * PI;
    float ring = 0.62 + 0.1 * cos(b);
    return vec3(ring * cos(t), ring * sin(t) * 0.42, 0.1 * sin(b));
  } else if (id < 3.5) {
    float gx = floor(s.x * 56.0) / 55.0 * 2.0 - 1.0;
    float gz = floor(s.y * 36.0) / 35.0 * 2.0 - 1.0;
    return vec3(gx * 0.95, 0.0, gz * 0.7);
  }
  float a = s.x * PI * 5.0 + step(0.5, s.z) * PI;
  return vec3(cos(a) * 0.36, s.x * 1.5 - 0.75, sin(a) * 0.36);
}

void main() {
  vec3 s = aSeed.xyz;
  float k = aSeed.w;
  float m = smoothstep(0.0, 1.0, clamp(uMix * 1.35 - s.z * 0.35, 0.0, 1.0));
  vec3 p = mix(shape(uFrom, s, k), shape(uTo, s, k), m);
  float wave = step(2.5, uTo) * step(uTo, 3.5) * m;
  p.y += wave * (0.12 * sin(p.x * 5.0 + uTime * 0.9) * cos(p.z * 4.0 + uTime * 0.6) - 0.05);
  p += 0.012 * sin(uTime * 0.5 + s * 37.0);
  float field = mix(step(uFrom, 0.5), step(uTo, 0.5), m);
  float r = uTime * 0.06 * (1.0 - field);
  p = vec3(p.x * cos(r) - p.z * sin(r), p.y, p.x * sin(r) + p.z * cos(r));
  if (wave > 0.0) p = vec3(p.x, p.y * 0.9 + p.z * 0.35, p.z);
  float scale = 1.0 / (1.9 - p.z * 0.7);
  vec2 pos = vec2((p.x * scale * 1.6) / uAspect + uOffsetX, p.y * scale * 1.6);

  // Cursor: nearby points are nudged outwards, grow and brighten.
  vec2 away = pos - uPointer;
  away.x *= uAspect;
  float near = exp(-dot(away, away) * 16.0) * uPointerOn;
  pos += normalize(away + 0.0001) * near * 0.05 / vec2(uAspect, 1.0);

  // About one point in twenty is a large soft "bokeh" disc; every point twinkles at its own rate.
  float big = step(0.955, k);
  float twinkle = 0.74 + 0.26 * sin(uTime * (0.5 + 1.6 * fract(k * 7.3)) + s.x * 41.0);
  gl_Position = vec4(pos, 0.0, 1.0);
  gl_PointSize = uPointSize * scale * (0.6 + 1.1 * fract(k * 3.7)) * mix(1.0, 7.0, big) * (1.0 + near * 0.8);
  float tone = fract(k * 13.7 + s.z * 3.1);
  vColor = tone < 0.46 ? uColorA : tone < 0.74 ? uColorB : tone < 0.9 ? uColorC : uColorD;
  // On portrait screens the chapter formations sit behind the copy, so they are drawn fainter there;
  // the open field (field = 1) keeps its full strength.
  vAlpha = (0.35 + 0.65 * s.z) * twinkle * mix(1.0, 0.2, big) * (1.0 + near * 0.9) * mix(uFormDim, 1.0, field);
  vSoft = big;
}`;

const FRAG = `#version 300 es
precision mediump float;
in vec3 vColor;
in float vAlpha;
in float vSoft;
uniform float uAlpha;
out vec4 outColor;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  float core = smoothstep(1.0, 0.45, d);
  float halo = (1.0 - d) * (1.0 - d);
  float a = min(1.0, mix(core, halo, vSoft) * vAlpha * uAlpha);
  outColor = vec4(vColor * a, a);
}`;

const MORPH_SECONDS = 1.6;
const IDLE_FRAME_MS = 1000 / 30;
const SEEDS_PER_POINT = 4;
const POINTER_LINGER_MS = 2600;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

export function createParticleField(canvas, colors) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const count = window.innerWidth < 768 ? 2600 : 5200;
  const seeds = new Float32Array(count * SEEDS_PER_POINT);
  for (let i = 0; i < seeds.length; i += 1) seeds[i] = Math.random();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
  const aSeed = gl.getAttribLocation(program, 'aSeed');
  gl.enableVertexAttribArray(aSeed);
  gl.vertexAttribPointer(aSeed, SEEDS_PER_POINT, gl.FLOAT, false, 0, 0);

  const u = {};
  ['uTime', 'uFrom', 'uTo', 'uMix', 'uAspect', 'uPointSize', 'uOffsetX', 'uPointer', 'uPointerOn', 'uFormDim', 'uColorA', 'uColorB', 'uColorC', 'uColorD', 'uAlpha']
    .forEach((name) => { u[name] = gl.getUniformLocation(program, name); });

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  let from = 0;
  let to = 0;
  let mix = 1;
  let time = 0;
  let last = 0;
  let raf = 0;
  let running = false;
  let lost = false;
  // Cursor state, in clip space. Sizes are cached on resize so pointer events read no layout.
  let viewWidth = 1;
  let viewHeight = 1;
  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;
  let pointerOn = 0;
  let pointerSeen = -POINTER_LINGER_MS;

  const setColors = ({ a, b, c, d, alpha }) => {
    gl.uniform3fv(u.uColorA, a);
    gl.uniform3fv(u.uColorB, b);
    gl.uniform3fv(u.uColorC, c);
    gl.uniform3fv(u.uColorD, d);
    gl.uniform1f(u.uAlpha, alpha);
  };

  const resize = () => {
    viewWidth = window.innerWidth || 1;
    viewHeight = window.innerHeight || 1;
    const dpr = window.innerWidth >= 1600 ? Math.min(window.devicePixelRatio || 1, 1.25) : 1;
    const width = Math.round(viewWidth * dpr);
    const height = Math.round(viewHeight * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    const aspect = width / height;
    gl.uniform1f(u.uAspect, aspect);
    gl.uniform1f(u.uOffsetX, aspect > 1.2 ? 0.42 : 0);
    gl.uniform1f(u.uFormDim, aspect > 1.2 ? 1 : 0.4);
    gl.uniform1f(u.uPointSize, (viewWidth < 768 ? 3.4 : 4.4) * dpr);
  };

  const draw = () => {
    gl.uniform1f(u.uTime, time);
    gl.uniform1f(u.uFrom, from);
    gl.uniform1f(u.uTo, to);
    gl.uniform1f(u.uMix, mix);
    gl.uniform2f(u.uPointer, pointerX, pointerY);
    gl.uniform1f(u.uPointerOn, pointerOn);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, count);
  };

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const morphing = mix < 1;
    if (!morphing && now - last < IDLE_FRAME_MS - 1) return;
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    time += dt;
    if (morphing) mix = Math.min(1, mix + dt / MORPH_SECONDS);
    const active = now - pointerSeen < POINTER_LINGER_MS ? 1 : 0;
    pointerOn += (active - pointerOn) * Math.min(1, dt * 3);
    pointerX += (targetX - pointerX) * Math.min(1, dt * 9);
    pointerY += (targetY - pointerY) * Math.min(1, dt * 9);
    draw();
  };

  const start = () => {
    if (running || lost || document.hidden) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(frame);
  };

  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  const onVisibility = () => (document.hidden ? stop() : start());
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const onPointer = (event) => {
    targetX = (event.clientX / viewWidth) * 2 - 1;
    targetY = 1 - (event.clientY / viewHeight) * 2;
    pointerSeen = performance.now();
  };
  let resizeTimer = 0;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { resize(); if (!running) draw(); }, 150);
  };
  const onLost = (event) => {
    event.preventDefault();
    lost = true;
    stop();
    canvas.dataset.state = 'lost';
  };

  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('resize', onResize, { passive: true });
  canvas.addEventListener('webglcontextlost', onLost);
  if (finePointer) window.addEventListener('pointermove', onPointer, { passive: true });

  setColors(colors);
  resize();
  start();

  return {
    setColors,
    setFormation(next) {
      if (next === to) return;
      if (mix >= 0.5) from = to;
      to = next;
      mix = 0;
    },
    destroy() {
      stop();
      clearTimeout(resizeTimer);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      canvas.removeEventListener('webglcontextlost', onLost);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
