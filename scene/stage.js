// One object that follows the scroll and never covers the words.
import * as THREE from "three";
import { live } from "./live";
import {
  calm,
  lite,
  exp,
  min,
  max,
  smooth,
  abs,
  clamp,
  floor,
  PI,
  V,
  round,
  mix,
  C,
} from "./helpers";
import { canvas, renderer, camera, DIST, sun, scene, canvasTexture } from "./studio";
import { BODY, JM, LAB } from "./orb";
import { ORDER, layPath, stage } from "./sculpture";
import { floorShadow } from "./morph";
import { layTools } from "./connected-tools";

/* ---------- stage: one object that follows the scroll ---------- */
const sections = [...document.querySelectorAll("section")],
  note = document.getElementById("note");

const LAST = ORDER.length - 1,
  fadeB = document.getElementById("fade");
live.edge = "";
live.openK = 0;
live.caseOn = -1;
/* for each section: the scroll positions between which its words stand in the middle of their space */
const from = [],
  to = [];
let zone = null,
  sharp = 0;
live.fit = true; // something changed size: measure again before the next picture
live.leap = false; // a link, Home or End: go straight there
live.sway = 0;
live.show = 1;
live.p = 0;
live.spin = 0;
live.spinV = 0;
live.time = 6;
live.last = 0;
live.vw = 1;
live.vh = 1;
live.spots = [];
live.quality = 2;
live.drag = null;
live.dirty = 3;
const wash = scene.background;
renderer.setClearColor("#ffffff", 0);
const upright = matchMedia("(max-aspect-ratio: 1/1)"); // phones, the same line as in home.css
/* phones: the object stands at the bottom of the screen, below the words. How much of the height it has in each shape: more in
   the opening, less in the long lists. The canvas reaches higher than that, for whatever is in flight */
const REACH = 0.44, // of the screen, as in home.css
  SHARE = ORDER.map((id, n) => (n == 0 ? 0.34 : id > 11 ? 0.19 : 0.27)),
  OPEN = 0.26,
  /* it moves a little from side to side as it goes along with the reader: -1 left, 1 right */
  SIDE = { 8: 0.5, 9: -0.4, 11: 0.4, 7: 0.3, 12: -0.5, 14: 0.4, 6: -0.4 };
live.base = 1; // the height of the screen with the browser's bars showing: it never changes while scrolling
const strip = (share) => ({
  l: 10,
  r: live.vw - 10,
  t: live.base * (REACH - share) + 12,
  b: live.base * REACH - 14 - live.safe,
});
live.safe = 0;
const zoneOf = (id) => (live.tall ? strip(SHARE[ORDER.indexOf(id)]) : zone);
/* the object has its own fixed place: the right half, or the bottom of a phone. The words never come there. */
function size() {
  if (!live.fit || live.big) return;
  live.fit = false;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  live.tall = upright.matches;
  live.top = live.tall ? canvas.offsetTop : 0;
  if (live.tall) {
    live.base = live.top / (1 - REACH);
    live.safe = parseFloat(getComputedStyle(canvas).paddingBottom) || 0;
  }
  measure();
  if (w === live.vw && h === live.vh && sharp === live.quality) return;
  live.vw = w;
  live.vh = h;
  sharp = live.quality;
  live.dirty = 3;
  renderer.setPixelRatio(min(max(1.5, devicePixelRatio || 1), live.quality));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  scene.background = live.tall ? null : wash;
  live.spots = [];
  zone = live.tall
    ? strip(SHARE[0])
    : { l: max(0.06 * w, 20) + min(720, 0.44 * w) + 36, r: w - 20, t: 58, b: h - 36 };
  live.zone = zone;
  const z = zoneOf(2);
  BOX[2] = layTools(live.tall, z.r - z.l, z.b - z.t);
}
function measure() {
  const y = scrollY,
    H = innerHeight,
    end = document.documentElement.scrollHeight - H,
    /* the space for the words: below the menu, above the object */
    C = live.tall ? 60 : 0,
    pad = live.tall ? 16 : 70;
  sections.forEach((s, i) => {
    const b = s.getBoundingClientRect(),
      d = s.firstElementChild.getBoundingClientRect(),
      F = live.tall ? live.base * (1 - SHARE[i]) : H;
    let a, z;
    if (getComputedStyle(s.firstElementChild).position == "sticky") {
      a = b.top + y - C;
      z = b.bottom + y - F;
    } else if (d.height <= F - C - 2 * pad) a = z = d.top + y + d.height / 2 - (F + C) / 2;
    else {
      a = d.top + y - C - pad;
      z = d.bottom + y + pad - F;
    }
    from[i] = clamp(a, 0, end);
    to[i] = clamp(z, 0, end);
  });
  from[0] = 0;
  to[LAST] = end;
}
const refit = () => (live.fit = true);
addEventListener("resize", refit);
new ResizeObserver(refit).observe(document.querySelector("main"));
if (document.fonts) {
  document.fonts.ready.then(() => (live.fit = true));
  Promise.all(
    ["800 40px Nunito", "700 20px Nunito", "500 16px Nunito"].map((f) => document.fonts.load(f)),
  ).then(
    () => (live.fit = true),
    () => {},
  );
}
/* one section, one shape. Every pixel counts: the shape changes over the middle 70% of the way to the next section
   and turns slowly over the rest */
const REST = 0.15;
let drift = 0;
function scrollTarget() {
  if (live.caseOn >= 0) {
    drift = 0;
    return live.caseOn + 1;
  }
  const y = scrollY,
    n = LAST;
  let i = 0;
  while (i < n && y >= from[i + 1]) i++;
  const g = i < n ? (y - to[i]) / (from[i + 1] - to[i]) : 0,
    f = clamp((g - REST) / (1 - 2 * REST));
  if (f > 0 && f < 1) drift = 1 - 2 * f;
  else {
    const k = f >= 1 ? i + 1 : i,
      b =
        k < n
          ? to[k] + REST * (from[k + 1] - to[k])
          : 2 * to[n] - from[n] + (from[n] - to[n - 1]) * REST,
      a = k ? from[k] - REST * (from[k] - to[k - 1]) : -b;
    drift = clamp((y - a) / (b - a || 1)) * 2 - 1;
  }
  return i + f;
}
/* how far the reader is through one section, 0 to 1, from the moment its shape stands until it starts to change again */
live.reading = (id) => {
  const k = ORDER.indexOf(id),
    /* a long list starts with its first item; a short one has only the space around it to move in */
    a = to[k] - from[k] > 100 ? from[k] : from[k] - REST * (from[k] - to[k - 1]),
    b = to[k] + REST * (from[k + 1] - to[k]);
  return clamp((1.12 * (scrollY - a)) / (b - a || 1)); // the last item is done a little before the end
};
/* the conversation: which of its four steps the reader is on */
const steps = [...document.querySelectorAll("#steps li")];
let stepOn = -1;
const TALK = ORDER.indexOf(3);
function talkTo(e) {
  const x = clamp((scrollY - from[TALK]) / (to[TALK] - from[TALK] || 1)) * 3,
    j = floor(x),
    i = min(3, round(x));
  live.talk += ((calm ? i : mix(x, j + smooth(x - j), 0.5)) - live.talk) * e;
  if (i !== stepOn) {
    stepOn = i;
    live.dirty = 3;
    steps.forEach((l, k) => (l.classList.toggle("on", k == i), l.classList.toggle("done", k < i)));
  }
}
live.tall = false;
/* half width, room above and below its centre, and which side of the page it stands on */
const BOX = [
  0,
  { w: 2.34, u: 1.62, d: 1.52 },
  0, // the tools fit themselves to the space, see layTools
  lite ? { w: 1.87, u: 1.21, d: 1.62 } : { w: 2.17, u: 1.15, d: 1.69 },
  { w: 1, u: 1, d: 1 },
  { w: 2.12, u: 1.6, d: 1.42 },
  { w: 2, u: 1.36, d: 1.62 },
  { w: 2.24, u: 1.18, d: 1.48 },
  { w: 1.5, u: 1.57, d: 1.87 },
  { w: 1.95, u: 1.34, d: 1.62 },
  { w: 1.96, u: 1.6, d: 1.01 },
  { w: 2.17, u: 1.16, d: 1.66 },
  { w: 1.76, u: 1.22, d: 1.27 },
  { w: 1.84, u: 0.86, d: 1.5 },
  { w: 1.84, u: 1.0, d: 1.42 },
]; // measured from the shapes themselves
function spot(n) {
  const H = 2 * DIST * Math.tan((camera.fov * PI) / 360),
    W = H * camera.aspect,
    px = H / live.vh,
    Zn = zoneOf(n),
    X = (x) => (x - live.vw / 2) * px,
    Y9 = (y) => (live.vh / 2 - y) * px;
  if (n == 0) {
    const s = live.tall
        ? min(W * 0.25, ((Zn.b - Zn.t) * px) / 3.15)
        : min((((Zn.r - Zn.l) * px) / 3.7) * 0.98, (H / 4.25) * 0.8),
      x = live.tall
        ? -0.24 * s
        : max(X(Zn.l) + 1.3 * s, min(W / 2 - 2.7 * s, X(Zn.l) + (X(Zn.r) - X(Zn.l)) * 0.42)),
      y = live.tall ? Y9(Zn.b) + 2.08 * s : H * 0.08;
    live.inTop = ((live.tall ? Y9(Zn.t) : H / 2) - y) / s - (live.tall ? 0.12 : 0);
    live.inRight = (W / 2 - x) / s;
    live.inLeft = (x - X(Zn.l)) / s;
    live.inBottom = (H / 2 + y) / s;
    layPath(live.tall);
    return { s, x, y, d: 1.75, w: 5.4 };
  }
  const b = BOX[n],
    c = boxFit(b, Zn, px);
  if (live.tall) c.x += (SIDE[n] || 0) * max(0, ((Zn.r - Zn.l) * px) / 2 - b.w * c.s);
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
const course = (f) => smooth((f - 0.14) / 0.72),
  geo = { s: 1, x: 0, y: 0, a: {}, b: {}, k: 0 };
live.geo = geo;
/* a link, Home or End goes straight from this shape to that one, past everything in between. Scrolling never waits for this. */
let trip = null;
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
function travel(goal, dt) {
  if (trip) {
    trip.u = min(1, trip.u + dt / TRIP);
    trip.f = trip.from < trip.to ? trip.u : 1 - trip.u;
    if (trip.u >= 1) {
      live.p = trip.to;
      trip = null;
    }
    return true;
  }
  if (!live.leap) return false;
  if (abs(goal - live.p) <= 1.05) {
    live.leap = false;
    return false;
  }
  const a = clamp(round(live.p), 0, LAST);
  if (abs(live.p - a) > 0.012) {
    live.p += clamp(a - live.p, -9 * dt, 9 * dt);
    return true;
  }
  const b = clamp(round(goal), 0, LAST);
  live.leap = false;
  if (a === b) return false;
  trip = { from: a, to: b, lo: min(a, b), hi: max(a, b), u: 0, f: a < b ? 0 : 1 };
  live.p = b;
  return true;
}
/* the object follows the scroll almost at once: about 50 ms behind, no speed limit */
function follow(goal, dt) {
  const e = 1 - exp(-dt * 20);
  if (!travel(goal, dt)) {
    live.p += (goal - live.p) * e;
    if (abs(goal - live.p) < 1e-4) live.p = goal;
  }
  live.sway += (drift - live.sway) * e;
}
const jumpTo = (y) => {
  live.leap = true;
  scrollTo({ top: y, behavior: "instant" });
};
document.addEventListener("click", (e) => {
  const h = e.target.closest?.("a[href^='#']")?.getAttribute("href"),
    i = h ? sections.findIndex((s) => "#" + s.id === h) : -1;
  if (i < 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  try {
    history.replaceState(history.state, "", h);
  } catch {}
  jumpTo(from[i]);
});
addEventListener("keydown", (e) => {
  if (live.caseOn < 0 && (e.key == "Home" || e.key == "End")) {
    e.preventDefault();
    jumpTo(e.key == "Home" ? 0 : to[LAST]);
  }
});
function chart() {
  const [n, m, f] = pair9(),
    H = 2 * DIST * Math.tan((camera.fov * PI) / 360),
    px = H / live.vh,
    k = (geo.k = course(f)),
    e = live.openK > 0.001 ? smooth(live.openK) : 0,
    zo =
      e &&
      (live.tall
        ? strip(OPEN)
        : { l: live.vw * 0.5 + 24, r: live.vw - 28, t: 72, b: live.vh - 36 }),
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
  /* the words fade out just above the object, wherever its upper edge is now */
  if (live.tall) {
    const edge = round(live.base * (1 - mix(mix(SHARE[n], SHARE[m], k), OPEN, e)));
    if (edge !== live.edge) fadeB.style.transform = `translateY(${(live.edge = edge)}px)`;
  } else if (live.edge) fadeB.style.transform = live.edge = "";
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
function place() {
  const [n, m] = pair9(),
    A = live.spots[n],
    B = live.spots[m],
    k = geo.k,
    k1 = smooth(along()),
    { s, x: sx, y: sy } = geo;
  stage.position.set(sx, sy, 0);
  stage.scale.setScalar(s);
  stage.rotation.set(
    Math.atan(sy / DIST) * k1 * 0.9 + 0.035 * live.sway,
    live.spin + (1 - live.show) * 1.4 - Math.atan(sx / DIST) * k1 * 0.9 + 0.15 * live.sway,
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
  from,
  sections,
  note,
  size,
  scrollTarget,
  talkTo,
  BOX,
  spot,
  along,
  follow,
  chart,
  place,
  aura,
  pool,
};
