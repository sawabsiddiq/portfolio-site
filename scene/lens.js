// Two arms and a magnifying lens.
import * as THREE from "three";
import { live } from "./live";
import { V, lite, PI, calm, min, sin, cos, max, clamp, smooth, fract, TAU, mix } from "./helpers";
import { camera, renderer, scene } from "./studio";
import { add, build, part, torus, STUDIO } from "./material";
import { makeLimb, ARMS, D3 } from "./arms";
import { clock } from "./physics";
import { root, stage, loose, core, chain, CORE, D, cycle, take9, held9, ORDER } from "./sculpture";

/* ---------- two arms and a lens ----------
   a round trip through key moments, without ever stopping dead at one: p is where the middle of the glass goes */
function tour(keys, u, o) {
  const n = keys.length;
  let i = n - 1;
  while (i > 0 && keys[i].u > u) i--;
  if (keys[i].u > u) i = n - 1;
  const a = keys[i],
    b = keys[(i + 1) % n],
    z = keys[(i + n - 1) % n],
    c = keys[(i + 2) % n],
    span = (b.u - a.u + 1) % 1 || 1,
    x = ((u - a.u + 1) % 1) / span,
    x2 = x * x,
    x3 = x2 * x,
    sa = (a.u - z.u + 1) % 1 || 1,
    sb = (c.u - b.u + 1) % 1 || 1;
  for (const q of ["p"])
    for (const k of ["x", "y", "z"]) {
      const ma = ((b[q][k] - z[q][k]) / (span + sa)) * span,
        mb = ((c[q][k] - a[q][k]) / (span + sb)) * span;
      o[q][k] =
        (2 * x3 - 3 * x2 + 1) * a[q][k] +
        (x3 - 2 * x2 + x) * ma +
        (3 * x2 - 2 * x3) * b[q][k] +
        (x3 - x2) * mb;
    }
  return o;
}
const armR = makeLimb(root, 0.135, 0.118),
  armL = makeLimb(root, 0.135, 0.118),
  reach = { p: V() },
  glass = V(1.12, 1.02, 0.72),
  ax9 = V();
const K = (u, ...p) => ({ u, p: V(...p) });
/* where the tip of the working arm goes in one cycle: out from behind the back, to the waiting app, under the lens, over the top and behind again */
const WORK = [
  K(0, -0.02, 0.36, -1),
  K(0.13, 0.86, 0.66, -0.62),
  K(0.27, 1.02, 0.72, -0.02),
  K(0.35, 1.0, 0.78, 0.0),
  K(0.53, 0.06, 1.3, -0.02),
  K(0.69, -0.02, 1.32, -0.04),
  K(0.82, 0.02, 1.16, -0.66),
  K(0.93, -0.02, 0.68, -1.02),
];
const WORKT = [
  K(0, -0.02, 0.36, -1),
  K(0.13, 0.74, 0.58, -0.6),
  K(0.27, 0.86, 0.62, -0.04),
  K(0.35, 0.84, 0.67, -0.02),
  K(0.53, 0.06, 1.14, -0.04),
  K(0.69, -0.01, 1.16, -0.06),
  K(0.82, 0.02, 1.06, -0.62),
  K(0.93, -0.02, 0.64, -1),
];
/* the lens: it really magnifies. What is behind it is drawn a second time, larger, and shown in the glass. */
const lens = (() => {
  const g = new THREE.Group();
  root.add(g);
  const R = 0.4;
  add(
    build([
      part(torus(R, 0.034, 72, 14), "pearl"),
      part(torus(R, 0.014, 72, 8).translate(0, 0, 0.034), "steel"),
      part(new THREE.CylinderGeometry(0.034, 0.034, 0.1, 20).translate(0, -R - 0.06, 0), "steel"),
      part(new THREE.CapsuleGeometry(0.05, 0.27, 8, 24).translate(0, -R - 0.28, 0), "ink"),
    ]),
    STUDIO,
    g,
  );
  const px = lite ? 300 : 520,
    rt = new THREE.WebGLRenderTarget(px, px, { samples: 4, type: THREE.HalfFloatType }),
    cam = new THREE.PerspectiveCamera();
  const m = new THREE.ShaderMaterial({
    transparent: true,
    toneMapped: false,
    uniforms: { uMap: { value: rt.texture }, uOn: { value: 1 } },
    vertexShader:
      "varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `uniform sampler2D uMap; uniform float uOn; varying vec2 vU; void main(){ vec2 d=(vU-.5)*2.; float r=length(d); vec3 c=min(texture2D(uMap,.5+d*.5*(.8+.2*r*r)).rgb*1.03,vec3(1.));
      float sheen=smoothstep(.55,.95,r)*smoothstep(-.2,.9,dot(d/max(r,.01),vec2(-.6,.8))); c=mix(c,vec3(1.),.55*sheen); c*=1.-.1*smoothstep(.75,1.,r); gl_FragColor=vec4(c,uOn*(1.-smoothstep(.985,1.,r)));\n#include <colorspace_fragment>\n}`,
  });
  const face = new THREE.Mesh(new THREE.CircleGeometry(R - 0.015, 64), m);
  face.renderOrder = 6;
  g.add(face);
  g.face = face;
  const c = V(),
    e = V();
  g.look = () => {
    if (!g.visible) return;
    const z = 1.62;
    face.getWorldPosition(c);
    e.copy(c).x += R * g.scale.x * stage.scale.x * root.scale.x;
    c.project(camera);
    e.project(camera);
    const rad = ((e.x - c.x) / 2) * live.vw,
      x = ((c.x + 1) / 2) * live.vw,
      y = ((1 - c.y) / 2) * live.vh,
      w = (rad * 2) / z;
    cam.copy(camera);
    cam.layers.set(1);
    cam.setViewOffset(live.vw, live.vh, x - w / 2, y - w / 2, w, w);
    cam.updateProjectionMatrix();
    const auto = renderer.shadowMap.autoUpdate,
      due = renderer.shadowMap.needsUpdate;
    renderer.shadowMap.autoUpdate = renderer.shadowMap.needsUpdate = false;
    renderer.setRenderTarget(rt);
    renderer.render(scene, cam);
    renderer.setRenderTarget(null);
    renderer.shadowMap.autoUpdate = auto;
    renderer.shadowMap.needsUpdate = due;
  };
  return g;
})();
for (const o of loose) o.layers.enable(1);
core.traverse((o) => o.layers.enable(1));
chain.all.forEach((o) => o.layers.enable(1));
scene.traverse((o) => {
  if (o.isLight) o.layers.enable(1);
});
const eyeOn = V();
const HOLD9 = 0.76,
  aim9 = V(),
  cam9 = V(),
  on9 = V(),
  angle9 = (v = 0) => ({ a: v, v: 0 }),
  turnG = angle9(PI / 2),
  turnL = angle9(0.9);
live.aimed = false;
/* a damped spring for an angle: quick, soft, and it settles without swinging on */
const follow9 = (o, to, dt, k = 70, c = 15) => {
  if (calm || !live.aimed) {
    o.a = to;
    o.v = 0;
    return;
  }
  for (let n = min(8, Math.ceil(dt * 120)), h = min(dt, 0.066) / n; n--;) {
    o.v += ((to - o.a) * k - o.v * c) * h;
    o.a += o.v * h;
  }
};
/* an arm at angle th: its near end slides round behind the sphere's edge, half as far as the far end, so the length never changes */
const TUCK = 0.62,
  span9 = (th, c) => {
    const d = th * 0.5,
      q = TUCK * sin(d);
    return TUCK * cos(d) + Math.sqrt(max(0.01, c * c - q * q));
  };
function place9(arm, th, mir, c, sway, on, reachZ, tip) {
  const L = span9(th, c),
    a = arm.u.uA.value,
    b = arm.u.uB.value,
    e = arm.u.uC.value,
    size = core.scale.x / CORE,
    o = core.position;
  a.set(cos(th * 0.5) * TUCK, sin(th * 0.5) * TUCK, -0.34);
  e.set(cos(th) * L, sin(th) * L, reachZ);
  D.subVectors(e, a);
  const bow = 0.13 * c;
  b.copy(a).add(e).multiplyScalar(0.5);
  const l = Math.hypot(D.x, D.y);
  const s = Math.tanh(th * 2.6) * bow * 2 + clamp(sway * 0.05, -0.12, 0.12);
  b.x += (D.y / l) * s;
  b.y -= (D.x / l) * s;
  /* leaving: the whole arm slips straight back behind the sphere */
  const back = 1 - on;
  for (const q of [a, b, e]) {
    q.x -= (D.x / l) * back * c * 1.1;
    q.y -= (D.y / l) * back * c * 1.1;
    q.z -= back * 0.25;
    q.x *= mir;
    q.multiplyScalar(size).add(o);
  }
  tip?.copy(e);
}
/* the working arm: its tip goes where it is needed and its near end slides round behind the sphere's edge, so its length never changes */
function reachFor(arm, T, c, on) {
  const a = arm.u.uA.value,
    b = arm.u.uB.value,
    e = arm.u.uC.value,
    size = core.scale.x / CORE,
    o = core.position;
  e.copy(T);
  const dz = e.z + 0.34;
  let r9 = Math.hypot(e.x, e.y);
  const most = TUCK + Math.sqrt(max(0.01, c * c - dz * dz)) - 0.004;
  if (r9 > most) {
    e.x *= most / r9;
    e.y *= most / r9;
    r9 = most;
  }
  const ph =
    Math.atan2(e.y, e.x) -
    Math.acos(clamp((r9 * r9 + TUCK * TUCK + dz * dz - c * c) / (2 * r9 * TUCK), -1, 1));
  a.set(cos(ph) * TUCK, sin(ph) * TUCK, -0.34);
  b.copy(a).add(e).multiplyScalar(0.5);
  D.copy(b)
    .setZ(b.z * 0.6 - 0.12)
    .normalize();
  b.addScaledVector(D, 0.24 * c);
  if (on < 1) {
    D.subVectors(e, a);
    const l = Math.hypot(D.x, D.y) || 1;
    for (const q of [a, b, e]) {
      q.x -= (D.x / l) * (1 - on) * c * 1.1;
      q.y -= (D.y / l) * (1 - on) * c * 1.1;
      q.z -= (1 - on) * 0.25;
    }
  }
  for (const q of [a, b, e]) q.multiplyScalar(size).add(o);
}
function gather(t, f, tall, dt) {
  const on = 1 - smooth(f * 3.2);
  lens.visible = on > 0.01;
  armR.visible = armL.visible = lens.visible && ARMS;
  if (!lens.visible) {
    live.aimed = false;
    return;
  }
  const z = tall ? 0.86 : 1,
    c = tall ? 0.76 : 0.94,
    H = HOLD9 * z,
    u = fract(cycle()),
    size = core.scale.x / CORE,
    keys = tall ? WORKT : WORK;
  take9.copy(keys[2].p).lerp(keys[3].p, 0.4);
  take9.x += 0.15;
  take9.y += 0.1;
  take9.z += 0.1;
  tour(keys, u, reach);
  reachFor(armR, reach.p, c, on);
  /* the app sits against the round tip, just beyond it */
  {
    const a = armR.u.uB.value,
      e = armR.u.uC.value;
    D.subVectors(e, a).setZ(0);
    const l = D.length() || 1,
      up = smooth((u - 0.35) / 0.16) * (1 - smooth((u - 0.72) / 0.1));
    held9.copy(e).addScaledVector(D, 0.19 / l);
    held9.x -= 0.07 * up;
    held9.z += 0.11;
  }
  /* the lens waits above, leans a little towards the app on its way and follows it while it is behind the glass */
  const look9 = smooth((u - 0.38) / 0.14) * (1 - smooth((u - 0.72) / 0.1));
  cam9.copy(camera.position);
  root.worldToLocal(cam9);
  aim9.set(tall ? -0.13 : -0.16, (tall ? 1.36 : 1.52) + 0.02 * sin(t * 0.8), tall ? 0.6 : 0.7);
  {
    const k = (cam9.z - aim9.z) / max(0.5, cam9.z - held9.z);
    on9.set(cam9.x + (held9.x - cam9.x) * k, cam9.y + (held9.y - cam9.y) * k, aim9.z);
    if (Math.hypot(on9.x - aim9.x, on9.y - aim9.y) < 0.6) aim9.lerp(on9, look9 * 0.85);
  }
  aim9.y = min(aim9.y, live.inTop - 0.45 * z);
  /* worked out as if it were the other side, then mirrored */
  const mx = -aim9.x,
    G = Math.hypot(mx, aim9.y),
    tg = Math.atan2(aim9.y, mx);
  let th = tg;
  for (let k = 0; k < 5; k++) {
    const d = span9(th, c);
    th = tg - Math.acos(clamp((d * d + G * G - H * H) / (2 * d * G), -1, 1));
  }
  {
    const d = span9(th, c);
    let ga = Math.atan2(aim9.y - sin(th) * d, mx - cos(th) * d);
    if (ga < 0) ga += TAU;
    follow9(turnL, th, dt, 50, 13);
    follow9(turnG, ga, dt, 50, 13);
  }
  place9(armL, turnL.a, -1, c, -turnL.v, on, 0.62, D3);
  ax9.set(-cos(turnG.a), sin(turnG.a), 0);
  live.aimed = true;
  glass.copy(D3).addScaledVector(ax9, H * size);
  /* the eyes: on the app as it comes, up at the glass, then on to the next one */
  eyeOn.lerpVectors(take9, glass, smooth((u - 0.36) / 0.16) * (1 - smooth((u - 0.8) / 0.17)));
  lens.position.copy(glass);
  lens.rotation.set(0, 0, Math.atan2(-ax9.x, ax9.y));
  {
    const w = 1 - on;
    lens.position.x = mix(lens.position.x, core.position.x, w);
    lens.position.y = mix(lens.position.y, core.position.y, w);
    lens.position.z -= 1.7 * smooth(w * 2.2);
  }
  lens.scale.setScalar(z * size * mix(0.6, 1, on));
  lens.face.rotation.z = -lens.rotation.z;
  lens.updateMatrix();
}
root.update = (t, p, tall) => {
  live.step = t - live.lastT;
  live.lastT = t;
  const [at, to9, f] = live.pair9(),
    n = ORDER[at],
    m = ORDER[to9];
  if (n == 0) live.heroT += live.step * (1 - smooth(f * 3));
  clock(live.step);
  if (n == 6 || m == 6) live.rings(t);
  live.later(t, f, n, m, tall);
};

export { armR, armL, ax9, lens, eyeOn, HOLD9, cam9, gather };
