// The shadow, the drawing loop and touching the object.
import * as THREE from "three";
import { live } from "./live";
import {
  mix,
  max,
  round,
  calm,
  accent,
  accentTo,
  smooth,
  lite,
  clamp,
  min,
  abs,
  exp,
  V,
} from "./helpers";
import { DIST, renderer, scene, camera } from "./studio";
import { JM } from "./orb";
import { jiggle } from "./arms";
import { ptr, inv9, touchable, reachTo, b9, poke } from "./physics";
import { ORDER, root, stage, core, W0 } from "./sculpture";
import { lens } from "./lens";
import { look, mate } from "./together";
import { coreB, mateB } from "./projects";
import { crew, BX, BW, BY, BH, ring6 } from "./team";
import { floorShadow, v1 } from "./morph";
import { aura, size, spot, chart, place, pool, along, scrollTarget, talkTo, follow } from "./stage";
import { lamp, nightfall } from "./night";
import { opStep, opCam, bigView, bigDone } from "./opening";

/* everything in its place for this moment */
function pose() {
  if (!live.spots.length) live.spots = ORDER.map(spot);
  chart();
  root.update(live.time, live.p, live.tall);
  place();
}
let shadeTurn = 0;
function draw() {
  accent.lerp(accentTo, calm ? 1 : 0.12);
  size();
  nightfall();
  if (live.op) {
    camera.position.set(0, 0, DIST);
    camera.updateMatrixWorld(true);
  }
  pose();
  opCam();
  {
    const k = stage.scale.x,
      z = core.scale.x * k;
    pool.position.set(
      stage.position.x + core.position.x * k,
      floorShadow.position.y + 0.02 * k,
      -1.48,
    );
    pool.scale.set(z * 3.4, z * 0.95, 1);
    const here = smooth(along() * 1.6);
    floorShadow.material.opacity *= here;
    pool.material.opacity = floorShadow.material.opacity;
    lamp.material.uniforms.uAmt.value *= here;
    core.getWorldPosition(aura.position);
    aura.position.z -= z * 0.7;
    aura.scale.setScalar(z * 2.05);
    aura.material.uniforms.uTime.value = live.time;
    aura.material.uniforms.uAmt.value = live.show * mix(1, 0.62, smooth(along() * 1.5));
  }
  if (lite && !calm) {
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = (shadeTurn ^= 1) == 1;
  }
  lens.look();
  bigView();
  renderer.render(scene, camera);
  /* drawing shadows marks every moving part as already sent for the next frame too; when that frame has
     no shadows, the tiles would stay one step behind their logos */
  renderer.info.render.frame++;
  bigDone();
  live.label();
}

const LOWEST = 1.5;
let roomT = 0,
  drops = 0,
  slow = 0,
  frames = 0;
const aim = { x: 0, y: 0 };
addEventListener("pointermove", (e) => {
  if (e.pointerType === "mouse") {
    aim.x = clamp(((e.clientX - live.vw / 2) / live.vw) * 2, -1, 1);
    aim.y = clamp(((e.clientY - live.vh / 2) / live.vh) * 2, -1, 1);
  }
});
/* the resolution only ever changes while the page stands still */
let moved = -1e4;
addEventListener("scroll", () => (moved = performance.now()), { passive: true });
/* everything goes to the graphics card once, a little per frame, before it is needed: no hitch when a shape first shows */
const chores = [];
/* shaders are built side by side by the browser. What the first picture needs is made ready first, for the page and for the
   lens; the rest follows in small steps. Not at the top: everything at once */
const queue = [];
function build(list, target) {
  const only = { traverse: (f) => list.forEach(f), traverseVisible() {} };
  renderer.setRenderTarget(target);
  const done = renderer.compileAsync(only, camera, scene).catch(() => {});
  renderer.setRenderTarget(null);
  return done;
}
async function prepare() {
  scene.traverse((o) => (o.isMesh || o.isLine || o.isPoints) && chores.push(o));
  size();
  if (!document.documentElement.classList.contains("wait") || scrollY > 2) {
    await build([...chores], null);
    return;
  }
  pose();
  const now = [],
    seen = new Set();
  scene.traverseVisible((o) => {
    if (!o.material) return;
    now.push(o);
    seen.add(o.material);
  });
  scene.traverse((o) => {
    if (!o.material || seen.has(o.material)) return;
    queue.push(o);
    seen.add(o.material);
  });
  const inLens = now.filter((o) => o.layers.mask & 2);
  await Promise.all([build(inLens, lens.rt), build(now, null)]);
}
function warm(ms) {
  const t0 = performance.now(),
    was = [],
    mask = camera.layers.mask,
    { autoUpdate, needsUpdate } = renderer.shadowMap;
  scene.traverse((o) => {
    was.push([o, o.visible, o.frustumCulled, o.layers.mask]);
    if (o.isLight) o.layers.enable(5);
  });
  camera.layers.set(5);
  renderer.shadowMap.autoUpdate = renderer.shadowMap.needsUpdate = false;
  renderer.setScissorTest(true);
  renderer.setScissor(0, 0, 1, 1);
  while (chores.length && performance.now() - t0 < ms) {
    const o = chores.shift(),
      up = [];
    for (let q = o; q; q = q.parent) {
      up.push([q, q.visible]);
      q.visible = true;
    }
    o.frustumCulled = false;
    o.layers.enable(5);
    renderer.render(scene, camera);
    if (o.layers.mask & 2) {
      // the lens draws it too, into its own picture
      renderer.setRenderTarget(lens.rt);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
    }
    o.layers.disable(5);
    for (const [q, v] of up) q.visible = v;
  }
  for (const [o, v, c, m] of was) {
    o.visible = v;
    o.frustumCulled = c;
    o.layers.mask = m;
  }
  camera.layers.mask = mask;
  renderer.setScissorTest(false);
  Object.assign(renderer.shadowMap, { autoUpdate, needsUpdate });
}
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - live.last) / 1000,
    dt = min(0.05, raw);
  live.last = now;
  const goal = scrollTarget();
  if (calm) {
    size();
    live.openK = live.caseOn >= 0 ? 1 : 0;
    live.acting(1);
    talkTo(1);
    if (live.tall) live.still();
    if (round(goal) === live.p && !live.dirty && abs(live.spinV) < 1e-5 && live.drag === null)
      return;
    /* some parts take their measure from the frame before: a new shape is drawn twice */
    live.dirty = round(goal) === live.p ? max(0, live.dirty - 1) : 2;
    live.p = round(goal);
  } else {
    live.time += dt;
    follow(goal, dt);
    live.pj += clamp(live.p - live.pj0, -0.045, 0.045);
    live.pj0 = live.p;
    live.openK += clamp((live.caseOn >= 0 ? 1 : 0) - live.openK, -dt * 1.7, dt * 1.7);
    live.acting(1 - exp(-dt * 4));
    talkTo(1 - exp(-dt * 20));
    if (live.caseOn == 4) live.buildPlay(dt);
    else live.jobsPlay(dt);
    live.showName(dt);
    look.x += (aim.x - look.x) * (1 - exp(-dt * 4));
    look.y += (aim.y - look.y) * (1 - exp(-dt * 4));
  }
  live.show += (1 - live.show) * (1 - exp(-dt * 5));
  jiggle(
    dt,
    W0.set(stage.position.x * 0.5, stage.position.y * 0.6 + live.pj * 1.2, live.spinV * 22),
  );
  live.spin += live.spinV;
  live.spinV *= 0.93;
  if (live.drag === null) live.spin *= 1 - dt * 0.8;
  if (document.body.classList.contains("ready")) {
    opStep(dt);
    const o = queue.shift();
    if (o) {
      if (o.layers.mask & 2) build([o], lens.rt);
      build([o], null);
    }
  }
  /* the parts that could wait, one per frame */
  if (live.extra.length && !queue.length && !live.op && document.body.classList.contains("ready"))
    for (const o of live.extra.shift()()) o.traverse((q) => q.isMesh && chores.push(q));
  if (chores.length && !queue.length && live.spots.length && !live.op) warm(4);
  draw();
  /* ease the resolution down on devices that can't keep up, never below the point where edges turn blocky, and back up once there
     is room */
  if (live.op || chores.length || queue.length || raw > 0.12) slow = frames = 0;
  else if (++frames > 60) {
    slow = slow ? slow * 0.96 + raw * 0.04 : raw;
    if (now - moved > 500) {
      if (slow > 0.024 && live.quality > LOWEST) {
        live.quality = max(LOWEST, live.quality - 0.25);
        drops++;
        slow = frames = roomT = 0;
        live.fit = true;
      } else if (slow < 0.0185 && live.quality < 2 && drops < 4) {
        roomT += raw;
        if (roomT > 4) {
          live.quality += 0.25;
          slow = frames = roomT = 0;
          live.fit = true;
        }
      } else roomT = 0;
    }
  }
}
const point = (e) => {
  if (e.type == "pointerdown" || ptr.on <= 0) ptr.fresh = true;
  ptr.x = e.clientX;
  ptr.y = e.clientY - live.top;
};
/* what is under the finger: something loose is picked up, a jelly gets a dent just there */
function grab(e) {
  point(e);
  if (calm || live.caseOn >= 0) return false;
  ptr.on = 1;
  ptr.down = true;
  const ray = v1
    .set((ptr.x / live.vw) * 2 - 1, 1 - (ptr.y / live.vh) * 2, 0.5)
    .unproject(camera)
    .sub(camera.position)
    .normalize()
    .clone();
  let hit = null,
    d0 = 1e9;
  for (const [g, j] of [[core, JM], [mate.m, mate.j], ...crew.map((c) => [c.m, c.j])]) {
    if (!g.visible) continue;
    const c = g.getWorldPosition(V()),
      R = g.scale.x * stage.scale.x,
      o = c.clone().sub(camera.position),
      b = o.dot(ray),
      h = R * R - (o.lengthSq() - b * b);
    if (h < 0) continue;
    const d = b - Math.sqrt(h);
    if (d < d0) {
      d0 = d;
      hit = [
        g,
        j,
        ray
          .clone()
          .multiplyScalar(d)
          .add(camera.position)
          .sub(c)
          .normalize()
          .applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()).invert()),
      ];
    }
  }
  inv9.copy(root.matrixWorld).invert();
  ptr.o.copy(camera.position).applyMatrix4(inv9);
  ptr.d.copy(ray).transformDirection(inv9);
  let best = null,
    l0 = 1;
  for (const o of touchable) {
    if (o.free < 0.4 || o === coreB || o === mateB || crew.some((c) => c.B === o)) continue;
    reachTo(o.out.z, b9);
    const l =
      Math.hypot(o.out.x - b9.x, o.out.y - b9.y) / (o.r + (e.pointerType == "mouse" ? 0.02 : 0.1));
    if (l < l0) {
      l0 = l;
      best = o;
    }
  }
  if (best && hit) {
    const w = W0.copy(best.out).applyMatrix4(root.matrixWorld).distanceTo(camera.position);
    if (w > d0 + 0.05) best = null;
  }
  if (best) {
    ptr.held = best;
    return true;
  }
  if (hit) {
    poke(hit[1], hit[2]);
  }
  if (abs(live.p - ORDER.length + 1) < 0.05) {
    reachTo(0, b9);
    if (abs(b9.x - BX) < BW && abs(b9.y - BY) < BH && !hit) ring6(b9.x, b9.y, 0.1);
  }
  return false;
}
addEventListener("pointerdown", (e) => {
  if (e.target.closest("button,a,#story")) return;
  if (!grab(e)) live.drag = e.clientX;
});
addEventListener("pointermove", (e) => {
  if (calm || live.caseOn >= 0 || (e.pointerType != "mouse" && !ptr.down)) return;
  point(e);
  ptr.on = 1;
});
addEventListener("pointermove", (e) => {
  if (live.drag !== null) {
    live.spinV = (e.clientX - live.drag) * 0.0016;
    live.drag = e.clientX;
  }
});
for (const n of ["pointerup", "pointercancel"])
  addEventListener(n, (e) => {
    live.drag = null;
    ptr.held = null;
    ptr.down = false;
    if (e.pointerType != "mouse") ptr.on = min(ptr.on, 0.2);
  });
addEventListener("blur", () => {
  live.drag = ptr.held = null;
  ptr.down = false;
});

export { frame, draw, prepare };
