import * as THREE from "three";

/* Torn, cursor-following colour reveal laid over the pencil drawing. */

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const fragmentShader = `
uniform sampler2D uColor;
uniform sampler2D uMask;
uniform float uTime;
uniform float uAspect;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

void main() {
  vec2 p = vUv * vec2(1.0, uAspect); // keeps the noise square
  vec2 warp = vec2(noise(p * 9.0 + uTime * 0.6), noise(p * 9.0 - uTime * 0.6)) - 0.5;
  float m = texture2D(uMask, vUv + warp * 0.09).r;
  float n = noise(p * 28.0) * 0.65 + noise(p * 70.0) * 0.35; // ragged edge
  float cut = smoothstep(0.40, 0.43, m * (0.5 + n));
  vec4 c = texture2D(uColor, vUv);
  gl_FragColor = vec4(c.rgb, c.a * cut);
  #include <colorspace_fragment>
}`;

const usesTexture = (material, tex) =>
  [].concat(material).some(
    (m) => m && (m.map === tex || Object.values(m.uniforms || {}).some((u) => u && u.value === tex))
  );

export function attachColorReveal({ root, sketchTexture, colorTexture }) {
  const targets = [];
  root.traverse((o) => {
    if (o.isMesh && usesTexture(o.material, sketchTexture)) targets.push(o);
  });
  if (!targets.length) console.warn("colorReveal: no mesh uses the sketch texture");

  const canvas = document.createElement("canvas");
  canvas.width = 204;
  const aspect = colorTexture.image.height / colorTexture.image.width;
  canvas.height = Math.round(canvas.width * aspect);
  const g = canvas.getContext("2d");
  g.fillStyle = "#000";
  g.fillRect(0, 0, canvas.width, canvas.height);
  const mask = new THREE.CanvasTexture(canvas);

  colorTexture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: colorTexture }, uMask: { value: mask }, uTime: { value: 0 }, uAspect: { value: aspect } },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const overlays = targets.map((mesh) => {
    const o = new THREE.Mesh(mesh.geometry, material);
    o.renderOrder = mesh.renderOrder + 1;
    o.raycast = () => {}; // never steals clicks
    mesh.add(o);
    return o;
  });

  let aim = null; // where the cursor is on the picture
  let prev = null;

  const stamp = (x, y) => {
    const r = canvas.width * 0.32; // size of the patch
    const grad = g.createRadialGradient(x, y, r * 0.3, x, y, r);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  };

  return {
    point(raycaster) {
      const hit = raycaster.intersectObjects(targets, false)[0];
      aim = hit && hit.uv ? { x: hit.uv.x * canvas.width, y: (1 - hit.uv.y) * canvas.height } : null;
    },
    clear() {
      aim = null;
    },
    update(dt, time) {
      material.uniforms.uTime.value = time;
      // old colour fades away behind the cursor (raise 2.2 for a shorter trail)
      g.fillStyle = `rgba(0,0,0,${1 - Math.exp(-dt * 2.2)})`;
      g.fillRect(0, 0, canvas.width, canvas.height);
      if (aim) {
        const from = prev || aim;
        const steps = Math.max(1, Math.ceil(Math.hypot(aim.x - from.x, aim.y - from.y) / 8));
        for (let i = 1; i <= steps; i++) {
          stamp(from.x + ((aim.x - from.x) * i) / steps, from.y + ((aim.y - from.y) * i) / steps);
        }
      }
      prev = aim;
      mask.needsUpdate = true;
    },
    dispose() {
      overlays.forEach((o) => o.removeFromParent());
      material.dispose();
      mask.dispose();
      colorTexture.dispose();
    },
  };
}

/* The drawing in the round window at the far end of the corridor. */
export function addWindowPortrait({ scene, loader, onReady }) {
  loader.load("/window-sketch.png", (sketchTexture) => {
    sketchTexture.colorSpace = THREE.SRGBColorSpace;
    sketchTexture.anisotropy = 8;
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(1.18, 64),
      new THREE.MeshBasicMaterial({ map: sketchTexture, color: 0xf6f5f2, transparent: true })
    );
    disc.position.set(0, 2.4, -39.87); // just in front of the white window
    scene.add(disc);
    loader.load("/window-color.png", (colorTexture) => {
      onReady(attachColorReveal({ root: disc, sketchTexture, colorTexture }));
    });
  });
}