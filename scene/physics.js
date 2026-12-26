// Weight: springs and soft collisions.
import * as THREE from "three";
import { live } from "./live";
import { V, calm, min, floor, max, exp, abs, smooth, clamp, mix, hash } from "./helpers";
import { camera } from "./studio";
import { jellies } from "./orb";

/* ---------- weight ----------
   Everything that can be touched is a small mass on a damped spring, tied to the place the animation gives it. The clock runs in
   fixed steps of 1/120 s, whatever the screen does, and the picture is drawn between the last two steps. */
const H9 = 1 / 120;
live.ticks = 0;
let mixT = 1;
let bank = 0;
const ptr = {
    x: 0,
    y: 0,
    on: 0,
    down: false,
    o: V(),
    d: V(0, 0, -1),
    l: V(),
    lp: V(),
    v: V(),
    fresh: true,
    held: null,
  },
  gust = V(),
  gustP = V(),
  gustV = V(),
  touchable = [],
  inv9 = new THREE.Matrix4(),
  a9 = V(),
  b9 = V();
const mass = (r = 0.2, m = 1) => ({
  b: V(),
  of: V(),
  ofp: V(),
  v: V(),
  out: V(),
  ro: 0,
  rop: 0,
  rv: 0,
  ang: 0,
  r,
  m,
  live: false,
  free: 1,
});
function clock(dt) {
  live.ticks = 0;
  touchable.length = 0;
  if (calm || !(dt > 0)) return;
  bank = min(bank + dt, 0.05);
  live.ticks = floor(bank / H9 + 1e-6);
  bank = max(0, bank - live.ticks * H9);
  mixT = bank / H9;
  /* the finger or pointer, as a ray in the sculpture's own space */
  inv9.copy(live.root.matrixWorld).invert();
  ptr.o.copy(camera.position).applyMatrix4(inv9);
  ptr.d
    .set((ptr.x / live.vw) * 2 - 1, 1 - (ptr.y / live.vh) * 2, 0.5)
    .unproject(camera)
    .applyMatrix4(inv9)
    .sub(ptr.o)
    .normalize();
  reachTo(0, ptr.l);
  if (ptr.fresh) {
    ptr.v.set(0, 0, 0);
    ptr.fresh = false;
  } else {
    a9.subVectors(ptr.l, ptr.lp).divideScalar(dt).clampLength(0, 9);
    ptr.v.lerp(a9, 1 - exp(-dt * 22));
  }
  ptr.lp.copy(ptr.l);
  ptr.on = max(0, ptr.on - (ptr.down ? 0 : dt * 1.4));
  /* when the whole sculpture is swept along, everything on it arrives a moment later */
  a9.set(live.stage.position.x, live.stage.position.y + live.p * 1.1, 0)
    .sub(gustP)
    .divideScalar(dt);
  gustP.add(b9.copy(a9).multiplyScalar(dt));
  gust.subVectors(gustV, a9).clampLength(0, 1.6);
  gustV.copy(a9);
  for (const j of jellies) {
    const q = j.uPk.value,
      z = j.uRp.value;
    for (let i = 0; i < live.ticks; i++) {
      j.va += (-210 * q.w - 11 * j.va) * H9;
      q.w += j.va * H9;
      z.x += H9;
    }
    if (abs(q.w) < 2e-4 && abs(j.va) < 2e-3) q.w = j.va = 0;
    z.y = z.x < 2.2 ? j.ra * exp(-z.x * 2.6) * smooth(z.x * 9) : 0;
  }
}
const reachTo = (z, o) =>
  o
    .copy(ptr.d)
    .multiplyScalar((z - ptr.o.z) / (ptr.d.z || -1e-3))
    .add(ptr.o);
function solve(
  L,
  n,
  { K = 40, C = 6, hit = 0, rope = 0, lim = 0.5, lag = 0, sweep = 0.35, push = 1 } = {},
) {
  for (let i = 0; i < n; i++) {
    const o = L[i];
    if (!o.live || a9.subVectors(o.b, (o.was ??= o.b.clone())).lengthSq() > 0.35) {
      o.live = true;
      o.of.set(0, 0, 0);
      o.ofp.copy(o.of);
      o.v.set(0, 0, 0);
      o.ro = o.rop = o.rv = 0;
      if (ptr.held === o) ptr.held = null;
    } else if (lag && live.ticks) {
      o.of.addScaledVector(a9, -lag);
      o.ofp.addScaledVector(a9, -lag);
    }
    if (live.ticks || !lag) (o.was ??= V()).copy(o.b);
    if (!live.ticks) continue;
    touchable.push(o);
    o.v.addScaledVector(gust, sweep / o.m);
    if (ptr.on > 0 && push && o.free > 0.3 && ptr.held !== o) {
      reachTo(o.b.z + o.of.z, b9);
      const dx = o.b.x + o.of.x - b9.x,
        dy = o.b.y + o.of.y - b9.y,
        l = Math.hypot(dx, dy),
        R = o.r + 0.14;
      if (l < R) {
        const e = (1 - l / R) * push * min(1, ptr.on * 2),
          q = live.ticks * H9;
        o.v.x += (((dx / (l + 0.02)) * 11 * e + ptr.v.x * e * 7) * q) / o.m;
        o.v.y += (((dy / (l + 0.02)) * 11 * e + ptr.v.y * e * 7) * q) / o.m;
        o.rv += (dx * ptr.v.y - dy * ptr.v.x) * e * q * 18;
      }
    }
  }
  for (let s = 0; s < live.ticks; s++) {
    for (let i = 0; i < n; i++) {
      const o = L[i];
      o.ofp.copy(o.of);
      o.rop = o.ro;
      a9.copy(o.of).multiplyScalar(-K).addScaledVector(o.v, -C);
      if (rope) {
        const u = L[(i + 1) % n],
          w = L[(i + n - 1) % n];
        if (abs(u.d - o.d) < 1.5) a9.addScaledVector(b9.subVectors(u.ofp, o.of), rope);
        if (abs(w.d - o.d) < 1.5) a9.addScaledVector(b9.subVectors(w.ofp, o.of), rope);
      }
      if (ptr.held === o) {
        reachTo(o.b.z + 0.25, b9).sub(o.b);
        a9.addScaledVector(b9.sub(o.of), 260).addScaledVector(o.v, -24);
      }
      o.v.addScaledVector(a9, H9 / o.m).clampLength(0, 7);
      o.rv += (-K * 0.8 * o.ro - C * o.rv) * H9;
      o.rv = clamp(o.rv, -8, 8);
    }
    if (hit)
      for (let i = 1; i < n; i++)
        for (let j = 0; j < i; j++) {
          const a = L[i],
            b = L[j],
            f = min(a.free, b.free);
          if (f < 0.05) continue;
          const bx = a.b.x - b.b.x,
            by = a.b.y - b.b.y;
          if (abs(bx) + abs(by) > 2.2 + hit) continue;
          const dx = bx + a.of.x - b.of.x,
            dy = by + a.of.y - b.of.y,
            l = Math.hypot(dx, dy) || 1e-4,
            R = min(a.r + b.r, Math.hypot(bx, by) * 0.98);
          if (l >= R) continue; // only what is closer than it should be
          const x = dx / l,
            y = dy / l,
            near = (a.v.x - b.v.x) * x + (a.v.y - b.v.y) * y,
            J = f * ((R - l) * 90 * H9 + (near < 0 ? -near * 0.6 : 0)),
            m = a.m + b.m;
          a.v.x += ((x * J * b.m) / m) * 2 * 0.5;
          a.v.y += (y * J * b.m) / m;
          b.v.x -= (x * J * a.m) / m;
          b.v.y -= (y * J * a.m) / m;
          const tw = ((a.v.x - b.v.x) * -y + (a.v.y - b.v.y) * x) * 0.05 * f;
          a.rv += tw;
          b.rv += tw;
        }
    for (let i = 0; i < n; i++) {
      const o = L[i];
      o.of.addScaledVector(o.v, H9);
      o.ro = clamp(o.ro + o.rv * H9, -0.7, 0.7);
      const l = o.of.length();
      if (l > lim) {
        o.of.multiplyScalar(lim / l);
        const q = o.v.dot(o.of) / lim;
        if (q > 0) o.v.addScaledVector(o.of, -q / lim);
      }
    }
  }
  for (let i = 0; i < n; i++) {
    const o = L[i];
    if (calm) {
      o.out.copy(o.b);
      o.ang = 0;
      continue;
    }
    o.out.lerpVectors(o.ofp, o.of, mixT).add(o.b);
    o.ang = mix(o.rop, o.ro, mixT);
  }
}
/* things that have just arrived spring out from a little closer in */
const arrive = (L, n, k = 0.22) => {
  if (calm) return;
  for (let i = 0; i < n; i++) {
    const o = L[i];
    o.of.copy(o.b).multiplyScalar(-k);
    o.ofp.copy(o.of);
    o.v.set(0, 0, 0);
    o.rv = (hash(i * 3.7) - 0.5) * 2.4;
  }
};
function poke(j, dir, f = 1) {
  if (calm) return;
  const q = j.uPk.value;
  if (abs(q.w) < 0.02) {
    q.x = dir.x;
    q.y = dir.y;
    q.z = dir.z;
  }
  j.va += 2.5 * f;
  j.uRp.value.x = 0;
  j.ra = 0.03 * f;
}

export { H9, ptr, touchable, inv9, b9, mass, clock, reachTo, solve, arrive, poke };
