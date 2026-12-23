import * as THREE from "three";
import { gsap } from "gsap";

/* ------------------------------------------------------------------ */
/*  The brick front of the house.                                       */
/*  Cleaner bricks (one steady pencil line, small tone changes), and a  */
/*  Venom-style load that runs along the BRICK EDGES: black goo bursts  */
/*  out of the door and crawls through the mortar lines in curling      */
/*  tendrils, swollen and glossy at the front. Behind it the goo thins  */
/*  into the pencil outline of each brick and the brick fills appear.   */
/*                                                                      */
/*  Self-contained: buildVenomWall({ parent, world }) adds the wall to  */
/*  `parent` and returns { update(t), play() }. It animates itself, so  */
/*  nothing needs to call update.                                       */
/* ------------------------------------------------------------------ */

const TILE = 2.88; // metres per texture repeat (8 bricks across, 24 rows)
const ORIGIN = [0, 1.9]; // where the symbiote starts: the middle of the door
const P_END = 1.5; // progress at which the wall is fully bricks
const DURATION = 4.2; // seconds for the whole spread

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

/* Running-bond bricks. Each brick is drawn from its own seed, and the ones
   that cross the left/right edge are drawn twice with the same seed, so the
   texture repeats without a visible seam. Two canvases come out of this:
     color: the finished bricks (fills + one pencil outline)
     thick: a soft, bright-in-the-middle mask along every brick edge. The
            shader thresholds it: a low threshold gives fat goo, a high one
            gives a thin line. */
const S = 1024;
const COLS = 8;
const ROWS = 24;
const BW = S / COLS;
const BH = S / ROWS;

function brickGeom(row, colMod, x, y) {
  const r = rng(row * 97 + colMod * 31 + 7);
  const tone = 238 + Math.floor(r() * 12);
  const t = r() < 0.12 ? tone - 14 : tone; // the odd darker brick
  const gap = 2.2;
  const x0 = x + gap;
  const y0 = y + gap;
  const w = BW - gap * 2;
  const h = BH - gap * 2;
  const j = () => (r() - 0.5) * 1.4;
  const corners = [
    [x0 + j(), y0 + j()],
    [x0 + w + j(), y0 + j()],
    [x0 + w + j(), y0 + h + j()],
    [x0 + j(), y0 + h + j()],
  ];
  const hatch = r() < 0.1;
  return { x0, y0, w, h, t, corners, hatch };
}

export function brickTextures() {
  const mk = () => {
    const c = document.createElement("canvas");
    c.width = S;
    c.height = S;
    return [c, c.getContext("2d")];
  };
  const [cc, g] = mk();
  const [ct, gt] = mk();

  g.fillStyle = "#f2f1ed"; // mortar
  g.fillRect(0, 0, S, S);
  gt.fillStyle = "#000";
  gt.fillRect(0, 0, S, S);

  const path = (ctx, corners) => {
    ctx.beginPath();
    corners.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.closePath();
  };

  for (let row = 0; row < ROWS; row++) {
    const off = (row % 2) * (BW / 2);
    for (let col = -1; col <= COLS; col++) {
      const m = brickGeom(row, ((col % COLS) + COLS) % COLS, col * BW + off, row * BH);

      // colour: fill, one clean outline, and the odd bit of shading
      g.fillStyle = `rgb(${m.t},${m.t - 1},${m.t - 3})`;
      g.fillRect(m.x0, m.y0, m.w, m.h);
      g.strokeStyle = "rgba(38,38,38,0.78)";
      g.lineWidth = 2.2;
      g.lineJoin = "round";
      path(g, m.corners);
      g.stroke();
      if (m.hatch) {
        g.strokeStyle = "rgba(38,38,38,0.2)";
        g.lineWidth = 1.2;
        g.lineCap = "round";
        for (let k = 0; k < 4; k++) {
          const sx = m.x0 + 8 + k * 9;
          g.beginPath();
          g.moveTo(sx, m.y0 + m.h - 3);
          g.lineTo(sx + 10, m.y0 + 3);
          g.stroke();
        }
      }

      // mask: the same outline, stroked several times from wide to narrow
      gt.lineJoin = "round";
      [16, 12, 9, 6, 3].forEach((lw) => {
        gt.strokeStyle = "rgba(255,255,255,0.3)";
        gt.lineWidth = lw;
        path(gt, m.corners);
        gt.stroke();
      });
    }
  }

  const color = new THREE.CanvasTexture(cc);
  const thick = new THREE.CanvasTexture(ct);
  [color, thick].forEach((t) => {
    t.colorSpace = THREE.NoColorSpace; // our shader writes these straight to the screen
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
  });
  return { color, thick };
}

const WALL_VS = `
varying vec3 vW;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vW = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

/* d = distance from the door, pushed in or out by "tendrils" that reach
   further in some directions than others and keep writhing. The goo has
   reached a point where d < front, but it only ever shows ON the brick
   edges: the soft edge mask (uThick) is thresholded, fat at the front of the
   goo and thinning to a pencil line behind it. */
const WALL_FS = `
uniform sampler2D uMap;
uniform sampler2D uThick;
uniform vec2 uTile;
uniform vec2 uOrigin;
uniform float uProgress;
uniform float uTime;
varying vec3 vW;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p *= 2.03; a *= 0.5; }
  return v;
}

void main(){
  vec3 paper = vec3(0.965, 0.962, 0.95);
  vec2 uv = vW.xy / uTile;
  vec3 brick = texture2D(uMap, uv).rgb;
  if (uProgress >= ${P_END.toFixed(2)}) { gl_FragColor = vec4(brick, 1.0); return; }
  float thick = texture2D(uThick, uv).r;

  vec2 p = (vW.xy - uOrigin) * vec2(1.0, 1.25);
  float t = uTime;

  // warp the space first, so the tendrils curve and writhe instead of running dead straight
  vec2 q = p + (vec2(fbm(p * 0.45 + vec2(t * 0.18, 0.0)), fbm(p * 0.45 + vec2(9.1, -t * 0.14))) - 0.5) * 3.4;
  float dist = length(q);
  vec2 dir = q / max(dist, 2.0); // soft right next to the door

  // tendrils: how far the goo reaches depends on the direction, and it moves
  float r1 = vnoise(dir * 4.5 + vec2(t * 0.30, -t * 0.20));
  float r2 = vnoise(dir * 9.0 + vec2(-t * 0.45, t * 0.35));
  float rays = r1 * 0.65 + r2 * 0.35;
  float reach = 4.5 * smoothstep(0.25, 0.85, rays) + 2.0 * rays;
  float ragged = (fbm(vW.xy * 1.5 + vec2(0.0, t * 0.5)) - 0.5) * 3.0;
  float d = dist - reach + ragged;

  float front = uProgress * 28.0 - 12.5;
  float band = 6.0;
  float behind = 1.0 - smoothstep(-0.05, 0.05, d - front); // 1 once the goo has passed
  float s = clamp((front - d) / band, 0.0, 1.0);           // 0 at the front, 1 well behind it

  // fat at the front, thin behind: the goo line gets thinner as s grows
  float th = mix(0.08, 0.72, smoothstep(0.0, 0.85, s));
  float line = smoothstep(th - 0.07, th + 0.07, thick);

  // wet, glossy goo: near-black with a sheen that slides along the leading edge
  float sheen = fbm(vW.xy * 2.2 + vec2(t * 0.3, -t * 1.1));
  float rim = smoothstep(0.0, 0.25, s) * (1.0 - smoothstep(0.25, 0.8, s));
  vec3 goo = vec3(0.035, 0.035, 0.045);
  goo += vec3(0.34, 0.38, 0.47) * rim * (0.25 + 0.75 * sheen) * smoothstep(0.35, 0.8, thick);
  goo += vec3(0.30, 0.34, 0.42) * pow(sheen, 5.0) * 0.45 * (1.0 - smoothstep(0.0, 0.7, s)) * line;

  // fine feelers: hairlines of goo running along the edges just ahead of the front
  float feeler = smoothstep(0.78, 0.86, thick) * (1.0 - smoothstep(front, front + 1.8, d)) * (1.0 - behind);

  vec3 col = paper;
  float fillA = smoothstep(0.55, 1.0, s) * behind; // brick fills come in once the goo has thinned
  col = mix(col, brick, fillA);
  float gooA = line * behind * (1.0 - smoothstep(0.85, 1.0, s)); // hands over to the pencil line in the brick texture
  col = mix(col, goo, gooA);
  col = mix(col, vec3(0.05), feeler * 0.9);

  gl_FragColor = vec4(col, 1.0);
}`;

export function buildVenomWall({ parent, world }) {
  const tx = brickTextures();
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tx.color },
      uThick: { value: tx.thick },
      uTile: { value: new THREE.Vector2(TILE, TILE) },
      uOrigin: { value: new THREE.Vector2(ORIGIN[0], ORIGIN[1]) },
      uProgress: { value: 0 }, // 0 = blank paper wall, P_END = finished bricks
      uTime: { value: 0 },
    },
    vertexShader: WALL_VS,
    fragmentShader: WALL_FS,
  });

  // same three pieces as before: left, right, and above the door
  const pieces = [];
  const piece = (x0, x1, y0, y1) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), mat);
    // a hair in front of z = 0, where the corridor's wall and ceiling edges end. Exactly on
    // z = 0 those pencil edges flicker through the bricks as a big outline around the door.
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0.07);
    parent.add(m);
    pieces.push(m);
  };
  piece(-18, -1.56, 0, 13);
piece(1.56, 18, 0, 13);
piece(-1.56, 1.56, 4.52, 13);

  // drives its own clock whenever the wall is drawn, so it never depends on world.update
  pieces[0].onBeforeRender = () => {
    mat.uniforms.uTime.value = performance.now() / 1000;
  };

  let started = false;
  const play = () => {
    if (started) return;
    started = true;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      mat.uniforms.uProgress.value = P_END; // no animation: just the finished wall
      return;
    }
    gsap.to(mat.uniforms.uProgress, { value: P_END, duration: DURATION, ease: "power2.inOut" });
  };
  world.playIntro = play;
  // starts by itself shortly after the scene is built (as the loader fades away)
  gsap.delayedCall(1.4, play);

  return {
    play,
    update: () => {}, // kept so older code that calls it still works
  };
}