import * as THREE from "three";

/* ------------------------------------------------------------------ */
/*  Contact room: a balcony at night, looking over a city in shadow.    */
/*  Moon, twinkling stars, falling comets. Each link is a tall tower    */
/*  with a lit signboard. Hover (or tap) a tower and it lights up.      */
/*                                                                      */
/*  Self-contained: BuildWorld passes in what it shares                 */
/*  ({ parent, zWall, world, link, hits, links, ink, box }).            */
/* ------------------------------------------------------------------ */

const SERIF = '"Instrument Serif", Georgia, serif';
const SANS = '"Inter Tight", Arial, sans-serif';

const rad = (d) => (d * Math.PI) / 180;
const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;
const smooth = THREE.MathUtils.smoothstep;

/* camera for this room, in room-local metres (matches roomPose in BuildWorld) */
const CAM = { y: 1.65, z: -2.7 };
const TW = { w: 512, h: 720 }; // one tower texture

/* one neon colour per link, in link order */
const NEON = [
  { main: "#ffb454", glow: "#ff8a1f" }, // amber
  { main: "#6bb6ff", glow: "#2f7bff" }, // blue
  { main: "#cdbbff", glow: "#8e63ff" }, // violet
  { main: "#70f2b4", glow: "#1fd68a" }, // green
  { main: "#ff86ba", glow: "#ff3d8f" }, // pink
];

/* the five tower shapes; x0/x1 = body, roof = main roof line, sign = board */
const TOWERS = [
  { style: "antenna", x0: 126, x1: 386, roof: 120, sign: { y: 176, w: 392 } },
  { style: "stepped", x0: 106, x1: 406, roof: 150, sign: { y: 192, w: 400 } },
  { style: "twin", x0: 90, x1: 422, roof: 130, sign: { y: 204, w: 420 } },
  { style: "spire", x0: 140, x1: 372, roof: 120, sign: { y: 176, w: 380 } },
  { style: "dome", x0: 112, x1: 400, roof: 130, sign: { y: 188, w: 400 } },
];

/* three skyline layers behind the towers: far, mid, near (all shadowed) */
const CITY = [
  { d: 130, top: 13, bot: -36, fills: ["#2b3152", "#2f3558", "#272d4d"], hMin: 1.5, hMax: 8.5, wMin: 16, wMax: 44, win: 0.025, winA: 0.35, winCols: ["#9aa0cf"], rim: 0.1, ant: 0.12, seed: 31, gx: 11, gy: 15 },
  { d: 95, top: 14, bot: -36, fills: ["#1d2243", "#20264a", "#1a1f3d"], hMin: 0.2, hMax: 10, wMin: 22, wMax: 58, win: 0.07, winA: 0.55, winCols: ["#d8c9a0", "#c9b98c"], rim: 0.14, ant: 0.1, seed: 37, gx: 12, gy: 16 },
  { d: 34, top: 7, bot: -36, fills: ["#0f1228", "#12152d", "#0c0e22"], hMin: -3.6, hMax: 1.4, wMin: 46, wMax: 120, win: 0.2, winA: 0.9, winCols: ["#ffd88a", "#ffcf70", "#ffe7b8", "#f6b86a"], rim: 0.22, ant: 0.04, seed: 43, gx: 13, gy: 17, hatch: true },
];

/* where everything goes, per screen shape.
   b: [u (-1 left .. 1 right), distance, top elevation in degrees] per tower */
const PRESETS = {
  wide: {
    shareW: 0.155,
    b: [[-0.72, 66, 17], [-0.36, 74, 22], [0, 60, 15], [0.36, 78, 23], [0.72, 68, 18]],
    title: [0.26, 26.5],
    moon: [-0.84, 25, 2.6],
    comet: { e: [26, 34], drop: [6, 11] },
  },
  medium: {
    shareW: 0.165,
    b: [[-0.72, 66, 15], [-0.36, 74, 20], [0, 60, 13], [0.36, 78, 21], [0.72, 68, 16]],
    title: [0.34, 27],
    moon: [-0.84, 25, 2.4],
    comet: { e: [27, 33], drop: [5, 9] },
  },
  portrait: {
    shareW: 0.44,
    b: [[-0.5, 48, 14], [0.5, 52, 18], [-0.5, 64, 23], [0.5, 68, 27], [0, 82, 32]],
    title: [0.56, 37],
    moon: [0.66, 33.5, 2.2],
    comet: { e: [34, 39], drop: [5, 8] },
  },
};

/* ------------------------------------------------------------------ */
/*  Small helpers                                                       */
/* ------------------------------------------------------------------ */

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
}

/* for MeshBasicMaterial: colours as drawn */
function canvasTex(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/* for our own shaders, which write straight to the screen */
function rawTex(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 4;
  return t;
}

const EDGE = "rgba(150,160,215,0.6)";

function nline(g, x1, y1, x2, y2, r, w = 3) {
  g.strokeStyle = EDGE;
  g.lineWidth = w;
  g.lineCap = "round";
  for (let k = 0; k < 2; k++) {
    const j = () => (r() - 0.5) * 3;
    g.beginPath();
    g.moveTo(x1 + j(), y1 + j());
    g.quadraticCurveTo((x1 + x2) / 2 + j() * 2, (y1 + y2) / 2 + j() * 2, x2 + j(), y2 + j());
    g.stroke();
  }
}

function nrect(g, x, y, w, h, r, fill, lw = 3) {
  if (fill) {
    g.fillStyle = fill;
    g.fillRect(x, y, w, h);
  }
  nline(g, x, y, x + w, y, r, lw);
  nline(g, x + w, y, x + w, y + h, r, lw);
  nline(g, x + w, y + h, x, y + h, r, lw);
  nline(g, x, y + h, x, y, r, lw);
}

/* ------------------------------------------------------------------ */
/*  Shaders                                                             */
/* ------------------------------------------------------------------ */

const PLAIN_VS = `
varying vec3 vP;
void main(){
  vP = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

/* deep blue overhead, indigo at the horizon, a faint warm glow from the city */
const SKY_FS = `
varying vec3 vP;
void main(){
  float t = smoothstep(0.0, 170.0, vP.y);
  vec3 low = vec3(0.16, 0.19, 0.36);
  vec3 high = vec3(0.025, 0.035, 0.10);
  vec3 sky = mix(low, high, pow(t, 0.7));
  float h = exp(-pow((vP.y - 3.0) / 18.0, 2.0));
  sky += vec3(0.30, 0.17, 0.22) * h * 0.55;
  float below = 1.0 - smoothstep(-10.0, 0.0, vP.y);
  sky = mix(sky, vec3(0.06, 0.07, 0.14), below);
  gl_FragColor = vec4(sky, 1.0);
}`;

const STAR_VS = `
attribute float aSize;
attribute float aPhase;
attribute float aKind;
uniform float uTime;
uniform float uScale;
varying float vA;
varying float vKind;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float tw = 0.65 + 0.35 * sin(uTime * (0.7 + aPhase * 1.4) + aPhase * 40.0);
  vA = tw;
  vKind = aKind;
  gl_PointSize = aSize * uScale * (0.85 + 0.3 * tw);
}`;

const STAR_FS = `
varying float vA;
varying float vKind;
void main(){
  vec2 p = gl_PointCoord - 0.5;
  float d = length(p);
  float core = smoothstep(0.5, 0.0, d);
  float spike = 0.0;
  if (vKind > 0.5) {
    spike = smoothstep(0.07, 0.0, abs(p.x)) * smoothstep(0.5, 0.0, abs(p.y))
          + smoothstep(0.07, 0.0, abs(p.y)) * smoothstep(0.5, 0.0, abs(p.x));
  }
  float a = (core * core + spike * 0.9) * vA;
  gl_FragColor = vec4(vec3(1.0, 0.97, 0.9) * a, a);
}`;

const PIC_VS = `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

/* dim texture <-> lit texture. uReveal is driven by the component on hover,
   uFocus by us on touch screens, uPulse is a slow breathing of the signs. */
const TOWER_FS = `
uniform sampler2D uDim;
uniform sampler2D uLit;
uniform float uReveal;
uniform float uFocus;
uniform float uPulse;
uniform float uBottomV;
varying vec2 vUv;
void main(){
  vec2 uv = vec2(vUv.x, mix(uBottomV, 1.0, vUv.y));
  vec4 a = texture2D(uDim, uv);
  vec4 b = texture2D(uLit, uv);
  float r = clamp(max(max(uReveal, uFocus), uPulse), 0.0, 1.0);
  vec4 c = mix(a, b, r);
  if (c.a < 0.01) discard;
  gl_FragColor = c;
}`;

/* ------------------------------------------------------------------ */
/*  Drawings                                                            */
/* ------------------------------------------------------------------ */

function railTexture(len) {
  const W = Math.round(len * 320);
  const H = 340;
  const [c, g] = makeCanvas(W, H);
  const r = rng(Math.round(len * 100) + 7);
  const fill = "#171a31";
  nrect(g, 2, 2, W - 4, 34, r, fill, 4);
  nrect(g, 2, H - 74, W - 4, 28, r, fill, 4);
  nrect(g, 2, H - 30, W - 4, 26, r, fill, 4);
  let i = 0;
  for (let x = 46; x < W - 20; x += 90) {
    const post = i % 4 === 0;
    const w = post ? 30 : 18;
    nrect(g, x - w / 2, 36, w, H - 110, r, post ? "#1d2140" : fill, 3);
    i++;
  }
  return canvasTex(c);
}

/* the skyline: rows of building silhouettes, windows lit here and there */
function skylineTexture(L) {
  const W = 2048;
  const H = 1024;
  const [c, g] = makeCanvas(W, H);
  const r = rng(L.seed);
  const tTop = Math.tan(rad(L.top));
  const tBot = Math.tan(rad(L.bot));
  const row = (e) => ((tTop - Math.tan(rad(e))) / (tTop - tBot)) * H;

  let x = -20;
  while (x < W) {
    const bw = L.wMin + r() * (L.wMax - L.wMin);
    const e = L.hMin + (L.hMax - L.hMin) * Math.pow(r(), 1.5);
    const y0 = row(e);
    g.fillStyle = L.fills[Math.floor(r() * L.fills.length)];
    g.fillRect(x, y0, bw + 1, H - y0);

    // some roofs step in, some carry a mast with a little red light
    let topY = y0;
    if (r() < 0.35) {
      const sw = bw * (0.5 + r() * 0.2);
      const sh = 10 + r() * 22;
      g.fillRect(x + (bw - sw) / 2, y0 - sh, sw, sh + 1);
      topY = y0 - sh;
    }
    if (r() < L.ant) {
      const ah = 14 + r() * 22;
      g.fillRect(x + bw / 2 - 1, topY - ah, 2, ah + 1);
      if (L.hatch) {
        g.fillStyle = "#ff5a5a";
        g.fillRect(x + bw / 2 - 2, topY - ah - 3, 4, 4);
      }
    }

    // moonlight on the roof edge
    g.fillStyle = `rgba(170,182,235,${L.rim})`;
    g.fillRect(x, y0, bw, 2);

    // windows
    for (let yy = y0 + 9; yy < H - 4; yy += L.gy) {
      for (let xx = x + 5; xx < x + bw - 6; xx += L.gx) {
        if (r() < L.win) {
          g.fillStyle = L.winCols[Math.floor(r() * L.winCols.length)];
          g.globalAlpha = L.winA * (0.7 + r() * 0.3);
          g.fillRect(xx, yy, L.gx > 12 ? 5 : 3, L.gx > 12 ? 7 : 5);
          g.globalAlpha = 1;
        }
      }
    }

    // a few pencil strokes on the near rooftops
    if (L.hatch) {
      g.strokeStyle = "rgba(120,130,200,0.10)";
      g.lineWidth = 1.2;
      for (let k = 0; k < 3; k++) {
        const sx = x + 6 + r() * (bw - 12);
        g.beginPath();
        g.moveTo(sx, y0 + 6);
        g.lineTo(sx - 10, y0 + 40 + r() * 60);
        g.stroke();
      }
    }

    x += bw + (r() < 0.3 ? 2 + r() * 8 : 0);
  }
  return canvasTex(c);
}

/* letter-spaced text, drawn one letter at a time */
function spaced(g, text, cx, y, sp, stroke) {
  const chars = [...text];
  const ws = chars.map((ch) => g.measureText(ch).width);
  const total = ws.reduce((a, b) => a + b, 0) + sp * (chars.length - 1);
  let x = cx - total / 2;
  g.textAlign = "left";
  chars.forEach((ch, i) => {
    if (stroke) g.strokeText(ch, x, y);
    else g.fillText(ch, x, y);
    x += ws[i] + sp;
  });
  return total;
}

function spacedWidth(g, text, sp) {
  return [...text].reduce((a, ch) => a + g.measureText(ch).width, 0) + sp * (text.length - 1);
}

/* one tower, drawn twice (dim / lit) with the same window pattern */
function drawTower(g, spec, link, neon, lit, seed) {
  const W = TW.w;
  const H = TW.h;
  const r = rng(seed);
  g.clearRect(0, 0, W, H);
  const { x0, x1, roof } = spec;
  const cx = (x0 + x1) / 2;
  const BODY = "#10132b";
  const parts = [];

  const body = (xa, xb, ya) => {
    const gr = g.createLinearGradient(0, ya, 0, H);
    gr.addColorStop(0, "#161b38");
    gr.addColorStop(1, "#090b18");
    g.fillStyle = gr;
    g.fillRect(xa, ya, xb - xa, H - ya);
    g.fillStyle = "rgba(160,176,235,0.30)"; // moonlit left edge
    g.fillRect(xa, ya, 2.5, H - ya);
    g.fillStyle = "rgba(160,176,235,0.38)"; // moonlit roof edge
    g.fillRect(xa, ya, xb - xa, 2.5);
    parts.push([xa, xb, ya]);
  };

  const beacon = (x, y) => {
    g.save();
    g.fillStyle = "#ff5a5a";
    g.shadowColor = "#ff3b3b";
    g.shadowBlur = lit ? 18 : 8;
    g.beginPath();
    g.arc(x, y, 5, 0, Math.PI * 2);
    g.fill();
    g.restore();
  };

  if (spec.style === "antenna") {
    body(x0, x1, roof);
    g.fillStyle = BODY;
    g.fillRect(cx - 3, 40, 6, roof - 40);
    g.fillRect(cx - 18, 72, 36, 4);
    g.fillRect(cx - 11, 92, 22, 4);
    beacon(cx, 36);
  } else if (spec.style === "stepped") {
    body(x0, x1, roof);
    body(x0 + 62, x1 - 62, roof - 88);
    g.fillStyle = BODY;
    g.fillRect(cx - 2, 26, 4, roof - 88 - 26);
    beacon(cx, 24);
  } else if (spec.style === "twin") {
    body(x0, x0 + 178, roof);
    body(x1 - 178, x1, roof - 70);
    g.fillStyle = BODY;
    const ax = x1 - 89;
    g.fillRect(ax - 2, 28, 4, roof - 70 - 28);
    beacon(ax, 26);
  } else if (spec.style === "spire") {
    body(x0, x1, roof);
    body(cx - 62, cx + 62, roof - 30);
    g.fillStyle = BODY;
    g.beginPath();
    g.moveTo(cx - 36, roof - 30);
    g.lineTo(cx + 36, roof - 30);
    g.lineTo(cx + 3, 24);
    g.lineTo(cx - 3, 24);
    g.closePath();
    g.fill();
    g.fillStyle = "rgba(160,176,235,0.35)";
    g.fillRect(cx - 36 + 4, roof - 30 - 40, 1.5, 36);
    beacon(cx, 22);
  } else {
    // dome
    body(x0, x1, roof);
    g.fillStyle = BODY;
    g.beginPath();
    g.ellipse(cx, roof, (x1 - x0) / 2 - 14, 72, 0, Math.PI, Math.PI * 2);
    g.closePath();
    g.fill();
    g.strokeStyle = "rgba(160,176,235,0.38)";
    g.lineWidth = 2.5;
    g.beginPath();
    g.ellipse(cx, roof, (x1 - x0) / 2 - 14, 72, 0, Math.PI, Math.PI * 1.55);
    g.stroke();
    g.fillStyle = BODY;
    g.fillRect(cx - 1.5, roof - 72 - 40, 3, 42);
    beacon(cx, roof - 72 - 42);
  }

  // windows: the lit state turns on every window the dim state has, and more
  const { y: sy, w: sw } = spec.sign;
  const sh = 112;
  const warm = ["#ffd88a", "#ffcf70", "#ffe7b8", "#f6b86a"];
  parts.forEach(([xa, xb, ya]) => {
    for (let yy = ya + 18; yy + 12 < H - 8; yy += 22) { // stop short of the last rows, which stretch down
      if (yy + 12 > sy - 10 && yy < sy + sh + 10) continue;
      for (let xx = xa + 12; xx < xb - 18; xx += 19) {
        const v = r();
        const col = warm[Math.floor(r() * 4)];
        const on = lit ? v < 0.5 : v < 0.17;
        if (on) {
          g.fillStyle = col;
          g.globalAlpha = lit ? 0.95 : 0.8;
          g.fillRect(xx, yy, 8, 12);
        } else if (v > 0.8) {
          g.fillStyle = "rgba(60,70,120,0.28)";
          g.globalAlpha = 1;
          g.fillRect(xx, yy, 8, 12);
        }
      }
    }
  });
  g.globalAlpha = 1;

  // the lighting board: a dark panel, a border of bulbs, neon letters
  const sx = W / 2 - sw / 2;
  g.save();
  g.shadowColor = neon.glow;
  g.shadowBlur = lit ? 26 : 8;
  g.fillStyle = "#0a0c1b";
  g.beginPath();
  g.roundRect(sx, sy, sw, sh, 12);
  g.fill();
  g.restore();
  g.strokeStyle = "rgba(255,255,255,0.14)";
  g.lineWidth = 2;
  g.beginPath();
  g.roundRect(sx, sy, sw, sh, 12);
  g.stroke();

  const bulbs = [];
  for (let x = sx + 14; x <= sx + sw - 14; x += 22) {
    bulbs.push([x, sy + 9]);
    bulbs.push([x, sy + sh - 9]);
  }
  for (let y = sy + 31; y <= sy + sh - 31; y += 22) {
    bulbs.push([sx + 9, y]);
    bulbs.push([sx + sw - 9, y]);
  }
  bulbs.forEach(([bx, by], k) => {
    const on = lit || k % 2 === 0;
    g.save();
    if (on) {
      g.shadowColor = "#ffb454";
      g.shadowBlur = lit ? 12 : 6;
      g.fillStyle = "#ffe3a1";
    } else {
      g.fillStyle = "#2a2f4d";
    }
    g.beginPath();
    g.arc(bx, by, 3.6, 0, Math.PI * 2);
    g.fill();
    g.restore();
  });

  // neon letters
  const label = link.label.toUpperCase();
  g.textBaseline = "middle";
  let em = 52;
  const sp = 6;
  g.font = `500 ${em}px ${SANS}`;
  while (spacedWidth(g, label, sp) > sw - 78 && em > 22) {
    em -= 2;
    g.font = `500 ${em}px ${SANS}`;
  }
  const ty = sy + (link.sub ? 44 : 58);
  g.save();
  g.fillStyle = neon.main;
  g.shadowColor = neon.glow;
  g.globalAlpha = lit ? 1 : 0.82;
  g.shadowBlur = lit ? 34 : 18;
  spaced(g, label, W / 2, ty, sp, false);
  g.shadowBlur = lit ? 14 : 6;
  spaced(g, label, W / 2, ty, sp, false);
  g.restore();
  g.save();
  g.strokeStyle = "rgba(255,255,255,0.7)"; // the hot core of the tube
  g.lineWidth = 1.1;
  g.globalAlpha = lit ? 0.9 : 0.55;
  spaced(g, label, W / 2, ty, sp, true);
  g.restore();

  if (link.sub) {
    let sm = 21;
    g.font = `400 ${sm}px ${SANS}`;
    while (g.measureText(link.sub).width > sw - 78 && sm > 12) {
      sm -= 1;
      g.font = `400 ${sm}px ${SANS}`;
    }
    g.save();
    g.fillStyle = neon.main;
    g.shadowColor = neon.glow;
    g.shadowBlur = lit ? 14 : 6;
    g.globalAlpha = lit ? 0.95 : 0.7;
    g.textAlign = "center";
    g.fillText(link.sub, W / 2, sy + 88);
    g.restore();
  }
}

/* dark boards running toward the view, with pencil seams */
function floorTexture() {
  const S = 256;
  const [c, g] = makeCanvas(S, S);
  const r = rng(91);
  const tones = ["#14172f", "#171a34", "#12152b", "#181b37"];
  for (let i = 0; i < 4; i++) {
    g.fillStyle = tones[i];
    g.fillRect(i * 64, 0, 64, S);
    g.strokeStyle = "rgba(150,160,215,0.10)"; // grain
    g.lineWidth = 1.2;
    for (let k = 0; k < 7; k++) {
      const x = i * 64 + 8 + r() * 48;
      g.beginPath();
      g.moveTo(x, r() * S);
      g.lineTo(x + (r() - 0.5) * 4, r() * S);
      g.stroke();
    }
    const jy = 30 + r() * 190; // a joint between two boards
    nline(g, i * 64 + 2, jy, i * 64 + 62, jy, r, 1.6);
  }
  for (let i = 0; i <= 4; i++) nline(g, i * 64, -4, i * 64, S + 4, r, 2.4);
  const t = canvasTex(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 4.5);
  return t;
}

function moonTexture() {
  const S = 512;
  const [c, g] = makeCanvas(S, S);
  const r = rng(77);
  const gr = g.createRadialGradient(256, 256, 90, 256, 256, 256);
  gr.addColorStop(0, "rgba(236,238,255,0.38)");
  gr.addColorStop(0.35, "rgba(190,200,255,0.12)");
  gr.addColorStop(1, "rgba(190,200,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, S, S);

  g.save();
  g.beginPath();
  g.arc(256, 256, 96, 0, Math.PI * 2);
  g.clip();
  g.fillStyle = "#f2f0e6";
  g.fillRect(0, 0, S, S);
  g.fillStyle = "rgba(160,160,172,0.32)"; // seas
  [[222, 232, 30, 22], [284, 214, 22, 18], [262, 290, 34, 24], [212, 292, 16, 12]].forEach(([x, y, rx, ry]) => {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0.4, 0, Math.PI * 2);
    g.fill();
  });
  g.strokeStyle = "rgba(120,120,132,0.4)";
  g.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    g.beginPath();
    g.arc(190 + r() * 130, 190 + r() * 130, 4 + r() * 8, 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();

  g.lineCap = "round";
  [0, 1].forEach((pass) => {
    g.strokeStyle = pass ? "rgba(235,235,250,0.45)" : "rgba(240,240,255,0.8)";
    g.lineWidth = pass ? 1.8 : 3;
    g.beginPath();
    const start = r() * 6.28;
    for (let i = 0; i <= 75; i++) {
      const a = start + (i / 72) * Math.PI * 2;
      const rr = 96 + (r() - 0.5) * (pass ? 4 : 2);
      const x = 256 + Math.cos(a) * rr;
      const y = 256 + Math.sin(a) * rr;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  });
  return canvasTex(c);
}

/* a comet: a tapered tail that fades out behind a bright head (head on the right) */
function cometTexture() {
  const [c, g] = makeCanvas(512, 64);
  g.save();
  g.shadowColor = "rgba(190,210,255,0.9)";
  g.shadowBlur = 12;
  const tail = g.createLinearGradient(0, 0, 480, 0);
  tail.addColorStop(0, "rgba(180,200,255,0)");
  tail.addColorStop(0.7, "rgba(200,220,255,0.45)");
  tail.addColorStop(1, "rgba(255,255,255,0.95)");
  g.fillStyle = tail;
  g.beginPath();
  g.moveTo(0, 32);
  g.lineTo(480, 26);
  g.lineTo(480, 38);
  g.closePath();
  g.fill();
  g.restore();
  const head = g.createRadialGradient(480, 32, 0, 480, 32, 26);
  head.addColorStop(0, "rgba(255,255,255,1)");
  head.addColorStop(0.35, "rgba(220,232,255,0.7)");
  head.addColorStop(1, "rgba(200,215,255,0)");
  g.fillStyle = head;
  g.fillRect(450, 4, 62, 56);
  return canvasTex(c);
}

function titleMesh() {
  const W = 8;
  const H = 2.4;
  const px = 240;
  const [c, g] = makeCanvas(W * px, H * px);
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.save();
  g.shadowColor = "rgba(150,160,255,0.45)";
  g.shadowBlur = 22;
  g.fillStyle = "#ece9f6";
  g.font = `400 ${1.5 * px}px ${SERIF}`;
  g.fillText("Say hello.", (W / 2) * px, 1.5 * px);
  g.restore();
  g.fillStyle = "rgba(220,224,250,0.78)";
  g.font = `400 ${0.26 * px}px ${SANS}`;
  g.fillText("Light up a building. Each one leads somewhere.", (W / 2) * px, 2.05 * px);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(W, H),
    new THREE.MeshBasicMaterial({ map: canvasTex(c), transparent: true, depthTest: false }),
  );
  m.renderOrder = 6;
  m.userData.w = W;
  return m;
}

/* ------------------------------------------------------------------ */
/*  The night balcony                                                   */
/* ------------------------------------------------------------------ */

export function buildNightContact({ parent, zWall, world, link, hits, links, ink, box }) {
  const railZ = zWall + 0.08;

  /* ---------- railing, dark and see-through ---------- */
  const capMat = ink(0x2a2f55, { tone: 0.3 });
  const postMat = ink(0x23274a, { tone: 0.28 });
  const railMat = (len) =>
    new THREE.MeshBasicMaterial({ map: railTexture(len), transparent: true, alphaTest: 0.05, side: THREE.DoubleSide });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.06), railMat(6.4));
  back.position.set(0, 0.53, railZ);
  parent.add(back);
  box(6.5, 0.07, 0.16, capMat, 0, 1.07, railZ, parent);
  const sideLen = -3.0 - railZ;
  const sideMid = (-3.0 + railZ) / 2;
  [-1, 1].forEach((sd) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sideLen, 1.06), railMat(sideLen));
    m.rotation.y = Math.PI / 2;
    m.position.set(sd * 3.16, 0.53, sideMid);
    parent.add(m);
    box(0.16, 0.07, sideLen + 0.1, capMat, sd * 3.16, 1.07, sideMid, parent);
    box(0.15, 1.12, 0.15, postMat, sd * 3.16, 0.56, railZ, parent);
  });

  /* ---------- the balcony floor (built here, so it is always there) ---------- */
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 7.2),
    new THREE.MeshBasicMaterial({ map: floorTexture() }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0.006, -3.6);
  parent.add(floor);

  /* ---------- scenery: only switched on while the camera is near ---------- */
  const scenery = new THREE.Group();
  scenery.visible = false;
  parent.add(scenery);

  // invisible probe that hands us the camera, so nothing else needs wiring
  const camPos = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const probe = new THREE.Mesh(
    new THREE.PlaneGeometry(0.01, 0.01),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
  );
  probe.frustumCulled = false;
  probe.position.set(0, 1, -3);
  probe.onBeforeRender = (_r, _s, camera) => camPos.setFromMatrixPosition(camera.matrixWorld);
  parent.add(probe);

  /* sky */
  const skyGeo = new THREE.PlaneGeometry(1600, 320);
  skyGeo.translate(0, 100, CAM.z - 160);
  scenery.add(new THREE.Mesh(skyGeo, new THREE.ShaderMaterial({ vertexShader: PLAIN_VS, fragmentShader: SKY_FS })));

  /* stars: one Points object, twinkling in the shader */
  const STAR_D = 158;
  const N = 900;
  const sr = rng(2024);
  const pos = new Float32Array(N * 3);
  const sizes = new Float32Array(N);
  const phases = new Float32Array(N);
  const kinds = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (sr() * 2 - 1) * 270;
    pos[i * 3 + 1] = CAM.y + 3 + Math.pow(sr(), 1.15) * 215;
    pos[i * 3 + 2] = 0;
    const big = sr() < 0.04;
    kinds[i] = big ? 1 : 0;
    sizes[i] = big ? 7 + sr() * 4 : 1.2 + Math.pow(sr(), 3) * 2.8;
    phases[i] = sr();
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  starGeo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  starGeo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  starGeo.setAttribute("aKind", new THREE.BufferAttribute(kinds, 1));
  const starMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uScale: { value: Math.min(window.devicePixelRatio || 1, 2) } },
    vertexShader: STAR_VS,
    fragmentShader: STAR_FS,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const stars = new THREE.Points(starGeo, starMat);
  stars.frustumCulled = false;
  stars.position.set(0, 0, CAM.z - STAR_D); // so it sorts behind the moon
  scenery.add(stars);

  /* moon */
  const MOON_D = 150;
  const moon = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: moonTexture(), transparent: true, alphaTest: 0.01, depthWrite: false }),
  );
  scenery.add(moon);

  /* the city, three shadowed layers */
  CITY.forEach((L) => {
    const t1 = Math.tan(rad(L.top));
    const t0 = Math.tan(rad(L.bot));
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(L.d * 3.6, L.d * (t1 - t0)),
      new THREE.MeshBasicMaterial({ map: skylineTexture(L), alphaTest: 0.02 }),
    );
    m.position.set(0, CAM.y + (L.d * (t1 + t0)) / 2, CAM.z - L.d);
    scenery.add(m);
  });

  const title = titleMesh();
  scenery.add(title);

  /* ---------- the link towers ---------- */
  const baseRaycast = THREE.Mesh.prototype.raycast;
  const buildings = links.map((L, i) => {
    const spec = TOWERS[i % TOWERS.length];
    const neon = NEON[i % NEON.length];
    const [cDim, gDim] = makeCanvas(TW.w, TW.h);
    const [cLit, gLit] = makeCanvas(TW.w, TW.h);
    drawTower(gDim, spec, L, neon, false, 100 + i);
    drawTower(gLit, spec, L, neon, true, 100 + i);

    // coarse alpha grid, so only the drawn tower (not its empty corners) is clickable
    const MW = 128;
    const MH = 180;
    const [mc, mg] = makeCanvas(MW, MH);
    mg.drawImage(cDim, 0, 0, MW, MH);
    const mask = mg.getImageData(0, 0, MW, MH).data;

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uDim: { value: rawTex(cDim) },
        uLit: { value: rawTex(cLit) },
        uReveal: { value: 0 },
        uFocus: { value: 0 },
        uPulse: { value: 0.1 },
        uBottomV: { value: 0 },
      },
      vertexShader: PIC_VS,
      fragmentShader: TOWER_FS,
      transparent: true,
    });
    world.pictureMats.push(mat); // the component fades uReveal on hover
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    scenery.add(pic);
    link(pic, L.url);
    pic.userData.label = L.label;

    const b = { pic, mat, phase: i * 1.7, bottomV: 0 };
    pic.raycast = function (raycaster, intersects) {
      const found = [];
      baseRaycast.call(this, raycaster, found);
      found.forEach((h) => {
        if (!h.uv) return intersects.push(h);
        const v = clamp(lerp(b.bottomV, 1, h.uv.y), 0, 1);
        const px = clamp(Math.floor(h.uv.x * MW), 0, MW - 1);
        const py = clamp(Math.floor((1 - v) * MH), 0, MH - 1);
        if (mask[(py * MW + px) * 4 + 3] > 60) intersects.push(h);
      });
    };
    return b;
  });

  /* ---------- comets ---------- */
  const cometTex = cometTexture();
  const comets = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 0.125),
      new THREE.MeshBasicMaterial({
        map: cometTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0,
      }),
    );
    m.visible = false;
    scenery.add(m);
    return { m, active: false, t0: 0, dur: 1, x0: 0, y0: 0, x1: 0, y1: 0, len: 10 };
  });
  const COMET_D = 140;

  /* ---------- responsive layout ---------- */
  let aspect = window.innerWidth / Math.max(1, window.innerHeight);
  let tanHalf = Math.tan(rad(55) / 2);
  let preset = PRESETS.wide;
  let narrow = false;

  const halfW = (d) => d * tanHalf * aspect;

  const applyLayout = (a) => {
    aspect = a;
    const fov = a < 0.8 ? 72 : 55; // same rule as the component's fitCamera
    tanHalf = Math.tan(rad(fov) / 2);
    preset = a >= 1.55 ? PRESETS.wide : a >= 0.8 ? PRESETS.medium : PRESETS.portrait;
    narrow = a < 0.8;
    const P = preset;

    const ratio = TW.w / TW.h;
    buildings.forEach((b, i) => {
      const [u, d, etop] = P.b[i % P.b.length];
      const Wm = P.shareW * 2 * halfW(d);
      const Hm = Wm / ratio; // height the picture needs to keep its shape
      const Hp = d * (Math.tan(rad(etop)) - Math.tan(rad(-10))); // plane runs down to -10 deg
      b.bottomV = 1 - Hp / Hm; // below the picture, its last row stretches down
      b.mat.uniforms.uBottomV.value = b.bottomV;
      b.pic.scale.set(Wm, Hp, 1);
      b.pic.position.set(u * halfW(d), CAM.y + d * Math.tan(rad(etop)) - Hp / 2, CAM.z - d);
    });

    const [ts, te] = P.title;
    const td = 48;
    title.scale.setScalar((ts * 2 * halfW(td)) / title.userData.w);
    title.position.set(0, CAM.y + td * Math.tan(rad(te)), CAM.z - td);

    const [mu, me, mr] = P.moon;
    const mR = MOON_D * Math.tan(rad(mr));
    const size = 2 * mR * (256 / 96); // the glow is bigger than the disc
    moon.scale.set(size, size, 1);
    moon.position.set(mu * halfW(MOON_D), CAM.y + MOON_D * Math.tan(rad(me)), CAM.z - MOON_D);
  };
  world.layoutContact = applyLayout;
  applyLayout(aspect);

  /* ---------- comets: one every few seconds, on a slow diagonal ---------- */
  let nextComet = 2.5;
  const spawnComet = (t) => {
    const c = comets.find((k) => !k.active);
    if (!c) return;
    const P = preset;
    const dir = Math.random() < 0.5 ? -1 : 1;
    const hw = halfW(COMET_D);
    const e0 = lerp(P.comet.e[0], P.comet.e[1], Math.random());
    const drop = lerp(P.comet.drop[0], P.comet.drop[1], Math.random());
    const span = hw * (0.5 + Math.random() * 0.4);
    c.x0 = (Math.random() * 1.4 - 0.7) * hw - dir * span * 0.5;
    c.x1 = c.x0 + dir * span;
    c.y0 = CAM.y + COMET_D * Math.tan(rad(e0));
    c.y1 = CAM.y + COMET_D * Math.tan(rad(e0 - drop));
    c.len = clamp(0.2 * hw * (narrow ? 1.5 : 1), 8, 40);
    c.t0 = t;
    c.dur = 1.1 + Math.random() * 0.8;
    c.active = true;
    c.m.visible = true;
  };

  const coarse = !!(window.matchMedia && window.matchMedia("(hover: none)").matches);

  /* ---------- animation (chained onto the existing update) ---------- */
  const prevUpdate = world.update;
  world.update = (t) => {
    prevUpdate(t);

    const lp = parent.worldToLocal(tmp.copy(camPos));
    const near = lp.z < 5 && Math.abs(lp.x) < 6;
    if (near !== scenery.visible) scenery.visible = near;
    if (!near) return;

    starMat.uniforms.uTime.value = t;

    // the signs breathe a little; on touch screens one tower at a time lights up
    const wander = coarse ? Math.floor(t / 2.6) % (buildings.length + 1) : -1;
    buildings.forEach((b, i) => {
      b.mat.uniforms.uPulse.value = 0.1 + 0.07 * Math.sin(t * 1.2 + b.phase);
      const want = i === wander ? 1 : 0;
      const u = b.mat.uniforms.uFocus;
      u.value += (want - u.value) * 0.08;
    });

    if (t > nextComet) {
      spawnComet(t);
      nextComet = t + 2.2 + Math.random() * 3.5;
    }
    comets.forEach((c) => {
      if (!c.active) return;
      const p = (t - c.t0) / c.dur;
      if (p >= 1) {
        c.active = false;
        c.m.visible = false;
        return;
      }
      const hx = lerp(c.x0, c.x1, p);
      const hy = lerp(c.y0, c.y1, p);
      const dx = c.x1 - c.x0;
      const dy = c.y1 - c.y0;
      const dl = Math.hypot(dx, dy);
      const ux = dx / dl;
      const uy = dy / dl;
      c.m.position.set(hx - ux * c.len * 0.5, hy - uy * c.len * 0.5, CAM.z - COMET_D);
      c.m.rotation.z = Math.atan2(uy, ux);
      c.m.scale.set(c.len, c.len, 1);
      c.m.material.opacity = smooth(p, 0, 0.12) * (1 - smooth(p, 0.62, 1));
    });
  };
}