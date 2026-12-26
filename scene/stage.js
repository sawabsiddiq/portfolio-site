// One object that follows the scroll and never covers the words.
import * as THREE from "three";
import { live } from "./live";
import { calm, lite, min, max, smooth, abs, clamp, floor, PI, V, round, mix, C } from "./helpers";
import { canvas, renderer, camera, DIST, sun, scene, canvasTexture } from "./studio";
import { BODY, JM, LAB } from "./orb";
import { ORDER, layPath, stage } from "./sculpture";
import { floorShadow } from "./morph";

/* ---------- stage: one object that follows the scroll ---------- */
const sections = [...document.querySelectorAll("section")],
  note = document.getElementById("note");

const BAR = 44,
  LAST = ORDER.length - 1;
live.intro = null;
live.openK = 0;
live.caseOn = -1;
let tops = [];
let hold = [];
live.show = calm ? 1 : 0;
live.p = 0;
live.spin = 0;
live.spinV = 0;
live.time = 6;
live.last = 0;
live.vw = 1;
live.vh = 1;
live.spots = [];
live.quality = lite ? 1.75 : 2;
live.drag = null;
live.dirty = 3;
function size() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (w === live.vw && h === live.vh) return;
  live.vw = w;
  live.vh = h;
  live.dirty = 3;
  renderer.setPixelRatio(min(max(1.5, devicePixelRatio || 1), live.quality));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  live.tall = camera.aspect < 1.05;
  live.spots = [];
  const inner = sections.map((s) => s.firstElementChild);
  tops = sections.map((s) => s.offsetTop);
  boxes = inner.map((d) => {
    const g = document.createRange();
    let l = 1e4,
      r = 0;
    for (const e of d.querySelectorAll("h1,h2,p:not(.sr),li,a,button")) {
      if (e.closest(".sr")) continue;
      g.selectNodeContents(e);
      for (const b of e.matches(".go,.jobs button")
        ? [e.getBoundingClientRect()]
        : g.getClientRects())
        if (b.width) {
          l = min(l, b.left);
          r = max(r, b.right);
        }
    }
    return { l, r, t: d.offsetTop, b: d.offsetTop + d.offsetHeight };
  });
  over = boxes.map((b) => max(0, b.b - (h - (live.tall ? 170 : 14))));
  sections.forEach(
    (s, i) =>
      (s.style.height =
        over[i] > 0
          ? `calc(${s.matches(".talk") ? 330 : i < LAST ? 132 : 100}svh + ${over[i]}px)`
          : ""),
  );
  tops = sections.map((s) => s.offsetTop);
  hold = sections.map((s) => s.offsetHeight - 0.43 * h);
  zones = boxes.map((b) =>
    live.tall
      ? { l: 8, r: w - 8, t: min(b.b + 26, h - 150), b: h - 12 }
      : (b.l + b.r) / 2 < w / 2
        ? { l: b.r + 36, r: w - 20, t: 58, b: h - BAR + 8 }
        : { l: 20, r: b.l - 36, t: 58, b: h - BAR + 8 },
  );
}
/* only the text of the section on show can be seen; it leaves before the object moves and returns once the object has arrived */
let boxes = [],
  over = [],
  zones = [],
  seen = [],
  lifted = 0;
const menu = document.querySelector(".menu");
function wordsAt() {
  let lift = 0;
  sections.forEach((s, i) => {
    const d = live.p - i,
      o = trip
        ? i == trip.to
          ? smooth((trip.u - (trip.side ? 0.6 : moving > 1 ? 1 : 0.1)) / 0.3)
          : i == trip.from
            ? 1 - smooth(trip.u / 0.14)
            : 0
        : rush
          ? min(seen[i] ?? 0, abs(d) >= 0.31 ? 0 : smooth(1 - (abs(d) - 0.2) / 0.11))
          : abs(d) >= 0.31
            ? 0
            : smooth(1 - (abs(d) - 0.2) / 0.11),
      e = s.firstElementChild;
    if (seen[i] !== o || over[i]) {
      seen[i] = o;
      e.style.opacity = o;
      e.style.transform = `translateY(${(d > 0 ? -14 : 8) * (1 - o) - clamp(scrollY - tops[i], 0, over[i])}px)`;
      s.classList.toggle("off", o < 0.5);
    }
    lift += o * clamp(scrollY - tops[i], 0, over[i]);
  });
  /* the menu goes up with words taller than the screen, so they never pass under it */
  if (menu && lift !== lifted) menu.style.transform = lift ? `translateY(${-lift}px)` : "";
  lifted = lift;
}
document.querySelector("main").addEventListener("focusin", (e) => {
  const i = sections.indexOf(e.target.closest("section"));
  if (i >= 0 && live.caseOn < 0 && abs(live.p - i) > 0.3 && abs(scrollTarget() - i) > 0.3)
    scrollTo({ top: tops[i], behavior: "instant" });
});
if (document.fonts) {
  document.fonts.ready.then(() => (live.vw = 0));
  Promise.all(
    ["800 40px Nunito", "700 20px Nunito", "500 16px Nunito"].map((f) => document.fonts.load(f)),
  ).then(
    () => (live.vw = 0),
    () => {},
  );
}
/* one section, one shape */
function scrollTarget() {
  if (live.caseOn >= 0) return live.caseOn + 1;
  if (!tops.length) return 0;
  const y = scrollY,
    a = tops,
    n = a.length - 1;
  for (let i = 0; i < n; i++)
    if (y < a[i + 1]) return i + clamp((y - a[i] - hold[i]) / (a[i + 1] - a[i] - hold[i]));
  return n;
}
/* the conversation: which of its four steps the reader is on */
const steps = [...document.querySelectorAll("#steps li")];
let stepOn = -1;
function talkTo(e) {
  if (!tops.length) return;
  const x = clamp((scrollY - tops[8]) / (hold[8] || 1)) * 3.999,
    i = floor(x),
    to = calm ? i : i + smooth((x - i - 0.6) / 0.4);
  live.talk += (min(3, to) - live.talk) * e;
  if (i !== stepOn) {
    stepOn = i;
    live.dirty = 3;
    steps.forEach((l, k) => (l.classList.toggle("on", k == i), l.classList.toggle("done", k < i)));
  }
}
live.tall = false;
/* half width, room above and below its centre, and which side of the page it stands on */
const O2 = lite ? 1.86 : 2.58,
  BOX = [
    0,
    { w: 2.25, u: 1.93, d: 1.57 },
    { w: O2, u: O2 - 0.03, d: O2 - 0.03 },
    lite ? { w: 1.87, u: 1.21, d: 1.62 } : { w: 2.17, u: 1.15, d: 1.69 },
    { w: 1, u: 1, d: 1 },
    { w: 1.99, u: 1.4, d: 1.5 },
    { w: 2, u: 1.36, d: 1.62 },
    { w: 2.24, u: 1.18, d: 1.48 },
    { w: 1.5, u: 1.57, d: 1.87 },
    { w: 1.95, u: 1.34, d: 1.62 },
    { w: 1.96, u: 1.6, d: 1.01 },
    { w: 2.17, u: 1.16, d: 1.66 },
    { w: 1.76, u: 1.22, d: 1.27 },
  ]; // measured from the shapes themselves
function spot(n) {
  const H = 2 * DIST * Math.tan((camera.fov * PI) / 360),
    W = H * camera.aspect,
    px = H / live.vh,
    Zn = zones[ORDER.indexOf(n)],
    X = (x) => (x - live.vw / 2) * px,
    Y9 = (y) => (live.vh / 2 - y) * px;
  if (n == 0) {
    const s = live.tall
        ? min(W * 0.31, ((Zn.b - Zn.t) * px) / 4.15)
        : min((((Zn.r - Zn.l) * px) / 3.7) * 0.98, (H / 4.25) * 0.73),
      x = live.tall
        ? 0
        : max(X(Zn.l) + 1.3 * s, min(W / 2 - 2.7 * s, X(Zn.l) + (X(Zn.r) - X(Zn.l)) * 0.42)),
      y = live.tall ? Y9(Zn.b) + 2.08 * s : H * 0.075;
    live.inTop = ((live.tall ? Y9(Zn.t) : H / 2) - y) / s - (live.tall ? 0.12 : 0);
    live.inRight = (W / 2 - x) / s;
    live.inLeft = (x - X(Zn.l)) / s;
    live.inBottom = (H / 2 + y) / s;
    layPath(live.tall);
    return { s, x, y, d: 1.75, w: 5.4 };
  }
  const b = BOX[n],
    c = boxFit(b, Zn, px);
  return { ...c, d: b.d + 0.02, w: b.w * 2.5, air: n == 2 ? 1 : 0 };
}
const boxFit = (b, z, px) => {
  const s = min(((z.r - z.l) * px) / 2 / b.w, ((z.b - z.t) * px) / (b.u + b.d));
  return {
    s,
    x: ((z.l + z.r) / 2 - live.vw / 2) * px,
    y: (live.vh / 2 - (z.t + z.b) / 2) * px + ((b.d - b.u) / 2) * s,
  };
};
/* where the object stands and how big it is: only ever a steady blend between the two sections' own spots, which come from
   the known size of each finished shape. Pieces in flight never have a say in it. */
const course = (f) => smooth((f - 0.26) / 0.48),
  geo = { s: 1, x: 0, y: 0, a: {}, b: {}, k: 0 };
live.geo = geo;
/* a long jump (a link, End, a hard flick) goes straight from this shape to that one, past everything in between */
let trip = null;
let rush = false;
live.pj = 0;
live.pj0 = 0;
const TRIP = 0.74;
const pair9 = () => {
    if (trip) return [trip.lo, trip.hi, trip.f];
    const n = min(LAST - 1, floor(live.p));
    return [n, n + 1, live.p - n];
  },
  along = () => (trip ? (trip.lo ? 1 + trip.f : trip.f) : live.p);
live.pair9 = pair9;
/* would the new words show up where the old object still is? then they wait until it has left */
const crosses = (a, b) =>
  live.tall
    ? boxes[b].b + 8 > zones[a].t
    : sections[a].matches(".right") !== sections[b].matches(".right");
let goal0 = 0,
  moving = 0;
function travel(goal, dt) {
  rush = false;
  moving = abs(goal - goal0) > 1.2 * dt ? moving + 1 : 0;
  goal0 = goal; // while the page is still flying, wait for where it will land
  if (trip) {
    const to = clamp(round(goal), 0, LAST);
    if (
      trip.u <= 0.27 &&
      to !== trip.to &&
      to > trip.from == trip.to > trip.from &&
      to !== trip.from
    ) {
      trip.to = to;
      live.p = to;
      trip.lo = min(trip.from, to);
      trip.hi = max(trip.from, to);
      trip.side = crosses(trip.from, to);
    }
    trip.u = min(moving > 1 && trip.u <= 0.27 ? 0.27 : 1, trip.u + dt / TRIP);
    trip.f = trip.from < trip.to ? trip.u : 1 - trip.u;
    if (trip.u >= 1) {
      live.p = trip.to;
      trip = null;
    }
    return true;
  }
  if (live.intro || abs(goal - live.p) <= 1.5) return false;
  const r9 = clamp(round(live.p), 0, LAST);
  if (abs(live.p - r9) > 0.012) {
    rush = true;
    live.p += clamp(r9 - live.p, -5 * dt, 5 * dt);
    return true;
  }
  const to = clamp(round(goal), 0, LAST);
  trip = {
    from: r9,
    to,
    lo: min(r9, to),
    hi: max(r9, to),
    u: 0,
    f: r9 < to ? 0 : 1,
    o: long9,
    side: crosses(r9, to),
  };
  live.p = to;
  return true;
}
let long9 = 0;
function chart() {
  const [n, m, f] = pair9(),
    H = 2 * DIST * Math.tan((camera.fov * PI) / 360),
    px = H / live.vh,
    k = (geo.k = course(f)),
    e = live.openK > 0.001 ? smooth(live.openK) : 0,
    zo =
      e &&
      (live.tall
        ? { l: 10, r: live.vw - 10, t: 62, b: live.vh * 0.43 - 6 }
        : { l: 28, r: live.vw * 0.54 - 34, t: 28, b: live.vh - 28 }),
    show9 = 0.001 + live.show;
  [
    [geo.a, live.spots[n], n],
    [geo.b, live.spots[m], m],
  ].forEach(([o, q, i]) => {
    o.s = q.s;
    o.x = q.x;
    o.y = q.y;
    if (e) {
      const z = boxFit(BOX[ORDER[i]] || BOX[1], zo, px);
      o.s = mix(o.s, z.s, e);
      o.x = mix(o.x, z.x, e);
      o.y = mix(o.y, z.y, e);
    }
  });
  geo.s = mix(geo.a.s, geo.b.s, k) * show9;
  geo.x = mix(geo.a.x, geo.b.x, k);
  geo.y = mix(geo.a.y, geo.b.y, k);
}
/* the sphere has its own steady line on the page, whatever the shape around it does */
const ballAt = (A, B, o) => {
    const { a, b, k, s, x, y } = geo,
      z = (0.001 + live.show) / s,
      q = (1 / s) * (0.001 + live.show);
    o.x = (mix(a.x + a.s * A[0], b.x + b.s * B[0], k) - x) * z;
    o.y = (mix(a.y + a.s * A[1], b.y + b.s * B[1], k) - y) * z;
    o.size = mix(a.s * A[3], b.s * B[3], k) * q;
    return o;
  },
  ball9 = { x: 0, y: 0, size: 1 };
live.ballAt = ballAt;
live.ball9 = ball9;
const kept = { s: 0, x: 0, y: 0, p: -9, t: 0 };
function place() {
  const [n, m] = pair9(),
    A = live.spots[n],
    B = live.spots[m],
    k = geo.k,
    k1 = smooth(along()),
    H = 2 * DIST * Math.tan((camera.fov * PI) / 360),
    px = H / live.vh;
  let { s, x: sx, y: sy } = geo;
  /* words taller than the screen are read first; the object follows them up */
  {
    const i = round(live.p),
      long = live.tall && live.openK < 0.001 ? over[i] - clamp(scrollY - tops[i], 0, over[i]) : 0;
    let l9 = long > 0 ? long * (1 - smooth((abs(live.p - i) - 0.31) / 0.18)) : 0;
    if (trip) l9 = mix(trip.o, l9, course(trip.u));
    else long9 = l9;
    sy -= l9 * px;
  }
  /* a safety net: nothing may change faster than an eye can follow */
  {
    const dt = live.time - kept.t;
    if (
      !calm &&
      !live.intro &&
      live.show > 0.98 &&
      kept.s > 0 &&
      dt > 0 &&
      dt < 0.2 &&
      abs(live.p - kept.p) < 0.12
    ) {
      const g = Math.exp(7 * dt),
        d = 9 * H * dt;
      s = clamp(s, kept.s / g, kept.s * g);
      sx = clamp(sx, kept.x - d, kept.x + d);
      sy = clamp(sy, kept.y - d, kept.y + d);
    }
    if (dt !== 0 || live.p !== kept.p)
      Object.assign(kept, { s: live.show > 0.98 ? s : 0, x: sx, y: sy, p: live.p, t: live.time });
  }
  stage.position.set(sx, sy, 0);
  stage.scale.setScalar(s);
  stage.rotation.set(
    Math.atan(sy / DIST) * k1 * 0.9,
    live.spin + (1 - live.show) * 1.4 - Math.atan(sx / DIST) * k1 * 0.9,
    0,
  );
  const e = max(0.8, s * 2.7),
    c = sun.shadow.camera;
  sun.target.position.copy(stage.position);
  sun.position.copy(stage.position).add(V(-3.5, 6, 6.5));
  c.left = c.bottom = -e;
  c.right = c.top = e;
  c.updateProjectionMatrix();
  floorShadow.position.set(
    stage.position.x + s * 0.2,
    stage.position.y - s * mix(A.d, B.d, k),
    -1.5,
  );
  floorShadow.scale.set(s * mix(A.w, B.w, k), s * 0.8, 1);
  floorShadow.material.opacity = live.show * 0.72 * (1 - mix(A.air || 0, B.air || 0, k));
}
/* the aura: three very soft layers of the jelly's own colours, drifting like warm air */
const aura = new THREE.Mesh(
  new THREE.PlaneGeometry(2, 2),
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { ...BODY, uTime: { value: 0 }, uAmt: { value: 1 }, uSort: JM.uSort },
    vertexShader:
      "varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `varying vec2 vP; uniform vec3 uAirA,uAirB; uniform float uTime,uAmt,uSort; ${LAB}
    void main(){ vec2 p=vP*2.05; float r=length(p), an=atan(p.y,p.x), o=max((r-.98)*(1.+.1*sin(an*2.+uTime*.17)+.07*sin(an*3.-uTime*.13+1.3)),0.);
      vec3 c=fromLab(mix(toLab(uAirA),toLab(uAirB),smoothstep(-1.1,1.1,dot(p,vec2(.6,-.7)))));
      float a=.3*exp(-o*o*42.)+.2*exp(-o*o*8.)+.12*exp(-o*o*2.6); a*=1.-smoothstep(.45,1.,o); a*=uAmt; a+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/170.*step(.004,a);
      gl_FragColor=vec4(c,clamp(a,0.,1.));
      #include <colorspace_fragment>
    }`,
  }),
);
aura.renderOrder = 2;
aura.layers.enable(1);
scene.add(aura);
scene.traverse((o) => o.isLight && o.layers.enable(1));
const pool = new THREE.Mesh(
  new THREE.PlaneGeometry(1, 1),
  new THREE.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    map: canvasTexture(256, 256, (g, w) => {
      const l = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      for (let i = 0; i <= 10; i++)
        l.addColorStop(i / 10, `rgba(255,255,255,${0.75 * (1 - smooth(i / 10))})`);
      g.fillStyle = l;
      g.fillRect(0, 0, w, w);
    }),
    color: C("#d9c3b2"),
  }),
);
pool.renderOrder = 1;
scene.add(pool);

export {
  zones,
  sections,
  note,
  size,
  wordsAt,
  scrollTarget,
  talkTo,
  BOX,
  spot,
  along,
  travel,
  chart,
  kept,
  place,
  aura,
  pool,
};
