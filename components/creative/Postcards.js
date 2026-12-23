import * as THREE from "three";

/* ------------------------------------------------------------------ */
/*  Work room: one postcard per project.                                */
/*  Each card shows that project's landing page (hero) as a pencil      */
/*  doodle. Hover a card and the same drawing fills with colour.        */
/*  Self-contained: it only needs { parent, zWall, world, link }.       */
/* ------------------------------------------------------------------ */

const INK = "#262626";
const SERIF = '"Instrument Serif", Georgia, serif';
const SANS = '"Inter Tight", Arial, sans-serif';

const CARD_W = 2.45;
const CARD_H = CARD_W * (560 / 800);
const PITCH = 2.85; // distance between card centres
const VIEW_HALF = 3.0; // cards fade and clip at this distance from the middle
const PX_W = 800;
const PX_H = 560;

/* The words on each card come from that site's real landing page. */
const CARDS = [
  {
    name: "Fiable Constructions",
    url: "https://www.fiableconstructions.com/",
    nav: ["Home", "About", "Services", "Projects"],
    headline: ["FIABLE", "CONSTRUCTIONS"],
    sub: "We build strong, reliable spaces designed to last.",
    ctas: ["START PROJECT", "OUR EXPERTISE"],
    art: "building",
    c: { a: "#c8602c", b: "#1c1c1c", soft: "#f3e7d0", mid: "#e9d6b8" },
  },
  {
    name: "KUE AUREX Solutions",
    url: "https://www.kueaurexsolutions.com/",
    nav: ["Home", "About us", "Case studies", "Services"],
    headline: ["We build your digital", "appearance, and", "transform it."],
    sub: "Custom software, web systems and apps.",
    ctas: ["Technical Audit", "Contact us"],
    art: "cube",
    c: { a: "#4b3df0", b: "#f2b8ff", soft: "#ebe8ff", mid: "#cfd2ff" },
  },
  {
    name: "Pacific International",
    url: "https://pacificinternational.vercel.app/",
    nav: ["Home", "Services", "About Us", "Contact Us"],
    headline: ["Not just a Journey,", "but a Story"],
    sub: "Experience the rush of the desert and the beauty of the sea.",
    ctas: ["Story Begins", "Book Now"],
    art: "travel",
    c: { a: "#1f6fb5", b: "#f2c14e", soft: "#e8f1fa", mid: "#cfe3f5" },
  },
  {
    name: "Sage Stack Sol",
    url: "https://sagestacksol.vercel.app/",
    nav: ["Home", "About", "Work", "Contact"],
    headline: ["Sage Stack Sol"],
    sub: "Portfolio",
    ctas: ["View work"],
    art: "stack",
    c: { a: "#4f8a5b", b: "#1f2d24", soft: "#eaf3ec", mid: "#d3e6d6" },
  },
  {
    name: "DigiFloWorx",
    url: "https://digifloworx-theta.vercel.app/",
    nav: ["About", "Services", "Process", "Contact Us"],
    headline: ["We Don't Just Build Brands.", "We Build Growth Systems."],
    sub: "Strategy, creative and technology in one system.",
    ctas: ["Build your growth system"],
    art: "flow",
    c: { a: "#e0457b", b: "#2b2a4c", soft: "#fdeaf1", mid: "#fbd0df" },
  },
  {
    name: "Corp Prints",
    url: "https://corp-prints-c5ce.vercel.app/",
    nav: ["Home", "About Us", "Services", "Store"],
    headline: ["IMPACTFUL"],
    sub: "Printing, signage and structural fabrication, from concept to installation.",
    ctas: ["Get a quote", "Our services"],
    art: "print",
    c: { a: "#0f8b8d", b: "#e8505b", soft: "#e8f6f6", mid: "#cdeaea" },
  },
];

/* To add a project, add an entry like the ones above:
     { name, url, headline: ["Line one", "Line two"], sub: "…", ctas: ["Button"],
       nav: ["Home", "About"], art: "generic", c: { a, b, soft, mid } }
   Only name and url are required. art can be: building, cube, travel,
   stack, flow, print, or generic. */
export const withDefaults = (card) => ({
  nav: ["Home", "About", "Work", "Contact"],
  headline: [card.name],
  sub: "",
  ctas: ["Learn more"],
  art: "generic",
  c: { a: "#4b3df0", b: "#f2c14e", soft: "#eef0ff", mid: "#d6dafc" },
  ...card,
});

export const PROJECT_CARDS = CARDS;

/* ---------- tiny drawing helpers ---------- */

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

function line(g, r, x1, y1, x2, y2, w = 3) {
  g.strokeStyle = INK;
  g.lineWidth = w;
  g.lineCap = "round";
  for (let k = 0; k < 2; k++) {
    const j = () => (r() - 0.5) * 2.4;
    g.beginPath();
    g.moveTo(x1 + j(), y1 + j());
    g.quadraticCurveTo((x1 + x2) / 2 + j() * 2, (y1 + y2) / 2 + j() * 2, x2 + j(), y2 + j());
    g.stroke();
  }
}

function rect(g, r, x, y, w, h, fill, lw = 3) {
  if (fill) {
    g.fillStyle = fill;
    g.fillRect(x, y, w, h);
  }
  line(g, r, x, y, x + w, y, lw);
  line(g, r, x + w, y, x + w, y + h, lw);
  line(g, r, x + w, y + h, x, y + h, lw);
  line(g, r, x, y + h, x, y, lw);
}

function circle(g, x, y, rad, fill, lw = 3) {
  g.beginPath();
  g.arc(x, y, rad, 0, Math.PI * 2);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  g.strokeStyle = INK;
  g.lineWidth = lw;
  g.stroke();
}

function poly(g, pts, fill, lw = 3) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  g.strokeStyle = INK;
  g.lineWidth = lw;
  g.lineJoin = "round";
  g.stroke();
}

function wrapText(g, text, x, y, maxW, lh) {
  const words = text.split(" ");
  let l = "";
  words.forEach((w) => {
    const t = l ? `${l} ${w}` : w;
    if (g.measureText(t).width > maxW && l) {
      g.fillText(l, x, y);
      l = w;
      y += lh;
    } else l = t;
  });
  if (l) {
    g.fillText(l, x, y);
    y += lh;
  }
  return y;
}

/* ---------- one illustration per project ---------- */

function drawArt(g, r, kind, x, y, w, h, c, F) {
  const cx = x + w / 2;
  const base = y + h - 8;

  if (kind === "building") {
    line(g, r, x, base, x + w, base, 4);
    const blocks = [
      [x + 10, 130, 78],
      [x + 96, 185, 92],
      [x + 196, 105, 66],
    ];
    blocks.forEach(([bx, bh, bw], i) => {
      rect(g, r, bx, base - bh, bw, bh, F(i === 1 ? c.a : c.mid, i), 3);
      for (let wy = base - bh + 18; wy < base - 28; wy += 30) {
        for (let wx = bx + 12; wx < bx + bw - 18; wx += 26) rect(g, r, wx, wy, 14, 16, F("#ffffff", 0), 2);
      }
    });
    // crane
    line(g, r, x + 150, base - 185, x + 150, base - 262, 4);
    line(g, r, x + 85, base - 262, x + 250, base - 262, 4);
    line(g, r, x + 150, base - 262, x + 122, base - 236, 2.5);
    line(g, r, x + 232, base - 262, x + 232, base - 222, 2.5);
    rect(g, r, x + 218, base - 222, 28, 20, F(c.b, 2), 2.5);
  }

  if (kind === "cube") {
    const s = 82;
    const ox = cx;
    const oy = y + h * 0.5;
    poly(g, [[ox, oy - s], [ox + s * 0.87, oy - s / 2], [ox, oy], [ox - s * 0.87, oy - s / 2]], F(c.mid, 0));
    poly(g, [[ox - s * 0.87, oy - s / 2], [ox, oy], [ox, oy + s], [ox - s * 0.87, oy + s / 2]], F(c.a, 1));
    poly(g, [[ox + s * 0.87, oy - s / 2], [ox, oy], [ox, oy + s], [ox + s * 0.87, oy + s / 2]], F(c.b, 2));
    g.save();
    g.beginPath();
    g.ellipse(ox, oy + 6, 150, 46, -0.35, 0, Math.PI * 2);
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.setLineDash([12, 10]);
    g.stroke();
    g.restore();
    circle(g, ox + 132, oy - 36, 14, F(c.a, 1), 3);
    circle(g, ox - 138, oy + 52, 10, F(c.b, 2), 3);
    circle(g, ox - 60, y + 24, 8, F(c.mid, 0), 3);
  }

  if (kind === "travel") {
    circle(g, x + w - 70, y + 62, 40, F(c.b, 1), 3);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(g, r, x + w - 70 + Math.cos(a) * 52, y + 62 + Math.sin(a) * 52, x + w - 70 + Math.cos(a) * 66, y + 62 + Math.sin(a) * 66, 3);
    }
    [[x + 20, 70], [x + 60, 120], [x + 100, 90], [x + 138, 150]].forEach(([bx, bh], i) =>
      rect(g, r, bx, base - 74 - bh * 0.5, 30, bh * 0.5 + 74, F(c.mid, i % 2), 2.5)
    );
    g.beginPath();
    g.moveTo(x, base);
    g.bezierCurveTo(x + 70, base - 80, x + 150, base - 20, x + 190, base - 55);
    g.bezierCurveTo(x + 230, base - 90, x + 260, base - 30, x + w, base - 40);
    g.lineTo(x + w, base);
    g.closePath();
    g.fillStyle = F(c.a, 1);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 3.5;
    g.stroke();
    // plane with a dashed trail
    g.save();
    g.setLineDash([10, 9]);
    g.beginPath();
    g.moveTo(x + 10, y + 150);
    g.bezierCurveTo(x + 60, y + 110, x + 110, y + 130, x + 170, y + 78);
    g.strokeStyle = INK;
    g.lineWidth = 2.5;
    g.stroke();
    g.restore();
    poly(g, [[x + 170, y + 78], [x + 210, y + 66], [x + 188, y + 92], [x + 196, y + 108], [x + 174, y + 96]], F("#ffffff", 0), 3);
  }

  if (kind === "stack") {
    const slab = (yy, fill, i) => {
      poly(g, [[cx, yy - 34], [cx + 112, yy], [cx, yy + 34], [cx - 112, yy]], fill);
      poly(g, [[cx - 112, yy], [cx, yy + 34], [cx, yy + 62], [cx - 112, yy + 28]], F(c.b, 2));
      poly(g, [[cx + 112, yy], [cx, yy + 34], [cx, yy + 62], [cx + 112, yy + 28]], F(c.a, 1));
    };
    slab(y + h - 78, F(c.mid, 0));
    slab(y + h - 150, F(c.soft, 0));
    slab(y + h - 222, F(c.mid, 0));
    // a sage leaf on top
    poly(g, [[cx, y + 14], [cx + 40, y + 52], [cx, y + 92], [cx - 40, y + 52]], F(c.a, 1));
    line(g, r, cx, y + 22, cx, y + 92, 2.5);
  }

  if (kind === "flow") {
    const nodes = [
      [x + 30, y + h - 40],
      [x + 108, y + h - 112],
      [x + 190, y + h - 166],
      [x + 262, y + h - 240],
    ];
    [40, 70, 104, 138].forEach((bh, i) => rect(g, r, x + 20 + i * 70, base - bh, 46, bh, F(i % 2 ? c.mid : c.soft, i), 2.5));
    nodes.forEach(([nx, ny], i) => {
      if (i < nodes.length - 1) {
        const [mx, my] = nodes[i + 1];
        line(g, r, nx + 14, ny - 8, mx - 14, my + 10, 3);
        poly(g, [[mx - 14, my + 10], [mx - 32, my + 8], [mx - 20, my + 24]], F(INK, 0), 2);
      }
    });
    nodes.forEach(([nx, ny], i) => circle(g, nx, ny, 22, F(i === 3 ? c.a : i % 2 ? c.b : c.mid, i), 3.5));
    line(g, r, nodes[3][0] - 6, nodes[3][1] - 4, nodes[3][0] + 2, nodes[3][1] + 4, 3);
    line(g, r, nodes[3][0] + 2, nodes[3][1] + 4, nodes[3][0] + 12, nodes[3][1] - 10, 3);
  }

  if (kind === "generic") {
    rect(g, r, x + 20, y + 24, w - 40, h - 48, F(c.mid, 0), 4);
    rect(g, r, x + 40, y + 48, w - 80, 74, F(c.a, 1), 3);
    circle(g, x + 74, y + 85, 20, F("#ffffff", 0), 3);
    [0, 1, 2].forEach((i) => rect(g, r, x + 40 + i * ((w - 100) / 3 + 10), y + 144, (w - 100) / 3, 74, F(c.soft, 0), 3));
    line(g, r, x + 40, y + 238, x + w - 60, y + 238, 3);
  }

  if (kind === "print") {
    line(g, r, x + 20, base, x + w - 20, base, 4);
    // banner on an easel
    line(g, r, x + 60, base, x + 100, y + 130, 4);
    line(g, r, x + w - 60, base, x + w - 100, y + 130, 4);
    rect(g, r, x + 40, y + 30, w - 80, 150, F(c.soft, 0), 4);
    g.fillStyle = INK;
    g.font = `700 40px ${SANS}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("PRINT", cx, y + 82);
    g.fillStyle = F(c.a, 1);
    g.fillRect(x + 66, y + 118, w - 132, 14);
    // CMYK ink drops
    [[F("#00aeef", 0), -90], [F("#ec008c", 1), -30], [F("#fff200", 0), 30], [F("#262626", 2), 90]].forEach(([col, dx]) => {
      poly(g, [[cx + dx, y + h - 86], [cx + dx + 22, y + h - 50], [cx + dx + 14, y + h - 26], [cx + dx - 14, y + h - 26], [cx + dx - 22, y + h - 50]], col, 3);
    });
    // a rolled banner
    rect(g, r, x + 8, y + h - 54, 54, 16, F(c.mid, 0), 3);
    circle(g, x + 8, y + h - 46, 11, F(c.soft, 0), 3);
  }
}

/* ---------- the full postcard, in colour or as a doodle ---------- */

export function drawCard(card, colored, seed) {
  const [cv, g] = makeCanvas(PX_W, PX_H);
  const r = rng(seed);
  const c = card.c;
  const mono = ["#fdfdfb", "#efeeea", "#dcdbd7"];
  const F = (col, i = 0) => (colored ? col : mono[i % 3]);

  g.fillStyle = "#fbfaf6";
  g.fillRect(0, 0, PX_W, PX_H);
  rect(g, r, 8, 8, PX_W - 16, PX_H - 16, null, 4);

  // the hero panel
  const px = 36;
  const py = 36;
  const pw = PX_W - 72;
  const ph = 368;
  rect(g, r, px, py, pw, ph, F(c.soft, 0), 4);

  // nav
  circle(g, px + 34, py + 30, 13, F(c.a, 1), 3);
  g.textBaseline = "middle";
  g.textAlign = "left";
  g.fillStyle = INK;
  g.font = `600 15px ${SANS}`;
  let nx = px + pw - 190;
  [...card.nav].reverse().forEach((n) => {
    const tw = g.measureText(n).width;
    nx -= tw;
    g.fillText(n, nx, py + 30);
    nx -= 24;
  });
  line(g, r, px, py + 58, px + pw, py + 58, 2.5);

  // headline (auto-fit to the left column)
  const colW = 380;
  let fs = card.headline.length > 2 ? 34 : 42;
  g.font = `700 ${fs}px ${SANS}`;
  const widest = () => Math.max(...card.headline.map((t) => g.measureText(t).width));
  while (widest() > colW && fs > 18) {
    fs -= 1;
    g.font = `700 ${fs}px ${SANS}`;
  }
  g.textBaseline = "alphabetic";
  g.fillStyle = INK;
  let ty = py + 118;
  card.headline.forEach((t) => {
    g.fillText(t, px + 34, ty);
    ty += fs * 1.12;
  });

  // sub line
  g.font = `400 17px ${SANS}`;
  g.fillStyle = "#3a3a3a";
  ty = wrapText(g, card.sub, px + 34, ty + 10, colW - 20, 23);

  // buttons
  let bx = px + 34;
  const by = py + ph - 76;
  card.ctas.forEach((t, i) => {
    g.font = `700 14px ${SANS}`;
    const bw = g.measureText(t).width + 40;
    if (bx + bw > px + 34 + colW + 30) return;
    g.beginPath();
    g.roundRect(bx, by, bw, 38, 19);
    g.fillStyle = i === 0 ? F(c.a, 2) : F("#ffffff", 0);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.stroke();
    g.fillStyle = i === 0 && colored ? "#ffffff" : INK;
    g.textBaseline = "middle";
    g.fillText(t, bx + 20, by + 20);
    bx += bw + 14;
  });

  // illustration on the right
  drawArt(g, r, card.art, px + pw - 330, py + 76, 300, 270, c, F);

  // caption under the picture
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  g.fillStyle = INK;
  g.font = `italic 400 24px ${SERIF}`;
  g.fillText("Greetings from", 44, 450);
  g.font = `400 54px ${SERIF}`;
  let nameFs = 54;
  while (g.measureText(card.name).width > 500 && nameFs > 28) {
    nameFs -= 2;
    g.font = `400 ${nameFs}px ${SERIF}`;
  }
  g.fillText(card.name, 44, 508);
  g.font = `600 20px ${SANS}`;
  g.textAlign = "right";
  g.fillText("visit the site", PX_W - 44, 510);
  line(g, r, PX_W - 44 - g.measureText("visit the site").width, 518, PX_W - 44, 518, 2);
  g.textAlign = "left";

  // stamp and postmark, overlapping the picture corner like a real card
  const sx = PX_W - 138;
  const sy = 22;
  g.save();
  g.translate(sx + 44, sy + 54);
  g.rotate(0.05);
  g.fillStyle = "#fbfaf6";
  g.fillRect(-44, -54, 88, 108);
  g.setLineDash([7, 6]);
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.strokeRect(-44, -54, 88, 108);
  g.setLineDash([]);
  g.fillStyle = F(c.a, 1);
  g.fillRect(-34, -44, 68, 88);
  g.strokeRect(-34, -44, 68, 88);
  g.fillStyle = colored ? "#ffffff" : INK;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `400 54px ${SERIF}`;
  g.fillText(card.name[0], 0, 4);
  g.restore();

  g.save();
  g.globalAlpha = 0.7;
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.beginPath();
  g.arc(PX_W - 196, 92, 36, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.arc(PX_W - 196, 92, 28, 0, Math.PI * 2);
  g.lineWidth = 1.6;
  g.stroke();
  g.fillStyle = INK;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `700 13px ${SANS}`;
  g.fillText("HYD", PX_W - 196, 92);
  for (let i = 0; i < 4; i++) {
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(PX_W - 160, 72 + i * 13);
    g.bezierCurveTo(PX_W - 130, 64 + i * 13, PX_W - 110, 82 + i * 13, PX_W - 84, 72 + i * 13);
    g.stroke();
  }
  g.restore();

  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.NoColorSpace; // the shader below writes these values straight to the screen
  t.anisotropy = 8;
  return t;
}

const F2 = (n) => n.toFixed(2); // shader numbers must be written as floats

/* Paper behaviour: the top edge is held by tape, so only the lower part of
   the card moves. It trails behind the motion (uBend), bows toward the
   viewer (uCurl) and flutters a little while it travels. */
const SWAY_VS = `
uniform float uBend;
uniform float uCurl;
uniform float uPhase;
varying vec2 vUv;
vec3 paper(vec3 p, vec2 uv){
  float hang = 1.0 - uv.y;
  p.x += uBend * (hang * hang * 1.4 + hang * 0.2);
  p.z += uCurl * hang * hang;
  p.z += sin(uv.x * 7.0 + uv.y * 3.0 + uPhase) * 0.03 * abs(uBend) * hang;
  p.y -= abs(uBend) * hang * hang * 0.12;
  return p;
}
void main(){
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(paper(position, uv), 1.0);
}`;

const CARD_FS = `
uniform sampler2D uMap;
uniform sampler2D uMono;
uniform float uReveal;
uniform float uCenterX;
uniform float uHalfW;
varying vec2 vUv;
void main(){
  float lx = uCenterX + (vUv.x - 0.5) * uHalfW * 2.0;
  if (abs(lx) > ${F2(VIEW_HALF + 0.05)}) discard;
  float fade = 1.0 - smoothstep(${F2(VIEW_HALF - 0.7)}, ${F2(VIEW_HALF)}, abs(lx));
  vec3 c = texture2D(uMap, vUv).rgb;
  vec3 m = texture2D(uMono, vUv).rgb;
  gl_FragColor = vec4(mix(m, c, uReveal), fade);
}`;

const SHADOW_FS = `
uniform float uAlpha;
void main(){
  gl_FragColor = vec4(0.07, 0.07, 0.07, uAlpha);
}`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

function arrowTexture(dir) {
  const [c, g] = makeCanvas(128, 128);
  const r = rng(dir > 0 ? 4 : 9);
  g.fillStyle = "#fbfaf6";
  g.beginPath();
  g.arc(64, 64, 52, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 6;
  g.stroke();
  line(g, r, 64 - dir * 20, 64, 64 + dir * 20, 64, 7);
  line(g, r, 64 + dir * 20, 64, 64 + dir * 4, 46, 7);
  line(g, r, 64 + dir * 20, 64, 64 + dir * 4, 82, 7);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function tapeTexture() {
  const [c, g] = makeCanvas(300, 96);
  const r = rng(12);
  g.beginPath();
  g.moveTo(8, 6);
  for (let y = 6; y <= 90; y += 12) g.lineTo(8 + ((y / 12) % 2 ? 7 : 0), y);
  g.lineTo(8, 90);
  g.lineTo(292, 90);
  for (let y = 90; y >= 6; y -= 12) g.lineTo(292 - ((y / 12) % 2 ? 7 : 0), y);
  g.lineTo(292, 6);
  g.closePath();
  g.fillStyle = "rgba(222,205,160,0.82)";
  g.fill();
  g.strokeStyle = "rgba(60,50,30,0.35)";
  g.lineWidth = 2;
  g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.35)";
  g.lineWidth = 1.6;
  for (let i = 0; i < 9; i++) {
    const y = 14 + r() * 68;
    g.beginPath();
    g.moveTo(20 + r() * 40, y);
    g.lineTo(120 + r() * 160, y + (r() - 0.5) * 3);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function hintTexture() {
  const [c, g] = makeCanvas(640, 90);
  g.fillStyle = INK;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `italic 400 40px ${SERIF}`;
  g.fillText("scroll or drag to browse", 320, 46);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------- build the six cards on the far wall ---------- */

export function buildPostcards({ parent, zWall, world, link }) {
  const list = CARDS.map(withDefaults);
  const n = list.length;
  const rowY = 2.4;
  const maxScroll = (n - 1) * PITCH;
  const cards = [];
  const tapeTex = tapeTexture();

  list.forEach((card, i) => {
    const group = new THREE.Group();
    group.position.set(i * PITCH, rowY, zWall + 0.06);
    parent.add(group);

    // the bend values are shared by the card and its shadow so they move together
    const sway = { uBend: { value: 0 }, uCurl: { value: 0 }, uPhase: { value: 0 } };

    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(CARD_W, CARD_H, 18, 12),
      new THREE.ShaderMaterial({
        uniforms: { ...sway, uAlpha: { value: 0.1 } },
        vertexShader: SWAY_VS,
        fragmentShader: SHADOW_FS,
        transparent: true,
        depthWrite: false,
      })
    );
    shadow.position.set(0.05, -0.05, -0.02);
    group.add(shadow);

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        ...sway,
        uMap: { value: drawCard(card, true, i * 17 + 3) },
        uMono: { value: drawCard(card, false, i * 17 + 3) },
        uReveal: { value: 0 },
        uCenterX: { value: i * PITCH },
        uHalfW: { value: CARD_W / 2 },
      },
      vertexShader: SWAY_VS,
      fragmentShader: CARD_FS,
      transparent: true,
    });
    world.pictureMats.push(mat);

    const face = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W, CARD_H, 18, 12), mat);
    group.add(face);
    link(face, card.url);
    face.userData.label = `${card.name}, open site`;
    // a card that has slid out of view must not be clickable through the wall
    face.raycast = function (raycaster, intersects) {
      const before = intersects.length;
      THREE.Mesh.prototype.raycast.call(this, raycaster, intersects);
      for (let k = intersects.length - 1; k >= before; k--) {
        const p = parent.worldToLocal(intersects[k].point.clone());
        if (Math.abs(p.x) > VIEW_HALF - 0.1) intersects.splice(k, 1);
      }
    };

    // two strips of tape across the top corners
    const tapes = [-1, 1].map((side) => {
      const t = new THREE.Mesh(
        new THREE.PlaneGeometry(0.52, 0.16),
        new THREE.MeshBasicMaterial({ map: tapeTex, transparent: true, depthWrite: false })
      );
      t.position.set(side * (CARD_W / 2 - 0.1), CARD_H / 2 - 0.06, 0.03);
      t.rotation.z = -side * 0.72 + side * 0.05 * (i % 2 ? 1 : -1);
      group.add(t);
      return t;
    });

    cards.push({ group, mat, shadow, tapes, sway, bend: 0, bendV: 0, z: group.position.z });
  });

  /* controls under the row: arrows, dots and a hint */
  const dotsHalf = ((n - 1) * 0.2) / 2;
  const arrowX = Math.max(0.9, dotsHalf + 0.4);
  const controlY = 0.78;
  const makeArrow = (dir) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.4, 0.4),
      new THREE.MeshBasicMaterial({ map: arrowTexture(dir), transparent: true, alphaTest: 0.02 })
    );
    m.position.set(dir * arrowX, controlY, zWall + 0.08);
    parent.add(m);
    link(m, null);
    m.userData.nav = dir;
    m.userData.label = dir > 0 ? "Next project" : "Previous project";
    return m;
  };
  makeArrow(-1);
  makeArrow(1);

  const dots = [];
  for (let i = 0; i < n; i++) {
    const d = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16), new THREE.MeshBasicMaterial({ color: 0xbdbbb5 }));
    d.position.set(-dotsHalf + i * 0.2, controlY, zWall + 0.08);
    parent.add(d);
    dots.push(d);
  }
  const hint = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 0.253),
    new THREE.MeshBasicMaterial({ map: hintTexture(), transparent: true, alphaTest: 0.02 })
  );
  hint.position.set(0, 0.4, zWall + 0.05);
  parent.add(hint);

  /* scrolling: wheel, drag and arrow keys all end up here */
  let target = 0;
  let pos = 0;
  let lastInput = -10;
  let clock = 0;
  let activeDot = -1;
  let lastPos = 0;
  parent.userData.carousel = {
    scrollBy(px) {
      target = clamp(target + px * 0.006, 0, maxScroll);
      lastInput = clock;
    },
    step(dir) {
      target = clamp(Math.round(target / PITCH) + dir, 0, n - 1) * PITCH;
      lastInput = clock;
    },
  };

  const prev = world.update;
  world.update = (t, dt = 0.016) => {
    prev(t, dt);
    dt = clamp(dt, 0.001, 0.05);
    clock = t;
    // settle on the nearest card shortly after the last scroll
    if (t - lastInput > 0.22) target = clamp(Math.round(target / PITCH), 0, n - 1) * PITCH;
    pos += (target - pos) * (1 - Math.pow(0.0008, dt));
    const vel = (pos - lastPos) / dt; // metres per second the row is travelling
    lastPos = pos;

    cards.forEach((c, i) => {
      // the paper lags behind the motion, overshoots a little, then settles
      const aim = clamp(vel * 0.06, -0.38, 0.38);
      const k = 64 + (i % 3) * 9;
      c.bendV += ((aim - c.bend) * k - c.bendV * 6.5) * dt;
      c.bend += c.bendV * dt;
      c.sway.uBend.value = c.bend;
      c.sway.uCurl.value = clamp(Math.abs(c.bend) * 0.8, 0, 0.25);
      c.sway.uPhase.value = t * 9 + i * 1.7;

      const x = i * PITCH - pos;
      const hov = c.mat.uniforms.uReveal.value;
      const s = (1 - Math.min(1, Math.abs(x) / PITCH) * 0.1) * (1 + 0.04 * hov);
      c.group.position.set(x, rowY, c.z + 0.07 * hov);
      c.group.scale.set(s, s, 1);
      c.mat.uniforms.uCenterX.value = x;
      c.mat.uniforms.uHalfW.value = (CARD_W / 2) * s;
      const fade = 1 - smooth(VIEW_HALF - 0.7, VIEW_HALF, Math.abs(x));
      c.shadow.material.uniforms.uAlpha.value = 0.1 * fade;
      c.tapes.forEach((tp) => (tp.material.opacity = fade));
    });

    const near = clamp(Math.round(pos / PITCH), 0, n - 1);
    if (near !== activeDot) {
      activeDot = near;
      dots.forEach((d, i) => {
        d.material.color.set(i === near ? 0x262626 : 0xbdbbb5);
        d.scale.setScalar(i === near ? 1.35 : 1);
      });
    }
  };
}