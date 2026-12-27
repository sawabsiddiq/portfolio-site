// Two arms and a magnifying lens.
import * as THREE from "three";
import { live } from "./live";
import { PI, V, clamp, cos, exp, floor, hash, lite, max, mix, sin, smooth } from "./helpers";
import { camera, renderer, scene } from "./studio";
import { add, build, part, torus, STUDIO } from "./material";
import { makeLimb, ARMS, elbow, D3 } from "./arms";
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
/* where the tip of the working arm goes in one cycle: out from behind the back, sideways to the waiting app, in front of the face, down and round behind again */
const WORK = [
  K(0, 0.12, -0.3, -0.86),
  K(0.13, 0.92, -0.5, -0.36),
  K(0.26, 1.36, -0.3, 0.24),
  K(0.34, 1.36, -0.26, 0.34),
  K(0.48, 1.14, -0.24, 0.62),
  K(0.7, 1.12, -0.22, 0.62),
  K(0.82, 1.06, -0.56, 0.2),
  K(0.92, 0.62, -0.56, -0.62),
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
    uniforms: {
      uMap: { value: rt.texture },
      uOn: { value: 1 },
      uBlur: { value: 0 },
      uNight: live.night,
    },
    vertexShader:
      "varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `uniform sampler2D uMap; uniform float uOn,uBlur,uNight; varying vec2 vU; void main(){ vec2 d=(vU-.5)*2.; float r=length(d); vec2 q9=.5+d*.5*(.8+.2*r*r); vec3 c=texture2D(uMap,q9).rgb; if(uBlur>.004){ float R9=.1*uBlur, lod=max(0.,log2(R9*float(textureSize(uMap,0).x)*.42)); vec3 a9=vec3(0.); float n9=0.; for(int i=0;i<40;i++){ float f9=(float(i)+.5)/40., t9=float(i)*2.39996, w9=1.-.6*f9; a9+=textureLod(uMap,q9+R9*sqrt(f9)*vec2(cos(t9),sin(t9)),lod).rgb*w9; n9+=w9; } c=mix(c,a9/n9,smoothstep(.004,.08,uBlur)); } c=min(c*1.03,vec3(1.));
      float sheen=smoothstep(.55,.95,r)*smoothstep(-.2,.9,dot(d/max(r,.01),vec2(-.6,.8))); c=mix(c,mix(vec3(1.),vec3(1.,.86,.72),uNight),.55*sheen*(1.-.75*uNight)); c*=1.-.1*smoothstep(.75,1.,r); gl_FragColor=vec4(c,uOn*(1.-smoothstep(.985,1.,r)));\n#include <colorspace_fragment>\n}`,
  });
  const face = new THREE.Mesh(new THREE.CircleGeometry(R - 0.015, 64), m);
  face.renderOrder = 6;
  g.add(face);
  g.face = face;
  g.rt = rt; // what the glass shows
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
    renderer.setClearAlpha(1);
    renderer.render(scene, cam);
    renderer.setClearAlpha(0);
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
  SHR = V(0.5, -0.42, -0.06),
  SHL = V(-0.2, -0.6, 0.26),
  IN9 = V(0, -0.1, -0.3),
  ARM9 = 1.25;
/* one arm: a fixed shoulder low on the side, a soft elbow, always the same length. While it leaves it slips back into the sphere */
function bend9(arm, sh, tip, on, ux, uy, uz) {
  const U = [arm.u.uA.value, arm.u.uB.value, arm.u.uC.value],
    size = core.scale.x / CORE;
  U[0].copy(sh);
  U[2].copy(tip);
  elbow(arm, ARM9, ux, uy, uz);
  for (const q of U)
    q.lerp(IN9, 1 - on)
      .multiplyScalar(size)
      .add(core.position);
}
const bump9 = (u, a, b, c, d) => smooth((u - a) / (b - a)) * (1 - smooth((u - c) / (d - c)));
/* where the head turns while it works */
const gaze = { yaw: 0, pitch: 0 },
  v1 = V(),
  v2 = V(),
  v3 = V();
function gather(t, f) {
  const on = 1 - smooth(f * 3.2);
  lens.visible = on > 0.01;
  armR.visible = armL.visible = lens.visible && ARMS;
  if (!lens.visible) return;
  const X9 = cycle(),
    n = floor(X9),
    u = X9 - n,
    size = core.scale.x / CORE,
    h1 = hash(n * 1.73 + 0.31),
    h2 = hash(n * 2.91 + 0.77),
    h3 = hash(n * 0.83 + 0.13);
  take9.copy(WORK[2].p).lerp(WORK[3].p, 0.4);
  take9.x += 0.16;
  take9.y += 0.1;
  take9.z += 0.1;
  tour(WORK, u, reach);
  {
    const b = smooth((-0.1 - reach.p.z) / 0.7);
    v1.copy(SHR);
    v2.set(0.34, -0.3, -0.4);
    v3.lerpVectors(v1, v2, b);
    D3.copy(v3);
    bend9(armR, D3, reach.p, on, 0.35 - 0.2 * b, -1, -0.1 + 0.4 * b);
  }
  /* the app sits against the round tip, just beyond it */
  {
    const a = armR.u.uB.value,
      e = armR.u.uC.value;
    D.subVectors(e, a).normalize();
    held9.copy(e).addScaledVector(D, 0.15);
    held9.y += 0.09;
    held9.z += 0.07;
  }
  /* the lens waits low in front, comes up between the eyes and the app, and goes down again. Now and then it passes one eye on the way */
  const see = bump9(u, 0.33, 0.47, 0.7, 0.84),
    pass = n % 4 == 2 ? bump9(u, 0.27, 0.4, 0.42, 0.54) : 0;
  cam9.copy(camera.position);
  root.worldToLocal(cam9);
  aim9.set(0.62, -0.74 + 0.015 * sin(t * 0.8), 1.0);
  {
    const zg = 1.0,
      k = (cam9.z - zg) / max(0.5, cam9.z - held9.z);
    on9.set(cam9.x + (held9.x - cam9.x) * k - 0.02, cam9.y + (held9.y - cam9.y) * k + 0.02, zg);
    aim9.lerp(on9, see);
  }
  aim9.lerp(on9.set(0.43, 0.03, 1.14), pass);
  {
    const g = mix(0.5, 0.9, see) + 0.1 * pass;
    ax9.set(cos(g), sin(g), 0);
  }
  D3.copy(aim9).addScaledVector(ax9, -HOLD9);
  bend9(armL, SHL, D3, on, -0.15, -1, 0.1);
  glass.copy(armL.u.uC.value).addScaledVector(ax9, HOLD9 * size);
  /* the look on the face. The eyes are always a little ahead of the arm; they wander over the app, one narrows, then it is clear */
  const w = on,
    look9 = bump9(u, 0.32, 0.42, 0.8, 0.9),
    insp = bump9(u, 0.42, 0.48, 0.67, 0.72),
    got = bump9(u, 0.7, 0.76, 0.87, 0.95),
    F = core.face;
  eyeOn.lerpVectors(take9, held9, look9);
  gaze.yaw = 0.37 * Math.atan2(eyeOn.x, eyeOn.z + 0.95);
  gaze.pitch =
    0.05 +
    0.05 * insp -
    clamp(eyeOn.y, -0.4, 0.4) * 0.25 +
    0.11 * got * sin(clamp((u - 0.73) / 0.13) * PI);
  const st = [0.5, 0.57, 0.635].map(
      (a, i) => smooth((u - a) / 0.018) * (i == 2 && h3 < 0.35 ? 0 : 1),
    ),
    dx = 0.045 * (h1 > 0.5 ? 1 : -1),
    gx = dx * (-1 + 2 * st[0] - 1.4 * st[1] + 0.8 * st[2]),
    gy = 0.035 * (1 - 1.6 * st[0] + 0.4 * st[1] + (h2 - 0.5) * st[2]);
  const nar = insp * (0.24 + 0.14 * h1),
    wide = insp * 0.1,
    side = h2 > 0.4,
    bl = n % 5 == 3 ? 9 : 0.925 + 0.05 * h1,
    blink =
      1 -
      0.94 *
        max(
          exp(-(((u - bl) / 0.015) ** 2)),
          h3 > 0.72 ? exp(-(((u - bl - 0.055) / 0.015) ** 2)) : 0,
          n % 5 == 3 ? exp(-(((u - 0.14) / 0.015) ** 2)) : 0,
        );
  Object.assign(F, {
    gx: w * (0.05 + 0.05 * (1 - look9) + gx * insp),
    gy: w * (clamp(eyeOn.y, -0.3, 0.3) * 0.2 - 0.02 + gy * insp),
    l: 1 + w * (side ? -nar : wide),
    r: 1 + w * (side ? wide : -nar),
    smile: w * got * (0.72 + 0.25 * h2),
    roll: w * (insp * (side ? -0.1 : 0.07) * (0.7 + 0.6 * h3) - 0.04),
    blink,
    own: w,
  });
  lens.position.copy(glass);
  lens.rotation.set(0, 0, Math.atan2(-ax9.x, ax9.y));
  lens.position.z -= 1.7 * smooth((1 - on) * 2.2);
  lens.scale.setScalar(size * mix(0.5, 1, on));
  lens.face.rotation.z = -lens.rotation.z;
  lens.updateMatrix();
}
root.update = (t, p, tall) => {
  live.step = t - live.lastT;
  live.lastT = t;
  const [at, to9, f] = live.pair9(),
    n = ORDER[at],
    m = ORDER[to9];
  if (n == 0) live.heroT += live.step * (1 - smooth(f * 3)) * (live.op ? live.op.run : 1);
  clock(live.step);
  if (n == 6 || m == 6) live.rings(t);
  live.later(t, f, n, m, tall);
};

export { armR, armL, ax9, lens, gaze, HOLD9, cam9, gather };
