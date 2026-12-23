"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { gsap } from "gsap";
import {
  buildWorld,
  DOORS,
  START_Z,
  END_Z,
  progressForDoor,
} from "./BuildWorld";
import { PHOTOS } from "./PhotoFrames";
import { attachColorReveal, addWindowPortrait } from "./colorReveal";
import WeightSweepPreloader from "@/components/ui/weight-sweep-preloader";
/* ------------------------------------------------------------------ */
/*  Styles: kept deliberately small and quiet                           */
/* ------------------------------------------------------------------ */

const CSS = `
@import url("https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Inter+Tight:wght@400;500;600&display=swap");
@import url("https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@100..900&display=swap");
.gh-gate{position:absolute;inset:0;z-index:40}
.gh-root{--ink:#141414;--paper:#f6f5f2;--mute:#6c6b66;
position:fixed;inset:0;overflow:hidden;background:var(--paper);color:var(--ink);font-family:"Inter Tight","Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased}
.gh-root *{box-sizing:border-box}
.gh-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none}
.gh-root :focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.gh-grain{position:absolute;inset:0;pointer-events:none;opacity:.12;mix-blend-mode:multiply;
background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .1  0 0 0 0 .1  0 0 0 0 .1  0 0 0 .8 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}
.gh-top{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:center;padding:22px clamp(20px,4vw,48px);pointer-events:none}
.gh-brand{font-size:15px;font-weight:600;letter-spacing:-.01em;pointer-events:auto}
.gh-link{font-size:14px;font-weight:500;color:var(--ink);text-decoration:none;background:none;border:0;padding:6px 0;cursor:pointer;font-family:inherit;pointer-events:auto;border-bottom:1px solid transparent;transition:border-color .2s ease}
.gh-link:hover{border-color:var(--ink)}
.gh-brand,.gh-link{transition:color .5s ease,border-color .2s ease}
.gh-root[data-theme="contact"]{--ink:#ece9f6;--paper:#0b0e1f}
.gh-tape{position:absolute;left:50%;bottom:clamp(18px,5vh,46px);transform:translateX(-50%);width:min(560px,calc(100vw - 32px));padding:22px 44px 18px;text-align:center;background:#f4f3ef;
clip-path:polygon(0 9%,3% 0,7% 7%,12% 0,18% 8%,24% 0,31% 7%,38% 0,45% 8%,52% 0,60% 7%,68% 0,76% 8%,84% 0,91% 7%,97% 0,100% 9%,100% 91%,97% 100%,91% 92%,84% 100%,76% 93%,68% 100%,60% 92%,52% 100%,45% 93%,38% 100%,31% 92%,24% 100%,18% 93%,12% 100%,7% 92%,3% 100%,0 91%)}
.gh-tape strong{display:block;font:400 clamp(24px,3vw,30px)/1.1 "Instrument Serif",Georgia,serif;margin-bottom:6px}
.gh-tape span{display:block;font-size:14.5px;line-height:1.5;color:var(--mute);margin-bottom:8px}
.gh-hint{position:absolute;left:0;right:0;bottom:clamp(20px,4vh,36px);text-align:center;font-size:13px;color:var(--mute);pointer-events:none}
.gh-back{position:absolute;left:50%;transform:translateX(-50%);bottom:clamp(20px,4vh,36px)}
.gh-tip{position:fixed;left:0;top:0;z-index:30;padding:6px 11px;background:var(--ink);color:var(--paper);font-size:13px;font-weight:500;pointer-events:none;opacity:0;transition:opacity .15s ease;white-space:nowrap}
.gh-tip[data-on="true"]{opacity:1}

.gh-fallback{position:absolute;inset:0;z-index:35;display:grid;place-items:center;padding:24px;text-align:center;background:var(--paper)}
.gh-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (max-width:760px){.gh-tape{padding:20px 30px 16px}.gh-hint{font-size:12px;padding:0 20px}}
@media (prefers-reduced-motion:reduce){.gh-loading,.gh-tip{transition:none}}
/* ---- responsive ---- */
.gh-top{padding:calc(22px + env(safe-area-inset-top)) calc(clamp(20px,4vw,48px) + env(safe-area-inset-right)) 22px calc(clamp(20px,4vw,48px) + env(safe-area-inset-left))}
.gh-tape{bottom:calc(clamp(18px,5vh,46px) + env(safe-area-inset-bottom))}
.gh-hint,.gh-back{bottom:calc(clamp(20px,4vh,36px) + env(safe-area-inset-bottom))}
.gh-nav{display:none;position:absolute;left:0;right:0;bottom:calc(clamp(20px,4vh,36px) + 40px + env(safe-area-inset-bottom));justify-content:center;flex-wrap:wrap;gap:8px;padding:0 16px}
.gh-chip{font:500 14px/1 "Inter Tight","Helvetica Neue",Arial,sans-serif;padding:11px 16px;border-radius:999px;border:1px solid var(--ink);background:var(--paper);color:var(--ink);cursor:pointer}
@media (max-width:760px),(pointer:coarse){.gh-nav{display:flex}}
@media (pointer:coarse){.gh-link{padding:12px 6px}}
@media (max-height:520px){
.gh-tape{padding:12px 28px 10px;bottom:calc(8px + env(safe-area-inset-bottom))}
.gh-tape strong{font-size:22px;margin-bottom:2px}
.gh-tape span{display:none}
.gh-hint{font-size:12px}
.gh-nav{bottom:calc(8px + 34px + env(safe-area-inset-bottom))}
.gh-top{padding-top:calc(12px + env(safe-area-inset-top));padding-bottom:12px}
@media (min-width:761px) and (min-height:521px){
  .gh-tape{left:clamp(20px,4vw,48px);transform:none;width:340px;padding:18px 28px 14px}
}
}
.gh-tape{bottom:8px;width:auto;display:flex;align-items:center;gap:18px;padding:10px 30px;white-space:nowrap}
.gh-tape strong{font-size:22px;margin:0}
.gh-tape span{display:none}
`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ------------------------------------------------------------------ */
/*  Component                                                           */
/* ------------------------------------------------------------------ */

export default function CreativePortfolio() {
  const canvasRef = useRef(null);
  const tipRef = useRef(null);
  const api = useRef({});
  const [progress, setProgress] = useState(0);
  const [gateGone, setGateGone] = useState(false);
  const [stage, setStage] = useState("loading");
  const [supported, setSupported] = useState(true);
  const [theme, setTheme] = useState("");
  const [coarse, setCoarse] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    const sync = () => setCoarse(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch (err) {
      setSupported(false);
      return undefined;
    }

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const k = reduce ? 0.35 : 1;
    let W = window.innerWidth;
    let H = window.innerHeight;
    const pixelRatio = () =>
      Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1.5 : 2);
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(W, H, false);
    renderer.setClearColor(0xf6f5f2, 1);

    const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 400);

    const S = {
      stage: "loading",
      busy: false,
      p: 0,
      pTarget: 0,
      room: -1,
      hoverDoor: -1,
      hoverMat: null,
    };
    let yaw = 0; 
    S.lookX = 0; 
    S.dt = 0.016;

    const baseFov = () => (W / H < 0.8 ? 72 : 55); // what fitCamera sets
    const wallTargets = () => [
      ...DOORS.map((d) => ({ z: d.z, side: d.side })),
      ...((world && world.photos) || []).map((p) => ({ z: p.z, side: p.side })),
    ];

    const corridorYaw = (z) => {
      if (W / H >= 1) return 0;
      let best = null;
      wallTargets().forEach((t) => {
        const dz = z - t.z;
        if (dz > 0.4 && (!best || dz < best.dz)) best = { dz, side: t.side };
      });
      if (!best) return 0;
      const ang = Math.atan(2.9 / Math.max(best.dz, 1.5));
      return best.side * Math.min(0.7, ang * 0.72);
    };

    const outsidePose = () => {
      const a = W / H;
      if (a >= 1.5) return { x: 0, y: 2.8, z: 9.5, lx: 0, ly: 3.1, lz: 0 };

      const tanH = Math.tan(((a < 0.8 ? 72 : 55) * Math.PI) / 360);
      const want = a >= 1 ? 6.4 : 5.4; 
      const x = a >= 1 ? -0.8 : -2.0;
      const z = Math.min(28, Math.max(9.5, want / (tanH * a)));
      return { x, y: 2.8, z, lx: x, ly: 3.1, lz: 0 };
    };
    const cam = { ...outsidePose() };
    const fitCamera = () => {
      camera.aspect = W / H;
      camera.fov = W / H < 0.8 ? 72 : 55;
      camera.updateProjectionMatrix();
    };
    fitCamera();

    let world = null;
    let reveal = null;
    let windowReveal = null;
    let themeCall = null;
    let raf = 0;
    let disposed = false;
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const applyCamera = () => {
      let { x, y, z, lx, ly, lz } = cam;
   
      if (S.stage === "inside") {
        z = START_Z + (END_Z - START_Z) * S.p;
        x = 0;
        y = 1.65;

        yaw += (corridorYaw(z) - yaw) * (1 - Math.exp(-S.dt * 2.4));
        lx = Math.tan(yaw) * 6;
        ly = 1.6;
        lz = z - 6;
        S.lookX = lx;
      }
      camera.position.set(x, y, z);
      camera.lookAt(lx, ly, lz);
    };

    let last = performance.now();
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);

      last = now;
      S.dt = dt;
      if (!world) return;
      S.p += (S.pTarget - S.p) * (1 - Math.pow(0.002, dt));

      const wantFov =
        W / H < 1 && (S.stage === "inside" || S.stage === "entering")
          ? 78
          : baseFov();
      if (Math.abs(camera.fov - wantFov) > 0.05) {
        camera.fov += (wantFov - camera.fov) * (1 - Math.pow(0.002, dt));
        camera.updateProjectionMatrix();
      }
      applyCamera();
      world.update(now / 1000, dt);

      world.doorMats.forEach((m, i) => {
        const u = m.uniforms.uReveal;
        u.value += ((i === S.hoverDoor ? 1 : 0) - u.value) * 0.15;
      });
      world.pictureMats.forEach((m) => {
        const u = m.uniforms.uReveal;
        u.value += ((m === S.hoverMat ? 1 : 0) - u.value) * 0.15;
      });
      if (S.stage !== "room") reveal?.clear();
      reveal?.update(dt, now / 1000);
      if (S.stage !== "inside") windowReveal?.clear();
windowReveal?.update(dt, now / 1000);
      renderer.render(world.scene, camera);
    };

    /* ---------- moving between places ---------- */

    const setStageBoth = (s) => {
      S.stage = s;
      setStage(s);
    };

    const enter = () => {
      if (!world || S.stage !== "outside") return;
      setStageBoth("entering");
      canvas.style.cursor = "default";
      if (tipRef.current) tipRef.current.dataset.on = "false";
      const sh = world.shared;
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        onComplete: () => {
          yaw = 0;
          S.p = 0;
          S.pTarget = 0;
          setStageBoth("inside");
        },
      });
      tl.to(world.leaves.left.rotation, { y: 1.7, duration: 1.2 * k }, 0)
        .to(world.leaves.right.rotation, { y: -1.7, duration: 1.2 * k }, 0)
        .to(
          cam,
          { x: 0, y: 1.8, z: 5, lx: 0, ly: 2, lz: 0, duration: 1.8 * k },
          0.2 * k,
        )
        .to(
          cam,
          {
            x: 0,
            y: 1.65,
            z: START_Z,
            lx: 0,
            ly: 1.6,
            lz: START_Z - 6,
            duration: 2.2 * k,
            ease: "power1.inOut",
          },
          "-=0.2",
        )
        .to(sh.uProx, { value: 1, duration: 1.4 * k }, 1.4 * k)
        .to(sh.uFogNear, { value: 14, duration: 1.4 * k }, 1.4 * k)
        .to(sh.uFogFar, { value: 60, duration: 1.4 * k }, 1.4 * k);
    };

    const goRoom = (i) => {
      const door = DOORS[i];
      const pose = world.roomPose[i];
      S.room = i;
      if (themeCall) themeCall.kill();
      themeCall = gsap.delayedCall(1.3 * k, () => setTheme(door.id)); // once the camera is inside
      setStageBoth("transition");
      const z = START_Z + (END_Z - START_Z) * S.p;
      Object.assign(cam, { x: 0, y: 1.65, z, lx: S.lookX, ly: 1.6, lz: z - 6 });
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        onComplete: () => setStageBoth("room"),
      });
      tl.to(cam, {
        x: -door.side * 0.7,
        lx: door.side * 3,
        ly: 1.5,
        lz: door.z,
        duration: 0.9 * k,
      })
        .to(
          world.doorPivots[i].rotation,
          { y: -1.75, duration: 0.9 * k, ease: "power2.out" },
          0.3 * k,
        )
        .to(cam, { ...pose, duration: 1.8 * k }, "-=0.1");
    };

    const walkTo = (i) => {
      if (!world || S.stage !== "inside" || S.busy) return;
      S.busy = true;
      const target = progressForDoor(i);
      const dist = Math.abs(target - S.p);
      gsap.to(S, {
        p: target,
        pTarget: target,
        duration: dist * 6 * k + 0.4,
        ease: "power2.inOut",
        onComplete: () => goRoom(i),
      });
    };

    const leaveRoom = () => {
      if (S.stage !== "room") return;
      const i = S.room;
      const door = DOORS[i];
      setStageBoth("transition");
      if (themeCall) themeCall.kill();
      themeCall = gsap.delayedCall(0.7 * k, () => setTheme(""));
      S.hoverMat = null;
      if (tipRef.current) tipRef.current.dataset.on = "false";
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        onComplete: () => {
          yaw = 0;
          S.p = progressForDoor(i);
          S.pTarget = S.p;
          S.room = -1;
          S.busy = false;
          setStageBoth("inside");
        },
      });
      tl.to(cam, {
        x: 0,
        y: 1.65,
        z: door.z,
        lx: 0,
        ly: 1.6,
        lz: door.z - 6,
        duration: 1.6 * k,
      }).to(world.doorPivots[i].rotation, { y: 0, duration: 0.8 * k }, "-=0.3");
    };

    const viewPhoto = (i) => {
      if (!world || S.stage !== "inside" || S.busy) return;
      const p = world.photos[i];
      if (!p) return;
      S.busy = true;
      setStageBoth("transition");
      if (tipRef.current) tipRef.current.dataset.on = "false";
      const z = START_Z + (END_Z - START_Z) * S.p;
      Object.assign(cam, { x: 0, y: 1.65, z, lx: 0, ly: 1.6, lz: z - 6 });
      // const tanH = Math.tan((camera.fov * Math.PI) / 360);
      const tanH = Math.tan((baseFov() * Math.PI) / 360);
      const d = Math.max(
        0.9,
        p.h / 0.78 / (2 * tanH),
        p.w / 0.88 / (2 * tanH * camera.aspect),
      );
      gsap.to(cam, {
        x: p.side * (2.9 - d),
        y: p.y,
        z: p.z,
        lx: p.x,
        ly: p.y,
        lz: p.z,
        duration: 1.4 * k,
        ease: "power2.inOut",
        onComplete: () => setStageBoth("photo"),
      });
    };

    const leavePhoto = () => {
      if (S.stage !== "photo") return;
      setStageBoth("transition");
      const z = START_Z + (END_Z - START_Z) * S.p;
      gsap.to(cam, {
        x: 0,
        y: 1.65,
        z,
        lx: 0,
        ly: 1.6,
        lz: z - 6,
        duration: 1.2 * k,
        ease: "power2.inOut",
        onComplete: () => {
          yaw = 0;
          S.busy = false;
          setStageBoth("inside");
        },
      });
    };

    api.current = {
      enter,
      walkTo,
      leaveRoom,
      leavePhoto,
      leave: () => (S.stage === "photo" ? leavePhoto() : leaveRoom()),
    };

    /* ---------- input ---------- */

    const pick = (e, list) => {
      const r = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -(((e.clientY - r.top) / r.height) * 2 - 1),
      );
      raycaster.setFromCamera(ndc, camera);
      return raycaster.intersectObjects(list, false)[0] || null;
    };

    const showTip = (e, text) => {
      const tip = tipRef.current;
      if (!tip) return;
      if (text) {
        tip.textContent = text;
        tip.style.transform = `translate3d(${e.clientX + 16}px,${e.clientY + 16}px,0)`;
        tip.dataset.on = "true";
      } else {
        tip.dataset.on = "false";
      }
    };

    const activeHits = () => {
      if (S.stage === "inside" && !S.busy)
        return world.insideHits || world.doorHits;
      if (S.stage === "room") return world.rooms[S.room].hits;
      if (S.stage === "outside") return world.enterHits;
      return [];
    };

    let down = null;
   const aimReveal = (e) => {
  const inAbout = S.stage === "room" && DOORS[S.room].id === "about";
  const active = inAbout ? reveal : S.stage === "inside" ? windowReveal : null;
  if (!active) return;
  const r = canvas.getBoundingClientRect();
  ndc.set(
    ((e.clientX - r.left) / r.width) * 2 - 1,
    -(((e.clientY - r.top) / r.height) * 2 - 1),
  );
  raycaster.setFromCamera(ndc, camera);
  active.point(raycaster);
};
  const onDown = (e) => {
  aimReveal(e);
  down = { lastY: e.clientY, lastX: e.clientX, moved: 0 };
};
    const carouselOf = () => {
      if (!world || S.stage !== "room" || S.room < 0) return null;
      return world.rooms[S.room].group.userData.carousel || null;
    };
   const onMove = (e) => {
  aimReveal(e);
  if (down) {
        const dy = e.clientY - down.lastY;
        const dx = e.clientX - down.lastX;
        down.lastY = e.clientY;
        down.lastX = e.clientX;
        down.moved += Math.abs(dy) + Math.abs(dx);
        if (S.stage === "inside" && !S.busy && down.moved > 6) {
          S.pTarget = clamp(S.pTarget - dy * 0.0024, 0, 1);
        }
        const car = carouselOf();
        if (car && down.moved > 6) car.scrollBy(-dx * 1.4);
        return;
      }
      if (!world) return;
      const hit = pick(e, activeHits());
      S.hoverDoor = -1;
      S.hoverMat = null;
      let label = "";
      if (hit) {
        const u = hit.object.userData;
        if (u.door !== undefined) {
          S.hoverDoor = u.door;
          label = `Enter ${DOORS[u.door].label}`;
        }
        else if (u.photo !== undefined) {
          label = u.label;
        } else if (u.bug) {
          label = "Spray it";
        } else if (u.nav) {
          label = u.label;
        } else if (u.link) {
          S.hoverMat = hit.object.material;
          label = u.label || "Open";
        } else if (u.enter) {
  S.hoverMat = u.reveal;
  label = "Come inside";
}
      }
      canvas.style.cursor = hit ? "pointer" : "default";
      showTip(e, label);
    };
    const onUp = (e) => {
      if (e.pointerType === "touch") reveal?.clear();
      if (e.pointerType === "touch") windowReveal?.clear();
      const wasClick = down && down.moved < 6;
      down = null;
      if (!wasClick || !world) return;
      if (S.stage === "photo") {
        leavePhoto();
        return;
      }
      const hit = pick(e, activeHits());
      if (!hit) return;
      const u = hit.object.userData;
      if (u.enter) enter();
      else if (u.door !== undefined) walkTo(u.door);
      else if (u.photo !== undefined) viewPhoto(u.photo);
      else if (u.bug) world.sprayBug();
      else if (u.nav) {
        const car = carouselOf();
        if (car) car.step(u.nav);
      } else if (u.link) {
        if (u.link.startsWith("mailto:")) window.location.href = u.link;
        else window.open(u.link, "_blank", "noopener,noreferrer");
      }
    };
    const onWheel = (e) => {
      if (S.stage === "inside" && !S.busy) {
        e.preventDefault();
        S.pTarget = clamp(S.pTarget + e.deltaY * 0.00035, 0, 1);
        return;
      }
      const car = carouselOf();
      if (car) {
        e.preventDefault();
        (car.wheel || car.scrollBy)(e.deltaY + e.deltaX);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape" && S.stage === "room") {
        leaveRoom();
        return;
      }
      if (e.key === "Escape" && S.stage === "photo") {
        leavePhoto();
        return;
      }
      const car = carouselOf();
      if (car) {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") car.step(1);
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") car.step(-1);
        return;
      }
      if (S.stage !== "inside" || S.busy) return;
      if (["ArrowUp", "ArrowRight", "w", "W", "PageDown"].includes(e.key)) {
        S.pTarget = clamp(S.pTarget + 0.035, 0, 1);
      } else if (
        ["ArrowDown", "ArrowLeft", "s", "S", "PageUp"].includes(e.key)
      ) {
        S.pTarget = clamp(S.pTarget - 0.035, 0, 1);
      }
    };

    const onResize = () => {
      renderer.setPixelRatio(pixelRatio());
      W = window.innerWidth;
      H = window.innerHeight;
      renderer.setSize(W, H, false);
      fitCamera();
      if (world) world.setResolution(W, H);
      if (S.stage === "outside") Object.assign(cam, outsidePose());
      if (S.stage === "photo") leavePhoto(); // turning the phone while a photo is open: step back out
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);

    /* ---------- fonts and the character, then build the world ---------- */

    const loader = new THREE.TextureLoader();

    const marks = {
      fonts: 0,
      texture: 0,
      photos: PHOTOS.length ? 0 : 1,
      build: 0,
    };
    const report = () => {
      if (disposed) return;
      setProgress(
        Math.round(
          marks.fonts * 20 +
            marks.texture * 20 +
            marks.photos * 45 +
            marks.build * 15,
        ),
      );
    };

    const fonts = Promise.race([
      Promise.all([
        document.fonts.load('400 48px "Instrument Serif"'),
        document.fonts.load('italic 400 48px "Instrument Serif"'),
        document.fonts.load('500 24px "Inter Tight"'),
      ]).catch(() => null),
      new Promise((r) => setTimeout(r, 2500)),
    ]).then(() => {
      marks.fonts = 1;
      report();
    });

    const texture = new Promise((resolve) => {
      loader.load(
        "/hemanth.png",
        (t) => {
          t.anisotropy = 8;
          resolve(t);
        },
        undefined,
        () => resolve(new THREE.Texture()),
      );
    }).then((t) => {
      marks.texture = 1;
      report();
      return t;
    });

    let loaded = 0;
    const photoTextures = Promise.all(
      PHOTOS.map(
        (ph) =>
          new Promise((resolve) => {
            const finish = (t) => {
              loaded += 1;
              marks.photos = loaded / PHOTOS.length;
              report();
              resolve(t);
            };
            loader.load(
              ph.src,
              (t) => {
                t.colorSpace = THREE.SRGBColorSpace;
                t.anisotropy = 8;
                finish(t);
              },
              undefined,
              () => finish(null),
            );
          }),
      ),
    );

    Promise.all([texture, fonts, photoTextures]).then(
      async ([characterTexture, , photos]) => {
        if (disposed) return;
        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r)),
        );
        if (disposed) return;
        world = buildWorld({ characterTexture, photoTextures: photos });
        world.insideHits = world.doorHits.concat(world.photoHits || []);
        world.setResolution(W, H);
        addWindowPortrait({
  scene: world.scene,
  loader,
  onReady: (r) => {
    if (disposed) r.dispose();
    else windowReveal = r;
  },
});
        loader.load("/hemanth-color.png", (colorTexture) => {
          if (disposed) return;
          const i = DOORS.findIndex((d) => d.id === "about");
          reveal = attachColorReveal({
            root: world.rooms[i].group,
            sketchTexture: characterTexture,
            colorTexture,
          });
        });
        setStageBoth("outside");
        marks.build = 1;
        report();
      },
    );
    raf = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      if (themeCall) themeCall.kill();
      gsap.killTweensOf(S);
      gsap.killTweensOf(cam);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      reveal?.dispose();
      windowReveal?.dispose();
      if (world) {
        gsap.killTweensOf(world.leaves.left.rotation);
        gsap.killTweensOf(world.leaves.right.rotation);
        world.doorPivots.forEach((p) => gsap.killTweensOf(p.rotation));
        gsap.killTweensOf(world.shared.uProx);
        gsap.killTweensOf(world.shared.uFogNear);
        gsap.killTweensOf(world.shared.uFogFar);
        world.dispose();
      }
      renderer.dispose();
    };
  }, []);

  return (

    <div className="gh-root" data-stage={stage} data-theme={theme}>
      {" "}
      <style>{CSS}</style>
      <canvas
        ref={canvasRef}
        className="gh-canvas"
        role="img"
        aria-label="An interactive sketched house. Walk through its corridor and enter the rooms for About, Skills, Work and Contact."
      />
      <div className="gh-grain" aria-hidden="true" />
      {stage === "outside" && (
        <section className="gh-tape" aria-label="Introduction">
          <strong>Welcome.</strong>
          <span>Click the door to come inside.</span>
          <button
            type="button"
            className="gh-link"
            onClick={() => api.current.enter()}
          >
            Come inside
          </button>
        </section>
      )}

      {stage === "inside" && (
        <p className="gh-hint">
          {coarse
            ? "Swipe to walk. Tap a door, or pick a room."
            : "Scroll to walk. Click a door to enter."}
        </p>
      )}
      {stage === "inside" && (
        <nav className="gh-nav" aria-label="Rooms">
          {DOORS.map((d, i) => (
            <button
              key={d.id}
              type="button"
              className="gh-chip"
              onClick={() => api.current.walkTo(i)}
            >
              {d.label}
            </button>
          ))}
        </nav>
      )}
      {(stage === "room" || stage === "photo") && (
        <button
          type="button"
          className="gh-link gh-back"
          onClick={() => api.current.leave()}
        >
          Back to the corridor
        </button>
      )}
      <div ref={tipRef} className="gh-tip" data-on="false" aria-hidden="true" />
      <div className="gh-sr">
        {stage === "inside" || stage === "transition" || stage === "room" ? (
          <>
            <h2>Hemanth Talari, full stack developer</h2>
            <p>
              Freelance developer based in Hyderabad. I design and build
              websites and web applications from the first idea to a live
              product, with six client projects delivered, each with its own
              admin panel.
            </p>
            <p>
              <a href="mailto:hemanthdevelops@gmail.com">
                hemanthdevelops@gmail.com
              </a>{" "}
              <a href="https://www.linkedin.com/in/talari-hemanth-392b54266/">
                LinkedIn
              </a>{" "}
              <a href="https://github.com/TalariHemanth02">GitHub</a>{" "}
              <Link href="/classic">Simple version</Link>
            </p>
          </>
        ) : (
          <p>
            An interactive portfolio. Click the door to come inside, or open the{" "}
            <Link href="/classic">simple version</Link>.
          </p>
        )}
      </div>
      {!supported && (
        <div className="gh-fallback">
          <div>
            <h2 style={{ fontFamily: "Georgia, serif", fontWeight: 400 }}>
              This browser can&apos;t show the 3D version.
            </h2>
            <p>
              <Link className="gh-link" href="/classic">
                Open the simple version
              </Link>
            </p>
          </div>
        </div>
      )}
      {!gateGone && (
        <div className="gh-gate">
          <WeightSweepPreloader
            progress={supported ? progress : 100}
            height="100%"
            palette={{ paper: "#f6f5f2", ink: "#141414" }}
            label="Hemanth Talari"
            caption="Drawing the house"
            onComplete={() => setGateGone(true)}
          />
          <div className="gh-grain" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
