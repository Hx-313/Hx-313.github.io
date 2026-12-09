// Budgeted ambient particle field: raw WebGL2, a single POINTS draw call.
// Formations morph through a single uniform; no per-frame layout reads.

const VERT = `#version 300 es
in vec3 aSeed;
uniform float uTime, uFrom, uTo, uMix, uAspect, uPointSize, uOffsetX;
out float vTone;
out float vAlpha;
const float PI = 3.14159265;

vec3 shape(float id, vec3 s) {
  float t = s.x * 2.0 * PI;
  if (id < 0.5) {
    return vec3(((s.x * 2.0 - 1.0) * 1.1 - uOffsetX) * uAspect * 1.2, (s.y * 2.0 - 1.0) * 1.25, s.z * 0.2 - 0.1);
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
  float m = smoothstep(0.0, 1.0, clamp(uMix * 1.35 - aSeed.z * 0.35, 0.0, 1.0));
  vec3 p = mix(shape(uFrom, aSeed), shape(uTo, aSeed), m);
  float wave = step(2.5, uTo) * step(uTo, 3.5) * m;
  p.y += wave * (0.12 * sin(p.x * 5.0 + uTime * 0.9) * cos(p.z * 4.0 + uTime * 0.6) - 0.05);
  p += 0.012 * sin(uTime * 0.5 + aSeed * 37.0);
  float field = mix(step(uFrom, 0.5), step(uTo, 0.5), m);
  float r = uTime * 0.06 * (1.0 - field);
  p = vec3(p.x * cos(r) - p.z * sin(r), p.y, p.x * sin(r) + p.z * cos(r));
  if (wave > 0.0) p = vec3(p.x, p.y * 0.9 + p.z * 0.35, p.z);
  float scale = 1.0 / (1.9 - p.z * 0.7);
  gl_Position = vec4((p.x * scale * 1.6) / uAspect + uOffsetX, p.y * scale * 1.6, 0.0, 1.0);
  gl_PointSize = uPointSize * scale * (0.7 + 0.9 * aSeed.y);
  vTone = step(0.8, fract(aSeed.x * 7.0 + aSeed.y));
  vAlpha = 0.3 + 0.7 * aSeed.z;
}`;

const FRAG = `#version 300 es
precision mediump float;
in float vTone;
in float vAlpha;
uniform vec3 uColorA, uColorB;
uniform float uAlpha;
out vec4 outColor;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.25, d) * vAlpha * uAlpha;
  outColor = vec4(mix(uColorA, uColorB, vTone) * a, a);
}`;

const MORPH_SECONDS = 1.6;
const IDLE_FRAME_MS = 1000 / 30;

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

  const count = window.innerWidth < 768 ? 2200 : 4200;
  const seeds = new Float32Array(count * 3);
  for (let i = 0; i < seeds.length; i += 1) seeds[i] = Math.random();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
  const aSeed = gl.getAttribLocation(program, 'aSeed');
  gl.enableVertexAttribArray(aSeed);
  gl.vertexAttribPointer(aSeed, 3, gl.FLOAT, false, 0, 0);

  const u = {};
  ['uTime', 'uFrom', 'uTo', 'uMix', 'uAspect', 'uPointSize', 'uOffsetX', 'uColorA', 'uColorB', 'uAlpha']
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

  const setColors = ({ a, b, alpha }) => {
    gl.uniform3fv(u.uColorA, a);
    gl.uniform3fv(u.uColorB, b);
    gl.uniform1f(u.uAlpha, alpha);
  };

  const resize = () => {
    const dpr = window.innerWidth >= 1600 ? Math.min(window.devicePixelRatio || 1, 1.25) : 1;
    const width = Math.round(window.innerWidth * dpr);
    const height = Math.round(window.innerHeight * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    const aspect = width / height;
    gl.uniform1f(u.uAspect, aspect);
    gl.uniform1f(u.uOffsetX, aspect > 1.2 ? 0.42 : 0);
    gl.uniform1f(u.uPointSize, (window.innerWidth < 768 ? 2.2 : 2.8) * dpr);
  };

  const draw = () => {
    gl.uniform1f(u.uTime, time);
    gl.uniform1f(u.uFrom, from);
    gl.uniform1f(u.uTo, to);
    gl.uniform1f(u.uMix, mix);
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
      canvas.removeEventListener('webglcontextlost', onLost);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
