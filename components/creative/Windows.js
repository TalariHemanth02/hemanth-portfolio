// import * as THREE from "three";

// /* ------------------------------------------------------------------ */
// /*  Pencil-sketch windows.                                              */
// /*  windowTexture("sky", seed)  for the corridor: curtains, a view of    */
// /*                              hills, trees, clouds and the sun.        */
// /*  windowTexture("room", seed) for the front of the house: curtains,    */
// /*                              a warm lamp, a picture and a potted      */
// /*                              plant on the sill.                       */
// /*                                                                       */
// /*  Each returns a texture for a flat pane. The 3D frame and the cross   */
// /*  bars you already have stay as they are, drawn over the top.          */
// /* ------------------------------------------------------------------ */

// const INK = "#262626";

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

// /* a pencil line: drawn twice with a little wobble */
// function line(g, x1, y1, x2, y2, r, w = 3) {
//   g.strokeStyle = INK;
//   g.lineWidth = w;
//   g.lineCap = "round";
//   for (let k = 0; k < 2; k++) {
//     const j = () => (r() - 0.5) * 2.6;
//     g.beginPath();
//     g.moveTo(x1 + j(), y1 + j());
//     g.quadraticCurveTo((x1 + x2) / 2 + j() * 2, (y1 + y2) / 2 + j() * 2, x2 + j(), y2 + j());
//     g.stroke();
//   }
// }

// function cloud(g, x, y, s, r) {
//   const lumps = [
//     [0, 0, 26],
//     [30, -14, 34],
//     [66, -4, 28],
//     [92, 6, 20],
//     [38, 8, 26],
//   ];
//   g.lineJoin = "round";
//   g.strokeStyle = INK;
//   g.lineWidth = 4;
//   lumps.forEach(([dx, dy, rad]) => {
//     g.beginPath();
//     g.arc(x + dx * s, y + dy * s, rad * s, 0, Math.PI * 2);
//     g.stroke();
//   });
//   g.fillStyle = "#fbfbf8";
//   lumps.forEach(([dx, dy, rad]) => {
//     g.beginPath();
//     g.arc(x + dx * s, y + dy * s, rad * s - 1, 0, Math.PI * 2);
//     g.fill();
//   });
// }

// function tree(g, x, y, s, r) {
//   g.strokeStyle = INK;
//   g.lineWidth = 3;
//   g.lineCap = "round";
//   g.beginPath();
//   g.moveTo(x, y);
//   g.lineTo(x, y - 20 * s);
//   g.stroke();
//   [[0, -34, 20], [-13, -24, 15], [13, -24, 15]].forEach(([dx, dy, rad]) => {
//     g.beginPath();
//     g.arc(x + dx * s, y + dy * s, rad * s, 0, Math.PI * 2);
//     g.stroke();
//   });
//   g.fillStyle = "#dfe8da";
//   [[0, -34, 20], [-13, -24, 15], [13, -24, 15]].forEach(([dx, dy, rad]) => {
//     g.beginPath();
//     g.arc(x + dx * s, y + dy * s, rad * s - 1, 0, Math.PI * 2);
//     g.fill();
//   });
// }

// /* a curtain hanging from the top corner, with soft folds and a tie-back */
// function curtain(g, side, W, H, r, fill) {
//   const w = W * 0.2;
//   const x0 = side < 0 ? 0 : W;
//   const dir = side < 0 ? 1 : -1;
//   g.beginPath();
//   g.moveTo(x0, 0);
//   g.lineTo(x0 + dir * w * 1.1, 0);
//   // the inner edge bows in at the tie-back and flares out below it
//   g.bezierCurveTo(x0 + dir * w * 1.1, H * 0.3, x0 + dir * w * 0.45, H * 0.42, x0 + dir * w * 0.5, H * 0.56);
//   g.bezierCurveTo(x0 + dir * w * 0.6, H * 0.7, x0 + dir * w * 1.15, H * 0.86, x0 + dir * w * 1.05, H);
//   g.lineTo(x0, H);
//   g.closePath();
//   g.fillStyle = fill;
//   g.fill();
//   g.strokeStyle = INK;
//   g.lineWidth = 4;
//   g.lineJoin = "round";
//   g.stroke();
//   // folds
//   g.strokeStyle = "rgba(38,38,38,0.35)";
//   g.lineWidth = 2;
//   for (let i = 1; i <= 3; i++) {
//     const fx = x0 + dir * ((w * 1.1 * i) / 4.2);
//     g.beginPath();
//     g.moveTo(fx + (r() - 0.5) * 4, 4);
//     g.quadraticCurveTo(fx + dir * 6, H * 0.5, fx + (r() - 0.5) * 10, H - 4);
//     g.stroke();
//   }
//   // tie-back band
//   const ty = H * 0.5;
//   g.fillStyle = "#e3d3ad";
//   g.strokeStyle = INK;
//   g.lineWidth = 3;
//   g.beginPath();
//   g.rect(Math.min(x0, x0 + dir * w * 0.7), ty, w * 0.7, 12);
//   g.fill();
//   g.stroke();
// }

// /* glass glare: a few soft diagonal bands and thin pencil strokes */
// function glare(g, W, H, r) {
//   g.save();
//   g.fillStyle = "rgba(255,255,255,0.42)";
//   [
//     [0.18, 0.1],
//     [0.34, 0.06],
//   ].forEach(([p, wd]) => {
//     g.beginPath();
//     g.moveTo(W * p, 0);
//     g.lineTo(W * (p + wd), 0);
//     g.lineTo(W * (p + wd) - H * 0.55, H * 0.7);
//     g.lineTo(W * p - H * 0.55, H * 0.7);
//     g.closePath();
//     g.fill();
//   });
//   g.strokeStyle = "rgba(38,38,38,0.10)";
//   g.lineWidth = 1.5;
//   for (let i = 0; i < 9; i++) {
//     const x = W * (0.12 + i * 0.045);
//     g.beginPath();
//     g.moveTo(x, H * 0.04);
//     g.lineTo(x - H * 0.3, H * 0.4);
//     g.stroke();
//   }
//   g.restore();
// }

// export function windowTexture(kind = "sky", seed = 1) {
//   const room = kind === "room";
//   const W = room ? 600 : 480;
//   const H = room ? 600 : 510;
//   const [c, g] = makeCanvas(W, H);
//   const r = rng(seed * 101 + (room ? 7 : 3));

//   if (!room) {
//     // ---- the view: sky, sun, clouds, hills and trees ----
//     const sky = g.createLinearGradient(0, 0, 0, H);
//     sky.addColorStop(0, "#dbe8f0");
//     sky.addColorStop(0.7, "#eef2f1");
//     sky.addColorStop(1, "#f3f1ea");
//     g.fillStyle = sky;
//     g.fillRect(0, 0, W, H);

//     const sx = 120 + r() * 240;
//     g.beginPath();
//     g.arc(sx, 105 + r() * 30, 34, 0, Math.PI * 2);
//     g.fillStyle = "#f6e7b0";
//     g.fill();
//     g.strokeStyle = INK;
//     g.lineWidth = 3;
//     g.stroke();

//     cloud(g, 40 + r() * 80, 170 + r() * 40, 1.0, r);
//     cloud(g, 250 + r() * 80, 80 + r() * 40, 0.8, r);

//     // two layers of hills
//     [
//       { y: 330, amp: 38, fill: "#e1e8de", seed: 1 },
//       { y: 390, amp: 30, fill: "#d3dccf", seed: 2 },
//     ].forEach((L, li) => {
//       g.beginPath();
//       g.moveTo(0, H);
//       for (let x = 0; x <= W; x += 20) {
//         const y = L.y + Math.sin(x * 0.012 + seed + li * 2) * L.amp + Math.sin(x * 0.031 + li) * 9;
//         g.lineTo(x, y);
//       }
//       g.lineTo(W, H);
//       g.closePath();
//       g.fillStyle = L.fill;
//       g.fill();
//       g.strokeStyle = INK;
//       g.lineWidth = 3.5;
//       g.lineJoin = "round";
//       g.stroke();
//     });
//     tree(g, 110 + r() * 40, 420, 1.1, r);
//     tree(g, 300 + r() * 60, 440, 0.9, r);
//     tree(g, 390, 412, 0.7, r);
//   } else {
//     // ---- the room inside: warm wall, a lamp, a picture, a plant on the sill ----
//     const wall = g.createLinearGradient(0, 0, 0, H);
//     wall.addColorStop(0, "#f2e7cd");
//     wall.addColorStop(1, "#ebddbd");
//     g.fillStyle = wall;
//     g.fillRect(0, 0, W, H);

//     // lamp glow
//     const glow = g.createRadialGradient(W / 2, 150, 10, W / 2, 150, 260);
//     glow.addColorStop(0, "rgba(255,236,170,0.75)");
//     glow.addColorStop(1, "rgba(255,236,170,0)");
//     g.fillStyle = glow;
//     g.fillRect(0, 0, W, H);

//     // hanging lamp
//     line(g, W / 2, 0, W / 2, 96, r, 3);
//     g.beginPath();
//     g.moveTo(W / 2 - 46, 150);
//     g.lineTo(W / 2 - 22, 96);
//     g.lineTo(W / 2 + 22, 96);
//     g.lineTo(W / 2 + 46, 150);
//     g.closePath();
//     g.fillStyle = "#f6e08c";
//     g.fill();
//     g.strokeStyle = INK;
//     g.lineWidth = 4;
//     g.lineJoin = "round";
//     g.stroke();

//     // a picture on the wall
//     g.fillStyle = "#fbfaf4";
//     g.fillRect(396, 190, 90, 110);
//     g.strokeStyle = INK;
//     g.lineWidth = 4;
//     g.strokeRect(396, 190, 90, 110);
//     g.strokeStyle = "rgba(38,38,38,0.55)";
//     g.lineWidth = 2.5;
//     g.beginPath();
//     g.moveTo(408, 280);
//     g.lineTo(436, 236);
//     g.lineTo(456, 262);
//     g.lineTo(470, 244);
//     g.lineTo(474, 280);
//     g.stroke();

//     // sill and a potted plant
//     g.fillStyle = "#e6d9b9";
//     g.fillRect(0, H - 52, W, 52);
//     line(g, 0, H - 52, W, H - 52, r, 4);
//     const px = 150;
//     const py = H - 52;
//     g.beginPath();
//     g.moveTo(px - 30, py - 60);
//     g.lineTo(px + 30, py - 60);
//     g.lineTo(px + 22, py);
//     g.lineTo(px - 22, py);
//     g.closePath();
//     g.fillStyle = "#e4a98b";
//     g.fill();
//     g.strokeStyle = INK;
//     g.lineWidth = 4;
//     g.stroke();
//     for (let i = 0; i < 7; i++) {
//       const a = -Math.PI / 2 + (i - 3) * 0.34;
//       const len = 70 + r() * 36;
//       const ex = px + Math.cos(a) * len;
//       const ey = py - 60 + Math.sin(a) * len;
//       g.beginPath();
//       g.moveTo(px, py - 60);
//       g.quadraticCurveTo(px + Math.cos(a) * len * 0.5 - 12, py - 60 + Math.sin(a) * len * 0.5, ex, ey);
//       g.quadraticCurveTo(px + Math.cos(a) * len * 0.5 + 12, py - 60 + Math.sin(a) * len * 0.5, px, py - 60);
//       g.fillStyle = "#dbe7d2";
//       g.fill();
//       g.strokeStyle = INK;
//       g.lineWidth = 3;
//       g.stroke();
//     }
//   }

//   glare(g, W, H, r);
//   curtain(g, -1, W, H, r, room ? "#e9eef4" : "#f4f1ea");
//   curtain(g, 1, W, H, r, room ? "#e9eef4" : "#f4f1ea");

//   const t = new THREE.CanvasTexture(c);
//   t.colorSpace = THREE.SRGBColorSpace;
//   t.anisotropy = 8;
//   return t;
// }
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/*  Pencil-sketch windows, in greys only, with no scenery.              */
/*  windowTexture("sky", seed)   for the corridor                        */
/*  windowTexture("room", seed)  for the front of the house              */
/*                                                                       */
/*  Plain pale glass with pencil glare and hatching, framed by plain     */
/*  curtains. Each returns a texture for a flat pane. The 3D frame and   */
/*  the cross bars you already have stay as they are, drawn over it.     */
/* ------------------------------------------------------------------ */

const INK = "#262626";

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

/* a pencil line: drawn twice with a little wobble */
function line(g, x1, y1, x2, y2, r, w = 3) {
  g.strokeStyle = INK;
  g.lineWidth = w;
  g.lineCap = "round";
  for (let k = 0; k < 2; k++) {
    const j = () => (r() - 0.5) * 2.6;
    g.beginPath();
    g.moveTo(x1 + j(), y1 + j());
    g.quadraticCurveTo((x1 + x2) / 2 + j() * 2, (y1 + y2) / 2 + j() * 2, x2 + j(), y2 + j());
    g.stroke();
  }
}

/* a curtain hanging from the top corner, with soft folds and a tie-back */
function curtain(g, side, W, H, r, fill) {
  const w = W * 0.2;
  const x0 = side < 0 ? 0 : W;
  const dir = side < 0 ? 1 : -1;
  g.beginPath();
  g.moveTo(x0, 0);
  g.lineTo(x0 + dir * w * 1.1, 0);
  // the inner edge bows in at the tie-back and flares out below it
  g.bezierCurveTo(x0 + dir * w * 1.1, H * 0.3, x0 + dir * w * 0.45, H * 0.42, x0 + dir * w * 0.5, H * 0.56);
  g.bezierCurveTo(x0 + dir * w * 0.6, H * 0.7, x0 + dir * w * 1.15, H * 0.86, x0 + dir * w * 1.05, H);
  g.lineTo(x0, H);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.lineJoin = "round";
  g.stroke();
  // folds
  g.strokeStyle = "rgba(38,38,38,0.35)";
  g.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    const fx = x0 + dir * ((w * 1.1 * i) / 4.2);
    g.beginPath();
    g.moveTo(fx + (r() - 0.5) * 4, 4);
    g.quadraticCurveTo(fx + dir * 6, H * 0.5, fx + (r() - 0.5) * 10, H - 4);
    g.stroke();
  }
  // tie-back band
  const ty = H * 0.5;
  g.fillStyle = "#d9d9d9";
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.beginPath();
  g.rect(Math.min(x0, x0 + dir * w * 0.7), ty, w * 0.7, 12);
  g.fill();
  g.stroke();
}

/* glass glare: a few soft diagonal bands and thin pencil strokes */
function glare(g, W, H, r) {
  g.save();
  g.fillStyle = "rgba(255,255,255,0.42)";
  [
    [0.18, 0.1],
    [0.34, 0.06],
  ].forEach(([p, wd]) => {
    g.beginPath();
    g.moveTo(W * p, 0);
    g.lineTo(W * (p + wd), 0);
    g.lineTo(W * (p + wd) - H * 0.55, H * 0.7);
    g.lineTo(W * p - H * 0.55, H * 0.7);
    g.closePath();
    g.fill();
  });
  g.strokeStyle = "rgba(38,38,38,0.10)";
  g.lineWidth = 1.5;
  for (let i = 0; i < 9; i++) {
    const x = W * (0.12 + i * 0.045);
    g.beginPath();
    g.moveTo(x, H * 0.04);
    g.lineTo(x - H * 0.3, H * 0.4);
    g.stroke();
  }
  g.restore();
}

export function windowTexture(kind = "sky", seed = 1) {
  const room = kind === "room";
  const W = room ? 600 : 480;
  const H = room ? 600 : 510;
  const [c, g] = makeCanvas(W, H);
  const r = rng(seed * 101 + (room ? 7 : 3));

  // pale grey glass, a touch darker toward the bottom
  const glass = g.createLinearGradient(0, 0, 0, H);
  glass.addColorStop(0, "#f6f6f6");
  glass.addColorStop(1, "#e4e4e4");
  g.fillStyle = glass;
  g.fillRect(0, 0, W, H);

  // soft pencil hatching in the lower corner, like shading on glass
  g.strokeStyle = "rgba(38,38,38,0.10)";
  g.lineWidth = 1.4;
  g.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const x = W * 0.12 + i * (W * 0.032);
    const y = H * (0.62 + (i % 5) * 0.012);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - H * 0.16, y + H * 0.22);
    g.stroke();
  }

  glare(g, W, H, r);
  curtain(g, -1, W, H, r, "#f3f3f3");
  curtain(g, 1, W, H, r, "#f3f3f3");

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}