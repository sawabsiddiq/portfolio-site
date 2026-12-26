// The hello at the start.
import { live } from "./live";
import { V, smooth, calm, min, clamp, sin, PI, mix, max, cos, floor } from "./helpers";
import { DIST, camera } from "./studio";
import { BODY } from "./orb";
import { root, plates, chips, loose, chain, stage, core, CORE, v3 } from "./sculpture";
import { armL, armR, lens } from "./lens";
import { zones } from "./stage";
import { makeBody, elbow } from "./together";

/* ---------- the hello ----------
   The sphere walks in as the head of a small figure, waves, and its body slips behind it while the words come in from the front.
   Everything is a blend between the figure and the finished opening, so skipping only speeds that blend up. */
const walker = makeBody(root, BODY, false, 2.05);
live.walker = walker;
walker.skin.follow([walker.torso, ...walker.legs, armL, armR]);
walker.g.visible = false;
const helloP = [...document.querySelectorAll("#hello p")],
  skipB = document.getElementById("skip"),
  topDiv = document.querySelector("#top>div"),
  topBits = [topDiv.children[1], topDiv.children[0], topDiv.children[2], topDiv.children[3]];
const hand9 = V(),
  HEADY = 3.2,
  HIP = 1.37,
  LEG = 1.46,
  STRIDE = 2.15,
  headW = V(),
  endW = V(),
  fwd = V(),
  lat = V(),
  hd9 = V(),
  keep9 = [V(), V(), V(), V(), V(), V()],
  ease9 = (a, b) => smooth((live.intro.T - a) / (b - a));
/* quiet: the words are already being read, so they stay and the figure only walks into its own place beside or below them */
function introStart(quiet = false) {
  if (calm) return;
  live.intro = { T: 0, sk: 0, go: false, quiet };
  live.show = 1;
  live.spin = live.spinV = 0;
  document.documentElement.classList.remove("pre");
  try {
    sessionStorage.setItem("hello", "1");
  } catch {}
  if (quiet) return;
  document.documentElement.classList.add("hello");
  skipB.hidden = false;
  helloP.forEach((o) => (o.style.opacity = 0));
}
function introSkip() {
  if (live.intro) live.intro.go = true;
}
function introEnd() {
  live.intro = null;
  walker.g.visible = false;
  for (const o of [...plates, chips]) o.visible = true;
  skipB.style.opacity = "";
  document.documentElement.classList.remove("hello");
  const had = document.activeElement === skipB;
  skipB.hidden = true;
  if (had) document.getElementById("again").focus({ preventScroll: true });
  topBits.forEach((o) => (o.style.cssText = ""));
  helloP.forEach((o) => (o.style.opacity = 0));
  for (const o of loose) o.position.set(0, 0, 0);
  for (const o of chain.all) {
    o.position.set(0, 0, 0);
    o.scale.setScalar(1);
  }
}
const WALK9 = () => (live.tall ? 2.0 : 2.5),
  STAY9 = () => (live.intro.quiet ? 1.5 : 2.05);
function introStep(dt) {
  live.intro.T += dt;
  if (live.intro.go) live.intro.sk = min(1, live.intro.sk + dt / 0.4);
  const O = WALK9() + STAY9(),
    q = smooth(live.intro.sk);
  if (live.intro.sk >= 1 || live.intro.T > O + 1.75) {
    introEnd();
    return;
  }
  if (live.intro.quiet) return;
  /* the greeting: up close while it is said, then away into the distance */
  helloP.forEach((o, i) => {
    const a = ease9(WALK9() + 0.05 + 0.62 * i, WALK9() + 0.5 + 0.62 * i),
      z = ease9(O - 0.1 + 0.06 * i, O + 0.4 + 0.06 * i);
    o.style.opacity = a * (1 - z) * (1 - q);
    o.style.transform = `translateY(${18 * (1 - a)}px) scale(${1 - 0.22 * z})`;
  });
  /* the words come from in front of the screen and land in their own place */
  topBits.forEach((o, i) => {
    const old = 1 - smooth(live.intro.T / 0.25),
      x = clamp((live.intro.T - O - 0.3 - 0.13 * [0, 0, 1, 2][i]) / 0.8),
      y = 1 - Math.pow(1 - x, 3),
      over = 0.018 * sin(PI * clamp((x - 0.62) / 0.38)),
      a = y + (1 - y) * q,
      z = mix(live.tall ? 1.7 : 1.9, 1, a) - over * (1 - q),
      op = max(smooth(x * 1.7), q, live.intro.first ? old : 0);
    o.style.transformOrigin = live.tall ? "50% 100%" : "100% 50%";
    o.style.transform = op === old && x <= 0 && !q ? "none" : `scale(${z})`;
    o.style.opacity = op;
    o.style.filter = a < 0.995 && x > 0 ? `blur(${(1 - a) * (live.tall ? 8 : 12)}px)` : "none";
  });
}
function introPose() {
  const T = live.intro.T,
    W = WALK9(),
    O = W + STAY9(),
    quiet = live.intro.quiet,
    q = smooth(live.intro.sk),
    to = (x) => x + (1 - x) * q,
    E = to(ease9(O, O + 1.2)),
    H = 2 * DIST * Math.tan((camera.fov * PI) / 360),
    wide = (H * live.vw) / live.vh,
    /* quiet on a phone: as tall as the space below the words */
    low = quiet && live.tall,
    room = (zones[0].b - zones[0].t) / live.vh,
    sf =
      (low ? min(room * H, wide) : live.tall ? min(0.5 * H, 1.25 * wide) : 0.65 * H) /
      (low ? 4.5 : 3.95),
    ground = low ? (0.5 - zones[0].b / live.vh) * H + 0.1 * sf : live.tall ? -0.41 * H : -0.37 * H,
    /* beside the words it comes from the other edge, so it never crosses them */
    way = quiet && !live.tall ? -1 : 1;
  walker.g.visible = true;
  stage.updateMatrixWorld(true);
  core.getWorldPosition(endW);
  const s1 = stage.scale.x,
    u9 = core.scale.x; // u9: the head's size in the sculpture's own units
  const unit = u9 / CORE,
    xe = live.tall ? 0 : endW.x,
    x0 = way * (-wide / 2 - 1.1 * sf),
    D9 = (way * (xe - x0)) / sf,
    u = clamp(T / W),
    run = (u < 0.7 ? u : u - (u - 0.7) ** 2 / 0.6) / 0.85,
    d = D9 * run,
    ph = d / STRIDE,
    stepping = 1 - smooth((u - 0.8) / 0.2),
    turn = ease9(W - 0.2, W + 0.35),
    psi = way * 0.98 * (1 - turn);
  const bob =
      0.05 * cos(4 * PI * (ph - 0.275)) * stepping - 0.03 * (1 - stepping) * sin(T * 2.2) * 0.6,
    dip = 0.05 * sin(PI * ease9(W - 0.25, W + 0.3));
  fwd.set(sin(psi), 0, cos(psi));
  lat.set(cos(psi), 0, -sin(psi));
  headW.set(x0 + way * d * sf, ground + (HEADY + bob - dip) * sf, 0);
  const st = mix(sf / unit, s1, E);
  stage.scale.setScalar(st);
  stage.rotation.x *= E;
  stage.rotation.y *= E;
  stage.updateMatrixWorld(true);
  core.getWorldPosition(hd9);
  stage.position.add(headW.lerp(endW, E));
  stage.position.y += 0.25 * sf * sin(PI * E) * (1 - q);
  stage.position.sub(hd9);
  live.intro.x = x0 + way * d * sf;
  live.intro.g = ground;
  live.intro.sf = sf;
  live.intro.E = E;
  live.intro.st = st;
  /* head: looks where it goes, then at the reader, tilted a little while it waves */
  const wave = ease9(W + 0.2, W + 0.55) * (1 - ease9(O - 0.25, O + 0.3));
  core.rotation.y = mix(psi + 0.05 * sin(2 * PI * ph) * stepping, core.rotation.y, E);
  core.rotation.x = mix(0.03, core.rotation.x, E);
  core.rotation.z = mix(-0.1 * wave + 0.035 * sin(2 * PI * ph) * stepping, core.rotation.z, E);
  /* everything below is measured from the middle of the head, in head units */
  const c = core.position,
    top = HEADY + bob - dip,
    put = (v, x, y, z) => v.set(c.x + x * unit, c.y + (y - top) * unit, c.z + z * unit),
    hipY = HIP + bob * 0.9 - dip,
    away = to(ease9(O - 0.05, O + 0.75)),
    hide = (v, k) => {
      v.x = mix(v.x, c.x, k * 0.9);
      v.y = mix(v.y, c.y - 0.08 * unit, k);
      v.z = mix(v.z, c.z - 0.45 * unit, k);
    };
  const tor = walker.torso.u;
  put(tor.uA.value, 0, hipY + 0.2, 0);
  put(tor.uC.value, fwd.x * 0.05 * stepping, top - 0.7, fwd.z * 0.05 * stepping);
  walker.skin.lat.copy(lat);
  tor.uB.value
    .copy(tor.uA.value)
    .add(tor.uC.value)
    .multiplyScalar(0.5)
    .addScaledVector(fwd, -0.03 * unit);
  walker.legs.forEach((l, i) => {
    const e = i ? 1 : -1,
      f = ph + i * 0.5,
      n = floor(f),
      w = f - n,
      plant = n * STRIDE - i * 0.5 * STRIDE + 0.275 * STRIDE,
      sw = smooth((w - 0.55) / 0.45),
      back = ease9(W - 0.12 + 0.16 * i, W + 0.2 + 0.16 * i);
    let rel = (w < 0.55 ? plant : mix(plant, plant + STRIDE, sw)) - d,
      lift = w < 0.55 ? 0 : 0.24 * sin(PI * sw);
    rel *= 1 - back;
    lift = lift * (1 - back) + 0.1 * sin(PI * back);
    put(
      l.u.uA.value,
      lat.x * e * 0.155 - fwd.x * 0.07,
      hipY + 0.06,
      lat.z * e * 0.155 - fwd.z * 0.07,
    );
    put(l.u.uC.value, lat.x * e * 0.2 + fwd.x * rel, 0.145 + lift, lat.z * e * 0.2 + fwd.z * rel);
    elbow(l, LEG * unit, fwd.x + 0.001, 0.08, fwd.z);
    const k = to(ease9(O - 0.1 + 0.05 * i, O + 0.6));
    for (const v of [l.u.uA.value, l.u.uB.value, l.u.uC.value]) hide(v, k);
  });
  for (const v of [tor.uA.value, tor.uB.value, tor.uC.value]) hide(v, away);
  if (away > 0.99) walker.g.visible = false;
  /* the same two arms as in the opening: they swing, one waves, and both glide on into their work */
  [armL, armR].forEach((l, i) => {
    const e = i ? 1 : -1,
      U = [l.u.uA.value, l.u.uB.value, l.u.uC.value],
      A = live.tall ? 0.8 : 0.94;
    U.forEach((v, k) => keep9[k].copy(v));
    const seen9 = l.visible;
    l.visible = true;
    const a = 0.62 * sin(2 * PI * (ph + (i ? 0 : 0.5) - 0.275 + 0.25)) * stepping + 0.05,
      y = top - 1.03;
    put(U[0], lat.x * e * 0.27, y, lat.z * e * 0.27);
    put(
      U[2],
      lat.x * e * (0.42 + 0.1 * turn) + fwd.x * sin(a) * A,
      y - cos(a) * A * 0.97,
      lat.z * e * (0.42 + 0.1 * turn) + fwd.z * sin(a) * A + 0.05,
    );
    if (!i && wave > 0) {
      const b = 1.12 + 0.24 * sin((T - W - 0.2) * 9.5);
      put(v3, -0.27 - sin(b) * A, y + cos(b) * A, 0.32);
      const m = wave;
      U[2].x = mix(U[2].x, v3.x, m) - 0.32 * unit * sin(PI * m);
      U[2].y = mix(U[2].y, v3.y, m);
      U[2].z = mix(U[2].z, v3.z, m) + 0.1 * unit * sin(PI * m);
    }
    elbow(
      l,
      A * unit * 1.02,
      i ? -fwd.x * 0.6 + 0.25 * turn : -fwd.x * 0.6 - 0.35 * turn,
      -0.45,
      -fwd.z * 0.3,
    );
    if (seen9)
      U.forEach((v, k) => {
        v.lerp(keep9[k], E);
        const w = sin(PI * E) * unit;
        v.z -= 0.55 * w;
        v.x += (i ? 0.3 : -0.38) * w * [0.2, 0.7, 1][k];
      });
    else U.forEach((v) => hide(v, away));
    l.visible = away > 0.99 && seen9;
    if (!i) {
      hand9.copy(U[2]).sub(keep9[2]);
    }
  });
  /* the lens drops into the raised arm; the apps drift in from the side, the chain comes out from behind the back */
  const g = to(ease9(O + 0.5, O + 1.0));
  lens.position.add(hand9);
  lens.scale.multiplyScalar(max(0.001, g));
  lens.visible &&= g > 0.01;
  const h = to(1 - Math.pow(1 - clamp((T - O - 0.45) / 1.3), 3));
  for (const o of loose) {
    o.position.x = (1 - h) * 3.4;
    o.visible &&= h > 0.002;
  }
  for (const o of chain.all) {
    o.scale.setScalar(max(0.001, h));
    o.position.copy(c).multiplyScalar(1 - h);
    o.visible &&= h > 0.01;
  }
  for (const o of [...plates, chips]) o.visible = false;
  if (T > O + 0.5) skipB.style.opacity = 0;
  stage.updateMatrixWorld(true);
}

export { skipB, introStart, introSkip, introStep, introPose };
