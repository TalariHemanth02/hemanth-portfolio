import * as THREE from "three";

/* Front door (single leaf, arched window, four panels, stickers), wooden frame and cat. */

const INK = "#2a2018";
const WOOD = "#b98a5a";
const WOOD_DARK = "#9c6f45";
const WOOD_LIGHT = "#c99b6a";
const SANS = '"Inter Tight", Arial, sans-serif';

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

function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.lineCap = "round";
  g.lineJoin = "round";
  return [c, g];
}

function texture(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace; // the shader below writes colours as drawn
  t.anisotropy = 8;
  return t;
}

/* fill the current path, then outline it in ink */
function paint(g, fill, lw = 5) {
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  g.strokeStyle = INK;
  g.lineWidth = lw;
  g.stroke();
}

function rect(g, x, y, w, h, fill, lw, radius = 4) {
  g.beginPath();
  g.roundRect(x, y, w, h, radius);
  paint(g, fill, lw);
}

/* long wavy wood grain inside a box */
function grain(g, x, y, w, h, r, count, vertical = true) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.strokeStyle = "rgba(75,45,20,0.38)";
  for (let i = 0; i < count; i++) {
    g.lineWidth = 1 + r() * 2;
    const len = (vertical ? h : w) * (0.2 + r() * 0.5);
    const px = x + r() * w;
    const py = y + r() * h;
    const bend = (r() - 0.5) * 12;
    g.beginPath();
    g.moveTo(px, py);
    if (vertical) g.quadraticCurveTo(px + bend, py + len / 2, px, py + len);
    else g.quadraticCurveTo(px + len / 2, py + bend, px + len, py);
    g.stroke();
  }
  g.restore();
}

function woodTexture(w, h, seed) {
  const [c, g] = canvas(w, h);
  const r = rng(seed);
  g.fillStyle = WOOD_DARK;
  g.fillRect(0, 0, w, h);
  grain(g, 0, 0, w, h, r, 22, h > w);
  rect(g, 3, 3, w - 6, h - 6, null, 6, 0);
  return texture(c);
}

function sticker(g, x, y, w, h, fill, label, deg, shape = "tag", color = "#161616") {
  g.save();
  g.translate(x, y);
  g.rotate((deg * Math.PI) / 180);
  g.beginPath();
  if (shape === "circle") g.arc(0, 0, w / 2, 0, Math.PI * 2);
  else if (shape === "hex") {
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i + Math.PI / 6;
      g.lineTo((Math.cos(a) * w) / 2, (Math.sin(a) * w) / 2);
    }
    g.closePath();
  } else if (shape === "shield") {
    g.moveTo(-w / 2, -h / 2);
    g.lineTo(w / 2, -h / 2);
    g.lineTo(w * 0.4, h * 0.3);
    g.lineTo(0, h / 2);
    g.lineTo(-w * 0.4, h * 0.3);
    g.closePath();
  } else g.roundRect(-w / 2, -h / 2, w, h, shape === "pill" ? h / 2 : 6);
  paint(g, fill, 3.5);
  g.fillStyle = color;
  g.textAlign = "center";
  g.textBaseline = "middle";
  let em = Math.min(h * 0.55, 34);
  g.font = `700 ${em}px ${SANS}`;
  while (g.measureText(label).width > w * 0.82 && em > 10) g.font = `700 ${--em}px ${SANS}`;
  g.fillText(label, 0, 1);
  g.restore();
}

export function doorTexture() {
  const W = 720;
  const H = 1020;
  const [c, g] = canvas(W, H);
  const r = rng(12);
  g.fillStyle = WOOD;
  g.fillRect(0, 0, W, H);
  grain(g, 0, 0, W, H, r, 110);
  rect(g, 4, 4, W - 8, H - 8, null, 8, 0);

  /* arched window */
  const cx = 360;
  const cy = 300;
  const arch = (rad) => {
    g.beginPath();
    g.arc(cx, cy, rad, Math.PI, Math.PI * 2);
    g.closePath();
  };
  arch(250);
  paint(g, WOOD_LIGHT, 7);
  arch(218);
  paint(g, "#cfe3ea", 6);
  g.strokeStyle = "#ffffff";
  g.lineWidth = 7;
  [[190, 250, 250, 165], [215, 262, 250, 212], [420, 190, 465, 135], [470, 260, 520, 200]].forEach(([a, b, d, e]) => {
    g.beginPath();
    g.moveTo(a, b);
    g.lineTo(d, e);
    g.stroke();
  });
  /* spokes: a thick ink line with a thinner wood line on top */
  [Math.PI * 1.25, Math.PI * 1.5, Math.PI * 1.75].forEach((a) => {
    [[24, INK], [14, WOOD_LIGHT]].forEach(([lw, col]) => {
      g.strokeStyle = col;
      g.lineWidth = lw;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(a) * 214, cy + Math.sin(a) * 214);
      g.stroke();
    });
  });
  arch(70);
  paint(g, WOOD_LIGHT, 6);
  rect(g, 100, 298, 520, 24, WOOD_LIGHT, 5);

  /* four raised panels */
  [[90, 370, 220, 270], [410, 370, 220, 270], [90, 705, 220, 250], [410, 705, 220, 250]].forEach(([x, y, w, h]) => {
    rect(g, x, y, w, h, WOOD_DARK, 6);
    rect(g, x + 20, y + 20, w - 40, h - 40, WOOD_LIGHT, 4);
    grain(g, x + 22, y + 22, w - 44, h - 44, r, 10);
    [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(([px, py, sx, sy]) => {
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px + 20 * sx, py + 20 * sy);
      paint(g, null, 3);
    });
  });

  sticker(g, 148, 418, 80, 36, "#eceae4", "HTML5", -8);
  sticker(g, 205, 462, 88, 88, "#f2d33c", "JS", -3, "circle");
  sticker(g, 232, 542, 90, 90, "#1d1d1d", "Next.js", 5, "circle", "#ffffff");
  sticker(g, 185, 600, 130, 44, "#4fb8c4", "Tailwind", -3, "pill");
  sticker(g, 512, 450, 94, 94, "#6cc4e4", "React", 4, "circle");
  sticker(g, 495, 535, 92, 92, "#83c25a", "Node.js", -4, "hex");
  sticker(g, 525, 604, 80, 40, "#eceae4", "</>", 7);
  sticker(g, 195, 760, 130, 44, "#8cc56a", "MongoDB", 4, "pill");
  sticker(g, 162, 838, 90, 42, "#ef8a52", "Git", -7);
  sticker(g, 232, 890, 72, 72, "#a47bf0", "Figma", 6, "hex");
  sticker(g, 525, 770, 96, 92, "#4a78d0", "CSS3", 3, "shield", "#ffffff");
  sticker(g, 500, 850, 112, 44, "#88ce02", "GSAP", -5, "pill");
  sticker(g, 568, 905, 56, 50, "#1d1d1d", "▲", 4, "tag", "#ffffff");

  /* peephole, hinges, handle and keyhole */
  g.beginPath();
  g.arc(360, 425, 13, 0, Math.PI * 2);
  paint(g, "#5b5750", 4);
  [200, 800].forEach((y) => {
    rect(g, 4, y, 24, 110, "#b9bcc0", 4);
    [y + 36, y + 74].forEach((yy) => rect(g, 4, yy, 24, 2, null, 3, 0));
  });
  rect(g, 630, 530, 58, 180, "#c9ccd0", 5, 14);
  rect(g, 520, 560, 140, 30, "#d8dbde", 5, 15);
  g.beginPath();
  g.arc(659, 575, 23, 0, Math.PI * 2);
  paint(g, "#d8dbde", 5);
  g.beginPath();
  g.arc(659, 655, 9, 0, Math.PI * 2);
  g.fillStyle = INK;
  g.fill();
  g.fillRect(655, 658, 8, 26);
  return texture(c);
}

export function catTexture() {
  const [c, g] = canvas(420, 480);
  const FUR = "#f6f4ef";
  const GREY = "#b9b6b0";
  const blob = (x, y, rx, ry, fill, lw = 6) => {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    paint(g, fill, lw);
  };
  /* tail curling up on the right */
  [[42, INK], [30, GREY]].forEach(([lw, col]) => {
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(255, 440);
    g.bezierCurveTo(370, 470, 405, 390, 368, 345);
    g.bezierCurveTo(345, 315, 362, 285, 385, 290);
    g.stroke();
  });
  /* body */
  g.beginPath();
  g.moveTo(125, 260);
  g.bezierCurveTo(70, 350, 70, 455, 130, 462);
  g.lineTo(270, 462);
  g.bezierCurveTo(330, 455, 325, 350, 270, 260);
  g.closePath();
  paint(g, FUR, 6);
  blob(108, 405, 24, 40, GREY, 0.01);
  blob(292, 400, 22, 38, GREY, 0.01);
  /* front legs */
  [162, 232].forEach((x) => {
    rect(g, x - 27, 355, 54, 110, FUR, 6, 26);
    [x - 9, x + 9].forEach((tx) => rect(g, tx, 446, 1, 16, null, 3, 0));
  });
  /* ears */
  [-1, 1].forEach((d) => {
    g.beginPath();
    g.moveTo(198 + d * 118, 150);
    g.lineTo(198 + d * 104, 28);
    g.lineTo(198 + d * 30, 95);
    g.closePath();
    paint(g, GREY, 6);
    g.beginPath();
    g.moveTo(198 + d * 96, 122);
    g.lineTo(198 + d * 90, 62);
    g.lineTo(198 + d * 52, 98);
    g.closePath();
    g.fillStyle = "#f2b8b5";
    g.fill();
  });
  /* head with grey patches over the eyes */
  blob(198, 185, 128, 105, FUR);
  g.save();
  g.beginPath();
  g.ellipse(198, 185, 125, 102, 0, 0, Math.PI * 2);
  g.clip();
  g.fillStyle = GREY;
  [-1, 1].forEach((d) => {
    g.beginPath();
    g.ellipse(198 + d * 82, 110, 68, 80, d * 0.5, 0, Math.PI * 2);
    g.fill();
  });
  g.restore();
  blob(198, 185, 128, 105, null);
  [148, 248].forEach((x) => {
    blob(x, 185, 15, 19, "#1c1612", 2);
    g.beginPath();
    g.arc(x + 5, 178, 5, 0, Math.PI * 2);
    g.fillStyle = "#ffffff";
    g.fill();
    g.fillStyle = "rgba(240,140,140,0.55)";
    g.beginPath();
    g.ellipse(x + (x < 198 ? -18 : 18), 222, 24, 14, 0, 0, Math.PI * 2);
    g.fill();
  });
  blob(198, 213, 10, 7, "#e88f8f", 4);
  g.beginPath();
  g.moveTo(172, 228);
  g.quadraticCurveTo(185, 248, 198, 224);
  g.quadraticCurveTo(211, 248, 224, 228);
  paint(g, null, 4);
  [-1, 1].forEach((d) => {
    [[192, 180], [214, 214], [234, 250]].forEach(([y1, y2]) => {
      g.beginPath();
      g.moveTo(198 + d * 108, y1 + 4);
      g.lineTo(198 + d * 172, y2);
      paint(g, null, 4);
    });
  });
  return texture(c);
}

/* pencil black and white, fading to colour as uReveal goes from 0 to 1 */
const VS = `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FS = `
uniform sampler2D uMap;
uniform float uReveal;
varying vec2 vUv;
void main(){
  vec4 tex = texture2D(uMap, vUv);
  if (tex.a < 0.04) discard;
  float g = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
  vec3 mono = mix(vec3(0.1), vec3(0.965, 0.962, 0.95), smoothstep(0.05, 0.65, g));
  gl_FragColor = vec4(mix(mono, tex.rgb, uReveal), tex.a);
}`;

export function dogTexture() {
  const [c, g] = canvas(420, 480);
  const TAN = "#d9a066";
  const BROWN = "#8a5a35";
  const CREAM = "#f7efe0";
  const oval = (x, y, rx, ry, fill, lw = 6, rot = 0) => {
    g.beginPath();
    g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    paint(g, fill, lw);
  };
  /* wagging tail on the left */
  [[42, INK], [30, TAN]].forEach(([lw, col]) => {
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(150, 430);
    g.quadraticCurveTo(50, 440, 48, 335);
    g.stroke();
  });
  /* body and chest */
  g.beginPath();
  g.moveTo(140, 250);
  g.bezierCurveTo(80, 340, 80, 455, 140, 462);
  g.lineTo(285, 462);
  g.bezierCurveTo(345, 455, 340, 340, 285, 250);
  g.closePath();
  paint(g, TAN, 6);
  oval(212, 345, 52, 80, CREAM, 0.01);
  /* front legs */
  [177, 247].forEach((x) => {
    rect(g, x - 28, 352, 56, 113, CREAM, 6, 26);
    [x - 9, x + 9].forEach((tx) => rect(g, tx, 446, 1, 16, null, 3, 0));
  });
  /* collar and tag */
  rect(g, 136, 270, 152, 28, "#d9534f", 5, 14);
  oval(212, 310, 17, 17, "#f2d33c", 5);
  /* head, muzzle and eye patch */
  oval(212, 175, 118, 108, TAN);
  oval(261, 150, 43, 48, BROWN, 0.01, -0.3);
  oval(212, 225, 74, 54, CREAM, 5);
  /* floppy ears */
  oval(92, 165, 44, 92, BROWN, 6, 0.28);
  oval(332, 165, 44, 92, BROWN, 6, -0.28);
  /* eyes */
  [168, 256].forEach((x) => {
    oval(x, 156, 14, 18, "#1c1612", 2);
    g.beginPath();
    g.arc(x + 5, 149, 5, 0, Math.PI * 2);
    g.fillStyle = "#ffffff";
    g.fill();
  });
  /* tongue, mouth, nose */
  g.beginPath();
  g.moveTo(190, 240);
  g.bezierCurveTo(188, 300, 236, 300, 234, 240);
  g.closePath();
  paint(g, "#ee8a92", 5);
  g.beginPath();
  g.moveTo(172, 236);
  g.quadraticCurveTo(192, 256, 212, 232);
  g.quadraticCurveTo(232, 256, 252, 236);
  paint(g, null, 5);
  oval(212, 206, 27, 19, "#2a2018", 3);
  return texture(c);
}

export function buildEntrance({ exterior, world, box, outline, standing }) {
  const uReveal = { value: 0 }; // shared, so door, frame and cat colour in together
  const flat = (map) =>
    new THREE.ShaderMaterial({
      uniforms: { uMap: { value: map }, uReveal },
      vertexShader: VS,
      fragmentShader: FS,
      transparent: true,
    });

  /* door, frame and threshold scale together: raise or lower DOOR_SCALE to resize */
  const DOOR_SCALE = 1.3;
  const door = new THREE.Group();
  door.scale.setScalar(DOOR_SCALE);
  exterior.add(door);

  /* wooden frame and threshold */
  const jamb = flat(woodTexture(72, 1092, 3));
  box(0.24, 3.64, 0.34, jamb, -1.32, 1.82, 0.14, door);
  box(0.24, 3.64, 0.34, jamb, 1.32, 1.82, 0.14, door);
  box(2.88, 0.24, 0.34, flat(woodTexture(864, 72, 5)), 0, 3.52, 0.14, door);
  box(2.9, 0.1, 0.7, flat(woodTexture(870, 210, 7)), 0, 0.05, 0.5, door);

  /* one door, hinged on the left */
  const side = new THREE.MeshBasicMaterial({ color: 0xd9d8d4 });
  const pivot = new THREE.Group();
  pivot.position.set(-1.2, 0, 0.14);
  const face = flat(doorTexture());
  world.pictureMats.push(face); // the component fades uReveal on hover
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.4, 0.1), [side, side, side, side, face, side]);
  leaf.position.set(1.2, 1.7, 0);
  pivot.add(leaf);
  outline(leaf);
  leaf.userData.enter = true;
  leaf.userData.reveal = face;
  world.enterHits.push(leaf);
  door.add(pivot);
  world.leaves.left = pivot;
  world.leaves.right = new THREE.Group(); // the component still animates a right leaf

  const catMap = catTexture();
  const cat = standing(catMap, 1.45, 1.66, 2.7, 0.83, 0.9);
  cat.material.dispose();
  cat.material = flat(catMap);

  const dogMap = dogTexture();
  const dog = standing(dogMap, 1.65, 1.89, -2.75, 0.95, 0.9);
  dog.material.dispose();
  dog.material = flat(dogMap);
}