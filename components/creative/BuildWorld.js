import * as THREE from "three";
import { gsap } from "gsap";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { buildBalcony } from "./BalconyWork";
import { PROJECT_CARDS, withDefaults, drawCard } from "./Postcards";
import { buildPhotoFrames } from "./PhotoFrames";
import { buildNightContact } from "./BalconyContact";
import { buildVenomWall } from "./VenomWall";
import { buildTreeKeys } from "./TreeKeys";
import { windowTexture } from "./Windows";
import { buildEntrance } from "./Entrance";
/* ------------------------------------------------------------------ */
/*  Layout constants shared with the React component                    */
/* ------------------------------------------------------------------ */

export const START_Z = -2;
export const END_Z = -36;

export const DOORS = [
  { id: "about", label: "About", side: -1, z: -9, color: 0x2f7c7a },
  { id: "skills", label: "Skills", side: 1, z: -17, color: 0xd9a441 },
  { id: "work", label: "Work", side: -1, z: -25, color: 0xc2553b },
  { id: "contact", label: "Contact", side: 1, z: -33, color: 0x3b5fc2 },
];

export const FRAMES = [
  {
    name: "Fiable Constructions",
    url: "https://www.fiableconstructions.com/",
    palette: ["#c8602c", "#1c1c1c", "#e9d6b8", "#f3e7d0"],
  },
  {
    name: "KUE AUREX Solutions",
    url: "https://www.kueaurexsolutions.com/",
    palette: ["#4b3df0", "#f2b8ff", "#cfd2ff", "#ebe8ff"],
  },
  {
    name: "Pacific International",
    url: "https://pacificinternational.vercel.app/",
    palette: ["#1f6fb5", "#f2c14e", "#cfe3f5", "#e8f1fa"],
  },
  {
    name: "Sage Stack Sol",
    url: "https://sagestacksol.vercel.app/",
    palette: ["#4f8a5b", "#1f2d24", "#d3e6d6", "#eaf3ec"],
  },
  {
    name: "DigiFloWorx",
    url: "https://digifloworx-theta.vercel.app/",
    palette: ["#e0457b", "#2b2a4c", "#fbd0df", "#fdeaf1"],
  },
  {
    name: "Corp Prints",
    url: "https://corp-prints-c5ce.vercel.app/",
    palette: ["#0f8b8d", "#e8505b", "#cdeaea", "#e8f6f6"],
  },
];

export const LINKS = [
  {
    label: "Email",
    sub: "hemanthdevelops@gmail.com",
    url: "mailto:hemanthdevelops@gmail.com",
    color: "#cfe3f5",
  },
  {
    label: "LinkedIn",
    sub: "Talari Hemanth",
    url: "https://www.linkedin.com/in/talari-hemanth-392b54266/",
    color: "#f6d9c4",
  },
  {
    label: "GitHub",
    sub: "TalariHemanth02",
    url: "https://github.com/TalariHemanth02",
    color: "#d8ead6",
  },
  {
    label: "Resume",
    sub: "Download as PDF",
    url: "/Hemanth_Talari_Resume.pdf",
    color: "#efe3b8",
  },
  {
    label: "Instagram",
    sub: "heyy.manth",
    url: "https://www.instagram.com/heyy.manth/",
    color: "#f6c4d4",
  },
];

export const progressForDoor = (i) =>
  (DOORS[i].z - START_Z) / (END_Z - START_Z);

const ROOM_W = 6.4;
const ROOM_D = 7.2;
const ROOM_H = 4.4;
const PAPER = [0.965, 0.962, 0.95];

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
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

function canvasTexture(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function srgbVec(hex) {
  const c = new THREE.Color(hex);
  const o = {};
  c.getRGB(o, THREE.SRGBColorSpace);
  return new THREE.Vector3(o.r, o.g, o.b);
}

/* ------------------------------------------------------------------ */
/*  Shaders: flat paper with two calm shade steps. Colour fills in      */
/*  near the camera or on hover. Nothing here changes over time.        */
/* ------------------------------------------------------------------ */

const SURFACE_VS = `
varying vec3 vN;
varying vec3 vW;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vW = wp.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const SURFACE_FS = `
uniform vec3 uColor;
uniform float uReveal;
uniform float uTone;
uniform float uProx;
uniform sampler2D uHatch1;
uniform sampler2D uHatch2;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec3 vN;
varying vec3 vW;
void main(){
  vec3 n = normalize(vN);
  float lit = dot(n, normalize(vec3(0.45, 0.85, 0.55))) * 0.5 + 0.5;
  vec3 w = pow(abs(n), vec3(4.0));
  w /= (w.x + w.y + w.z);
  vec3 p = vW / 1.6;
  float h1 = texture2D(uHatch1, p.zy).r * w.x + texture2D(uHatch1, p.xz).r * w.y + texture2D(uHatch1, p.xy).r * w.z;
  float h2 = texture2D(uHatch2, p.zy).r * w.x + texture2D(uHatch2, p.xz).r * w.y + texture2D(uHatch2, p.xy).r * w.z;
  float g = clamp((0.72 - lit) * 1.25, 0.0, 1.0);
  float a1 = smoothstep(0.20, 0.70, g);
  float a2 = smoothstep(0.72, 1.0, g) * 0.6;
  float ink = clamp(h1 * a1 + h2 * a2, 0.0, 1.0);
  vec3 paper = vec3(${PAPER[0]}, ${PAPER[1]}, ${PAPER[2]});
  vec3 mono = paper * uTone * (1.0 - ink * 0.55);
  vec3 colored = uColor * (1.0 - ink * 0.3) * (0.88 + 0.12 * step(0.5, lit));
  float dist = distance(vW, cameraPosition);
  float prox = (1.0 - smoothstep(3.0, 9.0, dist)) * uProx;
  float reveal = clamp(max(uReveal, prox), 0.0, 1.0);
  vec3 col = mix(mono, colored, reveal);
  float f = smoothstep(uFogNear, uFogFar, dist);
  gl_FragColor = vec4(mix(col, uFogColor, f), 1.0);
}`;

const PICTURE_VS = `
varying vec2 vUv;
varying vec3 vW;
void main(){
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vW = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const PICTURE_FS = `
uniform sampler2D uMap;
uniform float uReveal;
uniform float uProx;
varying vec2 vUv;
varying vec3 vW;
void main(){
  vec3 tex = texture2D(uMap, vUv).rgb;
  float g = dot(tex, vec3(0.299, 0.587, 0.114));
  vec3 paper = vec3(${PAPER[0]}, ${PAPER[1]}, ${PAPER[2]});
  vec3 mono = mix(vec3(0.1), paper, smoothstep(0.08, 0.9, g));
  float dist = distance(vW, cameraPosition);
  float prox = (1.0 - smoothstep(3.0, 9.0, dist)) * uProx;
  float reveal = clamp(max(uReveal, prox), 0.0, 1.0);
  gl_FragColor = vec4(mix(mono, tex, reveal), 1.0);
}`;

const CHAR_VS = `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const CHAR_FS = `
uniform sampler2D uMap;
varying vec2 vUv;
void main(){
  vec4 tex = texture2D(uMap, vUv);
  if (tex.a < 0.04) discard;
  gl_FragColor = vec4(tex.rgb * vec3(0.965, 0.962, 0.95), tex.a);
}`;

/* ------------------------------------------------------------------ */
/*  Canvas drawings                                                     */
/* ------------------------------------------------------------------ */

const SERIF = '"Instrument Serif", Georgia, serif';
const SANS = '"Inter Tight", Arial, sans-serif';

function wrap(g, text, x, y, maxW, lh) {
  const words = text.split(" ");
  let line = "";
  words.forEach((w) => {
    const test = line ? `${line} ${w}` : w;
    if (g.measureText(test).width > maxW && line) {
      g.fillText(line, x, y);
      line = w;
      y += lh;
    } else {
      line = test;
    }
  });
  if (line) {
    g.fillText(line, x, y);
    y += lh;
  }
  return y;
}

function signTexture(text, sub) {
  const [c, g] = makeCanvas(512, 160);
  const r = rng(text.length * 13 + 5);
  const label = sub ? text : `${text}.`;
  const shape = [
    [64, 14],
    [492, 14],
    [492, 142],
    [64, 142],
    [16, 78],
  ];
  const path = (dx = 0, dy = 0) => {
    g.beginPath();
    shape.forEach(([x, y], i) =>
      i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy),
    );
    g.closePath();
  };
  // soft shadow, then the paper
  path(7, 8);
  g.fillStyle = "rgba(20,20,20,0.13)";
  g.fill();
  path();
  g.fillStyle = "#f7f6f2";
  g.fill();
  // pencil outline, drawn twice with a wobble
  for (let k = 0; k < shape.length; k++) {
    const [x1, y1] = shape[k];
    const [x2, y2] = shape[(k + 1) % shape.length];
    jitterLine(g, x1, y1, x2, y2, r, 3.5);
  }
  // punched hole and a loop of string
  g.beginPath();
  g.arc(60, 78, 11, 0, Math.PI * 2);
  g.fillStyle = "#e6e4df";
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.stroke();
  g.lineCap = "round";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(60, 78);
  g.bezierCurveTo(34, 60, 18, 36, 26, 4);
  g.stroke();
  // the words, fitted to the space right of the hole
  g.fillStyle = INK;
  g.textAlign = "left";
  g.textBaseline = "middle";
  const maxW = 366;
  let em = sub ? 64 : 84;
  g.font = `400 ${em}px ${SERIF}`;
  while (g.measureText(label).width > maxW && em > 24) {
    em -= 2;
    g.font = `400 ${em}px ${SERIF}`;
  }
  g.fillText(label, 100, sub ? 62 : 80);
  if (sub) {
    let sm = 28;
    g.font = `500 ${sm}px ${SANS}`;
    while (g.measureText(sub).width > maxW && sm > 14) {
      sm -= 1;
      g.font = `500 ${sm}px ${SANS}`;
    }
    g.fillText(sub, 100, 114);
  }
  return canvasTexture(c);
}
function rugTexture() {
  const [c, g] = makeCanvas(256, 512);
  g.fillStyle = "#f6f5f1";
  g.fillRect(0, 0, 256, 512);
  g.strokeStyle = "#1a1a1a";
  g.lineWidth = 6;
  g.strokeRect(10, -6, 236, 530);
  g.lineWidth = 3;
  g.strokeRect(26, -6, 204, 530);
  const t = canvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function frameTexture(name, p) {
  const [c, g] = makeCanvas(600, 440);
  const rr = rng(name.length * 31);
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, 600, 440);
  const rect = (x, y, w, h, fill) => {
    if (fill) {
      g.fillStyle = fill;
      g.fillRect(x, y, w, h);
    }
    g.strokeStyle = "#161616";
    g.lineWidth = 4;
    for (let k = 0; k < 2; k++) {
      g.strokeRect(
        x + (rr() - 0.5) * 4,
        y + (rr() - 0.5) * 4,
        w + (rr() - 0.5) * 4,
        h + (rr() - 0.5) * 4,
      );
    }
  };
  rect(2, 2, 596, 34, p[2]);
  [18, 40, 62].forEach((x) => {
    g.beginPath();
    g.arc(x, 19, 6, 0, Math.PI * 2);
    g.fillStyle = "#ffffff";
    g.fill();
    g.stroke();
  });
  g.beginPath();
  g.arc(44, 74, 14, 0, Math.PI * 2);
  g.fillStyle = p[0];
  g.fill();
  g.stroke();
  [380, 440, 500].forEach((x) => {
    g.fillStyle = "#161616";
    g.fillRect(x, 70, 44, 6);
  });
  rect(30, 106, 540, 150, p[0]);
  g.fillStyle = "#ffffff";
  g.fillRect(60, 140, 280, 18);
  g.fillRect(60, 170, 200, 18);
  rect(60, 208, 104, 30, p[1]);
  [30, 215, 400].forEach((x) => {
    rect(x, 280, 170, 96, p[3]);
    g.fillStyle = p[0];
    g.fillRect(x + 14, 296, 60, 10);
    g.fillStyle = "#161616";
    g.fillRect(x + 14, 322, 130, 6);
    g.fillRect(x + 14, 340, 100, 6);
  });
  g.fillStyle = "#161616";
  g.font = `400 32px ${SERIF}`;
  g.textAlign = "left";
  g.fillText(name, 30, 418);
  return canvasTexture(c);
}

function plaqueTexture(label, sub, color) {
  const [c, g] = makeCanvas(640, 200);
  g.fillStyle = color;
  g.fillRect(0, 0, 640, 200);
  g.strokeStyle = "#161616";
  g.lineWidth = 8;
  g.strokeRect(6, 6, 628, 188);
  g.fillStyle = "#161616";
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  g.font = `400 80px ${SERIF}`;
  g.fillText(label, 40, 105);
  g.font = `500 32px ${SANS}`;
  g.fillText(sub, 40, 156);
  return canvasTexture(c);
}

/* A transparent plane that holds drawn text, sized in metres. */
function textPlane(w, h, draw) {
  const px = 320;
  const [c, g] = makeCanvas(Math.round(w * px), Math.round(h * px));
  g.fillStyle = "#141414";
  g.textBaseline = "alphabetic";
  draw(g, px);
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: canvasTexture(c), transparent: true }),
  );
}

/* Pencil stroke masks. Mip-mapped, so strokes soften into tone at a
   distance instead of shimmering. */
function hatchTexture(angleDeg, seed, count) {
  const S = 512;
  const [c, g] = makeCanvas(S, S);
  g.fillStyle = "#000000";
  g.fillRect(0, 0, S, S);
  g.lineCap = "round";
  const r = rng(seed);
  const ang = (angleDeg * Math.PI) / 180;
  const dx = Math.cos(ang);
  const dy = Math.sin(ang);
  for (let i = 0; i < count; i++) {
    const len = 90 + r() * 260;
    const x = r() * S;
    const y = r() * S;
    const bend = (r() - 0.5) * 14;
    g.lineWidth = 1 + r() * 1.5;
    g.strokeStyle = `rgba(255,255,255,${0.35 + r() * 0.6})`;
    for (const ox of [-S, 0, S]) {
      for (const oy of [-S, 0, S]) {
        g.beginPath();
        g.moveTo(x + ox, y + oy);
        g.quadraticCurveTo(
          x + ox + dx * len * 0.5 - dy * bend,
          y + oy + dy * len * 0.5 + dx * bend,
          x + ox + dx * len,
          y + oy + dy * len,
        );
        g.stroke();
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

function bugTexture(mode) {
  const [c, g] = makeCanvas(256, 256);
  g.lineCap = "round";
  g.lineJoin = "round";
  const cx = 128;
  const cy = 142;
  const dead = mode === "dead";
  const tips =
    mode === "a"
      ? [-30, 4, 36]
      : mode === "b"
        ? [-38, -6, 28]
        : [-26, -26, -26];
  g.strokeStyle = INK;
  g.lineWidth = 7;
  [-1, 1].forEach((d) => {
    [-34, 0, 34].forEach((by, i) => {
      g.beginPath();
      g.moveTo(cx + d * 34, cy + by);
      g.lineTo(
        cx + d * (dead ? 56 : 66),
        cy + by + (dead ? -14 : tips[i] * 0.5),
      );
      g.lineTo(cx + d * (dead ? 44 : 90), cy + by + (dead ? -52 : tips[i]));
      g.stroke();
    });
  });
  g.beginPath();
  g.ellipse(cx, cy, 48, 64, 0, 0, Math.PI * 2);
  g.fillStyle = dead ? "#c9c7c2" : "#d9534f";
  g.fill();
  g.lineWidth = 6;
  g.stroke();
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(cx, cy - 62);
  g.lineTo(cx, cy + 64);
  g.stroke();
  g.fillStyle = INK;
  [
    [-22, -14],
    [22, -8],
    [-20, 28],
    [20, 34],
  ].forEach(([x, y]) => {
    g.beginPath();
    g.arc(cx + x, cy + y, 9, 0, Math.PI * 2);
    g.fill();
  });
  g.beginPath();
  g.arc(cx, cy - 74, 27, 0, Math.PI * 2);
  g.fillStyle = "#2b2b2b";
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.stroke();
  if (dead) {
    g.strokeStyle = "#ffffff";
    g.lineWidth = 5;
    [-9, 9].forEach((x) => {
      g.beginPath();
      g.moveTo(cx + x - 6, cy - 80);
      g.lineTo(cx + x + 6, cy - 68);
      g.moveTo(cx + x + 6, cy - 80);
      g.lineTo(cx + x - 6, cy - 68);
      g.stroke();
    });
  } else {
    g.strokeStyle = INK;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(cx - 10, cy - 96);
    g.quadraticCurveTo(cx - 22, cy - 118, cx - 38, cy - 120);
    g.moveTo(cx + 10, cy - 96);
    g.quadraticCurveTo(cx + 22, cy - 118, cx + 38, cy - 120);
    g.stroke();
  }
  return canvasTexture(c);
}

function canTexture() {
  const [c, g] = makeCanvas(220, 340);
  const r = rng(17);
  g.lineCap = "round";
  g.lineJoin = "round";
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.beginPath();
  g.roundRect(50, 110, 120, 215, 16);
  g.fillStyle = "#f1f0ec";
  g.fill();
  g.stroke();
  g.fillStyle = "#3b5fc2";
  g.fillRect(52, 170, 116, 80);
  jitterLine(g, 52, 170, 168, 170, r, 4);
  jitterLine(g, 52, 250, 168, 250, r, 4);
  g.fillStyle = "#ffffff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `700 30px ${SANS}`;
  g.fillText("NO", 110, 194);
  g.fillText("BUGS", 110, 228);
  g.beginPath();
  g.roundRect(72, 66, 76, 48, 8);
  g.fillStyle = "#e4e2dd";
  g.fill();
  g.strokeStyle = INK;
  g.stroke();
  sketchRect(g, 98, 28, 24, 40, r, "#d8d6d1", 4);
  g.beginPath();
  g.arc(110, 28, 7, 0, Math.PI * 2);
  g.fillStyle = INK;
  g.fill();
  jitterLine(g, 70, 130, 70, 300, r, 2);
  return canvasTexture(c);
}

function puffTexture() {
  const [c, g] = makeCanvas(160, 160);
  scallop(g, 80, 80, 48, 42, 10, "#f2f1ed");
  return canvasTexture(c);
}


function drawStamp(g, n) {
  g.clearRect(0, 0, 560, 300);
  const r = rng(n + 5);

  // paper background, same as --paper in your CSS
  g.fillStyle = "#f6f5f2";
  g.beginPath();
  g.roundRect(24, 24, 512, 252, 26);
  g.fill();

  g.strokeStyle = "#c2553b";
  g.fillStyle = "#c2553b";
  g.lineCap = "round";
  g.lineWidth = 11;
  for (let k = 0; k < 2; k++) {
    g.beginPath();
    g.roundRect(24 + (r() - 0.5) * 4, 24 + (r() - 0.5) * 4, 512, 252, 26);
    g.stroke();
    g.lineWidth = 4;
  }
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.font = `700 92px ${SANS}`;
  g.fillText("NO BUGS", 280, 166);
  g.font = `600 36px ${SANS}`;
  g.fillText(`Bugs sprayed: ${n}`, 280, 232);
}
/* ------------------------------------------------------------------ */
/*  Hand-drawn outlines: slight wobble and overshoot, drawn once        */
/* ------------------------------------------------------------------ */

function doodleSegments(pos, rand, ampMul = 1) {
  const out = [];
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const d = new THREE.Vector3();
  for (let i = 0; i < pos.length; i += 6) {
    a.set(pos[i], pos[i + 1], pos[i + 2]);
    b.set(pos[i + 3], pos[i + 4], pos[i + 5]);
    d.subVectors(b, a);
    const len = d.length();
    if (len < 1e-4) continue;
    d.divideScalar(len);
    const over = Math.min(0.05, len * 0.025);
    const p0 = a.clone().addScaledVector(d, -over);
    const p1 = b.clone().addScaledVector(d, over);
    const segs = Math.max(1, Math.min(8, Math.round(len / 0.8)));
    const amp = Math.min(0.02, 0.004 + len * 0.002) * ampMul;
    let prev = p0;
    for (let s = 1; s <= segs; s++) {
      const p = p0.clone().lerp(p1, s / segs);
      if (s < segs) {
        p.x += (rand() - 0.5) * amp * 2;
        p.y += (rand() - 0.5) * amp * 2;
        p.z += (rand() - 0.5) * amp * 2;
      }
      out.push(prev.x, prev.y, prev.z, p.x, p.y, p.z);
      prev = p;
    }
  }
  return out;
}

/* ------------------------------------------------------------------ */
/*  Pencil drawings for the entrance                                    */
/* ------------------------------------------------------------------ */

const INK = "#262626";

function jitterLine(g, x1, y1, x2, y2, r, w = 3) {
  g.strokeStyle = INK;
  g.lineWidth = w;
  g.lineCap = "round";
  for (let k = 0; k < 2; k++) {
    const j = () => (r() - 0.5) * 3;
    g.beginPath();
    g.moveTo(x1 + j(), y1 + j());
    g.quadraticCurveTo(
      (x1 + x2) / 2 + j() * 2,
      (y1 + y2) / 2 + j() * 2,
      x2 + j(),
      y2 + j(),
    );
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

function scallop(g, cx, cy, rx, ry, n, fill) {
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    const am = (a0 + a1) / 2;
    const p0 = [cx + rx * Math.cos(a0), cy + ry * Math.sin(a0)];
    const p1 = [cx + rx * Math.cos(a1), cy + ry * Math.sin(a1)];
    const c = [cx + rx * 1.24 * Math.cos(am), cy + ry * 1.24 * Math.sin(am)];
    if (i === 0) g.moveTo(p0[0], p0[1]);
    g.quadraticCurveTo(c[0], c[1], p1[0], p1[1]);
  }
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.stroke();
}

function sticker(
  g,
  cx,
  cy,
  size,
  kind,
  fill,
  label,
  rot,
  textColor = "#141414",
) {
  g.save();
  g.translate(cx, cy);
  g.rotate((rot * Math.PI) / 180);
  const path = () => {
    g.beginPath();
    if (kind === "circle") g.arc(0, 0, size / 2, 0, Math.PI * 2);
    else if (kind === "hex") {
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i + Math.PI / 6;
        const x = (size / 2) * Math.cos(a);
        const y = (size / 2) * Math.sin(a);
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.closePath();
    } else if (kind === "shield") {
      g.moveTo(-size / 2, -size / 2);
      g.lineTo(size / 2, -size / 2);
      g.lineTo(size / 2, size * 0.1);
      g.quadraticCurveTo(size / 2, size * 0.42, 0, size / 2);
      g.quadraticCurveTo(-size / 2, size * 0.42, -size / 2, size * 0.1);
      g.closePath();
    } else if (kind === "pill") {
      const w = size * 1.7;
      const h = size * 0.62;
      g.roundRect(-w / 2, -h / 2, w, h, h / 2);
    } else if (kind === "tri") {
      g.moveTo(0, -size / 2);
      g.lineTo(size / 2, size / 2);
      g.lineTo(-size / 2, size / 2);
      g.closePath();
    } else {
      const w = size * 1.5;
      const h = size * 0.7;
      g.roundRect(-w / 2, -h / 2, w, h, 10);
    }
  };
  path();
  g.lineJoin = "round";
  g.strokeStyle = "#ffffff";
  g.lineWidth = 16;
  g.stroke();
  path();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.stroke();
  g.fillStyle = textColor;
  g.textAlign = "center";
  g.textBaseline = "middle";
  const k =
    kind === "circle"
      ? label.length <= 2
        ? 0.34
        : 0.21
      : kind === "hex"
        ? 0.17
        : kind === "tri"
          ? 0.14
          : kind === "shield"
            ? 0.24
            : 0.27;
  g.font = `700 ${Math.round(size * k)}px ${SANS}`;
  g.fillText(label, 0, kind === "tri" ? size * 0.14 : 0);
  g.restore();
}

function groundTexture() {
  const [c, g] = makeCanvas(512, 512);
  const r = rng(5);
  g.fillStyle = "#eeede9";
  g.fillRect(0, 0, 512, 512);
  g.lineCap = "round";
  for (let i = 0; i < 380; i++) {
    const x = r() * 512;
    const y = r() * 512;
    const len = 8 + r() * 26;
    const a = -0.5 + r() * 0.35;
    g.strokeStyle = `rgba(60,60,55,${0.12 + r() * 0.2})`;
    g.lineWidth = 1.2 + r() * 1.2;
    for (const ox of [-512, 0, 512]) {
      for (const oy of [-512, 0, 512]) {
        g.beginPath();
        g.moveTo(x + ox, y + oy);
        g.lineTo(x + ox + Math.cos(a) * len, y + oy + Math.sin(a) * len);
        g.stroke();
      }
    }
  }
  const t = canvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function pathTexture() {
  const [c, g] = makeCanvas(512, 1700);
  const r = rng(31);
  let y = 20;
  let rowIdx = 0;
  while (y < 1680) {
    const h = 170 + r() * 70;
    let x = 10 + (rowIdx % 2) * 60;
    while (x < 480) {
      const w = 180 + r() * 120;
      const cx = x + w / 2;
      const cy = y + h / 2;
      g.beginPath();
      const pts = 9;
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2;
        const rr = 0.92 + r() * 0.1;
        const px = cx + Math.cos(a) * (w / 2) * rr;
        const py = cy + Math.sin(a) * (h / 2) * rr;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      const tone = 226 + Math.floor(r() * 12);
      g.fillStyle = `rgb(${tone},${tone - 1},${tone - 3})`;
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 4;
      g.lineJoin = "round";
      g.stroke();
      x += w + 8;
    }
    y += h + 6;
    rowIdx++;
  }
  return canvasTexture(c);
}

function treeTexture() {
  const [c, g] = makeCanvas(1100, 1400);
  const r = rng(13);
  g.lineCap = "round";
  g.lineJoin = "round";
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
  // foliage behind the branches
  [
    [330, 300, 250, 190],
    [620, 250, 280, 200],
    [850, 420, 200, 160],
    [250, 560, 210, 150],
    [560, 520, 240, 170],
    [800, 700, 170, 120],
  ].forEach(([x, y, rx, ry]) => scallop(g, x, y, rx, ry, 15, "#eeede9"));
  // trunk
  g.beginPath();
  g.moveTo(330, 1400);
  g.quadraticCurveTo(360, 1050, 380, 700);
  g.lineTo(520, 700);
  g.quadraticCurveTo(540, 1050, 600, 1400);
  g.closePath();
  g.fillStyle = "#ecebe7";
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.stroke();
  for (let i = 0; i < 12; i++) {
    const x = 400 + r() * 150;
    jitterLine(
      g,
      x,
      1380 - r() * 80,
      x + (r() - 0.5) * 24,
      760 + r() * 300,
      r,
      2,
    );
  }
  limb(
    [
      [450, 760],
      [330, 620],
      [250, 470],
    ],
    44,
    14,
  );
  limb(
    [
      [470, 740],
      [560, 560],
      [600, 400],
    ],
    40,
    12,
  );
  limb(
    [
      [500, 720],
      [680, 640],
      [860, 560],
    ],
    34,
    10,
  );
  limb(
    [
      [330, 620],
      [220, 640],
      [130, 600],
    ],
    20,
    8,
  );
  limb(
    [
      [560, 560],
      [700, 470],
      [780, 360],
    ],
    22,
    8,
  );
  // little birdhouse hanging from the right branch
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(760, 585);
  g.lineTo(760, 700);
  g.stroke();
  sketchRect(g, 720, 700, 80, 70, r, "#e8e6e1", 3.5);
  g.beginPath();
  g.moveTo(708, 704);
  g.lineTo(760, 664);
  g.lineTo(812, 704);
  g.closePath();
  g.fillStyle = "#dedcd6";
  g.fill();
  g.stroke();
  g.beginPath();
  g.arc(760, 738, 11, 0, Math.PI * 2);
  g.fillStyle = INK;
  g.fill();
  return canvasTexture(c);
}

function signBoardTexture() {
  const [c, g] = makeCanvas(1000, 460);
  const r = rng(9);
  g.lineCap = "round";
  // beam
  sketchRect(g, 140, 18, 720, 92, r, "#ecebe7", 4);
  for (let i = 0; i < 6; i++) {
    const x = 170 + r() * 520;
    const y = 36 + r() * 56;
    jitterLine(g, x, y, x + 60 + r() * 120, y + (r() - 0.5) * 6, r, 1.5);
  }
  // chains
  [250, 750].forEach((x) => {
    for (let y = 112; y < 205; y += 24) {
      g.beginPath();
      g.ellipse(x, y + 10, 8, 13, 0, 0, Math.PI * 2);
      g.strokeStyle = INK;
      g.lineWidth = 3;
      g.stroke();
    }
  });
  // plank
  g.beginPath();
  g.roundRect(40, 205, 920, 235, 16);
  g.fillStyle = "#efeeea";
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.stroke();
  for (let i = 0; i < 6; i++) {
    const x = 70 + r() * 700;
    const y = i % 2 ? 218 + r() * 26 : 424 + r() * 12;
    jitterLine(g, x, y, x + 80 + r() * 200, y + (r() - 0.5) * 4, r, 1.3);
  }
  [
    [70, 232],
    [930, 232],
    [70, 412],
    [930, 412],
  ].forEach(([x, y]) => {
    g.beginPath();
    g.arc(x, y, 6, 0, Math.PI * 2);
    g.fillStyle = INK;
    g.fill();
  });
  g.fillStyle = "#f3f2ee";
  g.strokeStyle = INK;
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.lineWidth = 6;
  g.lineJoin = "round";
  g.font = `700 138px ${SANS}`;
  g.strokeText("PORTFOLIO", 500, 355);
  g.fillText("PORTFOLIO", 500, 355);
  return canvasTexture(c);
}

function doorTexture(inner) {
  const [c, g] = makeCanvas(600, 1700);
  const r = rng(inner > 0 ? 41 : 43);
  g.fillStyle = "#f0efeb";
  g.fillRect(0, 0, 600, 1700);
  for (let i = 0; i < 26; i++) {
    const x = 30 + r() * 540;
    const y = 60 + r() * 1500;
    jitterLine(g, x, y, x + (r() - 0.5) * 14, y + 120 + r() * 380, r, 1.1);
  }
  sketchRect(g, 56, 110, 488, 660, r, null, 3.5);
  sketchRect(g, 56, 920, 488, 660, r, null, 3.5);
  sketchRect(g, 70, 124, 460, 632, r, null, 1.6);
  sketchRect(g, 70, 934, 460, 632, r, null, 1.6);
  // lever handle on the inner edge
  const hx = inner > 0 ? 500 : 100;
  sketchRect(g, hx - 22, 800, 44, 110, r, "#e4e2dd", 3.5);
  const dir = inner > 0 ? -1 : 1;
  sketchRect(g, hx + dir * 110, 836, 110, 26, r, "#e4e2dd", 3.5);
  g.beginPath();
  g.arc(hx, 856, 9, 0, Math.PI * 2);
  g.fillStyle = INK;
  g.fill();
  if (inner > 0) {
    // left leaf: JavaScript, Next.js, Tailwind, MongoDB, Git, Figma
    sticker(g, 300, 270, 190, "circle", "#f2d33c", "JS", -4);
    sticker(g, 180, 190, 110, "tag", "#e7e5e0", "HTML5", -9);
    sticker(g, 370, 490, 180, "circle", "#1d1d1d", "Next.js", 5, "#ffffff");
    sticker(g, 270, 665, 150, "pill", "#38b2b0", "Tailwind", -3);
    sticker(g, 290, 1090, 150, "pill", "#7cc35b", "MongoDB", 4);
    sticker(g, 190, 1290, 130, "tag", "#ef8a52", "Git", -7);
    sticker(g, 380, 1400, 170, "hex", "#a47bf0", "Figma", 6);
  } else {
    // right leaf: React, Node.js, CSS3, GSAP, Three.js, Vercel
    sticker(g, 300, 260, 190, "circle", "#5fc8e8", "React", 5);
    sticker(g, 300, 500, 190, "hex", "#79c850", "Node.js", -4);
    sticker(g, 380, 680, 120, "tag", "#e7e5e0", "</>", 8);
    sticker(g, 300, 1080, 190, "shield", "#3f7fd6", "CSS3", 3, "#ffffff");
    sticker(g, 260, 1290, 150, "pill", "#88ce02", "GSAP", -5);
    sticker(g, 390, 1440, 150, "tri", "#1d1d1d", "Vercel", 4, "#ffffff");
    sticker(g, 170, 1470, 120, "tag", "#e7e5e0", "Three.js", -6);
  }
  return canvasTexture(c);
}

function planterTexture() {
  const [c, g] = makeCanvas(1200, 480);
  const r = rng(61);
  g.lineCap = "round";
  g.lineJoin = "round";
  const leaf = (bx, by, ang, len, wid) => {
    const tx = bx + Math.cos(ang) * len;
    const ty = by + Math.sin(ang) * len;
    const nx = -Math.sin(ang) * wid;
    const ny = Math.cos(ang) * wid;
    g.beginPath();
    g.moveTo(bx + nx, by + ny);
    g.quadraticCurveTo(
      (bx + tx) / 2 + nx * 1.6,
      (by + ty) / 2 + ny * 1.6,
      tx,
      ty,
    );
    g.quadraticCurveTo(
      (bx + tx) / 2 - nx * 1.6,
      (by + ty) / 2 - ny * 1.6,
      bx - nx,
      by - ny,
    );
    g.closePath();
    g.fillStyle = "#eeede9";
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.stroke();
  };
  // plants behind the box
  [
    [250, 250, 9, 150],
    [520, 250, 11, 170],
    [920, 250, 9, 140],
  ].forEach(([x, y, n, len]) => {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI + 0.35 + (i / (n - 1)) * (Math.PI - 0.7);
      leaf(x, y, a, len * (0.7 + r() * 0.4), 16);
    }
  });
  [
    [770, 70, 170],
    [1020, 150, 95],
  ].forEach(([x, top, h]) => {
    sketchRect(g, x - 38, top + 40, 76, h + 70, r, "#ecebe7", 3.5);
    g.beginPath();
    g.ellipse(x, top + 40, 38, 30, 0, Math.PI, Math.PI * 2);
    g.fillStyle = "#ecebe7";
    g.fill();
    g.stroke();
    for (let i = -1; i <= 1; i++)
      jitterLine(g, x + i * 18, top + 36, x + i * 18, top + h + 100, r, 1.6);
  });
  // a little mug
  sketchRect(g, 100, 170, 70, 80, r, "#f4f3ef", 3.5);
  g.beginPath();
  g.arc(172, 208, 20, -Math.PI / 2, Math.PI / 2);
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.stroke();
  // wooden box
  g.beginPath();
  g.moveTo(40, 250);
  g.lineTo(1160, 250);
  g.lineTo(1100, 460);
  g.lineTo(100, 460);
  g.closePath();
  g.fillStyle = "#e9e7e2";
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.stroke();
  [310, 370, 425].forEach((y) =>
    jitterLine(g, 60 + (y - 250) * 0.3, y, 1140 - (y - 250) * 0.3, y, r, 2),
  );
  for (let i = 0; i < 8; i++) {
    const x = 120 + r() * 800;
    const y = 270 + r() * 170;
    jitterLine(g, x, y, x + 60 + r() * 160, y + (r() - 0.5) * 5, r, 1.2);
  }
  return canvasTexture(c);
}

function catTexture() {
  const [c, g] = makeCanvas(420, 560);
  const r = rng(3);
  g.lineCap = "round";
  g.lineJoin = "round";
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.fillStyle = "#f1f0ec";
  // tail
  g.beginPath();
  g.moveTo(300, 520);
  g.bezierCurveTo(400, 520, 410, 420, 350, 400);
  g.lineWidth = 22;
  g.strokeStyle = INK;
  g.stroke();
  g.lineWidth = 14;
  g.strokeStyle = "#f1f0ec";
  g.stroke();
  g.strokeStyle = INK;
  g.lineWidth = 4;
  // body
  g.beginPath();
  g.ellipse(210, 410, 112, 128, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  // front legs
  [170, 250].forEach((x) => {
    g.beginPath();
    g.roundRect(x - 22, 420, 44, 110, 20);
    g.fill();
    g.stroke();
  });
  // head
  g.beginPath();
  g.moveTo(130, 190);
  g.lineTo(138, 100);
  g.lineTo(190, 150);
  g.quadraticCurveTo(210, 145, 230, 150);
  g.lineTo(282, 100);
  g.lineTo(290, 190);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.ellipse(210, 215, 84, 74, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = INK;
  [
    [178, 208],
    [242, 208],
  ].forEach(([x, y]) => {
    g.beginPath();
    g.ellipse(x, y, 9, 14, 0, 0, Math.PI * 2);
    g.fill();
  });
  g.beginPath();
  g.moveTo(200, 236);
  g.lineTo(220, 236);
  g.lineTo(210, 248);
  g.closePath();
  g.fill();
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(210, 248);
  g.quadraticCurveTo(196, 262, 184, 254);
  g.moveTo(210, 248);
  g.quadraticCurveTo(224, 262, 236, 254);
  g.stroke();
  [
    [-1, 0],
    [-1, 10],
    [-1, -8],
    [1, 0],
    [1, 10],
    [1, -8],
  ].forEach(([d, dy]) => {
    g.beginPath();
    g.moveTo(210 + d * 40, 244 + dy * 0.6);
    g.lineTo(210 + d * 100, 238 + dy * 2);
    g.stroke();
  });
  // stripes
  g.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.moveTo(125 + i * 6, 360 + i * 26);
    g.quadraticCurveTo(160, 352 + i * 26, 180, 366 + i * 26);
    g.stroke();
  }
  return canvasTexture(c);
}

/* ------------------------------------------------------------------ */
/*  Skills room: laptop screen, steam, keyboard, notebook, sticky note  */
/* ------------------------------------------------------------------ */

const SKILL_SECONDS = 5.5; // how long each skill screen stays up

const SKILL_SCREENS = [
  {
    file: "frontend.jsx",
    title: "Frontend",
    sub: "What visitors see and touch",
    tint: "#cfe3f5",
    accent: "#3b5fc2",
    items: ["Next.js", "React", "JavaScript", "Tailwind CSS", "HTML5", "CSS3"],
    colors: ["#e7e5e0", "#5fc8e8", "#f2d33c", "#38b2b0", "#ef8a52", "#3f7fd6"],
  },
  {
    file: "server.js",
    title: "Backend",
    sub: "What makes it actually work",
    tint: "#d8ead6",
    accent: "#2f7c7a",
    items: ["Node.js", "API routes", "MongoDB", "Admin panels"],
    colors: ["#79c850", "#e7e5e0", "#7cc35b", "#f2d33c"],
  },
  {
    file: "motion.js",
    title: "Motion & 3D",
    sub: "Making it feel alive",
    tint: "#f6d9c4",
    accent: "#c2553b",
    items: ["GSAP", "Framer Motion", "Three.js"],
    colors: ["#88ce02", "#a47bf0", "#e7e5e0"],
  },
  {
    file: "workflow.md",
    title: "Tools",
    sub: "How it gets designed and shipped",
    tint: "#efe3b8",
    accent: "#d9a441",
    items: ["Figma", "Git", "Vercel", "Domains & DNS"],
    colors: ["#a47bf0", "#ef8a52", "#e7e5e0", "#38b2b0"],
  },
];

function createSkillScreen() {
  const W = 1024;
  const H = 640;
  const [c, g] = makeCanvas(W, H);
  const tex = canvasTexture(c);

  const draw = (idx, shown, progress, cursor) => {
    const s = SKILL_SCREENS[idx];
    const r = rng(idx * 7 + 3); // fixed seed, so the pencil lines don't flicker
    g.clearRect(0, 0, W, H);
    g.fillStyle = "#fbfbf8";
    g.fillRect(0, 0, W, H);

    // title bar
    g.fillStyle = s.tint;
    g.fillRect(0, 0, W, 64);
    jitterLine(g, 0, 64, W, 64, r, 4);
    [34, 72, 110].forEach((x) => {
      g.beginPath();
      g.arc(x, 32, 10, 0, Math.PI * 2);
      g.fillStyle = "#fbfbf8";
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 3;
      g.stroke();
    });
    g.fillStyle = INK;
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.font = `500 26px ${SANS}`;
    g.fillText(s.file, 150, 33);

    // heading with blinking cursor
    g.textBaseline = "alphabetic";
    g.font = `400 130px ${SERIF}`;
    g.fillText(s.title, 60, 220);
    const tw = g.measureText(s.title).width;
    if (cursor) g.fillRect(60 + tw + 14, 122, 10, 104);
    g.font = `500 30px ${SANS}`;
    g.fillStyle = "#4a4a4a";
    g.fillText(s.sub, 64, 275);

    // skill chips pop in one by one
    g.font = `600 34px ${SANS}`;
    let x = 60;
    let y = 320;
    s.items.slice(0, shown).forEach((label, i) => {
      const w = g.measureText(label).width + 56;
      if (x + w > W - 60) {
        x = 60;
        y += 88;
      }
      g.beginPath();
      g.roundRect(x, y, w, 68, 34);
      g.fillStyle = s.colors[i % s.colors.length];
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 4;
      g.stroke();
      g.fillStyle = INK;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(label, x + w / 2, y + 35);
      x += w + 20;
    });

    // progress bar + dots
    g.fillStyle = s.accent;
    g.fillRect(60, 548, (W - 120) * progress, 16);
    sketchRect(g, 60, 548, W - 120, 16, r, null, 3);
    SKILL_SCREENS.forEach((_, i) => {
      g.beginPath();
      g.arc(70 + i * 34, 604, 9, 0, Math.PI * 2);
      g.fillStyle = i === idx ? s.accent : "#fbfbf8";
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 3;
      g.stroke();
    });
    g.fillStyle = INK;
    g.textAlign = "right";
    g.textBaseline = "middle";
    g.font = `500 26px ${SANS}`;
    g.fillText(`${idx + 1} / ${SKILL_SCREENS.length}`, W - 60, 604);

    tex.needsUpdate = true;
  };

  draw(0, 0, 0, 1);
  return { texture: tex, draw };
}

function steamTexture() {
  const [c, g] = makeCanvas(96, 256);
  g.lineCap = "round";
  g.strokeStyle = INK;
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(48, 246);
  g.bezierCurveTo(8, 200, 88, 160, 48, 122);
  g.bezierCurveTo(10, 84, 72, 44, 48, 10);
  g.stroke();
  return canvasTexture(c);
}

function keyboardTexture() {
  const [c, g] = makeCanvas(800, 400);
  const r = rng(8);
  g.fillStyle = "#ecebe7";
  g.fillRect(0, 0, 800, 400);
  [12, 12, 11, 10].forEach((n, ri) => {
    const kw = 50;
    const gap = 8;
    const total = n * kw + (n - 1) * gap;
    const x0 = (800 - total) / 2;
    for (let i = 0; i < n; i++)
      sketchRect(
        g,
        x0 + i * (kw + gap),
        30 + ri * (kw + gap),
        kw,
        kw,
        r,
        "#f7f6f2",
        2.5,
      );
  });
  sketchRect(g, 190, 262, 420, 50, r, "#f7f6f2", 2.5);
  sketchRect(g, 300, 326, 200, 62, r, "#f2f1ed", 2.5);
  return canvasTexture(c);
}

function notebookTexture() {
  const [c, g] = makeCanvas(320, 420);
  const r = rng(21);
  g.fillStyle = "#f6f5f1";
  g.fillRect(0, 0, 320, 420);
  for (let y = 70; y < 410; y += 30) jitterLine(g, 14, y, 306, y, r, 1.4);
  g.fillStyle = INK;
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  g.font = `400 40px ${SERIF}`;
  g.fillText("to do", 22, 50);
  g.font = `500 22px ${SANS}`;
  ["ship portfolio", "reply to emails", "drink coffee"].forEach((t, i) => {
    const y = 96 + i * 30;
    sketchRect(g, 24, y - 18, 18, 18, r, null, 2);
    g.fillText(t, 54, y);
    if (i === 2) {
      jitterLine(g, 26, y - 10, 33, y - 2, r, 3);
      jitterLine(g, 33, y - 2, 44, y - 22, r, 3);
    }
  });
  return canvasTexture(c);
}

function stickyTexture(color, lines) {
  const [c, g] = makeCanvas(256, 256);
  const r = rng(lines[0].length * 13);
  sketchRect(g, 6, 6, 244, 244, r, color, 3);
  g.fillStyle = INK;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `700 36px ${SANS}`;
  lines.forEach((t, i) => g.fillText(t, 128, 100 + i * 50));
  return canvasTexture(c);
}

/* ------------------------------------------------------------------ */
/*  Contact room: shore, open sea, sky, ships, birds                    */
/* ------------------------------------------------------------------ */

/* Camera as measured from your screenshot (room-local metres).
   If you change the camera in the component, change these too. */
const CAM = { h: 1.35, z: -2.7, fov: 51 };
const TAN_HALF = Math.tan((CAM.fov * Math.PI) / 360);
const SHORE_Z = CAM.z - 8.4; // where the water meets the sand

const GROUND_VS = `
varying vec3 vP;
void main(){
  vP = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

/* One shader for sea + sand + foam. Waves flow toward the shore, and the
   water edge slides in and out. */
const GROUND_FS = `
uniform float uTime;
varying vec3 vP;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  float x = vP.x;
  float z = vP.z;
  float d = -z;
  float shore = ${SHORE_Z.toFixed(3)} + sin(x * 0.22) * 0.7 + sin(x * 0.61 + 1.3) * 0.25;
  float swash = sin(uTime * 0.6 + x * 0.15) * 0.28 + sin(uTime * 1.3 + x * 0.5) * 0.06;
  float s = z - (shore + swash);            // > 0 sand, < 0 water

  float sw = sin(x * 0.55 + uTime * 0.7 + d * 0.25) * 0.28 + sin(x * 1.3 - uTime * 1.1 + d * 0.6) * 0.1;
  float v = d * 0.8 + sw + uTime * 0.45;
  float aa = fwidth(v);
  vec2 q = vP.xz * 16.0;
  float aq = fwidth(q.x);
  float aZ = fwidth(z);

  /* water */
  float id = floor(v + 0.5);
  float dist = abs(v - id);
  float lw = 0.05 + aa * 0.8;
  float line = 1.0 - smoothstep(lw * 0.5, lw, dist);
  float cx = floor(x * 0.32 + hash(vec2(id, 3.0)) * 9.0);
  line *= step(0.38, hash(vec2(id, cx)));
  line *= 1.0 - smoothstep(0.25, 0.6, aa);
  line *= smoothstep(0.3, 2.4, -s);
  float far = smoothstep(30.0, 66.0, d);
  vec3 shallow = vec3(0.80, 0.915, 0.925);
  vec3 deep = vec3(0.835, 0.895, 0.945);
  vec3 sea = mix(shallow, deep, smoothstep(0.0, 14.0, -s));
  sea = mix(sea, vec3(0.955, 0.96, 0.955), far);
  sea = mix(sea, vec3(0.15), line * 0.85 * (1.0 - far));

  /* sand: wet near the water, pencil stipple */
  vec3 sand = vec3(0.965, 0.935, 0.855);
  sand = mix(sand, vec3(0.885, 0.845, 0.755), (1.0 - smoothstep(0.0, 1.2, s)) * 0.85);
  vec2 cell = floor(q);
  vec2 jit = (vec2(hash(cell + 1.7), hash(cell + 4.3)) - 0.5) * 0.6;
  float dotv = step(0.86, hash(cell)) * (1.0 - smoothstep(0.07, 0.17, length(fract(q) - 0.5 - jit)));
  dotv *= 1.0 - smoothstep(0.3, 0.7, aq);
  sand = mix(sand, vec3(0.2), dotv * 0.55);

  float onSand = smoothstep(-0.005, 0.005, s);
  vec3 col = mix(sea, sand, onSand);

  /* foam with a dashed pencil edge */
  float foam = smoothstep(-0.5, -0.05, s) * (1.0 - onSand);
  col = mix(col, vec3(0.992), foam * 0.9);
  float dash = step(0.3, hash(vec2(floor(x * 3.0), 7.0)));
  float edge = (1.0 - smoothstep(0.02, 0.06 + aZ * 1.5, abs(s))) * dash;
  float dash2 = step(0.45, hash(vec2(floor(x * 2.2 + 3.0), 11.0)));
  float edge2 = (1.0 - smoothstep(0.015, 0.045 + aZ * 1.5, abs(s + 0.55))) * dash2;
  col = mix(col, vec3(0.15), max(edge, edge2 * 0.7) * 0.85);

  gl_FragColor = vec4(col, 1.0);
}`;

const SKY_FS = `
varying vec3 vP;
void main(){
  float t = smoothstep(0.0, 42.0, vP.y);
  gl_FragColor = vec4(mix(vec3(0.965, 0.962, 0.947), vec3(0.78, 0.875, 0.94), t), 1.0);
}`;

/* Ships: pencil line art until hovered, then the colour version fades in. */
const SHIP_FS = `
uniform sampler2D uMap;
uniform sampler2D uMapColor;
uniform float uReveal;
varying vec2 vUv;
void main(){
  vec4 bw = texture2D(uMap, vUv);
  if (bw.a < 0.03) discard;
  vec3 co = texture2D(uMapColor, vUv).rgb;
  vec3 mono = bw.rgb * vec3(${PAPER[0]}, ${PAPER[1]}, ${PAPER[2]});
  gl_FragColor = vec4(mix(mono, co, uReveal), bw.a);
}`;

/* Coarse alpha grid so only the drawn ship (not its empty corners) is clickable. */
function buildMask(img) {
  const w = 160;
  const h = Math.max(16, Math.round((w * img.height) / img.width));
  const [, g2] = makeCanvas(w, h);
  g2.drawImage(img, 0, 0, w, h);
  return { data: g2.getImageData(0, 0, w, h).data, w, h };
}

const SHELL_FILL = ["#f6c9b8", "#f3e3b8", "#f4a7a0", "#efe6d2", "#f1d3c4"];

function shellTexture(kind) {
  const [c, g] = makeCanvas(256, 256);
  const r = rng(kind * 19 + 7);
  g.lineCap = "round";
  g.lineJoin = "round";
  g.strokeStyle = INK;
  g.lineWidth = 6;
  g.fillStyle = SHELL_FILL[kind];
  const done = () => {
    g.fill();
    g.stroke();
  };

  if (kind === 0) {
    // scallop with a hinge
    const cx = 128,
      cy = 150,
      R = 96,
      n = 7;
    const a0 = Math.PI * 1.1,
      a1 = Math.PI * 1.9;
    g.beginPath();
    g.moveTo(128, 228);
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      const x = cx + R * Math.cos(a),
        y = cy + R * Math.sin(a);
      if (i === 0) g.lineTo(x, y);
      else {
        const am = a0 + ((a1 - a0) * (i - 0.5)) / n;
        g.quadraticCurveTo(
          cx + R * 1.16 * Math.cos(am),
          cy + R * 1.16 * Math.sin(am),
          x,
          y,
        );
      }
    }
    g.closePath();
    done();
    for (let i = 1; i < n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      jitterLine(
        g,
        128,
        220,
        cx + R * 0.95 * Math.cos(a),
        cy + R * 0.95 * Math.sin(a),
        r,
        2.5,
      );
    }
    sketchRect(g, 100, 218, 56, 22, r, SHELL_FILL[0], 4);
  } else if (kind === 1) {
    // spiral snail shell
    g.beginPath();
    g.ellipse(128, 226, 54, 18, 0, 0, Math.PI * 2);
    g.fillStyle = "#e9c9b0";
    g.fill();
    g.stroke();
    g.beginPath();
    g.arc(128, 124, 96, 0, Math.PI * 2);
    g.fillStyle = SHELL_FILL[1];
    done();
    g.lineWidth = 4;
    g.beginPath();
    for (let a = 0; a < Math.PI * 5.2; a += 0.12) {
      const rr = 4 + a * 5.4;
      const x = 128 + rr * Math.cos(a),
        y = 124 + rr * Math.sin(a);
      if (a === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  } else if (kind === 2) {
    // starfish
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 === 0 ? 108 : 46;
      pts.push([128 + rr * Math.cos(a), 134 + rr * Math.sin(a)]);
    }
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    done();
    g.fillStyle = INK;
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
      [0.35, 0.55, 0.75].forEach((f) => {
        g.beginPath();
        g.arc(
          128 + 108 * f * Math.cos(a),
          134 + 108 * f * Math.sin(a),
          4,
          0,
          Math.PI * 2,
        );
        g.fill();
      });
    }
  } else if (kind === 3) {
    // sand dollar
    g.beginPath();
    g.arc(128, 128, 100, 0, Math.PI * 2);
    done();
    g.lineWidth = 4;
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
      g.save();
      g.translate(128 + Math.cos(a) * 46, 128 + Math.sin(a) * 46);
      g.rotate(a + Math.PI / 2);
      g.beginPath();
      g.ellipse(0, 0, 13, 38, 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
    g.beginPath();
    g.arc(128, 128, 7, 0, Math.PI * 2);
    g.fillStyle = INK;
    g.fill();
  } else {
    // cone shell lying on its side
    g.save();
    g.translate(128, 128);
    g.rotate(-0.55);
    g.beginPath();
    g.moveTo(104, 0);
    g.lineTo(-90, -50);
    g.quadraticCurveTo(-112, 0, -90, 50);
    g.closePath();
    done();
    g.lineWidth = 4;
    [70, 38, 6, -26, -58].forEach((x) => {
      const w = (50 * (104 - x)) / 194;
      g.beginPath();
      g.moveTo(x, -w);
      g.quadraticCurveTo(x + 14, 0, x, w);
      g.stroke();
    });
    g.beginPath();
    g.ellipse(-98, 0, 14, 30, 0, 0, Math.PI * 2);
    g.fillStyle = "#c98f7a";
    g.lineWidth = 5;
    g.fill();
    g.stroke();
    g.restore();
  }
  return canvasTexture(c);
}
/* Bird wing frames: 0 up, 1 level, 2 down */
function birdTexture(frame) {
  const [c, g] = makeCanvas(192, 96);
  g.lineCap = "round";
  g.lineJoin = "round";
  g.strokeStyle = INK;
  g.lineWidth = 7;
  const ctrl = [
    [48, 8],
    [48, 30],
    [50, 62],
  ][frame];
  const tip = [
    [10, 14],
    [10, 42],
    [12, 74],
  ][frame];
  [-1, 1].forEach((d) => {
    g.beginPath();
    g.moveTo(96, 50);
    g.quadraticCurveTo(
      96 + d * (96 - ctrl[0]),
      ctrl[1],
      96 + d * (96 - tip[0]),
      tip[1],
    );
    g.stroke();
  });
  g.beginPath();
  g.arc(96, 52, 6, 0, Math.PI * 2);
  g.fillStyle = INK;
  g.fill();
  return canvasTexture(c);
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
  ].map(([x, y, rad]) => [
    x + (r() - 0.5) * 24,
    y + (r() - 0.5) * 16,
    rad * (0.9 + r() * 0.2),
  ]);
  g.lineJoin = "round";
  g.strokeStyle = INK;
  g.lineWidth = 10;
  lumps.forEach(([x, y, rad]) => {
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.stroke();
  });
  g.fillStyle = "#fbfbf8";
  lumps.forEach(([x, y, rad]) => {
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
  });
  g.globalCompositeOperation = "destination-out";
  g.fillRect(0, 232, 512, 40);
  g.globalCompositeOperation = "source-over";
  jitterLine(g, 56, 232, 456, 232, r, 5);
  for (let i = 0; i < 5; i++)
    jitterLine(g, 130 + i * 55, 196, 150 + i * 55, 222, r, 2);
  return canvasTexture(c);
}
/* ------------------------------------------------------------------ */
/*  The world                                                           */
/* ------------------------------------------------------------------ */

export function buildWorld({ characterTexture, photoTextures }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf6f5f2);

  const shared = {
    uProx: { value: 0 },
    uFogColor: { value: new THREE.Vector3(...PAPER) },
    uFogNear: { value: 40 },
    uFogFar: { value: 140 },
    uHatch1: { value: hatchTexture(-52, 11, 210) },
    uHatch2: { value: hatchTexture(38, 23, 170) },
  };

  const ink = (hex, o = {}) =>
    new THREE.ShaderMaterial({
      uniforms: {
        uProx: shared.uProx,
        uFogColor: shared.uFogColor,
        uFogNear: shared.uFogNear,
        uFogFar: shared.uFogFar,
        uHatch1: shared.uHatch1,
        uHatch2: shared.uHatch2,
        uColor: { value: srgbVec(hex) },
        uReveal: { value: o.reveal || 0 },
        uTone: { value: o.tone === undefined ? 1 : o.tone },
      },
      vertexShader: SURFACE_VS,
      fragmentShader: SURFACE_FS,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });

  const lineMat = new LineMaterial({
    color: 0x1b1b1b,
    linewidth: 1.6,
    worldUnits: false,
    transparent: true,
    opacity: 0.92,
  });
  const lineMat2 = new LineMaterial({
    color: 0x3a3a3a,
    linewidth: 1.1,
    worldUnits: false,
    transparent: true,
    opacity: 0.6,
  });
  lineMat.resolution.set(window.innerWidth, window.innerHeight);
  lineMat2.resolution.set(window.innerWidth, window.innerHeight);

  const lineRand = rng(1234);
  const outline = (mesh, threshold = 30) => {
    const eg = new THREE.EdgesGeometry(mesh.geometry, threshold);
    const src = eg.attributes.position.array;
    eg.dispose();
    [0, 1].forEach((pass) => {
      const arr = doodleSegments(src, lineRand, pass ? 1.8 : 1);
      if (!arr.length) return;
      const g = new LineSegmentsGeometry();
      g.setPositions(arr);
      mesh.add(new LineSegments2(g, pass ? lineMat2 : lineMat));
    });
    return mesh;
  };

  /* a wobbly hand-drawn circle, drawn as two pencil passes */
  const ringRand = rng(555);
  const scribbleRing = (parent, cx, cy, r, z) => {
    [0, 1].forEach((pass) => {
      const pts = [];
      const n = 72;
      const wob = pass ? 0.03 : 0.012;
      const start = ringRand() * Math.PI * 2;
      for (let i = 0; i <= n + 3; i++) {
        const a = start + (i / n) * Math.PI * 2;
        const rr =
          r +
          (ringRand() - 0.5) * wob +
          (pass ? Math.sin(a * 3 + start) * 0.015 : 0);
        pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, z]);
      }
      const arr = [];
      for (let i = 0; i < pts.length - 1; i++)
        arr.push(...pts[i], ...pts[i + 1]);
      const g = new LineSegmentsGeometry();
      g.setPositions(arr);
      parent.add(new LineSegments2(g, pass ? lineMat2 : lineMat));
    });
  };

  const exterior = new THREE.Group();
  const corridor = new THREE.Group();
  const roomsGroup = new THREE.Group();
  scene.add(exterior, corridor, roomsGroup);

  const world = {
    scene,
    shared,
    leaves: { left: null, right: null },
    enterHits: [],
    doorHits: [],
    doorPivots: [],
    doorMats: [],
    pictureMats: [],
    rooms: [],
    roomPose: [],
    update: () => {},
    sprayBug: () => {},
    aboutDispose: null,
  };

  const box = (w, h, d, mat, x, y, z, parent = exterior, edges = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    parent.add(m);
    if (edges) outline(m);
    return m;
  };

  const pictureMat = (texture) => {
    const m = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: texture },
        uReveal: { value: 0 },
        uProx: shared.uProx,
      },
      vertexShader: PICTURE_VS,
      fragmentShader: PICTURE_FS,
    });
    world.pictureMats.push(m);
    return m;
  };

  const venom = buildVenomWall({ parent: exterior, world });

  const groundTex = groundTexture();
  groundTex.repeat.set(30, 18);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 72),
    new THREE.MeshBasicMaterial({ map: groundTex }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.02, 30);
  exterior.add(ground);

  const path = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 10.8),
    new THREE.MeshBasicMaterial({
      map: pathTexture(),
      transparent: true,
      alphaTest: 0.02,
    }),
  );
  path.rotation.x = -Math.PI / 2;
  path.position.set(0, 0.01, 5.6);
  exterior.add(path);

  const plain = ink(0xffffff, { tone: 0.94 });
  box(36, 0.14, 0.2, plain, 0, 0.07, 0.12);

  const standing = (map, w, h, x, y, z) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.02 }),
    );
    m.position.set(x, y, z);
    exterior.add(m);
    return m;
  };
  const treeKeys = buildTreeKeys({ parent: exterior, outline });
  standing(treeTexture(), 8.8, 11.2, -8.4, 5.6, 0.35);
  standing(signBoardTexture(), 4.6, 2.12, 0, 6.0, 0.25);
  standing(planterTexture(), 5.0, 2.0, 6.2, 1.1, 0.4);


  /* window above the planter */
  const trim = ink(0xffffff, { tone: 0.88 });
  const paneMat = new THREE.MeshBasicMaterial({ color: 0xe4e3df });
  box(2.9, 2.9, 0.16, trim, 6.0, 4.4, 0.12);
  box(2.5, 2.5, 0.18, paneMat, 6.0, 4.4, 0.16, exterior, false);
    const roomView = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 2.5),
    new THREE.MeshBasicMaterial({ map: windowTexture("room", 1) }),
  );
  roomView.position.set(6.0, 4.4, 0.26);
  exterior.add(roomView);
  box(0.1, 2.5, 0.2, trim, 6.0, 4.4, 0.2);
  box(2.5, 0.1, 0.2, trim, 6.0, 4.4, 0.2);

  /* door frame and step */
  buildEntrance({ exterior, world, box, outline, standing });
  // box(0.22, 3.7, 0.34, trim, -1.32, 1.85, 0.14);
  // box(0.22, 3.7, 0.34, trim, 1.32, 1.85, 0.14);
  // box(2.86, 0.3, 0.34, trim, 0, 3.62, 0.14);
  // box(3.4, 0.14, 0.9, trim, 0, 0.07, 0.6);

  /* double doors covered in stickers */
  // const sideMat = new THREE.MeshBasicMaterial({ color: 0xe6e5e1 });
  // const makeLeaf = (side) => {
  //   const pivot = new THREE.Group();
  //   pivot.position.set(side * 1.2, 0, 0.14);
  //   const face = new THREE.MeshBasicMaterial({
  //     map: doorTexture(side < 0 ? 1 : -1),
  //   });
  //   const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.4, 0.1), [
  //     sideMat,
  //     sideMat,
  //     sideMat,
  //     sideMat,
  //     face,
  //     sideMat,
  //   ]);
  //   leaf.position.set(-side * 0.6, 1.7, 0);
  //   pivot.add(leaf);
  //   outline(leaf);
  //   leaf.userData.enter = true;
  //   world.enterHits.push(leaf);
  //   exterior.add(pivot);
  //   return pivot;
  // };
  // world.leaves.left = makeLeaf(-1);
  // world.leaves.right = makeLeaf(1);

  /* ---------------- the pencil portrait ---------------- */

  const makeSprite = (height) => {
    const aspect =
      characterTexture.image && characterTexture.image.width
        ? characterTexture.image.width / characterTexture.image.height
        : 0.4;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(height * aspect, height),
      new THREE.ShaderMaterial({
        uniforms: { uMap: { value: characterTexture } },
        vertexShader: CHAR_VS,
        fragmentShader: CHAR_FS,
        transparent: true,
      }),
    );
    m.position.y = height / 2;
    return m;
  };
  const shadowMesh = () => {
    const s = new THREE.Mesh(
      new THREE.CircleGeometry(1, 24),
      new THREE.MeshBasicMaterial({
        color: 0x111111,
        transparent: true,
        opacity: 0.12,
      }),
    );
    s.rotation.x = -Math.PI / 2;
    s.position.y = 0.03;
    return s;
  };

  /* ================================================================ */
  /*  The corridor                                                     */
  /* ================================================================ */

  const LEN = 40;
  const MID = -LEN / 2;
  const wallMat = ink(0xffffff, { tone: 1 });
  const woodDark = ink(0xffffff, { tone: 0.86 });
  const panelMat = ink(0xffffff, { tone: 0.93 });

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(6, LEN),
    ink(0xffffff, { tone: 0.96 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, MID);
  corridor.add(floor);

  const rugTex = rugTexture();
  rugTex.repeat.set(1, 1);
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, LEN - 3),
    new THREE.MeshBasicMaterial({ map: rugTex }),
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.012, MID - 0.5);
  corridor.add(rug);

  const gapsFor = (side) =>
    DOORS.filter((d) => d.side === side)
      .map((d) => d.z)
      .sort((a, b) => b - a);
  const pieces = (side) => {
    const out = [];
    let z0 = 0;
    gapsFor(side).forEach((gz) => {
      out.push([z0, gz + 0.72]);
      z0 = gz - 0.72;
    });
    out.push([z0, -LEN]);
    return out;
  };

  [-1, 1].forEach((side) => {
    pieces(side).forEach(([z0, z1]) => {
      const len = z0 - z1;
      const c = (z0 + z1) / 2;
      box(0.2, 4.4, len, wallMat, side * 3.1, 2.2, c, corridor);
      box(0.12, 1.15, len, panelMat, side * 2.94, 0.575, c, corridor);
    });
    gapsFor(side).forEach((gz) => {
      box(0.2, 1.8, 1.44, wallMat, side * 3.1, 3.5, gz, corridor);
    });
  });
  box(6.4, 0.2, LEN, wallMat, 0, 4.4, MID, corridor);
  for (let z = -3; z > -LEN; z -= 6)
    box(6.2, 0.22, 0.24, woodDark, 0, 4.18, z, corridor);

  box(6.2, 4.4, 0.2, wallMat, 0, 2.2, -LEN, corridor);
  const endWin = new THREE.Mesh(
    new THREE.CircleGeometry(1.2, 36),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
  );
  endWin.position.set(0, 2.4, -LEN + 0.12);
  corridor.add(endWin);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.25, 0.08, 6, 36),
    woodDark,
  );
  ring.position.set(0, 2.4, -LEN + 0.14);
  corridor.add(ring);
  outline(ring, 60);

  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd27a });
  const bulb = (parent, x, y, z) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), bulbMat);
    b.position.set(x, y, z);
    parent.add(b);
    const cord = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 4.4 - y, 0.02),
      woodDark,
    );
    cord.position.set(x, (4.4 + y) / 2, z);
    parent.add(cord);
  };
  [-10, -22, -34].forEach((z) => bulb(corridor, 0, 3.5, z));

  /* doors */
  DOORS.forEach((def, index) => {
    const root = new THREE.Group();
    root.position.set(def.side * 2.9, 0, def.z);
    root.rotation.y = def.side < 0 ? Math.PI / 2 : -Math.PI / 2;
    const mat = ink(def.color);
    box(0.16, 2.6, 0.18, woodDark, -0.68, 1.3, 0.05, root);
    box(0.16, 2.6, 0.18, woodDark, 0.68, 1.3, 0.05, root);
    box(1.52, 0.18, 0.18, woodDark, 0, 2.55, 0.05, root);

    const pivot = new THREE.Group();
    pivot.position.set(-0.6, 0, 0.12);
    root.add(pivot);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.45, 0.08), mat);
    leaf.position.set(0.6, 1.225, 0);
    pivot.add(leaf);
    outline(leaf);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), mat);
    knob.position.set(1.0, 1.1, 0.08);
    pivot.add(knob);

    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 0.47),
      new THREE.MeshBasicMaterial({ map: signTexture(def.label) }),
    );
    sign.position.set(0, 3.0, 0.12);
    root.add(sign);

    leaf.userData.door = index;
    sign.userData.door = index;
    world.doorHits.push(leaf, sign);
    world.doorPivots[index] = pivot;
    world.doorMats[index] = mat;
    corridor.add(root);
  });
  const prevFrontUpdate = world.update;
  world.update = (t, dt) => {
    prevFrontUpdate(t, dt);
    venom.update(t);
    treeKeys.update(t);
  };
  /* windows */
  [
    { side: 1, z: -13 },
    { side: -1, z: -17 },
    { side: 1, z: -29 },
    { side: -1, z: -5 },
  ].forEach(({ side, z }, wi) => {
    const root = new THREE.Group();
    root.position.set(side * 2.9, 2.4, z);
    root.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
    box(1.7, 0.14, 0.18, woodDark, 0, 0.85, 0.05, root);
    box(1.7, 0.14, 0.18, woodDark, 0, -0.85, 0.05, root);
    box(0.14, 1.8, 0.18, woodDark, -0.78, 0, 0.05, root);
    box(0.14, 1.8, 0.18, woodDark, 0.78, 0, 0.05, root);
    box(0.08, 1.7, 0.1, woodDark, 0, 0, 0.06, root, false);
    box(1.6, 0.08, 0.1, woodDark, 0, 0, 0.06, root, false);
       const pane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.6, 1.7),
      new THREE.MeshBasicMaterial({ map: windowTexture("sky", wi + 1) }),
    );
    pane.position.set(0, 0, 0.02);
    root.add(pane);
    corridor.add(root);
  });

  /* plants */
  const potMat = ink(0xc2553b);
  const leafGreens = [0x4f8f4c, 0x5ea04f, 0x3f7e47];
  const plant = (parent, x, z, s) => {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28 * s, 0.2 * s, 0.45 * s, 8),
      potMat,
    );
    pot.position.y = 0.22 * s;
    g.add(pot);
    outline(pot, 40);
    for (let i = 0; i < 5; i++) {
      const leaf = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.28 * s, 0),
        ink(leafGreens[i % 3]),
      );
      leaf.scale.set(0.55, 1.5, 0.55);
      const a = (i / 5) * Math.PI * 2;
      leaf.position.set(Math.cos(a) * 0.2 * s, 0.85 * s, Math.sin(a) * 0.2 * s);
      leaf.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
      g.add(leaf);
      outline(leaf, 1);
    }
    g.position.set(x, 0, z);
    parent.add(g);
  };
  [
    [-2.5, -3, 1.2],
    [2.5, -3.6, 1],
    [-2.55, -13, 1.1],
    [2.55, -21.5, 1.2],
    [-2.55, -33, 1.1],
  ].forEach(([x, z, s]) => plant(corridor, x, z, s));
  buildPhotoFrames({ corridor, world, ink, box, textures: photoTextures });
  /* ================================================================ */
  /*  The rooms behind each door                                       */
  /* ================================================================ */

  const buildRoom = (def, index) => {
    const g = new THREE.Group();
    g.position.set(def.side * 3.0, 0, def.z);
    g.rotation.y = def.side < 0 ? Math.PI / 2 : -Math.PI / 2;
    roomsGroup.add(g);

    if (def.id !== "contact") {
      const work = def.id === "work";
      const night = def.id === "contact";
      const open = work || night; // balconies: no back wall, short roof
      const mat = night
        ? ink(0x1d2040, { tone: 0.25 })
        : ink(0xffffff, { tone: 1 });
      const floorMat = night
        ? ink(0x14172e, { tone: 0.2 })
        : ink(0xffffff, { tone: 0.96 });
      const fl = new THREE.Mesh(
        new THREE.PlaneGeometry(ROOM_W, ROOM_D),
        floorMat,
      );
      fl.rotation.x = -Math.PI / 2;
      fl.position.set(0, 0, -ROOM_D / 2);
      g.add(fl);

      const wallD = open ? 3.1 : ROOM_D;
      const wallZ = -wallD / 2;
      if (!open)
        box(ROOM_W + 0.4, ROOM_H, 0.2, mat, 0, ROOM_H / 2, -ROOM_D - 0.1, g);
      box(0.2, ROOM_H, wallD, mat, -(ROOM_W / 2 + 0.1), ROOM_H / 2, wallZ, g);
      box(0.2, ROOM_H, wallD, mat, ROOM_W / 2 + 0.1, ROOM_H / 2, wallZ, g);
      box(ROOM_W + 0.4, 0.2, wallD + 0.2, mat, 0, ROOM_H + 0.1, wallZ, g);
      if (!night) {
        box(3.0, 0.03, 2.0, ink(def.color), 0, 0.02, -4.4, g);
        if (def.id !== "about") plant(g, 2.5, -6.4, 1.3);
        plant(g, -2.6, -1.2, 1.0);
      }
      if (!open) bulb(g, 0, 3.5, -3.8);
    }
    const hits = [];
    const zWall = -ROOM_D + 0.03;
    const link = (mesh, url) => {
      mesh.userData.link = url;
      hits.push(mesh);
    };

    if (def.id === "about") {
      /* Left: a short note about me, with a bug free to roam the whole side.
         Centre: the portrait in front of a big blue disc.
         Right: the name, set large. */
      const CX = 0.2;
      const R = 1.6;
      const CY = 2.3;
      const BLUE = 0x3b82f6;

      const cluster = new THREE.Group(); // disc + ring + portrait + shadow move and scale together
      g.add(cluster);

      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(R, 64),
        new THREE.MeshBasicMaterial({ color: BLUE }),
      );
      disc.position.set(CX, CY, zWall + 0.02);
      cluster.add(disc);
      scribbleRing(cluster, CX, CY, R, zWall + 0.025);

      const portrait = makeSprite(3.8);
      portrait.position.set(CX, 2.1, zWall + 0.45);
      cluster.add(portrait);
      const ps = shadowMesh();
      ps.position.set(CX, 0.03, zWall + 0.45);
      ps.scale.set(0.9, 0.32, 1);
      cluster.add(ps);
      const NAME_X = 1.2;
      const NAME_W = 3.0 - NAME_X;
      const name = textPlane(NAME_W, 1.5, (c, px) => {
        let em = 0.54 * px;
        c.font = `700 ${em}px ${SANS}`;
        while (
          Math.max(
            c.measureText("Hemanth").width,
            c.measureText("Talari.").width,
          ) >
            NAME_W * px &&
          em > 20
        ) {
          em -= 2;
          c.font = `700 ${em}px ${SANS}`;
        }
        c.fillText("Hemanth", 0, em * 0.95);
        c.fillText("Talari.", 0, em * 0.95 + em * 0.98);
      });
      name.position.set(NAME_X + NAME_W / 2, 1.85, zWall + 0.06);
      g.add(name);

      const LEFT_X = -3.0;
      const LEFT_W = 1.5;
      const note = textPlane(LEFT_W, 2.2, (c, px) => {
        c.font = `400 ${0.115 * px}px ${SANS}`;
        let y = 0.14 * px;
        [
          "I'm a freelance developer based in Hyderabad.",
          "I design and build websites and web applications, from the first idea to a live product.",
          "Six client projects delivered, each with its own admin panel, built with care and tested before they ship.",
        ].forEach((t) => {
          y = wrap(c, t, 0, y, LEFT_W * px, 0.165 * px) + 0.1 * px;
        });
      });
      note.position.set(LEFT_X + LEFT_W / 2, 3.05 - 1.1 + 0.0, zWall + 0.05);
      g.add(note);
      /* narrow screens: everything stacks in the middle */
      const nameN = textPlane(2.8, 0.95, (c, px) => {
        c.textAlign = "center";
        c.font = `700 ${0.46 * px}px ${SANS}`;
        c.fillText("Hemanth", 1.4 * px, 0.42 * px);
        c.fillText("Talari.", 1.4 * px, 0.88 * px);
      });
      g.add(nameN);
      const noteN = textPlane(2.7, 1.2, (c, px) => {
        c.font = `400 ${0.095 * px}px ${SANS}`;
        c.textAlign = "left";
        let y = 0.12 * px;
        [
          "I'm a freelance developer based in Hyderabad.",
          "I design and build websites and web applications, from the first idea to a live product.",
          "Six client projects delivered, each with its own admin panel, built with care and tested before they ship.",
        ].forEach((t) => {
          y = wrap(c, t, 0, y, 2.7 * px, 0.14 * px) + 0.05 * px;
        });
      });
      g.add(noteN);
      const texA = bugTexture("a");
      const texB = bugTexture("b");
      const texDead = bugTexture("dead");
      const bug = new THREE.Mesh(
        new THREE.PlaneGeometry(0.38, 0.38),
        new THREE.MeshBasicMaterial({
          map: texA,
          transparent: true,
          alphaTest: 0.02,
        }),
      );
      bug.position.set(-2.25, 2.2, zWall + 0.14);
      bug.userData.bug = true;
      g.add(bug);
      hits.push(bug);

      const can = new THREE.Mesh(
        new THREE.PlaneGeometry(0.5, 0.77),
        new THREE.MeshBasicMaterial({
          map: canTexture(),
          transparent: true,
          alphaTest: 0.02,
        }),
      );
      can.visible = false;
      g.add(can);

      const puffTex = puffTexture();
      const puffs = [];
      for (let i = 0; i < 10; i++) {
        const pf = new THREE.Mesh(
          new THREE.PlaneGeometry(0.4, 0.4),
          new THREE.MeshBasicMaterial({
            map: puffTex,
            transparent: true,
            alphaTest: 0.02,
            depthWrite: false,
          }),
        );
        pf.visible = false;
        g.add(pf);
        puffs.push(pf);
      }

      const [stampCanvas, stampCtx] = makeCanvas(560, 300);
      drawStamp(stampCtx, 0);
      const stampTex = canvasTexture(stampCanvas);
      const stamp = new THREE.Mesh(
        new THREE.PlaneGeometry(1.4, 0.75),
        new THREE.MeshBasicMaterial({
          map: stampTex,
          transparent: true,
          alphaTest: 0.02,
        }),
      );
      stamp.position.set(-2.25, 2.3, zWall + 0.1);
      stamp.visible = false;
      g.add(stamp);

      const fun = { crawl: true, busy: false, count: 0, frame: 0, compact: false };
      const lift = () => (fun.compact ? 0.36 : 0); // in front of the portrait on narrow screens
      /* roams the left side on wide screens, the middle on narrow ones */
      const path = (t) =>
        fun.compact
          ? {
              x: 0.95 * Math.sin(0.41 * t + 1) + 0.12 * Math.sin(1.3 * t),
              y: 1.45 + 0.85 * Math.sin(0.23 * t) + 0.12 * Math.sin(0.9 * t),
            }
          : {
              x: -2.25 + 0.6 * Math.sin(0.41 * t + 1) + 0.12 * Math.sin(1.3 * t),
              y: 2.2 + 1.4 * Math.sin(0.23 * t) + 0.15 * Math.sin(0.9 * t),
            };
      world.update = (t) => {
        if (!fun.crawl) return;
        const p = path(t);
        const q = path(t + 0.08);
        bug.position.set(p.x, p.y, zWall + 0.14 + lift());
        bug.rotation.z = Math.atan2(q.y - p.y, q.x - p.x) - Math.PI / 2;
        const f = Math.floor(t * 6) % 2;
        if (f !== fun.frame) {
          fun.frame = f;
          bug.material.map = f ? texB : texA;
        }
      };

      /* wide screens keep the original layout; narrow ones stack it */
      const layoutAbout = (a) => {
        const tanH = Math.tan(((a < 0.8 ? 72 : 55) * Math.PI) / 360);
        const halfW = (ROOM_D - 2.73) * tanH * a; // half the wall you can see from the doorway
        const compact = halfW < 3.1;
        fun.compact = compact;
        name.visible = note.visible = !compact;
        nameN.visible = noteN.visible = compact;
        if (compact) {
          const sc = 0.55;
          cluster.scale.set(sc, sc, 1);
          cluster.position.set(-CX * sc, 0.2 * (1 - sc), 0);
          nameN.position.set(0, 3.9, zWall + 0.06);
          noteN.position.set(0, 2.85, zWall + 0.05);
        } else {
          cluster.scale.set(1, 1, 1);
          cluster.position.set(0, 0, 0);
        }
      };
      world.layoutAbout = layoutAbout;
      layoutAbout(window.innerWidth / Math.max(1, window.innerHeight));
      world.sprayBug = () => {
        if (fun.busy) return;
        fun.busy = true;
        fun.crawl = false;
        fun.count += 1;
        const bx = bug.position.x;
        const by = bug.position.y;
        can.visible = true;
        can.material.opacity = 1;
        // can.position.set(bx + 1.0, by - 0.6, zWall + 0.3);
        can.position.set(bx + 1.0, by - 0.6, zWall + 0.3 + lift());
        can.rotation.z = 0.8;
        can.scale.set(0.01, 0.01, 1);
        const tl = gsap.timeline();
        tl.to(can.scale, { x: 1, y: 1, duration: 0.3, ease: "back.out(2)" }, 0)
          .to(
            can.position,
            { x: bx + 0.55, y: by - 0.25, duration: 0.35, ease: "power2.out" },
            0,
          )
          .to(can.rotation, { z: 0.5, duration: 0.35 }, 0);
        puffs.forEach((pf, i) => {
          const d = 0.4 + i * 0.045;
          tl.add(() => {
            pf.visible = true;
            pf.material.opacity = 0.85;
            // pf.position.set(bx + 0.4, by - 0.1, zWall + 0.32);
                        pf.position.set(bx + 0.4, by - 0.1, zWall + 0.32 + lift());
            pf.scale.set(0.2, 0.2, 1);
          }, d);
          tl.to(
            pf.position,
            {
              x: bx + Math.sin(i * 2.1) * 0.2,
              y: by + Math.cos(i * 1.7) * 0.15,
              duration: 0.6,
              ease: "power2.out",
            },
            d,
          );
          tl.to(
            pf.scale,
            {
              x: 0.9 + (i % 3) * 0.2,
              y: 0.9 + (i % 3) * 0.2,
              duration: 0.6,
              ease: "power2.out",
            },
            d,
          );
          tl.to(
            pf.material,
            {
              opacity: 0,
              duration: 0.5,
              onComplete: () => {
                pf.visible = false;
              },
            },
            d + 0.35,
          );
        });
        tl.add(() => {
          bug.material.map = texDead;
        }, 0.75)
          .to(
            bug.rotation,
            { z: "+=0.7", duration: 0.09, yoyo: true, repeat: 5 },
            0.75,
          )
          .to(
            bug.scale,
            { x: 0.2, y: 0.2, duration: 0.5, ease: "power2.in" },
            1.4,
          )
          .to(bug.material, { opacity: 0, duration: 0.5 }, 1.4)
          .add(() => {
            bug.visible = false;
          }, 1.9)
          .to(
            can.scale,
            { x: 0.01, y: 0.01, duration: 0.25, ease: "back.in(2)" },
            1.5,
          )
          .add(() => {
            can.visible = false;
            drawStamp(stampCtx, fun.count);
            stampTex.needsUpdate = true;
            stamp.visible = true;
                        stamp.position.set(
              fun.compact ? Math.max(-0.8, Math.min(0.8, bx)) : -2.25,
              fun.compact ? by : 2.3,
              zWall + 0.1 + lift(),
            );
            stamp.material.opacity = 0;
            stamp.scale.set(2.0, 2.0, 1);
            stamp.rotation.z = fun.count % 2 ? -0.06 : 0.06;
            gsap.to(stamp.material, { opacity: 1, duration: 0.15 });
            gsap.to(stamp.scale, {
              x: 1,
              y: 1,
              duration: 0.4,
              ease: "back.out(1.7)",
            });
          }, 1.8)
          .add(() => {
            gsap.to(stamp.material, {
              opacity: 0,
              duration: 0.4,
              onComplete: () => {
                stamp.visible = false;
              },
            });
          }, 4.4)
          .add(() => {
            bug.visible = true;
            bug.scale.set(1, 1, 1);
            bug.material.opacity = 0;
            bug.material.map = texA;
            fun.crawl = true;
            fun.busy = false;
            gsap.to(bug.material, { opacity: 1, duration: 0.6 });
          }, 4.8);
      };

      world.aboutDispose = () => {
        gsap.killTweensOf([
          can.scale,
          can.position,
          can.rotation,
          can.material,
          bug.scale,
          bug.rotation,
          bug.material,
          stamp.material,
          stamp.scale,
        ]);
        puffs.forEach((pf) =>
          gsap.killTweensOf([pf.position, pf.scale, pf.material]),
        );
        [texA, texB, texDead, puffTex, stampTex].forEach((t) => t.dispose());
      };
    }

    if (def.id === "skills") {
      const DESK_Y = 0.95;
      const wood = ink(0xffffff, { tone: 0.9 });
      const woodDk = ink(0xffffff, { tone: 0.84 });
      const dz = zWall + 0.95; // desk centre z

      /* wall: title, shelf with books, sticky notes */
      const title = textPlane(2.6, 0.9, (c, px) => {
        c.font = `400 ${0.7 * px}px ${SERIF}`;
        c.textAlign = "center";
        c.fillText("Skills.", 1.3 * px, 0.68 * px);
      });
      title.position.set(0, 3.45, zWall + 0.02);
      g.add(title);

      box(1.5, 0.07, 0.4, wood, -2.1, 3.0, zWall + 0.2, g);
      let bx = -2.8;
      [
        [0.12, 0.7, 0xc2553b],
        [0.1, 0.55, 0x3b5fc2],
        [0.14, 0.65, 0xd9a441],
        [0.1, 0.5, 0x2f7c7a],
        [0.12, 0.6, 0x1d1d1d],
      ].forEach(([w, h, col]) => {
        box(w, h, 0.28, ink(col), bx + w / 2, 3.035 + h / 2, zWall + 0.2, g);
        bx += w + 0.02;
      });

      [
        { x: 1.9, y: 3.5, color: "#f6e27a", lines: ["ship it"], rot: 0.08 },
        {
          x: 2.45,
          y: 3.0,
          color: "#f6c4d4",
          lines: ["more", "coffee"],
          rot: -0.1,
        },
      ].forEach(({ x, y, color, lines, rot }) => {
        const s = new THREE.Mesh(
          new THREE.PlaneGeometry(0.5, 0.5),
          new THREE.MeshBasicMaterial({ map: stickyTexture(color, lines) }),
        );
        s.position.set(x, y, zWall + 0.02);
        s.rotation.z = rot;
        g.add(s);
      });

      /* desk */
      box(4.2, 0.12, 1.9, wood, 0, DESK_Y - 0.06, dz, g);
      [
        [-1.95, -0.8],
        [1.95, -0.8],
        [-1.95, 0.8],
        [1.95, 0.8],
      ].forEach(([x, z]) =>
        box(
          0.14,
          DESK_Y - 0.12,
          0.14,
          woodDk,
          x,
          (DESK_Y - 0.12) / 2,
          dz + z,
          g,
        ),
      );
      box(3.76, 0.08, 0.08, woodDk, 0, 0.3, dz - 0.8, g);
      box(1.3, 0.28, 1.7, woodDk, 1.0, DESK_Y - 0.26, dz, g);
      box(0.3, 0.05, 0.04, wood, 1.0, DESK_Y - 0.26, dz + 0.87, g);

      /* laptop */
      const LZ = zWall + 0.5; // hinge position
      const laptopMat = ink(0xffffff, { tone: 0.9 });
      box(2.0, 0.06, 1.0, laptopMat, 0, DESK_Y + 0.03, LZ + 0.5, g);
      const kb = new THREE.Mesh(
        new THREE.PlaneGeometry(1.84, 0.92),
        new THREE.MeshBasicMaterial({ map: keyboardTexture() }),
      );
      kb.rotation.x = -Math.PI / 2;
      kb.position.set(0, DESK_Y + 0.064, LZ + 0.5);
      g.add(kb);

      const lid = new THREE.Group();
      lid.position.set(0, DESK_Y + 0.06, LZ);
      lid.rotation.x = -0.22; // leans back
      g.add(lid);
      box(2.0, 1.3, 0.06, laptopMat, 0, 0.65, 0, lid);
      const screen = createSkillScreen();
      const screenMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.84, 1.15),
        new THREE.MeshBasicMaterial({ map: screen.texture }),
      );
      screenMesh.position.set(0, 0.66, 0.034);
      lid.add(screenMesh);

      /* coffee mug on a saucer, with steam */
      const mug = new THREE.Group();
      mug.position.set(1.45, DESK_Y, zWall + 1.35);
      g.add(mug);
      const mugMat = ink(def.color);
      const saucer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.3, 0.03, 24),
        ink(0xffffff, { tone: 0.95 }),
      );
      saucer.position.y = 0.015;
      mug.add(saucer);
      outline(saucer, 40);
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.17, 0.34, 20),
        mugMat,
      );
      cup.position.y = 0.2;
      mug.add(cup);
      outline(cup, 40);
      const coffee = new THREE.Mesh(
        new THREE.CircleGeometry(0.175, 24),
        new THREE.MeshBasicMaterial({ color: 0x4a2c1a }),
      );
      coffee.rotation.x = -Math.PI / 2;
      coffee.position.y = 0.372;
      mug.add(coffee);
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.19, 0.018, 6, 24),
        mugMat,
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.37;
      mug.add(rim);
      const handle = new THREE.Mesh(
        new THREE.TorusGeometry(0.1, 0.025, 6, 14, Math.PI),
        mugMat,
      );
      handle.rotation.z = -Math.PI / 2;
      handle.position.set(0.2, 0.21, 0);
      mug.add(handle);

      const steamTex = steamTexture();
      const wisps = [0, 1, 2].map(() => {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(0.2, 0.53),
          new THREE.MeshBasicMaterial({
            map: steamTex,
            transparent: true,
            opacity: 0,
            depthWrite: false,
          }),
        );
        mug.add(m);
        return m;
      });

      /* pen cup with pens */
      const penCup = new THREE.Group();
      penCup.position.set(-1.75, DESK_Y, zWall + 0.6);
      g.add(penCup);
      const pc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.17, 0.15, 0.42, 16),
        ink(0x2f7c7a),
      );
      pc.position.y = 0.21;
      penCup.add(pc);
      outline(pc, 40);
      const penCols = [0xc2553b, 0x3b5fc2, 0xd9a441, 0xf2d33c, 0x1d1d1d];
      penCols.forEach((col, i) => {
        const a = (i / penCols.length) * Math.PI * 2;
        const len = 0.55 + (i % 3) * 0.08;
        const pen = new THREE.Mesh(
          new THREE.CylinderGeometry(0.016, 0.016, len, 6),
          ink(col),
        );
        pen.position.set(Math.cos(a) * 0.06, 0.1 + len / 2, Math.sin(a) * 0.06);
        pen.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25);
        penCup.add(pen);
      });

      /* pens lying on the desk */
      [
        [-1.0, 1.75, 0.3, 0xc2553b],
        [-0.85, 1.85, -0.2, 0x3b5fc2],
      ].forEach(([x, z, ry, col]) => {
        const pen = new THREE.Mesh(
          new THREE.CylinderGeometry(0.016, 0.016, 0.6, 6),
          ink(col),
        );
        pen.rotation.set(0, ry, Math.PI / 2);
        pen.position.set(x - 0.35, DESK_Y + 0.016, zWall + z);
        g.add(pen);
      });

      /* notebook */
      const nb = new THREE.Group();
      nb.position.set(-1.6, DESK_Y, zWall + 1.45);
      nb.rotation.y = 0.12;
      g.add(nb);
      box(0.8, 0.05, 1.0, ink(0x3b5fc2), 0, 0.025, 0, nb);
      const nbTop = new THREE.Mesh(
        new THREE.PlaneGeometry(0.72, 0.92),
        new THREE.MeshBasicMaterial({ map: notebookTexture() }),
      );
      nbTop.rotation.x = -Math.PI / 2;
      nbTop.position.y = 0.054;
      nb.add(nbTop);

      /* desk lamp */
      const lamp = new THREE.Group();
      lamp.position.set(1.85, DESK_Y, zWall + 0.4);
      g.add(lamp);
      const lampMat = ink(0x2f7c7a);
      const lb = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.25, 0.07, 20),
        lampMat,
      );
      lb.position.y = 0.035;
      lamp.add(lb);
      outline(lb, 40);
      const a1 = new THREE.Group();
      a1.position.y = 0.07;
      a1.rotation.z = 0.15;
      lamp.add(a1);
      box(0.05, 0.95, 0.05, lampMat, 0, 0.475, 0, a1);
      const a2 = new THREE.Group();
      a2.position.y = 0.95;
      a2.rotation.z = 0.45;
      a1.add(a2);
      box(0.05, 0.7, 0.05, lampMat, 0, 0.35, 0, a2);
      const a3 = new THREE.Group();
      a3.position.y = 0.7;
      a3.rotation.z = 1.8; // points the shade down and toward the laptop
      a2.add(a3);
      const shade = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.08, 0.3, 16),
        lampMat,
      );
      shade.position.y = 0.12;
      a3.add(shade);
      outline(shade, 40);
      const lampBulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 12, 8),
        bulbMat,
      );
      lampBulb.position.y = 0.3;
      a3.add(lampBulb);

      /* chair (delete this block if it gets in the camera's way) */
      const chair = new THREE.Group();
      chair.position.set(-0.45, 0, zWall + 2.6);
      chair.rotation.y = 0.2;
      g.add(chair);
      const chairMat = ink(0xc2553b);
      box(0.85, 0.08, 0.8, chairMat, 0, 0.5, 0, chair);
      box(0.85, 0.55, 0.07, chairMat, 0, 0.85, 0.38, chair);
      [
        [-0.36, -0.33],
        [0.36, -0.33],
        [-0.36, 0.33],
        [0.36, 0.33],
      ].forEach(([x, z]) => box(0.07, 0.46, 0.07, woodDark, x, 0.23, z, chair));

      /* animation: steam + screen cycling, chained onto the existing update */
      const prevUpdate = world.update;
      let t0 = null;
      let lastKey = -1;
      world.restartSkills = () => {
        t0 = null;
        lastKey = -1;
      };
      world.update = (t) => {
        prevUpdate(t);

        wisps.forEach((m, i) => {
          const life = (t * 0.22 + i / 3) % 1;
          m.position.set(
            (i - 1) * 0.07 +
              Math.sin(t * 1.4 + i * 2) * 0.04 +
              Math.sin(life * 6) * 0.03,
            0.62 + life * 0.75,
            0,
          );
          m.scale.setScalar(0.7 + life * 0.7);
          m.material.opacity = Math.sin(Math.PI * life) * 0.8;
        });

        if (t0 === null) t0 = t;
        const tt = t - t0;
        const idx = Math.floor(tt / SKILL_SECONDS) % SKILL_SCREENS.length;
        const local = tt % SKILL_SECONDS;
        const shown = Math.min(
          SKILL_SCREENS[idx].items.length,
          Math.floor(local / 0.35),
        );
        const bar = Math.floor((local / SKILL_SECONDS) * 40);
        const cursor = Math.floor(tt * 2) % 2;
        const key = ((idx * 10 + shown) * 50 + bar) * 2 + cursor;
        if (key !== lastKey) {
          lastKey = key;
          screen.draw(idx, shown, local / SKILL_SECONDS, cursor);
        }
      };
    }

        if (def.id === "work") {
      buildBalcony({
        parent: g,
        zWall,
        world,
        link,
        hits,
        projects: PROJECT_CARDS.map(withDefaults),
        // the same postcard drawings as before: colour + pencil-grey versions
        cardTextures: (p, i) => ({
          color: drawCard(p, true, i * 17 + 3),
          mono: drawCard(p, false, i * 17 + 3),
        }),
        ink,
        box,
      });

      /* Anything tagged workTitle (drawn on top, depthTest off) only shows once the
         camera is inside this room, so it can't be seen through the corridor walls. */
      const workCam = new THREE.Vector3();
      const workTmp = new THREE.Vector3();
      const workProbe = new THREE.Mesh(
        new THREE.PlaneGeometry(0.01, 0.01),
        new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })
      );
      workProbe.frustumCulled = false;
      workProbe.position.set(0, 1, -3);
      workProbe.onBeforeRender = (renderer, _scene, camera) => workCam.setFromMatrixPosition(camera.matrixWorld);
      g.add(workProbe);

      let workTagged = [];
      let workTries = 0;
      const prevWorkUpdate = world.update;
      world.update = (t) => {
        prevWorkUpdate(t);
        // buildBalcony may add the title a little later, so keep looking for a short while
        if (!workTagged.length && workTries++ < 300) {
          g.traverse((o) => {
            if (o.userData.workTitle) workTagged.push(o);
          });
        }
        const inside = g.worldToLocal(workTmp.copy(workCam)).z < -0.3;
        workTagged.forEach((o) => (o.visible = inside));
      };
    }
    if (def.id === "contact") {
      buildNightContact({
        parent: g,
        zWall,
        world,
        link,
        hits,
        links: LINKS,
        ink,
        box,
      });
    }
    world.rooms[index] = { group: g, hits };
    world.roomPose[index] = {
      x: def.side * (3.0 + 2.7),
      y: 1.65,
      z: def.z,
      lx: def.side * (3.0 + ROOM_D),
      ly: 2.0,
      lz: def.z,
    };
  };
  DOORS.forEach(buildRoom);

  /* ---------------- housekeeping ---------------- */

  world.setResolution = (w, h) => {
    lineMat.resolution.set(w, h);
    lineMat2.resolution.set(w, h);
    if (world.layoutContact && h) world.layoutContact(w / h);
    if (world.layoutWork && h) world.layoutWork(w / h);
        if (world.layoutAbout && h) world.layoutAbout(w / h);
  };

  world.dispose = () => {
    if (world.aboutDispose) world.aboutDispose();
    if (world.contactDispose) world.contactDispose();
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => {
          if (m.map && m.map !== characterTexture) m.map.dispose();
          if (m.uniforms) {
            Object.values(m.uniforms).forEach((u) => {
              if (u.value && u.value.isTexture && u.value !== characterTexture)
                u.value.dispose();
            });
          }
          m.dispose();
        });
      }
    });
    lineMat.dispose();
    lineMat2.dispose();
  };

  return world;
}
