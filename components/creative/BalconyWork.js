import * as THREE from "three";

/* ------------------------------------------------------------------ */
/*  Work room: an open balcony over a mountain valley. Projects hang    */
/*  from a clothesline. Scroll / drag / arrows slide them along it.     */
/*                                                                      */
/*  Self-contained: BuildWorld passes in what it shares (ink, box,      */
/*  link, hits, FRAMES, frameTexture), so there is no circular import.  */
/* ------------------------------------------------------------------ */

const INK = "#262626";
const SERIF = '"Instrument Serif", Georgia, serif';
const SANS = '"Inter Tight", Arial, sans-serif';

const rad = (d) => (d * Math.PI) / 180;
const clamp = THREE.MathUtils.clamp;
const smooth = THREE.MathUtils.smoothstep;
const mod1 = (v) => ((v % 1) + 1) % 1;

/* camera for this room, in room-local metres (matches roomPose in BuildWorld) */
const CAM = { y: 1.65, z: -2.7 };
const THREAD = { half: 3.1, endY: 2.95, centerY: 2.0, dist: 2.7 };
const UNIT = { bw: 1.62, bh: 1.17, pw: 1.5, ph: 1.05 }; // postcard is 800x560 // card at scale 1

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

function canvasTex(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function jitterLine(g, x1, y1, x2, y2, r, w = 3) {
  g.strokeStyle = INK;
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

function sketchRect(g, x, y, w, h, r, fill, lw = 3) {
  if (fill) {
    g.fillStyle = fill;
    g.fillRect(x, y, w, h);
  }
  jitterLine(g, x, y, x + w, y, r, lw);
  jitterLine(g, x + w, y, x + w, y + h, r, lw);
  jitterLine(g, x + w, y + h, x, y + h, r, lw);
  jitterLine(g, x, y + h, x, y, r, lw);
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

const SKY_FS = `
varying vec3 vP;
void main(){
  float t = smoothstep(0.0, 150.0, vP.y);
  vec3 sky = mix(vec3(0.965, 0.962, 0.947), vec3(0.76, 0.865, 0.94), t);
  float below = 1.0 - smoothstep(-8.0, 0.0, vP.y);
  gl_FragColor = vec4(mix(sky, vec3(0.722, 0.8, 0.863), below), 1.0);
}`;

const CARD_VS = `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

/* pencil-grey until hovered (uReveal, driven by the component), then colour.
   uFocus does the same job on touch screens, where there is no hover. */
const CARD_FS = `
uniform sampler2D uMap;
uniform sampler2D uMono;
uniform float uReveal;
uniform float uFocus;
varying vec2 vUv;
void main(){
  vec3 tex = texture2D(uMap, vUv).rgb;
  vec3 mono = texture2D(uMono, vUv).rgb;
  float r = clamp(max(uReveal, uFocus), 0.0, 1.0);
  gl_FragColor = vec4(mix(mono, tex, r), 1.0);
}`;

/* ------------------------------------------------------------------ */
/*  Drawings                                                            */
/* ------------------------------------------------------------------ */

const LAYERS = [
  // d: distance from camera. top/bot: elevation range the texture covers (deg).
  // base/lo/hi: ridge heights (deg). Peaks stay under ~12 deg so the title has the sky to itself.
  { d: 135, fill: "#dde7f2", top: 14, bot: -50, base: 1.5, lo: 4.5, hi: 9, n: 6, rough: 0.4, wide: 1, snow: true, seed: 4 },
  { d: 98, fill: "#c9d8ea", top: 16, bot: -50, base: 0.4, lo: 4.5, hi: 11.5, n: 5, rough: 0.5, wide: 1, snow: true, seed: 9, hatch: true },
  { d: 64, fill: "#b8ccdc", top: 14, bot: -50, base: -0.8, lo: 2.5, hi: 7.5, n: 6, rough: 0.6, wide: 1.3, snow: false, seed: 14, hatch: true },
  { d: 36, fill: "#c9ddca", top: 4, bot: -50, rolling: true, lo: -4.4, hi: -2.2, rough: 0.12, seed: 21, trees: true },
];

function mountainTexture(L) {
  const W = 2048;
  const H = 1024;
  const [c, g] = makeCanvas(W, H);
  const r = rng(L.seed);
  const tTop = Math.tan(rad(L.top));
  const tBot = Math.tan(rad(L.bot));
  const row = (e) => ((tTop - Math.tan(rad(e))) / (tTop - tBot)) * H;

  const peaks = [];
  for (let i = 0; !L.rolling && i < L.n; i++) {
    peaks.push({
      x: ((i + 0.25 + r() * 0.5) / L.n) * W,
      h: L.lo + (L.hi - L.lo) * (0.3 + 0.7 * r()),
      s: 1 / (12 * (1.1 + r() * 0.8) * L.wide),
    });
  }
  // a tall peak near the middle, so a narrow phone screen still sees one
  if (!L.rolling) peaks[Math.floor(L.n / 2)] = { x: W / 2 + (r() - 0.5) * 140, h: L.hi, s: 1 / (12 * 1.3 * L.wide) };

  const ridge = L.rolling
    ? (x) => L.lo + (L.hi - L.lo) * (0.5 + 0.34 * Math.sin(x / 170 + 1.3) + 0.16 * Math.sin(x / 71 + 0.4))
    : (x) => {
        let e = L.base;
        peaks.forEach((p) => {
          e = Math.max(e, p.h - Math.abs(x - p.x) * p.s);
        });
        return e;
      };

  const STEP = 6;
  const pts = [];
  for (let x = 0; x <= W; x += STEP) pts.push([x, ridge(x) + (r() - 0.5) * L.rough]);

  // body
  g.beginPath();
  g.moveTo(0, H);
  pts.forEach(([x, e]) => g.lineTo(x, row(e)));
  g.lineTo(W, H);
  g.closePath();
  g.fillStyle = L.fill;
  g.fill();

  // a little pencil shading on the steep shaded slopes (short and sparse)
  if (L.hatch) {
    g.lineCap = "round";
    g.strokeStyle = "rgba(38,38,38,0.2)";
    g.lineWidth = 1.5;
    for (let i = 1; i < pts.length; i++) {
      const slope = ridge(pts[i][0]) - ridge(pts[i - 1][0]);
      if (slope < -0.22 && r() < 0.4) {
        const y = row(pts[i][1]) + 5;
        g.beginPath();
        g.moveTo(pts[i][0], y);
        g.lineTo(pts[i][0] - 7 - r() * 5, y + 10 + r() * 16);
        g.stroke();
      }
    }
  }

  // snow caps
  if (L.snow) {
    peaks.forEach((p) => {
      if (p.h < L.base + (L.hi - L.base) * 0.55) return;
      const cap = p.h - (p.h - L.base) * 0.3;
      let a = Math.round(p.x / STEP);
      let b = a;
      while (a > 0 && pts[a][1] >= cap) a--;
      while (b < pts.length - 1 && pts[b][1] >= cap) b++;
      if (b - a < 3) return;
      g.beginPath();
      g.moveTo(pts[a][0], row(pts[a][1]));
      for (let i = a; i <= b; i++) g.lineTo(pts[i][0], row(pts[i][1]));
      const zig = Math.max(3, Math.floor((b - a) / 5));
      for (let k = 0; k <= zig; k++) {
        const x = pts[b][0] + ((pts[a][0] - pts[b][0]) * k) / zig;
        g.lineTo(x, row(cap) + (k % 2 ? 16 : -2) + r() * 6);
      }
      g.closePath();
      g.fillStyle = "#fbfbf8";
      g.fill();
      g.strokeStyle = "rgba(38,38,38,0.55)";
      g.lineWidth = 2;
      g.stroke();
    });
  }

  // ridge line, two pencil passes
  g.lineJoin = "round";
  [0, 1].forEach((pass) => {
    g.strokeStyle = pass ? "rgba(38,38,38,0.5)" : "rgba(38,38,38,0.92)";
    g.lineWidth = pass ? 1.6 : 3.2;
    g.beginPath();
    pts.forEach(([x, e], i) => {
      const y = row(e) + (r() - 0.5) * (pass ? 3 : 1.4);
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    });
    g.stroke();
  });

  // round little trees on the meadow, in loose groups
  if (L.trees) {
    const greens = ["#a9c9a6", "#9fc29b", "#b3d1ae"];
    let x = 10;
    while (x < W) {
      if (Math.sin(x * 0.011 + 1) < -0.3) {
        x += 50; // a gap between groves
        continue;
      }
      const big = 11 + r() * 8;
      const trunk = big * 0.75;
      const y = row(ridge(x)) + 6;
      g.strokeStyle = INK;
      g.lineWidth = 3;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y - trunk);
      g.stroke();
      const cy = y - trunk - big * 0.55;
      const blobs = [[0, 0, big * 0.78], [-big * 0.55, big * 0.3, big * 0.58], [big * 0.55, big * 0.3, big * 0.58]];
      g.lineWidth = 2.4;
      blobs.forEach(([dx, dy, rr]) => {
        g.beginPath();
        g.arc(x + dx, cy + dy, rr, 0, Math.PI * 2);
        g.stroke();
      });
      g.fillStyle = greens[Math.floor(r() * 3)];
      blobs.forEach(([dx, dy, rr]) => {
        g.beginPath();
        g.arc(x + dx, cy + dy, rr - 1, 0, Math.PI * 2);
        g.fill();
      });
      x += big * 1.5 + r() * 30;
    }
  }
  return canvasTex(c);
}

function railTexture(len) {
  const W = Math.round(len * 320);
  const H = 340;
  const [c, g] = makeCanvas(W, H);
  const r = rng(Math.round(len * 100));
  const paper = "#f1f0ec";
  sketchRect(g, 2, 2, W - 4, 34, r, paper, 4);
  sketchRect(g, 2, H - 74, W - 4, 28, r, paper, 4);
  sketchRect(g, 2, H - 30, W - 4, 26, r, paper, 4);
  let i = 0;
  for (let x = 46; x < W - 20; x += 90) {
    const post = i % 4 === 0;
    const w = post ? 30 : 18;
    sketchRect(g, x - w / 2, 36, w, H - 110, r, post ? "#e8e6e1" : paper, 3);
    i++;
  }
  return canvasTex(c);
}

function arrowTexture() {
  const [c, g] = makeCanvas(256, 256);
  const r = rng(5);
  g.lineCap = "round";
  g.lineJoin = "round";
  [0, 1].forEach(() => {
    g.beginPath();
    g.arc(128 + (r() - 0.5) * 3, 128 + (r() - 0.5) * 3, 104, 0, Math.PI * 2);
    g.fillStyle = "#f6f5f1";
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 8;
    g.stroke();
  });
  g.strokeStyle = INK;
  g.lineWidth = 14;
  g.beginPath();
  g.moveTo(78, 128);
  g.lineTo(176, 128);
  g.moveTo(176, 128);
  g.lineTo(138, 90);
  g.moveTo(176, 128);
  g.lineTo(138, 166);
  g.stroke();
  return canvasTex(c);
}

function sunTexture() {
  const [c, g] = makeCanvas(256, 256);
  const r = rng(77);
  g.beginPath();
  g.arc(128, 128, 112, 0, Math.PI * 2);
  g.fillStyle = "#f8e7a8";
  g.fill();
  [0, 1].forEach((pass) => {
    g.strokeStyle = pass ? "rgba(58,58,58,0.6)" : INK;
    g.lineWidth = pass ? 2.5 : 5;
    g.beginPath();
    const start = r() * 6.28;
    for (let i = 0; i <= 75; i++) {
      const a = start + (i / 72) * Math.PI * 2;
      const rr = 112 + (r() - 0.5) * (pass ? 6 : 3);
      const x = 128 + Math.cos(a) * rr;
      const y = 128 + Math.sin(a) * rr;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  });
  return canvasTex(c);
}

function cloudTexture(seed) {
  const [c, g] = makeCanvas(512, 256);
  const r = rng(seed);
  const lumps = [
    [110, 170, 58],
    [195, 128, 78],
    [295, 118, 88],
    [390, 160, 64],
    [255, 178, 66],
  ].map(([x, y, rad0]) => [x + (r() - 0.5) * 24, y + (r() - 0.5) * 16, rad0 * (0.9 + r() * 0.2)]);
  g.lineJoin = "round";
  g.strokeStyle = INK;
  g.lineWidth = 10;
  lumps.forEach(([x, y, rr]) => {
    g.beginPath();
    g.arc(x, y, rr, 0, Math.PI * 2);
    g.stroke();
  });
  g.fillStyle = "#fbfbf8";
  lumps.forEach(([x, y, rr]) => {
    g.beginPath();
    g.arc(x, y, rr, 0, Math.PI * 2);
    g.fill();
  });
  return canvasTex(c);
}

/* wing frames: 0 up, 1 level, 2 down */
function birdTexture(frame) {
  const [c, g] = makeCanvas(192, 96);
  g.lineCap = "round";
  g.lineJoin = "round";
  g.strokeStyle = INK;
  g.lineWidth = 7;
  const ctrl = [[48, 8], [48, 30], [50, 62]][frame];
  const tip = [[10, 14], [10, 42], [12, 74]][frame];
  [-1, 1].forEach((d) => {
    g.beginPath();
    g.moveTo(96, 50);
    g.quadraticCurveTo(96 + d * (96 - ctrl[0]), ctrl[1], 96 + d * (96 - tip[0]), tip[1]);
    g.stroke();
  });
  g.beginPath();
  g.arc(96, 52, 6, 0, Math.PI * 2);
  g.fillStyle = INK;
  g.fill();
  return canvasTex(c);
}

function titleMesh() {
  const W = 8;
  const H = 2.4;
  const px = 240;
  const [c, g] = makeCanvas(W * px, H * px);
  g.fillStyle = "#141414";
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.font = `400 ${1.5 * px}px ${SERIF}`;
  g.fillText("Work.", (W / 2) * px, 1.5 * px);
  g.font = `400 ${0.26 * px}px ${SANS}`;
  g.fillText("Hung out to dry. Scroll, drag or tap the arrows.", (W / 2) * px, 2.05 * px);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(W, H),
    new THREE.MeshBasicMaterial({ map: canvasTex(c), transparent: true, depthTest: false }),
  );
  m.renderOrder = 5;
  m.userData.w = W;
  m.userData.workTitle = true;
  return m;
}

/* ------------------------------------------------------------------ */
/*  The balcony                                                         */
/* ------------------------------------------------------------------ */

export function buildBalcony({ parent, zWall, world, link, hits, projects, cardTextures, ink, box }) {
  const railZ = zWall + 0.08;
  const zT = CAM.z - THREAD.dist;

  const wood = ink(0xffffff, { tone: 0.88 });
  const woodDk = ink(0xffffff, { tone: 0.82 });
  const paperMat = ink(0xffffff, { tone: 0.98 });
  const pegMat = ink(0xd9a441);

  /* ---------- railing (drawn in pencil, see-through between the spindles) ---------- */
  const railMat = (len) =>
    new THREE.MeshBasicMaterial({ map: railTexture(len), transparent: true, alphaTest: 0.05, side: THREE.DoubleSide });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.06), railMat(6.4));
  back.position.set(0, 0.53, railZ);
  parent.add(back);
  box(6.5, 0.07, 0.16, wood, 0, 1.07, railZ, parent);

  const sideLen = -3.0 - railZ;
  const sideMid = (-3.0 + railZ) / 2;
  [-1, 1].forEach((sd) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sideLen, 1.06), railMat(sideLen));
    m.rotation.y = Math.PI / 2;
    m.position.set(sd * 3.16, 0.53, sideMid);
    parent.add(m);
    box(0.16, 0.07, sideLen + 0.1, wood, sd * 3.16, 1.07, sideMid, parent);
    box(0.15, 1.12, 0.15, woodDk, sd * 3.16, 0.56, railZ, parent);
    // the two poles that hold the line
    box(0.14, 3.2, 0.14, woodDk, sd * THREAD.half, 1.6, zT, parent);
  });

  /* ---------- the thread ---------- */
  const thread = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x2a2a2a }));
  thread.frustumCulled = false;
  parent.add(thread);
  let sag = 0.4;
  const yAt = (x) => THREAD.endY - sag * (1 - (x / THREAD.half) ** 2);
  const rebuildThread = () => {
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const x = -THREAD.half + (2 * THREAD.half * i) / 48;
      pts.push(new THREE.Vector3(x, yAt(x), zT));
    }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.014, 5, false);
    thread.geometry.dispose();
    thread.geometry = geo;
  };

  /* ---------- the cards, clipped on with pegs ---------- */
  const cards = projects.map((p, i) => {
    const pivot = new THREE.Group();
    parent.add(pivot);
    box(UNIT.bw, UNIT.bh, 0.04, paperMat, 0, -UNIT.bh / 2, 0, pivot);
    box(0.075, 0.2, 0.07, pegMat, -0.42, -0.04, 0.04, pivot);
    box(0.075, 0.2, 0.07, pegMat, 0.42, -0.04, 0.04, pivot);

    const tx = cardTextures(p, i); // { color, mono } from Postcards' drawCard
    const mat = new THREE.ShaderMaterial({
      uniforms: { uMap: { value: tx.color }, uMono: { value: tx.mono }, uReveal: { value: 0 }, uFocus: { value: 0 } },
      vertexShader: CARD_VS,
      fragmentShader: CARD_FS,
    });

    world.pictureMats.push(mat); // the component fades uReveal on hover
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(UNIT.pw, UNIT.ph), mat);
    pic.position.set(0, -UNIT.bh / 2, 0.025);
    pivot.add(pic);
    link(pic, p.url);
    pic.userData.label = `Open ${p.name}`;
    return { pivot, mat, i, lag: 0 };
  });

  /* ---------- previous / next arrows on the railing ---------- */
  const arrowTex = arrowTexture();
  const arrows = [-1, 1].map((dir) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5, 0.5),
      new THREE.MeshBasicMaterial({ map: arrowTex, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide }),
    );
    m.scale.x = dir; // flips the arrow for "previous"
    m.userData.nav = dir;
    m.userData.label = dir < 0 ? "Previous project" : "Next project";
    parent.add(m);
    hits.push(m);
    return m;
  });

  /* ---------- scenery: only switched on while the camera is near ---------- */
  const scenery = new THREE.Group();
  scenery.visible = false;
  parent.add(scenery);

  // invisible probe that hands us the camera, so BuildWorld/the component need no changes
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

  const skyGeo = new THREE.PlaneGeometry(1600, 320);
  skyGeo.translate(0, 100, CAM.z - 160);
  scenery.add(
    new THREE.Mesh(skyGeo, new THREE.ShaderMaterial({ vertexShader: PLAIN_VS, fragmentShader: SKY_FS })),
  );

  const sun = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: sunTexture(), transparent: true, alphaTest: 0.02, depthWrite: false }),
  );
  scenery.add(sun);

  LAYERS.forEach((L) => {
    const t1 = Math.tan(rad(L.top));
    const t0 = Math.tan(rad(L.bot));
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(L.d * 3.6, L.d * (t1 - t0)),
      new THREE.MeshBasicMaterial({ map: mountainTexture(L), alphaTest: 0.02 }),
    );
    m.position.set(0, CAM.y + (L.d * (t1 + t0)) / 2, CAM.z - L.d);
    scenery.add(m);
  });

  const title = titleMesh();
  scenery.add(title);

  /* clouds: a few, each fixed in place. They only rock a little, as if air were passing. */
  const cloudTexs = [cloudTexture(3), cloudTexture(8), cloudTexture(15)];
  const clouds = [
    // phase, screen position (-1 left .. 1 right), elevation (deg), distance, width as share of screen height, min aspect
    [0.1, -0.74, 16, 42, 0.2, 0],
    [0.45, 0.8, 21, 48, 0.2, 0],
    [0.7, -0.3, 11.5, 58, 0.15, 1.2],
    [0.9, 0.42, 14, 54, 0.15, 1.2],
  ].map(([ph, u, elev, d, wRel, minA], i) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 0.5),
      new THREE.MeshBasicMaterial({
        map: cloudTexs[i % 3],
        transparent: true,
        alphaTest: 0.02,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    scenery.add(m);
    return { m, ph, u, elev, d, wRel, minA, flip: i % 2 ? -1 : 1, w: 1, x: 0, y: 0 };
  });

  /* birds */
  const birdMats = [0, 1, 2].map(
    (f) =>
      new THREE.MeshBasicMaterial({ map: birdTexture(f), transparent: true, alphaTest: 0.02, depthWrite: false }),
  );
  const birds = [
    // phase, elevation, distance, size, direction, seconds to cross
    [0.0, 22, 24, 1.0, 1, 44],
    [0.05, 20.5, 25, 0.75, 1, 44],
    [0.5, 14, 40, 1.0, -1, 60],
    [0.72, 25, 32, 0.8, -1, 52],
    [0.3, 10, 46, 0.9, 1, 66],
].map(([ph, elev, d, size, dir, T]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), birdMats[0]);
    scenery.add(m);
    return { m, ph, elev, d, size, dir, T, y: 0, span: 1, L: 10 };
  });

  /* ---------- responsive layout ---------- */
  let aspect = window.innerWidth / Math.max(1, window.innerHeight);
  let tanHalf = Math.tan(rad(55) / 2);
  let cardScale = 0.8;
  let sp = 2; // spacing between cards along the line
  let pxToM = 0.003;

  const applyLayout = (a) => {
    aspect = a;
    const fov = a < 0.8 ? 72 : 55; // same rule as the component's fitCamera
    tanHalf = Math.tan(rad(fov) / 2);
    const halfW = (d) => d * tanHalf * a;
    const heightAt = (d) => 2 * d * tanHalf;
    const narrow = a < 1;

    // cards
    const vis = 2 * halfW(THREAD.dist);
    const cardW = clamp(vis * (narrow ? 0.52 : 0.23), narrow ? 0.85 : 0.95, 1.4);
    cardScale = cardW / UNIT.bw;
    sp = cardW * (narrow ? 1.5 : 1.62);
    const y0 = THREAD.centerY + (UNIT.bh * cardScale) / 2;
    sag = clamp(THREAD.endY - y0, 0.12, 0.7);
    rebuildThread();
    // 1:1 with the component's drag (it calls scrollBy(-dx * 1.4))
    pxToM = vis / Math.max(320, window.innerWidth) / 1.4;

    // arrows sit on the railing, kept inside the screen
    const dR = CAM.z - railZ;
    const ax = Math.min(halfW(dR) - 0.5, 2.85);
    arrows[0].position.set(-ax, 1.33, railZ + 0.12);
    arrows[1].position.set(ax, 1.33, railZ + 0.12);

    // title in the sky
    const td = 48;
    const share = narrow ? 0.78 : 0.3;
    title.scale.setScalar((share * 2 * halfW(td)) / title.userData.w);
    title.position.set(0, CAM.y + td * Math.tan(rad(narrow ? 27 : 25)), CAM.z - td);

    // sun
    const sd = 145;
    const sr = 8;
    sun.scale.set(sr * 2, sr * 2, 1);
    sun.position.set(clamp((narrow ? 0.5 : 0.45) * halfW(sd), -60, 60), CAM.y + sd * Math.tan(rad(15)), CAM.z - sd);

    // clouds and birds, sized as a share of the screen
    clouds.forEach((c) => {
      let w = c.wRel * heightAt(c.d);
      w = Math.min(w, 0.4 * 2 * halfW(c.d));
      c.w = w;
      c.m.visible = a >= c.minA;
      c.m.scale.set(c.flip * w, w, 1);
      c.y = CAM.y + c.d * Math.tan(rad(c.elev));
      c.x = c.u * (narrow ? 0.6 : 1) * halfW(c.d);
      c.m.position.set(c.x, c.y, CAM.z - c.d);
    });
    birds.forEach((b) => {
      b.span = b.size * 0.055 * heightAt(b.d);
      b.m.scale.set(b.span, b.span, 1);
      b.y = CAM.y + b.d * Math.tan(rad(b.elev));
      b.m.position.set(0, b.y, CAM.z - b.d);
      b.L = halfW(b.d) + b.span;
    });
  };
  world.layoutWork = applyLayout;
  applyLayout(aspect);

  /* ---------- carousel API (the component already calls these) ---------- */
  let offset = 0;
  let prevOffset = 0;
  let target = 0;
  let lastInput = -10;
  let lastDir = 1;
  let lastT = 0;
  const bump = (d) => {
    target += d;
    lastInput = lastT;
    if (d) lastDir = Math.sign(d);
  };
  parent.userData.carousel = {
    scrollBy: (px) => bump(px * pxToM), // drag
    wheel: (px) => bump(px * 0.0042 * sp), // mouse wheel / trackpad
    step: (dir) => {
      target = (Math.round(target / sp) + dir) * sp;
      lastInput = lastT;
      lastDir = dir;
    },
  };

  const coarse = !!(window.matchMedia && window.matchMedia("(hover: none)").matches);

  /* ---------- animation (chained onto the existing update) ---------- */
  const prevUpdate = world.update;
  world.update = (t) => {
    prevUpdate(t);
    const dt = clamp(t - lastT, 0.001, 0.05);
    lastT = t;

    const lp = parent.worldToLocal(tmp.copy(camPos));
    const near = lp.z < 5 && Math.abs(lp.x) < 6;
    if (near !== scenery.visible) scenery.visible = near;
    if (!near) return;

    /* scroll physics: ease toward the target, snap to a card when idle */
    if (t - lastInput > 0.9) {
      const snap = Math.round(target / sp + lastDir * 0.25) * sp;
      target += (snap - target) * (1 - Math.exp(-dt * 4));
    }
    offset += (target - offset) * (1 - Math.exp(-dt * 7));
    const vel = (offset - prevOffset) / dt;
    prevOffset = offset;

    clouds.forEach((c) => {
      c.m.position.y = c.y + Math.sin(t * 0.3 + c.ph * 7) * 0.005 * c.d;
      c.m.rotation.z = Math.sin(t * 0.35 + c.ph * 9) * 0.03 + Math.sin(t * 0.13 + c.ph * 4) * 0.012;
      const breathe = 1 + Math.sin(t * 0.28 + c.ph * 6) * 0.012;
      c.m.scale.set(c.flip * c.w * breathe, c.w * breathe, 1);
    });

    birds.forEach((b) => {
      b.m.position.x = (mod1(b.ph + t / b.T) * 2 - 1) * b.dir * b.L;
      b.m.position.y = b.y + Math.sin(t * 1.3 + b.ph * 20) * 0.012 * b.d;
      b.m.rotation.z = Math.sin(t * 0.8 + b.ph * 13) * 0.12;
      b.m.material = birdMats[[0, 1, 2, 1][Math.floor(t * 6 + b.ph * 17) % 4]];
    });

    /* cards slide along the line and swing when it moves */
    const total = cards.length * sp;
    let best = -1;
    let bestAx = 1e9;
    const lagTarget = clamp(vel * 0.035, -0.22, 0.22);
    cards.forEach((c) => {
      let x = (((c.i * sp - offset) % total) + total) % total;
      if (x > total / 2) x -= total;
      const ax = Math.abs(x);
      if (ax < bestAx) {
        bestAx = ax;
        best = c.i;
      }
      const edge = 1 - smooth(ax, THREAD.half - 0.7, THREAD.half - 0.15);
      if (edge < 0.02) {
        c.pivot.visible = false;
        c.pivot.scale.setScalar(0.0001); // raycaster ignores .visible, so shrink too
        return;
      }
      c.pivot.visible = true;
      c.lag += (lagTarget - c.lag) * Math.min(1, dt * 5);
      const slope = (2 * sag * x) / THREAD.half ** 2;
      const wind = Math.sin(t * 0.8 + c.i * 1.7) * 0.014 + Math.sin(t * 1.9 + c.i * 0.9) * 0.005;
      const rev = c.mat.uniforms.uReveal.value;
      c.pivot.position.set(x, yAt(x), zT);
      c.pivot.rotation.z = Math.atan(slope) * 0.12 + c.lag + wind;
      c.pivot.rotation.y = Math.sin(t * 0.6 + c.i * 2.1) * 0.025 + c.lag * 0.3;
      c.pivot.scale.setScalar(cardScale * (0.35 + 0.65 * Math.sqrt(edge)) * (1 + 0.05 * rev));
    });

    /* touch screens have no hover: the card nearest the middle shows its colour */
    cards.forEach((c) => {
      const want = coarse && c.i === best && bestAx < sp * 0.55 ? 1 : 0;
      const u = c.mat.uniforms.uFocus;
      u.value += (want - u.value) * 0.12;
    });
  };
}




// import * as THREE from "three";

// /* ------------------------------------------------------------------ */
// /*  Work room: an open balcony over a mountain valley. Projects hang    */
// /*  from a clothesline. Scroll / drag / arrows slide them along it.     */
// /*                                                                      */
// /*  Self-contained: BuildWorld passes in what it shares (ink, box,      */
// /*  link, hits, FRAMES, frameTexture), so there is no circular import.  */
// /* ------------------------------------------------------------------ */

// const INK = "#262626";
// const SERIF = '"Instrument Serif", Georgia, serif';
// const SANS = '"Inter Tight", Arial, sans-serif';

// const rad = (d) => (d * Math.PI) / 180;
// const clamp = THREE.MathUtils.clamp;
// const smooth = THREE.MathUtils.smoothstep;
// const mod1 = (v) => ((v % 1) + 1) % 1;

// /* camera for this room, in room-local metres (matches roomPose in BuildWorld) */
// const CAM = { y: 1.65, z: -2.7 };
// const THREAD = { half: 3.1, endY: 2.95, centerY: 2.0, dist: 2.7 };
// const UNIT = { bw: 1.62, bh: 1.17, pw: 1.5, ph: 1.05 }; // postcard is 800x560 // card at scale 1

// /* ------------------------------------------------------------------ */
// /*  Small helpers                                                       */
// /* ------------------------------------------------------------------ */

// function rng(seed) {
//   let a = seed >>> 0;
//   return () => {
//     a = (a + 0x6d2b79f5) >>> 0;
//     let t = a;
//     t = Math.imul(t ^ (t >>> 15), t | 1);
//     t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
//     return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
//   };
// }

// function makeCanvas(w, h) {
//   const c = document.createElement("canvas");
//   c.width = w;
//   c.height = h;
//   return [c, c.getContext("2d")];
// }

// function canvasTex(c) {
//   const t = new THREE.CanvasTexture(c);
//   t.colorSpace = THREE.SRGBColorSpace;
//   t.anisotropy = 8;
//   return t;
// }

// function jitterLine(g, x1, y1, x2, y2, r, w = 3) {
//   g.strokeStyle = INK;
//   g.lineWidth = w;
//   g.lineCap = "round";
//   for (let k = 0; k < 2; k++) {
//     const j = () => (r() - 0.5) * 3;
//     g.beginPath();
//     g.moveTo(x1 + j(), y1 + j());
//     g.quadraticCurveTo((x1 + x2) / 2 + j() * 2, (y1 + y2) / 2 + j() * 2, x2 + j(), y2 + j());
//     g.stroke();
//   }
// }

// function sketchRect(g, x, y, w, h, r, fill, lw = 3) {
//   if (fill) {
//     g.fillStyle = fill;
//     g.fillRect(x, y, w, h);
//   }
//   jitterLine(g, x, y, x + w, y, r, lw);
//   jitterLine(g, x + w, y, x + w, y + h, r, lw);
//   jitterLine(g, x + w, y + h, x, y + h, r, lw);
//   jitterLine(g, x, y + h, x, y, r, lw);
// }

// /* ------------------------------------------------------------------ */
// /*  Shaders                                                             */
// /* ------------------------------------------------------------------ */

// const PLAIN_VS = `
// varying vec3 vP;
// void main(){
//   vP = position;
//   gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
// }`;

// const SKY_FS = `
// varying vec3 vP;
// void main(){
//   float t = smoothstep(0.0, 150.0, vP.y);
//   vec3 sky = mix(vec3(0.965, 0.962, 0.947), vec3(0.835, 0.838, 0.842), t);
//   float below = 1.0 - smoothstep(-8.0, 0.0, vP.y);
//   gl_FragColor = vec4(mix(sky, vec3(0.76, 0.76, 0.755), below), 1.0);
// }`;

// const CARD_VS = `
// varying vec2 vUv;
// void main(){
//   vUv = uv;
//   gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
// }`;

// /* pencil-grey until hovered (uReveal, driven by the component), then colour.
//    uFocus does the same job on touch screens, where there is no hover. */
// const CARD_FS = `
// uniform sampler2D uMap;
// uniform sampler2D uMono;
// uniform float uReveal;
// uniform float uFocus;
// varying vec2 vUv;
// void main(){
//   vec3 tex = texture2D(uMap, vUv).rgb;
//   vec3 mono = texture2D(uMono, vUv).rgb;
//   float r = clamp(max(uReveal, uFocus), 0.0, 1.0);
//   gl_FragColor = vec4(mix(mono, tex, r), 1.0);
// }`;

// /* ------------------------------------------------------------------ */
// /*  Drawings                                                            */
// /* ------------------------------------------------------------------ */

// const LAYERS = [
//   // d: distance from camera. top/bot: elevation range the texture covers (deg).
//   // base/lo/hi: ridge heights (deg). Peaks stay under ~12 deg so the title has the sky to itself.
//   { d: 135, fill: "#e7e7e5", top: 14, bot: -50, base: 1.5, lo: 4.5, hi: 9, n: 6, rough: 0.4, wide: 1, snow: true, seed: 4 },
//   { d: 98, fill: "#d6d6d4", top: 16, bot: -50, base: 0.4, lo: 4.5, hi: 11.5, n: 5, rough: 0.5, wide: 1, snow: true, seed: 9, hatch: true },
//   { d: 64, fill: "#c2c2c0", top: 14, bot: -50, base: -0.8, lo: 2.5, hi: 7.5, n: 6, rough: 0.6, wide: 1.3, snow: false, seed: 14, hatch: true },
//   { d: 36, fill: "#dbdbd8", top: 4, bot: -50, rolling: true, lo: -4.4, hi: -2.2, rough: 0.12, seed: 21, trees: true },
// ];

// function mountainTexture(L) {
//   const W = 2048;
//   const H = 1024;
//   const [c, g] = makeCanvas(W, H);
//   const r = rng(L.seed);
//   const tTop = Math.tan(rad(L.top));
//   const tBot = Math.tan(rad(L.bot));
//   const row = (e) => ((tTop - Math.tan(rad(e))) / (tTop - tBot)) * H;

//   const peaks = [];
//   for (let i = 0; !L.rolling && i < L.n; i++) {
//     peaks.push({
//       x: ((i + 0.25 + r() * 0.5) / L.n) * W,
//       h: L.lo + (L.hi - L.lo) * (0.3 + 0.7 * r()),
//       s: 1 / (12 * (1.1 + r() * 0.8) * L.wide),
//     });
//   }
//   // a tall peak near the middle, so a narrow phone screen still sees one
//   if (!L.rolling) peaks[Math.floor(L.n / 2)] = { x: W / 2 + (r() - 0.5) * 140, h: L.hi, s: 1 / (12 * 1.3 * L.wide) };

//   const ridge = L.rolling
//     ? (x) => L.lo + (L.hi - L.lo) * (0.5 + 0.34 * Math.sin(x / 170 + 1.3) + 0.16 * Math.sin(x / 71 + 0.4))
//     : (x) => {
//         let e = L.base;
//         peaks.forEach((p) => {
//           e = Math.max(e, p.h - Math.abs(x - p.x) * p.s);
//         });
//         return e;
//       };

//   const STEP = 6;
//   const pts = [];
//   for (let x = 0; x <= W; x += STEP) pts.push([x, ridge(x) + (r() - 0.5) * L.rough]);

//   // body
//   g.beginPath();
//   g.moveTo(0, H);
//   pts.forEach(([x, e]) => g.lineTo(x, row(e)));
//   g.lineTo(W, H);
//   g.closePath();
//   g.fillStyle = L.fill;
//   g.fill();

//   // a little pencil shading on the steep shaded slopes (short and sparse)
//   if (L.hatch) {
//     g.lineCap = "round";
//     g.strokeStyle = "rgba(38,38,38,0.2)";
//     g.lineWidth = 1.5;
//     for (let i = 1; i < pts.length; i++) {
//       const slope = ridge(pts[i][0]) - ridge(pts[i - 1][0]);
//       if (slope < -0.22 && r() < 0.4) {
//         const y = row(pts[i][1]) + 5;
//         g.beginPath();
//         g.moveTo(pts[i][0], y);
//         g.lineTo(pts[i][0] - 7 - r() * 5, y + 10 + r() * 16);
//         g.stroke();
//       }
//     }
//   }

//   // snow caps
//   if (L.snow) {
//     peaks.forEach((p) => {
//       if (p.h < L.base + (L.hi - L.base) * 0.55) return;
//       const cap = p.h - (p.h - L.base) * 0.3;
//       let a = Math.round(p.x / STEP);
//       let b = a;
//       while (a > 0 && pts[a][1] >= cap) a--;
//       while (b < pts.length - 1 && pts[b][1] >= cap) b++;
//       if (b - a < 3) return;
//       g.beginPath();
//       g.moveTo(pts[a][0], row(pts[a][1]));
//       for (let i = a; i <= b; i++) g.lineTo(pts[i][0], row(pts[i][1]));
//       const zig = Math.max(3, Math.floor((b - a) / 5));
//       for (let k = 0; k <= zig; k++) {
//         const x = pts[b][0] + ((pts[a][0] - pts[b][0]) * k) / zig;
//         g.lineTo(x, row(cap) + (k % 2 ? 16 : -2) + r() * 6);
//       }
//       g.closePath();
//       g.fillStyle = "#fbfbf8";
//       g.fill();
//       g.strokeStyle = "rgba(38,38,38,0.55)";
//       g.lineWidth = 2;
//       g.stroke();
//     });
//   }

//   // ridge line, two pencil passes
//   g.lineJoin = "round";
//   [0, 1].forEach((pass) => {
//     g.strokeStyle = pass ? "rgba(38,38,38,0.5)" : "rgba(38,38,38,0.92)";
//     g.lineWidth = pass ? 1.6 : 3.2;
//     g.beginPath();
//     pts.forEach(([x, e], i) => {
//       const y = row(e) + (r() - 0.5) * (pass ? 3 : 1.4);
//       if (i === 0) g.moveTo(x, y);
//       else g.lineTo(x, y);
//     });
//     g.stroke();
//   });

//   // round little trees on the meadow, in loose groups
//   if (L.trees) {
//     const greens = ["#bdbdba", "#b2b2af", "#c8c8c5"];
//     let x = 10;
//     while (x < W) {
//       if (Math.sin(x * 0.011 + 1) < -0.3) {
//         x += 50; // a gap between groves
//         continue;
//       }
//       const big = 11 + r() * 8;
//       const trunk = big * 0.75;
//       const y = row(ridge(x)) + 6;
//       g.strokeStyle = INK;
//       g.lineWidth = 3;
//       g.lineCap = "round";
//       g.beginPath();
//       g.moveTo(x, y);
//       g.lineTo(x, y - trunk);
//       g.stroke();
//       const cy = y - trunk - big * 0.55;
//       const blobs = [[0, 0, big * 0.78], [-big * 0.55, big * 0.3, big * 0.58], [big * 0.55, big * 0.3, big * 0.58]];
//       g.lineWidth = 2.4;
//       blobs.forEach(([dx, dy, rr]) => {
//         g.beginPath();
//         g.arc(x + dx, cy + dy, rr, 0, Math.PI * 2);
//         g.stroke();
//       });
//       g.fillStyle = greens[Math.floor(r() * 3)];
//       blobs.forEach(([dx, dy, rr]) => {
//         g.beginPath();
//         g.arc(x + dx, cy + dy, rr - 1, 0, Math.PI * 2);
//         g.fill();
//       });
//       x += big * 1.5 + r() * 30;
//     }
//   }
//   return canvasTex(c);
// }

// function railTexture(len) {
//   const W = Math.round(len * 320);
//   const H = 340;
//   const [c, g] = makeCanvas(W, H);
//   const r = rng(Math.round(len * 100));
//   const paper = "#f1f0ec";
//   sketchRect(g, 2, 2, W - 4, 34, r, paper, 4);
//   sketchRect(g, 2, H - 74, W - 4, 28, r, paper, 4);
//   sketchRect(g, 2, H - 30, W - 4, 26, r, paper, 4);
//   let i = 0;
//   for (let x = 46; x < W - 20; x += 90) {
//     const post = i % 4 === 0;
//     const w = post ? 30 : 18;
//     sketchRect(g, x - w / 2, 36, w, H - 110, r, post ? "#e8e6e1" : paper, 3);
//     i++;
//   }
//   return canvasTex(c);
// }

// function arrowTexture() {
//   const [c, g] = makeCanvas(256, 256);
//   const r = rng(5);
//   g.lineCap = "round";
//   g.lineJoin = "round";
//   [0, 1].forEach(() => {
//     g.beginPath();
//     g.arc(128 + (r() - 0.5) * 3, 128 + (r() - 0.5) * 3, 104, 0, Math.PI * 2);
//     g.fillStyle = "#f6f5f1";
//     g.fill();
//     g.strokeStyle = INK;
//     g.lineWidth = 8;
//     g.stroke();
//   });
//   g.strokeStyle = INK;
//   g.lineWidth = 14;
//   g.beginPath();
//   g.moveTo(78, 128);
//   g.lineTo(176, 128);
//   g.moveTo(176, 128);
//   g.lineTo(138, 90);
//   g.moveTo(176, 128);
//   g.lineTo(138, 166);
//   g.stroke();
//   return canvasTex(c);
// }

// function sunTexture() {
//   const [c, g] = makeCanvas(256, 256);
//   const r = rng(77);
//   g.beginPath();
//   g.arc(128, 128, 112, 0, Math.PI * 2);
//   g.fillStyle = "#f7f6f2";
//   g.fill();
//   [0, 1].forEach((pass) => {
//     g.strokeStyle = pass ? "rgba(58,58,58,0.6)" : INK;
//     g.lineWidth = pass ? 2.5 : 5;
//     g.beginPath();
//     const start = r() * 6.28;
//     for (let i = 0; i <= 75; i++) {
//       const a = start + (i / 72) * Math.PI * 2;
//       const rr = 112 + (r() - 0.5) * (pass ? 6 : 3);
//       const x = 128 + Math.cos(a) * rr;
//       const y = 128 + Math.sin(a) * rr;
//       if (i === 0) g.moveTo(x, y);
//       else g.lineTo(x, y);
//     }
//     g.stroke();
//   });
//   return canvasTex(c);
// }

// function cloudTexture(seed) {
//   const [c, g] = makeCanvas(512, 256);
//   const r = rng(seed);
//   const lumps = [
//     [110, 170, 58],
//     [195, 128, 78],
//     [295, 118, 88],
//     [390, 160, 64],
//     [255, 178, 66],
//   ].map(([x, y, rad0]) => [x + (r() - 0.5) * 24, y + (r() - 0.5) * 16, rad0 * (0.9 + r() * 0.2)]);
//   g.lineJoin = "round";
//   g.strokeStyle = INK;
//   g.lineWidth = 10;
//   lumps.forEach(([x, y, rr]) => {
//     g.beginPath();
//     g.arc(x, y, rr, 0, Math.PI * 2);
//     g.stroke();
//   });
//   g.fillStyle = "#fbfbf8";
//   lumps.forEach(([x, y, rr]) => {
//     g.beginPath();
//     g.arc(x, y, rr, 0, Math.PI * 2);
//     g.fill();
//   });
//   return canvasTex(c);
// }

// /* wing frames: 0 up, 1 level, 2 down */
// function birdTexture(frame) {
//   const [c, g] = makeCanvas(192, 96);
//   g.lineCap = "round";
//   g.lineJoin = "round";
//   g.strokeStyle = INK;
//   g.lineWidth = 7;
//   const ctrl = [[48, 8], [48, 30], [50, 62]][frame];
//   const tip = [[10, 14], [10, 42], [12, 74]][frame];
//   [-1, 1].forEach((d) => {
//     g.beginPath();
//     g.moveTo(96, 50);
//     g.quadraticCurveTo(96 + d * (96 - ctrl[0]), ctrl[1], 96 + d * (96 - tip[0]), tip[1]);
//     g.stroke();
//   });
//   g.beginPath();
//   g.arc(96, 52, 6, 0, Math.PI * 2);
//   g.fillStyle = INK;
//   g.fill();
//   return canvasTex(c);
// }

// function titleMesh() {
//   const W = 8;
//   const H = 2.4;
//   const px = 240;
//   const [c, g] = makeCanvas(W * px, H * px);
//   g.fillStyle = "#141414";
//   g.textAlign = "center";
//   g.textBaseline = "alphabetic";
//   g.font = `400 ${1.5 * px}px ${SERIF}`;
//   g.fillText("Work.", (W / 2) * px, 1.5 * px);
//   g.font = `400 ${0.26 * px}px ${SANS}`;
//   g.fillText("Hung out to dry. Scroll, drag or tap the arrows.", (W / 2) * px, 2.05 * px);
//   const m = new THREE.Mesh(
//     new THREE.PlaneGeometry(W, H),
//     new THREE.MeshBasicMaterial({ map: canvasTex(c), transparent: true, depthTest: false }),
//   );
//   m.renderOrder = 5;
//   m.userData.w = W;
//   return m;
// }

// /* ------------------------------------------------------------------ */
// /*  The balcony                                                         */
// /* ------------------------------------------------------------------ */

// export function buildBalcony({ parent, zWall, world, link, hits, projects, cardTextures, ink, box }) {
//   const railZ = zWall + 0.08;
//   const zT = CAM.z - THREAD.dist;

//   const wood = ink(0xffffff, { tone: 0.88 });
//   const woodDk = ink(0xffffff, { tone: 0.82 });
//   const paperMat = ink(0xffffff, { tone: 0.98 });
//   const pegMat = ink(0xd9a441);

//   /* ---------- railing (drawn in pencil, see-through between the spindles) ---------- */
//   const railMat = (len) =>
//     new THREE.MeshBasicMaterial({ map: railTexture(len), transparent: true, alphaTest: 0.05, side: THREE.DoubleSide });
//   const back = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.06), railMat(6.4));
//   back.position.set(0, 0.53, railZ);
//   parent.add(back);
//   box(6.5, 0.07, 0.16, wood, 0, 1.07, railZ, parent);

//   const sideLen = -3.0 - railZ;
//   const sideMid = (-3.0 + railZ) / 2;
//   [-1, 1].forEach((sd) => {
//     const m = new THREE.Mesh(new THREE.PlaneGeometry(sideLen, 1.06), railMat(sideLen));
//     m.rotation.y = Math.PI / 2;
//     m.position.set(sd * 3.16, 0.53, sideMid);
//     parent.add(m);
//     box(0.16, 0.07, sideLen + 0.1, wood, sd * 3.16, 1.07, sideMid, parent);
//     box(0.15, 1.12, 0.15, woodDk, sd * 3.16, 0.56, railZ, parent);
//     // the two poles that hold the line
//     box(0.14, 3.2, 0.14, woodDk, sd * THREAD.half, 1.6, zT, parent);
//   });

//   /* ---------- the thread ---------- */
//   const thread = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x2a2a2a }));
//   thread.frustumCulled = false;
//   parent.add(thread);
//   let sag = 0.4;
//   const yAt = (x) => THREAD.endY - sag * (1 - (x / THREAD.half) ** 2);
//   const rebuildThread = () => {
//     const pts = [];
//     for (let i = 0; i <= 48; i++) {
//       const x = -THREAD.half + (2 * THREAD.half * i) / 48;
//       pts.push(new THREE.Vector3(x, yAt(x), zT));
//     }
//     const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.014, 5, false);
//     thread.geometry.dispose();
//     thread.geometry = geo;
//   };

//   /* ---------- the cards, clipped on with pegs ---------- */
//   const cards = projects.map((p, i) => {
//     const pivot = new THREE.Group();
//     parent.add(pivot);
//     box(UNIT.bw, UNIT.bh, 0.04, paperMat, 0, -UNIT.bh / 2, 0, pivot);
//     box(0.075, 0.2, 0.07, pegMat, -0.42, -0.04, 0.04, pivot);
//     box(0.075, 0.2, 0.07, pegMat, 0.42, -0.04, 0.04, pivot);

//     const tx = cardTextures(p, i); // { color, mono } from Postcards' drawCard
//     const mat = new THREE.ShaderMaterial({
//       uniforms: { uMap: { value: tx.color }, uMono: { value: tx.mono }, uReveal: { value: 0 }, uFocus: { value: 0 } },
//       vertexShader: CARD_VS,
//       fragmentShader: CARD_FS,
//     });

//     world.pictureMats.push(mat); // the component fades uReveal on hover
//     const pic = new THREE.Mesh(new THREE.PlaneGeometry(UNIT.pw, UNIT.ph), mat);
//     pic.position.set(0, -UNIT.bh / 2, 0.025);
//     pivot.add(pic);
//     link(pic, p.url);
//     pic.userData.label = `Open ${p.name}`;
//     return { pivot, mat, i, lag: 0 };
//   });

//   /* ---------- previous / next arrows on the railing ---------- */
//   const arrowTex = arrowTexture();
//   const arrows = [-1, 1].map((dir) => {
//     const m = new THREE.Mesh(
//       new THREE.PlaneGeometry(0.5, 0.5),
//       new THREE.MeshBasicMaterial({ map: arrowTex, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide }),
//     );
//     m.scale.x = dir; // flips the arrow for "previous"
//     m.userData.nav = dir;
//     m.userData.label = dir < 0 ? "Previous project" : "Next project";
//     parent.add(m);
//     hits.push(m);
//     return m;
//   });

//   /* ---------- scenery: only switched on while the camera is near ---------- */
//   const scenery = new THREE.Group();
//   scenery.visible = false;
//   parent.add(scenery);

//   // invisible probe that hands us the camera, so BuildWorld/the component need no changes
//   const camPos = new THREE.Vector3();
//   const tmp = new THREE.Vector3();
//   const probe = new THREE.Mesh(
//     new THREE.PlaneGeometry(0.01, 0.01),
//     new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
//   );
//   probe.frustumCulled = false;
//   probe.position.set(0, 1, -3);
//   probe.onBeforeRender = (_r, _s, camera) => camPos.setFromMatrixPosition(camera.matrixWorld);
//   parent.add(probe);

//   const skyGeo = new THREE.PlaneGeometry(1600, 320);
//   skyGeo.translate(0, 100, CAM.z - 160);
//   scenery.add(
//     new THREE.Mesh(skyGeo, new THREE.ShaderMaterial({ vertexShader: PLAIN_VS, fragmentShader: SKY_FS })),
//   );

//   const sun = new THREE.Mesh(
//     new THREE.PlaneGeometry(1, 1),
//     new THREE.MeshBasicMaterial({ map: sunTexture(), transparent: true, alphaTest: 0.02, depthWrite: false }),
//   );
//   scenery.add(sun);

//   LAYERS.forEach((L) => {
//     const t1 = Math.tan(rad(L.top));
//     const t0 = Math.tan(rad(L.bot));
//     const m = new THREE.Mesh(
//       new THREE.PlaneGeometry(L.d * 3.6, L.d * (t1 - t0)),
//       new THREE.MeshBasicMaterial({ map: mountainTexture(L), alphaTest: 0.02 }),
//     );
//     m.position.set(0, CAM.y + (L.d * (t1 + t0)) / 2, CAM.z - L.d);
//     scenery.add(m);
//   });

//   const title = titleMesh();
//   scenery.add(title);

//   /* clouds: a few, each fixed in place. They only rock a little, as if air were passing. */
//   const cloudTexs = [cloudTexture(3), cloudTexture(8), cloudTexture(15)];
//   const clouds = [
//     // phase, screen position (-1 left .. 1 right), elevation (deg), distance, width as share of screen height, min aspect
//     [0.1, -0.74, 16, 42, 0.2, 0],
//     [0.45, 0.8, 21, 48, 0.2, 0],
//     [0.7, -0.3, 11.5, 58, 0.15, 1.2],
//     [0.9, 0.42, 14, 54, 0.15, 1.2],
//   ].map(([ph, u, elev, d, wRel, minA], i) => {
//     const m = new THREE.Mesh(
//       new THREE.PlaneGeometry(1, 0.5),
//       new THREE.MeshBasicMaterial({
//         map: cloudTexs[i % 3],
//         transparent: true,
//         alphaTest: 0.02,
//         depthWrite: false,
//         side: THREE.DoubleSide,
//       }),
//     );
//     scenery.add(m);
//     return { m, ph, u, elev, d, wRel, minA, flip: i % 2 ? -1 : 1, w: 1, x: 0, y: 0 };
//   });

//   /* birds */
//   const birdMats = [0, 1, 2].map(
//     (f) =>
//       new THREE.MeshBasicMaterial({ map: birdTexture(f), transparent: true, alphaTest: 0.02, depthWrite: false }),
//   );
//   const birds = [
//     // phase, elevation, distance, size, direction, seconds to cross
//     [0.0, 22, 24, 1.0, 1, 44],
//     [0.05, 20.5, 25, 0.75, 1, 44],
//     [0.5, 14, 40, 1.0, -1, 60],
//     [0.72, 25, 32, 0.8, -1, 52],
//     [0.3, 10, 46, 0.9, 1, 66],
// ].map(([ph, elev, d, size, dir, T]) => {
//     const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), birdMats[0]);
//     scenery.add(m);
//     return { m, ph, elev, d, size, dir, T, y: 0, span: 1, L: 10 };
//   });

//   /* ---------- responsive layout ---------- */
//   let aspect = window.innerWidth / Math.max(1, window.innerHeight);
//   let tanHalf = Math.tan(rad(55) / 2);
//   let cardScale = 0.8;
//   let sp = 2; // spacing between cards along the line
//   let pxToM = 0.003;

//   const applyLayout = (a) => {
//     aspect = a;
//     const fov = a < 0.8 ? 72 : 55; // same rule as the component's fitCamera
//     tanHalf = Math.tan(rad(fov) / 2);
//     const halfW = (d) => d * tanHalf * a;
//     const heightAt = (d) => 2 * d * tanHalf;
//     const narrow = a < 1;

//     // cards
//     const vis = 2 * halfW(THREAD.dist);
//     const cardW = clamp(vis * (narrow ? 0.52 : 0.23), narrow ? 0.85 : 0.95, 1.4);
//     cardScale = cardW / UNIT.bw;
//     sp = cardW * (narrow ? 1.5 : 1.62);
//     const y0 = THREAD.centerY + (UNIT.bh * cardScale) / 2;
//     sag = clamp(THREAD.endY - y0, 0.12, 0.7);
//     rebuildThread();
//     // 1:1 with the component's drag (it calls scrollBy(-dx * 1.4))
//     pxToM = vis / Math.max(320, window.innerWidth) / 1.4;

//     // arrows sit on the railing, kept inside the screen
//     const dR = CAM.z - railZ;
//     const ax = Math.min(halfW(dR) - 0.5, 2.85);
//     arrows[0].position.set(-ax, 1.33, railZ + 0.12);
//     arrows[1].position.set(ax, 1.33, railZ + 0.12);

//     // title in the sky
//     const td = 48;
//     const share = narrow ? 0.78 : 0.3;
//     title.scale.setScalar((share * 2 * halfW(td)) / title.userData.w);
//     title.position.set(0, CAM.y + td * Math.tan(rad(narrow ? 27 : 25)), CAM.z - td);

//     // sun
//     const sd = 145;
//     const sr = 8;
//     sun.scale.set(sr * 2, sr * 2, 1);
//     sun.position.set(clamp((narrow ? 0.5 : 0.45) * halfW(sd), -60, 60), CAM.y + sd * Math.tan(rad(15)), CAM.z - sd);

//     // clouds and birds, sized as a share of the screen
//     clouds.forEach((c) => {
//       let w = c.wRel * heightAt(c.d);
//       w = Math.min(w, 0.4 * 2 * halfW(c.d));
//       c.w = w;
//       c.m.visible = a >= c.minA;
//       c.m.scale.set(c.flip * w, w, 1);
//       c.y = CAM.y + c.d * Math.tan(rad(c.elev));
//       c.x = c.u * (narrow ? 0.6 : 1) * halfW(c.d);
//       c.m.position.set(c.x, c.y, CAM.z - c.d);
//     });
//     birds.forEach((b) => {
//       b.span = b.size * 0.055 * heightAt(b.d);
//       b.m.scale.set(b.span, b.span, 1);
//       b.y = CAM.y + b.d * Math.tan(rad(b.elev));
//       b.m.position.set(0, b.y, CAM.z - b.d);
//       b.L = halfW(b.d) + b.span;
//     });
//   };
//   world.layoutWork = applyLayout;
//   applyLayout(aspect);

//   /* ---------- carousel API (the component already calls these) ---------- */
//   let offset = 0;
//   let prevOffset = 0;
//   let target = 0;
//   let lastInput = -10;
//   let lastDir = 1;
//   let lastT = 0;
//   const bump = (d) => {
//     target += d;
//     lastInput = lastT;
//     if (d) lastDir = Math.sign(d);
//   };
//   parent.userData.carousel = {
//     scrollBy: (px) => bump(px * pxToM), // drag
//     wheel: (px) => bump(px * 0.0042 * sp), // mouse wheel / trackpad
//     step: (dir) => {
//       target = (Math.round(target / sp) + dir) * sp;
//       lastInput = lastT;
//       lastDir = dir;
//     },
//   };

//   const coarse = !!(window.matchMedia && window.matchMedia("(hover: none)").matches);

//   /* ---------- animation (chained onto the existing update) ---------- */
//   const prevUpdate = world.update;
//   world.update = (t) => {
//     prevUpdate(t);
//     const dt = clamp(t - lastT, 0.001, 0.05);
//     lastT = t;

//     const lp = parent.worldToLocal(tmp.copy(camPos));
//     const near = lp.z < 5 && Math.abs(lp.x) < 6;
//     if (near !== scenery.visible) scenery.visible = near;
//     if (!near) return;

//     /* scroll physics: ease toward the target, snap to a card when idle */
//     if (t - lastInput > 0.9) {
//       const snap = Math.round(target / sp + lastDir * 0.25) * sp;
//       target += (snap - target) * (1 - Math.exp(-dt * 4));
//     }
//     offset += (target - offset) * (1 - Math.exp(-dt * 7));
//     const vel = (offset - prevOffset) / dt;
//     prevOffset = offset;

//     clouds.forEach((c) => {
//       c.m.position.y = c.y + Math.sin(t * 0.3 + c.ph * 7) * 0.005 * c.d;
//       c.m.rotation.z = Math.sin(t * 0.35 + c.ph * 9) * 0.03 + Math.sin(t * 0.13 + c.ph * 4) * 0.012;
//       const breathe = 1 + Math.sin(t * 0.28 + c.ph * 6) * 0.012;
//       c.m.scale.set(c.flip * c.w * breathe, c.w * breathe, 1);
//     });

//     birds.forEach((b) => {
//       b.m.position.x = (mod1(b.ph + t / b.T) * 2 - 1) * b.dir * b.L;
//       b.m.position.y = b.y + Math.sin(t * 1.3 + b.ph * 20) * 0.012 * b.d;
//       b.m.rotation.z = Math.sin(t * 0.8 + b.ph * 13) * 0.12;
//       b.m.material = birdMats[[0, 1, 2, 1][Math.floor(t * 6 + b.ph * 17) % 4]];
//     });

//     /* cards slide along the line and swing when it moves */
//     const total = cards.length * sp;
//     let best = -1;
//     let bestAx = 1e9;
//     const lagTarget = clamp(vel * 0.035, -0.22, 0.22);
//     cards.forEach((c) => {
//       let x = (((c.i * sp - offset) % total) + total) % total;
//       if (x > total / 2) x -= total;
//       const ax = Math.abs(x);
//       if (ax < bestAx) {
//         bestAx = ax;
//         best = c.i;
//       }
//       const edge = 1 - smooth(ax, THREAD.half - 0.7, THREAD.half - 0.15);
//       if (edge < 0.02) {
//         c.pivot.visible = false;
//         c.pivot.scale.setScalar(0.0001); // raycaster ignores .visible, so shrink too
//         return;
//       }
//       c.pivot.visible = true;
//       c.lag += (lagTarget - c.lag) * Math.min(1, dt * 5);
//       const slope = (2 * sag * x) / THREAD.half ** 2;
//       const wind = Math.sin(t * 0.8 + c.i * 1.7) * 0.014 + Math.sin(t * 1.9 + c.i * 0.9) * 0.005;
//       const rev = c.mat.uniforms.uReveal.value;
//       c.pivot.position.set(x, yAt(x), zT);
//       c.pivot.rotation.z = Math.atan(slope) * 0.12 + c.lag + wind;
//       c.pivot.rotation.y = Math.sin(t * 0.6 + c.i * 2.1) * 0.025 + c.lag * 0.3;
//       c.pivot.scale.setScalar(cardScale * (0.35 + 0.65 * Math.sqrt(edge)) * (1 + 0.05 * rev));
//     });

//     /* touch screens have no hover: the card nearest the middle shows its colour */
//     cards.forEach((c) => {
//       const want = coarse && c.i === best && bestAx < sp * 0.55 ? 1 : 0;
//       const u = c.mat.uniforms.uFocus;
//       u.value += (want - u.value) * 0.12;
//     });
//   };
// }