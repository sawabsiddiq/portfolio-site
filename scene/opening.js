// The opening: from inside the lens back to the whole scene. It only adds to the finished scene and lets go of it again, so its
// end is the scene itself. A still picture of its first moment (still.css) stands there while the 3D loads.
import * as THREE from "three";
import { live } from "./live";
import { PI, V, clamp, floor, lite, max, min, mix, smooth } from "./helpers";
import { DIST, camera, canvas, renderer } from "./studio";
import { CYCLE, air9, nodeAt, stage } from "./sculpture";
import { lens } from "./lens";

live.op = null; // the opening while it runs
live.big = 0; // phones: how tall the canvas is while it fills the screen
const html = document.documentElement,
  topD = document.querySelector("#top>div"),
  topBits = [...topD.children],
  topH = topD.querySelector("h1"),
  stillB = document.getElementById("still"),
  fadeB = document.getElementById("fade"),
  menuB = document.querySelector(".menu");
const ease7 = (a, b) => smooth((live.op.T - a) / (b - a));
/* the picture in the glass is larger and softer while it fills the screen */
const glass9 = (on) => {
  const t = lens.rt.texture,
    s = on ? (live.tall ? 360 : 900) : lite ? 300 : 520;
  t.generateMipmaps = on;
  t.minFilter = on ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  lens.rt.setSize(s, s);
};
/* the moment the still shows */
function pose9() {
  live.heroT = CYCLE * (floor(live.heroT / CYCLE / 20 + 1) * 20 + 0.5);
  for (const o of [...air9, ...nodeAt]) o.n = -1e9;
}
function opStart() {
  /* how long the still has been on screen; later than this it is already on its way back and the words are coming */
  if (!html.classList.contains("wait")) return 0;
  const a = topD.getAnimations?.()[0],
    t = a ? a.currentTime || 0 : 1e4;
  if (scrollY > 40) return 0;
  if (html.classList.contains("now") || t > 2350 || scrollY > 2)
    return html.classList.contains("now") ? 600 : max(0, 3500 - t);
  /* the still is caught just as it is; the 3D takes over at the same size and draws back from there */
  const pic = stillB.firstElementChild,
    m = getComputedStyle(pic).transform;
  pic.style.animation = "none";
  pic.style.transform = m;
  live.op = { T: -0.32, fast: 0, run: 0, blur: 1, cam: 1, zoom: new DOMMatrix(m).a || 1 };
  html.classList.add("opening");
  html.classList.remove("wait");
  topBits.forEach((o) => (o.style.opacity = 0));
  fadeB.style.transition = menuB.style.transition = "none";
  glass9(true);
  pose9();
  opStep(0);
  return 0;
}
/* the still goes when the 3D covers it */
const stillOff = () => html.classList.remove("wait", "now", "still");
function opEnd() {
  if (!live.op) return;
  live.op = null;
  stillOff();
  canvas.style.mask = canvas.style.webkitMask = "";
  camera.position.set(0, 0, DIST);
  html.classList.remove("opening");
  topBits.forEach((o) => (o.style.cssText = ""));
  fadeB.style.cssText = menuB.style.cssText = "";
  lens.face.material.uniforms.uBlur.value = 0;
  glass9(false);
  bigSet(false);
}
function opStep(dt) {
  if (!live.op) return;
  live.op.T += dt * (1 + 7 * live.op.fast * (live.op.T >= 0));
  const T = live.op.T;
  if (T >= 2.55) return opEnd();
  if (T >= 0 && html.classList.contains("still")) stillOff();
  /* nothing moves while the 3D takes over from the still */
  live.op.run = T < 0 ? 0 : mix(0.16, 1, ease7(1.5, 2.3));
  live.op.cam = 1 - ease7(0.24, 1.66);
  live.op.blur = 1 - ease7(0.02, 0.62);
  if (!live.tall) fadeB.style.opacity = ease7(1.35, 1.75);
  menuB.style.opacity = ease7(1.35, 1.75);
  const em = parseFloat(getComputedStyle(topH).fontSize);
  [
    [topH, 1.32],
    [topBits[0], 1.38],
    [topBits[2], 1.42],
    [topBits[3], 1.5],
  ].forEach(([o, t0]) => {
    const k = clamp(T - t0),
      s = 1 - Math.pow(1 - k, 3.4);
    o.style.transformOrigin = live.tall ? "50% 0" : "0 50%";
    o.style.transform =
      k < 1
        ? `translate(${(live.tall ? 0 : -0.6 * em) * (1 - s)}px,${(live.tall ? 1 : 0) * em * (1 - s)}px) scale(${1 + (live.tall ? 0.32 : 0.4) * (1 - s)})`
        : "none";
    o.style.opacity = smooth(k * 2.6);
    o.style.filter = k < 0.8 ? `blur(${(10 * Math.pow(1 - k / 0.8, 2)).toFixed(2)}px)` : "none";
  });
}
/* the camera: from close to the glass back to its own place */
const cam0 = V();
function opCam() {
  if (!live.op) return;
  lens.face.material.uniforms.uBlur.value = live.op.blur;
  stage.updateMatrixWorld(true);
  lens.face.getWorldPosition(cam0);
  const D9 = DIST - cam0.z;
  const R = 0.4 * lens.scale.x * stage.scale.x,
    d0 = R / (Math.tan((camera.fov * PI) / 360) * 0.84 * min(1, camera.aspect) * live.op.zoom),
    d = Math.exp(mix(Math.log(D9), Math.log(d0), live.op.cam)),
    h = 1 - (d / D9) * (0.5 + (0.5 * (d - d0)) / (D9 - d0));
  camera.position.set(cam0.x * h, cam0.y * h, cam0.z + d);
  camera.updateMatrixWorld(true);
}
/* phones: the close-up fills the whole screen, then draws back into the object area with a soft lower edge */
const ratio9 = () => min(max(1.5, devicePixelRatio || 1), live.quality);
function bigSet(on) {
  if (!!live.big === on) return;
  live.big = on ? innerHeight : 0;
  renderer.setPixelRatio(ratio9() * (on ? 0.8 : 1));
  renderer.setSize(live.vw, live.big || live.vh, false);
  canvas.style.height = on ? live.big + "px" : "";
}
const mask9 = (edge, soft) =>
  (canvas.style.mask = canvas.style.webkitMask =
    soft > 0.01
      ? `linear-gradient(#000 ${(edge - 110 * soft).toFixed(1)}px,#0000 ${edge.toFixed(1)}px)`
      : "");
function bigView() {
  if (!live.op || !live.tall) return;
  const T = live.op.T,
    soft = ease7(0.3, 0.8) * (1 - ease7(1.3, 1.7));
  bigSet(T < 1.3);
  if (live.big) {
    const down = (live.big - live.vh) * 0.42 * (1 - ease7(0.22, 1.28));
    camera.setViewOffset(live.vw, live.vh, 0, -down, live.vw, live.big);
    mask9(mix(live.big, live.vh, ease7(0.3, 1.26)) + 0.5, max(0.011, soft));
    fadeB.style.opacity = 0;
  } else {
    fadeB.style.opacity = ease7(1.3, 1.6);
    mask9(live.vh, soft);
  }
}
const bigDone = () => {
  if (camera.view) camera.clearViewOffset();
};
/* anything the visitor does completes it, quickly but without a cut */
const opFinish = () => {
  if (live.op) live.op.fast = 1;
};
for (const k of ["wheel", "touchmove", "keydown", "pointerdown"])
  addEventListener(k, opFinish, { passive: true });
addEventListener(
  "scroll",
  () => {
    if (scrollY > 3) opFinish();
  },
  { passive: true },
);
let wide9 = innerWidth;
addEventListener("resize", () => {
  if (innerWidth !== wide9 || !live.tall) opEnd();
  wide9 = innerWidth;
});

export { opStart, opStep, opCam, bigView, bigDone, pose9, stillOff };
