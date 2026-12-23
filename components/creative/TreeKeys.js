import * as THREE from "three";

/* ------------------------------------------------------------------ */
/*  Keyboard keys that spell the name, hanging from the tree.           */
/*  A thin extra branch reaches out from the tree's right limb. Each    */
/*  key hangs from it on a string and swings like a pendulum: gusts     */
/*  push the keys sideways, they swing back, overshoot, and settle.     */
/*                                                                      */
/*  buildTreeKeys({ parent, outline }) returns { update }, but it animates itself.           */
/* ------------------------------------------------------------------ */

const INK = "#262626";
const SANS = '"Inter Tight", Arial, sans-serif';

const NAME = "HEMANTH";
const KEY = 0.4; // keycap size in metres
const DEPTH = 0.13;
const STRINGS = [0.62, 0.92, 0.7, 1.0, 0.66, 0.9, 0.76]; // staggered, like wind chimes

/* The extra branch: a plane drawn like the tree's own limbs. Canvas 600x240
   px on a 3.6 x 1.44 m plane (166.7 px per metre). Its left end sits on the
   tip of the tree's right limb (canvas 860,560 on the 8.8 x 11.2 m tree). */
const TWIG = { x0: -6.1, y0: 7.02, w: 3.6, h: 1.44, ppm: 600 / 3.6 };
const TWIG_PTS = [
  [0, 170],
  [150, 142],
  [300, 124],
  [440, 108],
  [540, 100],
];
const Z = 0.37; // just in front of the tree (z 0.35)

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

function canvasTexture(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/* world position of a point on the branch, given its canvas x */
function twigPoint(px) {
  let i = 0;
  while (i < TWIG_PTS.length - 2 && px > TWIG_PTS[i + 1][0]) i++;
  const [x1, y1] = TWIG_PTS[i];
  const [x2, y2] = TWIG_PTS[i + 1];
  const k = (px - x1) / (x2 - x1);
  const py = y1 + (y2 - y1) * k;
  return { x: TWIG.x0 + px / TWIG.ppm, y: TWIG.y0 + (120 - py) / TWIG.ppm };
}

function twigTexture() {
  const [c, g] = makeCanvas(600, 240);
  g.lineCap = "round";
  g.lineJoin = "round";
  // same two-pass limb as the tree: an ink line, then a paper-coloured fill on top
  const limb = (pts, w0, w1) => {
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < pts.length - 1; i++) {
        const t = i / (pts.length - 1);
        const w = w0 + (w1 - w0) * t;
        g.strokeStyle = pass === 0 ? INK : "#ecebe7";
        g.lineWidth = pass === 0 ? w + 7 : w;
        g.beginPath();
        g.moveTo(pts[i][0], pts[i][1]);
        g.lineTo(pts[i + 1][0], pts[i + 1][1]);
        g.stroke();
      }
    }
  };
  const leaf = (bx, by, ang, len, wid) => {
    const tx = bx + Math.cos(ang) * len;
    const ty = by + Math.sin(ang) * len;
    const nx = -Math.sin(ang) * wid;
    const ny = Math.cos(ang) * wid;
    g.beginPath();
    g.moveTo(bx + nx, by + ny);
    g.quadraticCurveTo((bx + tx) / 2 + nx * 1.6, (by + ty) / 2 + ny * 1.6, tx, ty);
    g.quadraticCurveTo((bx + tx) / 2 - nx * 1.6, (by + ty) / 2 - ny * 1.6, bx - nx, by - ny);
    g.closePath();
    g.fillStyle = "#eeede9";
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.stroke();
  };

  // the leaves go behind the branch, like the tree's foliage
  leaf(290, 86, -0.6, 46, 14);
  leaf(290, 86, -1.4, 40, 12);
  leaf(452, 158, 0.5, 44, 13);
  leaf(452, 158, -0.3, 38, 12);
  leaf(176, 196, 0.8, 42, 13);
  leaf(176, 196, 1.6, 36, 11);
  leaf(540, 100, -0.25, 40, 12);

  limb([[210, 134], [250, 100], [290, 86]], 9, 4);
  limb([[390, 114], [420, 144], [452, 158]], 8, 4);
  limb([[110, 152], [140, 186], [176, 196]], 9, 4);
  limb(TWIG_PTS, 14, 6);
  return canvasTexture(c);
}

/* the front of a keycap: a raised top face with the letter on it */
function keycapTexture(letter) {
  const [c, g] = makeCanvas(256, 256);
  const r = rng(letter.charCodeAt(0) * 7);
  const rrect = (x, y, w, h, rad) => {
    g.beginPath();
    g.roundRect(x, y, w, h, rad);
  };
  const wobble = () => (r() - 0.5) * 3;
  g.lineJoin = "round";
  // body
  rrect(4, 4, 248, 248, 38);
  g.fillStyle = "#e6e4df";
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 7;
  g.stroke();
  // the raised top, drawn twice for a pencil wobble
  rrect(30, 26, 196, 190, 26);
  g.fillStyle = "#f7f6f2";
  g.fill();
  g.lineWidth = 4;
  g.stroke();
  g.save();
  g.translate(wobble() * 0.4, wobble() * 0.4);
  g.lineWidth = 2;
  g.globalAlpha = 0.5;
  rrect(31, 27, 195, 189, 26);
  g.stroke();
  g.restore();
  // a little shading under the top face
  g.strokeStyle = "rgba(38,38,38,0.25)";
  g.lineWidth = 2;
  g.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.moveTo(52 + i * 24, 238);
    g.lineTo(64 + i * 24, 224);
    g.stroke();
  }
  // the letter
  g.fillStyle = INK;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `700 124px ${SANS}`;
  g.fillText(letter, 128, 124);
  return canvasTexture(c);
}

export function buildTreeKeys({ parent, outline }) {
  /* the extra branch */
  const twig = new THREE.Mesh(
    new THREE.PlaneGeometry(TWIG.w, TWIG.h),
    new THREE.MeshBasicMaterial({ map: twigTexture(), transparent: true, alphaTest: 0.02 }),
  );
  twig.position.set(TWIG.x0 + TWIG.w / 2, TWIG.y0, Z);
  parent.add(twig);

  /* the keys */
  const sideMat = new THREE.MeshBasicMaterial({ color: 0xcfcdc7 });
  const stringMat = new THREE.MeshBasicMaterial({ color: 0x2a2a2a });
  const faces = {};
  const letters = [...NAME];
  const first = 60;
  const step = 75; // canvas px between strings (about 0.45 m)

  const keys = letters.map((ch, i) => {
    if (!faces[ch]) {
      faces[ch] = new THREE.MeshBasicMaterial({ map: keycapTexture(ch) });
    }
    const anchor = twigPoint(first + i * step);
    const L = STRINGS[i % STRINGS.length];

    // pivot at the branch: the string and key swing from here
    const pivot = new THREE.Group();
    pivot.position.set(anchor.x, anchor.y, Z + 0.05 + (i % 2) * 0.12);
    parent.add(pivot);

    const string = new THREE.Mesh(new THREE.BoxGeometry(0.012, L, 0.012), stringMat);
    string.position.y = -L / 2;
    pivot.add(string);

    // the key hangs from the end of the string and can lag behind it a little
    const hang = new THREE.Group();
    hang.position.y = -L;
    pivot.add(hang);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(KEY, KEY, DEPTH), [
      sideMat,
      sideMat,
      sideMat,
      sideMat,
      faces[ch],
      sideMat,
    ]);
    cap.position.y = -KEY / 2 - 0.01;
    hang.add(cap);
    outline(cap);

    return { i, L, x: anchor.x, pivot, hang, a: 0, v: 0 };
  });

  /* wind: slow gusts, a quicker flutter, and a gust front that sweeps along the keys */
  const wind = (t, x) => {
    const gust = 0.5 + 0.5 * Math.sin(t * 0.43) * Math.sin(t * 0.17 + 1.0);
    const flutter = Math.sin(t * 1.7 + x * 0.9) * 0.35 + Math.sin(t * 2.9 + x * 1.6) * 0.15;
    return (0.25 + 0.75 * gust) * (0.9 + flutter * 0.6);
  };

  let lastT = 0;
  const steps = (t) => {
    const dt = Math.min(0.05, Math.max(0.001, t - lastT));
    lastT = t;
    keys.forEach((k) => {
      // a pendulum pushed by the wind: it swings, overshoots, and settles
      const target = (wind(t, k.x) - 0.2) * 0.34; // leans downwind in gusts, drifts back in lulls
      const w2 = 9.81 / (k.L + 0.2);
      k.v += (-w2 * (k.a - target) - 1.1 * k.v) * dt;
      k.a += k.v * dt;
      k.pivot.rotation.z = k.a;
      k.pivot.rotation.y = Math.sin(t * 0.9 + k.i * 1.3) * 0.18 * (0.3 + wind(t, k.x));
      k.hang.rotation.z = -k.v * 0.1; // the key trails the string a touch
    });
  };

  // Drives itself: the branch calls this every time it is drawn, so the keys move
  // whether or not anything calls update(). (It pauses while you are indoors.)
  twig.onBeforeRender = () => steps(performance.now() / 1000);

  return { update: () => {} }; // kept so older code that calls it still works
}