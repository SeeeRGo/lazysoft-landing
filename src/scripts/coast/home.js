import "./cases.js";
import "./quality.js";
import { q, all, reduce } from "./elements.js";
const beach = q("#beach"),
  cases = q("#cases");
const choices = all("#stylebar button"),
  valid = choices.map((b) => b.dataset.look);
const key = "lazysoft.landscape";
let look = document.body.dataset.look;
const scenes = all("#cases, #tasks, #quality, .voyage, #contact, .night-scene");

function loadScene(section) {
  section.classList.add("near");
  for (const image of section.querySelectorAll("img." + look + "view[data-src]")) {
    const source = image.previousElementSibling;
    if (source?.matches("source[data-srcset]")) source.srcset = source.dataset.srcset;
    if (image.dataset.srcset) image.srcset = image.dataset.srcset;
    image.src = image.dataset.src;
    image.removeAttribute("data-src");
  }
}

if ("IntersectionObserver" in window) {
  const approach = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      loadScene(entry.target);
      approach.unobserve(entry.target);
    }
  }, { rootMargin: "480px 0px" });
  scenes.forEach((section) => approach.observe(section));
} else {
  scenes.forEach(loadScene);
}

function applyStyle(style) {
  look = style;
  document.documentElement.dataset.landscape = style;
  document.body.dataset.look = style;
  loadScene(beach);
  scenes.filter((section) => section.classList.contains("near")).forEach(loadScene);
  choices.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.look === style)));
}
applyStyle(look);
let changing = null;
function selectStyle(mode) {
  if (!valid.includes(mode) || mode === look) return;
  const update = () => {
    applyStyle(mode);
    size();
    try {
      localStorage.setItem(key, look);
    } catch {}
  };
  if (changing) changing.skipTransition();
  if (!document.startViewTransition || reduce.matches) {
    update();
    return;
  }
  let transition = (changing = document.startViewTransition(update));
  transition.finished.then(() => {
    if (transition === changing) changing = null;
  });
}
if (choices.length) {
  choices.forEach((b) => (b.onclick = () => selectStyle(b.dataset.look)));
  addEventListener("keydown", (e) => {
    if (!q("dialog[open]") && !e.ctrlKey && !e.metaKey && !e.altKey && /^[12]$/.test(e.key))
      selectStyle(valid[+e.key - 1]);
  });
}
const lut = new Uint8ClampedArray(256 * 3);
function spectrum() {
  const colors = [
    [5, 82, 117],
    [6, 124, 153],
    [22, 166, 172],
    [78, 202, 192],
    [159, 227, 217],
    [255, 255, 246],
  ];
  for (let k = 0; k < 256; k++) {
    let f = (k * 5) / 255,
      i = min(4, floor(f));
    for (let j = 0; j < 3; j++) lut[k * 3 + j] = mix(colors[i][j], colors[i + 1][j], f - i);
  }
}
function waterView(horizon, p, t) {
  ink.clearRect(0, 0, w, h);
  if (p < 0.31 || p > 1.55) return;
  const a = ease(1, 1.65, H / W) * 0.115,
    opacity = ease(0.44 - a, 0.64 - a, p);
  if (opacity === 0) return;
  const top = floor(horizon * h),
    sh = h - top;
  const shift = 2.2 * ease(0.45, 1.24, p);
  let frame = ink.createImageData(w, sh),
    pixels = frame.data;
  for (let j = 0; j < sh; j++) {
    const y = j / sh,
      z = 1 / (0.093 + y),
      d = z + shift,
      alpha = round(255 * opacity * ease(0, 0.35, y));
    const k1 = cos(28 * d + t * 1.43),
      k2 = sin(14 * d - t * 1.8),
      k3 = sin(43 * d - t * 1.3);
    for (let i = 0; i < w; i++) {
      const u = i / w,
        x = (u - 0.5) * z;
      let wave = sin(x * 5 - d * 8 + t) * 0.36 + cos(x * 9 + d * 17 - t * 1.4) * 0.23 + k2 * 0.35;
      let micro = sin(22 * x + d * 48 + wave * 4 + t * 2.35) + cos(x * 37 - d * 90 + k3 + t * 1.14) + k1;
      let noise = sin(x * 79 + k1 * 6 + micro * 4 + d * 97 - t * 2.12) * 0.15;
      let slope = wave + 0.17 * micro + noise;
      let caustic = max(0, 1 - abs(u - 0.32 + 0.05 * wave) / (0.11 + y * 0.29));
      let spec = ease(0.87 - 0.4 * caustic, 1.25 - 0.36 * caustic, slope);
      let base = 0.17 + y * 0.34 + 0.13 * slope + 0.085 * caustic;
      let lum = base + spec * (0.34 + 0.48 * caustic);
      let id = round(sat(lum) * 255) * 3,
        idx = 4 * (j * w + i);
      pixels[idx] = lut[id];
      pixels[idx + 1] = lut[id + 1];
      pixels[idx + 2] = lut[id + 2];
      pixels[idx + 3] = alpha;
    }
  }
  ink.putImageData(frame, 0, top);
}
function smoothLine(t, p) {
  g.clearRect(0, 0, w, S);
  const path = [],
    theta = t * 0.74 + p * 2.6;
  const depth = 0.106;
  const edge = (u) =>
    S *
    (0.205 +
      depth *
        (0.6 * sin(8.7 * u + theta) +
          0.33 * sin(15 * u - theta * 1.3) +
          0.14 * sin(23 * u + theta * 0.86) +
          0.067 * cos(42 * u + theta) +
          0.036 * sin(76 * u - 2.1 * theta)));
  function ridge(d, stroke, color) {
    g.beginPath();
    for (let x = 0; x <= w; x += 2) {
      let u = x / w,
        y = edge(u) + S * d * (1 + 0.31 * sin(u * 28 + t) + 0.16 * cos(u * 63 - theta));
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.lineWidth = stroke;
    g.strokeStyle = color;
    g.stroke();
  }
  const grad = g.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0, "#006c85");
  grad.addColorStop(0.21, "#017e8e");
  grad.addColorStop(0.41, "#00768560");
  grad.addColorStop(0.85, "#00657800");
  g.fillStyle = grad;
  g.fillRect(0, 0, w, S);
  const stops = 150;
  for (let j = 0; j <= stops; j++) {
    let u = j / stops;
    path.push((u * 100).toFixed(2) + "% " + ((edge(u) * W) / w).toFixed(2) + "px");
  }
  cases.style.clipPath = "polygon(0 100%," + path.join(",") + ",100% 100%)";
  ridge(0.029, 0.075 * S, "#04495a88");
  ridge(0.02, 0.042 * S, "#61eddda1");
  ridge(0.003, 0.016 * S, "#e1fff6");
  ridge(0.062, 0.009 * S, "#d7ffff60");
  for (let j = 0; j < 68; j++) {
    const u = j / 68 + 0.003 * sin(t + j),
      v = 0.025 + 0.04 * cos(j + 4 * t);
    g.fillStyle = "rgba(233,255,255," + (0.35 + 0.3 * sin(t * 0.9 + j)) + ")";
    g.fillRect(u * w, edge(u) + S * v, 1.6 + 1.6 * sin(j * 3), 0.65);
  }
}

// Each row projects a different distance on the sea plane. Short wavelength
// reflections bunch up at the horizon, long swells cross the near field.
const palette = [
  "#006890",
  "#008eaf",
  "#009db9",
  "#00b9bc",
  "#02cebf",
  "#15d9c4",
  "#51efce",
  "#a0f7df",
  "#d4fff4",
  "#fffef4",
];
function pixelPlane(horizon, p, t) {
  ink.clearRect(0, 0, w, h);
  if (p < 0.32 || p > 1.52) return;
  const advance = ease(1, 1.65, H / W) * 0.115,
    near = ease(0.44 - advance, 0.62 - advance, p),
    top = floor(horizon * h),
    span = h - top;
  const shift = 2.6 * ease(0.45, 1.12, p);
  const glintX = mix(0.37, 0.315, ease(0.48, 0.97, p));
  for (let y = max(0, top); y < h; y++) {
    let f = (y - top) / span,
      z = 1 / (0.12 + f),
      d = z + shift;
    ink.globalAlpha = near * ease(0, 0.24, f);
    const a = sin(10 * d + 1.4 * t),
      b = sin(27 * d - 1.6 * t),
      c = cos(60 * d + 2.25 * t),
      dist = 1.6 * z;
    let last = -1,
      from = 0;
    for (let x = 0; x <= w; x++) {
      let u = x / w,
        X = (u - 0.5) * dist;
      let swell = sin(3 * X + d * 9 - t) * 0.65 + sin(7 * X - d * 16 + 1.24 * t) * 0.38;
      let ripples = sin(X * 11 + 8 * a + d * 29 - t * 2) * 0.6 + cos(X * 24 + d * 37 + t * 1.6) * 0.42;
      let slope = 0.6 * swell + 0.36 * a + 0.22 * b + 0.17 * c + 0.72 * ripples;
      let refl = max(0, 1 - abs(u - glintX + 0.045 * swell) / (0.1 + f * 0.23));
      let col = floor(1.05 + 3.4 * f + 1.38 * slope + 0.62 * refl);
      if (slope > 1.03 - refl * 0.56) col += 3;
      if (slope > 0.92 && refl > 0.42) col = 9;
      col = min(9, max(0, col));
      if (col !== last || x === w) {
        if (x > 0) {
          ink.fillStyle = palette[last];
          ink.fillRect(from, y, x - from, 1);
        }
        last = col;
        from = x;
      }
    }
  }
  ink.globalAlpha = 1;
}
const layers = [
  ["#f5fff3", 1],
  ["#99ffdb", 2],
  ["#39e9d8", 3],
  ["#049cad", 3],
];
function pixelSurface(t, p) {
  g.clearRect(0, 0, w, S);
  const path = [],
    waveAmp = min(13, S * 0.15),
    offset = 0.21 * S;
  let theta = 0.8 * t + p * 2.7;
  for (let x = 0; x < w; x++) {
    const u = x / w;
    const wave =
      0.62 * sin(7.7 * u + theta) +
      0.38 * sin(14 * u - 1.24 * theta + 1.35) +
      0.14 * sin(23 * u + theta * 1.2) +
      0.08 * cos(46 * u - 1.33 * theta);
    const y = round(offset + waveAmp * wave);
    if (x === 0 || y !== path.at(-1)?.[1]) {
      if (x) path.push([x, path.at(-1)[1]]);
      path.push([x, y]);
    }
    // Optical bands below the meniscus, with broken highlights and caustics.
    const shine = sin(x * 0.07 + t * 1.1) + cos(u * 33 - theta) + 0.5 * sin(x * 0.43 + t * 1.7);
    let k = 0;
    for (let [color, s] of layers) {
      let len = max(1, round(((s + 0.46 * shine + 0.5 * sin(u * 32 + t)) * S) / 78));
      g.fillStyle = color;
      g.fillRect(x, y + k, 1, len);
      k += len;
    }
    for (let j = 1; j < S - y; j++) {
      let v = j / S,
        f = (y + j) / S,
        d = 1 / (v + 0.09);
      if (f >= 1) break;
      const w1 = sin(17 * u + theta + v * 22),
        w2 = sin(36 * u + 2.6 * w1 - d * 2.7 + t * 0.7);
      const beams = sin(u * 25 + f * 2.2 + t * 0.38) + 0.46 * cos(u * 63 - f * 5 + t * 0.6);
      if (j >= k) {
        const colorV = v + 0.025 * w1 + 0.014 * w2;
        g.globalAlpha = 1 - ease(0.15, 0.55, colorV);
        g.fillStyle =
          colorV < 0.09 ? "#00b3ac" : colorV < 0.13 ? "#00a4a8" : colorV < 0.2 ? "#00929d" : "#00758c";
        g.fillRect(x, y + j, 1, 1);
      }
      const thread = abs(
        sin(u * 42 + w2 * 0.6 + theta * 0.6 + 1.6 * w1) + cos(d * 3 + w2 * 0.42 + sin(u * 18 + theta)),
      );
      if (thread < 0.24 && v < 0.35 && j > 3) {
        g.globalAlpha = (1 - v / 0.35) * (thread < 0.105 ? 0.88 : 0.38);
        g.fillStyle = "#b8fff0";
        g.fillRect(x, y + j, 1, 1);
      }
      if (beams > 0.76) {
        g.globalAlpha = (beams - 0.76) * 0.27 * (1 - f);
        g.fillStyle = "#94ffe8";
        g.fillRect(x, y + j, 1, 1);
      }
      g.globalAlpha = 1;
    }
  }
  let points = path.map(([x, y]) => ((x / w) * 100).toFixed(2) + "% " + ((y * W) / w).toFixed(1) + "px");
  cases.style.clipPath =
    "polygon(0 100%," + points.join(",") + ",100% " + (path.at(-1)[1] * W) / w + "px,100% 100%)";
}

const ocean = q("#ocean"),
  line = q("#surface"),
  life = q("#life"),
  sky = q(".sky");
const ink = ocean.getContext("2d"),
  g = line.getContext("2d"),
  water = life.getContext("2d");
const { sin, cos, round, floor, max, min, abs, PI } = Math;
const mix = (a, b, t) => a + (b - a) * t,
  sat = (x) => max(0, min(1, x));
function ease(a, b, x) {
  const t = sat((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
let w,
  h,
  W,
  H,
  D,
  S,
  y0,
  initialWidth,
  rest,
  clock = 0,
  glide = 0;
// Measure before resizing the canvases so the browser only needs one layout.
let geometry;
function size() {
  W = beach.clientWidth;
  H = beach.offsetHeight;
  initialWidth = sky.offsetWidth;
  const casesHeight = cases.offsetHeight;
  const viewport = document.documentElement.clientHeight;
  const next = [look, reduce.matches, W, H, initialWidth, casesHeight, viewport].join(":");
  if (next === geometry) return;
  geometry = next;
  w = look === "pixel" ? round(min(540, max(190, W / 2.95))) : round(min(780, max(295, W / 1.76)));
  h = round((w * H) / W);
  D = round((w * casesHeight) / W);
  S = round((max(145, min(240, W * 0.16)) * w) / W);
  y0 = cases.getBoundingClientRect().top + scrollY;
  for (let [can, ht] of [
    [ocean, h],
    [line, S],
    [life, D],
  ]) {
    can.width = w;
    can.height = ht;
  }
  cases.style.setProperty("--surf", (S * W) / w + "px");
  rest = max(0, H - viewport);
  if (scrollY || reduce.matches || y0 < innerHeight) paint(clock, true);
  requestTick();
}
function setStyle(el, alpha, dy) {
  el.style.opacity = alpha;
  el.style.transform = "translate3d(0," + dy + "px,0)";
  el.inert = alpha <= 0.03;
}
function camera(p) {
  let narrow = ease(1, 1.65, H / W),
    zoom = ease(0.01, 0.73 - 0.17 * narrow, p),
    tilt = ease(0.5 - 0.35 * narrow, 1.04 - 0.26 * narrow, p);
  let start = initialWidth / W,
    end = max(2.22, (1.66 * H) / W);
  let width = mix(start, end, zoom),
    left = mix(1 - start, 0.5 - end * 0.398, zoom);
  let ih = (width * W) / 1.777,
    horizon = H - ((1 - 0.711) * initialWidth) / 1.777;
  horizon = mix(horizon, H - 0.105 * ih, ease(0, 0.61, p));
  horizon = mix(horizon, 0.365 * H, tilt);
  sky.style.transform =
    "translate3d(" +
    (left - 1 + start) * W +
    "px," +
    (horizon - 0.711 * ih - H + initialWidth / 1.777) +
    "px,0) scale(" +
    width / start +
    ")";
  let introFade = 1 - ease(0.045, 0.31 + 0.105 * narrow, p);
  setStyle(q("header"), 1 - ease(0, 0.16, p), -p * H * 0.5);
  setStyle(q(".intro"), introFade, -p * H * 0.54);
  q("#down").style.opacity = 1 - ease(0, 0.12, p);
  q("#down").inert = p > 0.11;
  return horizon / H;
}
// Fixed seed keeps the bubbles and plankton on stable paths when scrolling back.
let seed = 1733;
function rng() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const particles = Array.from({ length: 77 }, (_, i) => ({ x: rng(), y: rng(), r: rng(), phase: rng() * 6 }));
function current(t, p) {
  water.clearRect(0, 0, w, D);
  for (const a of particles) {
    const f = (a.y + 4 - t * (0.007 + 0.021 * a.r) - 0.13 * p * a.r) % 1;
    const x = floor(w * a.x + 3.8 * sin(t * 0.71 + a.phase + f * 10)),
      y = round(f * D);
    if (y < S * 0.35) continue;
    const large = a.r > 0.52;
    let r = large ? round(1 + (a.r - 0.52) * 5) : 0.5;
    const side = a.x < 0.08 || a.x > 0.92;
    if (large && !side && p > 1.3) continue;
    water.globalAlpha = ease(0.03, 0.13, f) * (1 - ease(0.78, 1, f)) * (side ? 0.65 : 0.27);
    if (!large) {
      water.fillStyle = "#b9ffef";
      water.fillRect(x, y, 1, 1);
      continue;
    }
    water.strokeStyle = "#7ef5e6";
    water.lineWidth = 0.65;
    water.beginPath();
    water.arc(x, y, r, 0, PI * 2);
    water.stroke();
    water.fillStyle = "#efffff";
    water.fillRect(x - 1, y - r, 2, 1);
  }
  water.globalAlpha = 1;
}
function paint(t, force) {
  clock = t;
  const plane = look === "pixel" ? pixelPlane : waterView;
  const surface = look === "pixel" ? pixelSurface : smoothLine;
  const p = max(0, (scrollY - rest) / H),
    dy = y0 - scrollY;
  if (reduce.matches) {
    if (force) {
      camera(0);
      plane(0, 0, 0);
      surface(0, 0);
      current(0, 0);
    }
    return;
  }
  if (dy > -100 || force || p < 1.6) {
    const y = camera(p);
    plane(y, p, t);
  }
  if (dy < innerHeight + 20 && dy > -line.clientHeight) surface(t, p);
  if (dy < innerHeight && dy > -cases.offsetHeight) current(t, p);
}
let last = 0,
  dirty = false,
  pendingFrame = false;
// Keep the animation loop running only while the dive or reef is visible.
function requestTick() {
  if (pendingFrame || document.hidden) return;
  pendingFrame = true;
  requestAnimationFrame(tick);
}
function tick(ms) {
  pendingFrame = false;
  if (document.hidden || !geometry) return;
  const anim = !reduce.matches && scrollY > rest + 0.38 * H && scrollY < y0 + cases.offsetHeight;
  if (dirty || (anim && ms - last >= 49)) {
    last = ms;
    paint(ms * 0.001, false);
    dirty = false;
  }
  if (anim) requestTick();
}
function glideTo(y, duration) {
  const start = scrollY,
    stamp = performance.now(),
    id = ++glide;
  if (reduce.matches || !duration) {
    scrollTo(0, y);
    return;
  }
  function step(now) {
    if (id !== glide) return;
    let f = sat((now - stamp) / duration);
    scrollTo(0, mix(start, y, f * f * (3 - 2 * f)));
    if (f < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function topOfPage() {
  glideTo(0, 1050);
}
for (let event of ["touchstart", "wheel", "pointerdown", "keydown"])
  addEventListener(event, () => ++glide, { passive: true });
all('a[href^="#"]').forEach(
  (a) =>
    (a.onclick = (e) => {
      e.preventDefault();
      const href = a.getAttribute("href");
      if (href === "#beach") topOfPage();
      else {
        const target = q(href);
        const destination = target.getBoundingClientRect().top + scrollY;
        const duration =
          href === "#cases" ? 1020 : href === "#about" ? 1220 : href === "#contact" ? 950 : 640;
        glideTo(Math.min(destination, document.documentElement.scrollHeight - innerHeight), duration);
      }
    }),
);
q("#down").onclick = () => {
  size();
  glideTo(y0, 2550);
};
addEventListener("scroll", () => {
  dirty = true;
  requestTick();
}, { passive: true });
document.addEventListener("visibilitychange", requestTick);
addEventListener("resize", size);
reduce.addEventListener("change", size);
new ResizeObserver(size).observe(cases);
spectrum();

// Reveal the shore from the top down, reversing the earlier dive.
(() => {
  const route = q(".voyage"),
    port = q(".mooring"),
    canvas = q("#lift"),
    ctx = canvas.getContext("2d");
  let pending = false,
    previous = "",
    onShore = false;
  function render() {
    pending = false;
    const box = route.getBoundingClientRect();
    const near = box.top < innerHeight * 0.28 && box.bottom > innerHeight * 0.12;
    if (onShore !== near) {
      onShore = near;
      document.body.classList.toggle("near-tower", near);
    }
    if (reduce.matches || box.bottom < 0 || box.top > innerHeight) return;
    const extra = box.height - port.offsetHeight;
    const progress = ease(innerHeight * 0.76, -extra, box.top);
    const px = look === "pixel",
      width = Math.min(px ? 600 : 1600, Math.round(box.width / (px ? 2.6 : 1)));
    const height = Math.round((port.offsetHeight * width) / box.width);
    const signature = [width, height, look, progress.toFixed(5)].join(":");
    if (signature === previous) return;
    previous = signature;
    canvas.style.visibility = progress >= 0.9999 ? "hidden" : "visible";
    if (progress >= 0.9999) return;
    if (width !== canvas.width || height !== canvas.height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.clearRect(0, 0, width, height);
    const basis = (progress * 1.22 - 0.105) * height;
    const edge = (x) => {
      const u = x / width,
        phase = progress * 5;
      const swell =
        height *
        0.033 *
        (Math.sin(u * 9 + phase) + 0.44 * Math.cos(u * 17 - phase) + 0.25 * Math.sin(u * 33 + phase * 1.8));
      return basis + swell;
    };
    const sea = ctx.createLinearGradient(0, basis, 0, basis + height * 0.95);
    sea.addColorStop(0, "#097c98");
    sea.addColorStop(0.14, "#075272");
    sea.addColorStop(0.54, "#031d44");
    sea.addColorStop(1, "#000f29");
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x++) {
      let y = edge(x);
      if (px) {
        y = Math.round(y);
        ctx.lineTo(x, y);
        ctx.lineTo(x + 1, y);
      } else ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = sea;
    ctx.fillRect(0, 0, width, height);
    for (let x = 0; x < width; x++) {
      let y = edge(x),
        glint = 1 + Math.sin(x * 0.18 + 6 * progress) * 0.32;
      if (px) y = Math.round(y);
      for (const [color, fraction] of [
        ["#004369", 0.035],
        ["#37d5d4", 0.024],
        ["#a8fff1", 0.012],
        ["#fff9c8", 0.004],
      ]) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, Math.max(1, Math.round(glint * fraction * height)));
      }
    }
    for (const a of particles) {
      const x = a.x * width,
        y = ((a.y + 2 - progress * (0.5 + a.r * 0.65)) % 1) * height;
      const r = (0.001 + 0.005 * a.r) * Math.min(width, height);
      ctx.strokeStyle = "rgba(153,253,248," + (0.11 + 0.4 * a.r) + ")";
      ctx.lineWidth = Math.max(0.6, r * 0.2);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  function paintSoon() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(render);
    }
  }
  new ResizeObserver(paintSoon).observe(route);
  new ResizeObserver(paintSoon).observe(q("#tasks"));
  new ResizeObserver(paintSoon).observe(q("#quality"));
  new MutationObserver(paintSoon).observe(document.body, {
    attributes: true,
    attributeFilter: ["data-look"],
  });
  addEventListener("scroll", paintSoon, { passive: true });
  addEventListener("resize", paintSoon);
  reduce.addEventListener("change", paintSoon);
  addEventListener("pageshow", paintSoon);
  paintSoon();
})();
