// We work it out together: a meeting across a table.
import * as THREE from "three";
import { live } from "./live";
import {
  V,
  PI,
  lite,
  round,
  clamp,
  C,
  max,
  mix,
  tok,
  TAU,
  min,
  sin,
  cos,
  smooth,
  abs,
  fract,
  floor,
  calm,
} from "./helpers";
import { canvasTexture, camera } from "./studio";
import { add, build, part, STUDIO, box, ext, torus, cyl } from "./material";
import { TW, TH } from "./tiles";
import { jellyOf, bodyOf, makeCore, BODY } from "./orb";
import { makeLimb, makeSkin, ARMS } from "./arms";
import { mass, solve } from "./physics";
import {
  X,
  N,
  root,
  D,
  chain,
  S,
  setTint,
  HUE9,
  E,
  Q,
  g2,
  g0,
  lean9,
  TILE9,
  QE,
  Z,
  socket,
  under,
  P,
  col,
  LIT9,
  passing,
  through,
  PLAIN,
  core,
} from "./sculpture";
import { lens, ax9, cam9, HOLD9 } from "./lens";

/* ---------- shapes three to seven: together, work, team, contact ----------
   Every shape says where each tile, rib and ring belongs. Only the two shapes either side of the scroll are worked out. */
const look = V();
const QI = new THREE.Quaternion(),
  QT = new THREE.Quaternion();
const QI0 = new THREE.Quaternion(),
  FLAT0 = new THREE.Quaternion().setFromAxisAngle(X, -PI / 2),
  BODIES = {};
/* three: a meeting. The reader's side and mine, across a table, with their workflow between us */
live.talk = 0;
let flow3 = 0;
const GY = -1.16,
  HX3 = lite ? 0.98 : 1.1,
  HR3 = 0.37,
  HY3 = 0.27,
  TOP3 = -0.42,
  SIZE3 = [HR3, HR3],
  ground3 = [];
{
  const RX = lite ? 1.62 : 1.8,
    RZ = 0.86,
    nr = 4,
    hh = (2 * RZ) / nr,
    rows = [];
  for (let i = 0; i < nr; i++) {
    const z = -RZ + (i + 0.5) * hh;
    rows.push([RX * Math.sqrt(1 - (z / RZ) ** 2), z]);
  }
  const sum = rows.reduce((a, q) => a + q[0], 0);
  let acc = 0,
    done = 0;
  rows.forEach(([e, z]) => {
    acc += e;
    const end = round((acc / sum) * N),
      m = end - done,
      w = (2 * e) / m;
    done = end;
    for (let i = 0; i < m; i++) {
      const x = -e + (i + 0.5) * w,
        d = Math.hypot(x / RX, z / RZ);
      ground3.push({
        p: V(x * 0.95, GY - 0.05, z * 0.95),
        q: FLAT0,
        sx: (w * 1.02) / TW,
        sy: (hh * 1.02) / TH,
        d: clamp((x + RX) / 2 / RX),
        c: d > 0.9 ? C("#f3ddc0") : C("#fbf4ea"),
      });
    }
  });
}
const mate = (() => {
  const j = jellyOf(),
    body = bodyOf(
      "#3f8a5a",
      "#86c79a",
      "#e6f6e6",
      "#cfe0a0",
      "#fbe6b4",
      "#cfead6",
      "#f3e7c0",
      0.12,
      0.3,
    ),
    m = makeCore(root, body, j, 5.1);
  m.visible = false;
  return { m, j, body };
})();
/* the body: a slim torso, two arms and two legs in the head's own material. `suit` puts a jacket, shirt and tie over it */
const elbow = (l, L, ux, uy, uz) => {
  const a = l.u.uA.value,
    b = l.u.uB.value,
    c = l.u.uC.value;
  if (a.distanceTo(c) > L * 0.985)
    c.sub(a)
      .setLength(L * 0.985)
      .add(a);
  const d = a.distanceTo(c),
    h = Math.sqrt(max(0, L * L - d * d)) * 0.86;
  b.copy(a).add(c).multiplyScalar(0.5);
  live.v1.set(ux, uy, uz);
  D.subVectors(c, a).normalize();
  live.v1.addScaledVector(D, -live.v1.dot(D)).normalize();
  b.addScaledVector(live.v1, h);
};
function makeBody(parent, skin, suit, k = 1) {
  const g = new THREE.Group();
  parent.add(g);
  const cl = suit ? "#7d6f64" : null,
    L = (a, b, c = cl) => makeLimb(g, a * k, b * k, skin, c),
    o = {
      g,
      torso: suit ? null : L(0.185, 0.15),
      legs: [L(0.088, 0.07), L(0.088, 0.07)],
      arms: [L(0.07, 0.06), L(0.07, 0.06)],
      tips: null,
      front: null,
    };
  if (suit) {
    o.tips = [makeLimb(g, 0.058, 0.058, skin), makeLimb(g, 0.058, 0.058, skin)];
    const R = (y) =>
        y < 0.02
          ? 0.215
          : y < 0.3
            ? mix(0.215, 0.205, (y - 0.02) / 0.28)
            : y < 0.52
              ? mix(0.205, 0.2, (y - 0.3) / 0.22)
              : 0.2 * Math.sqrt(max(0.02, 1 - ((y - 0.52) / 0.16) ** 2)),
      pr = [];
    for (let i = 0; i <= 30; i++) pr.push(new THREE.Vector2(R((i / 30) * 0.66), (i / 30) * 0.66));
    const ZS = 0.84;
    o.front = add(
      build([part(new THREE.LatheGeometry(pr, 44).scale(1, 1, ZS), "suit")]),
      STUDIO,
      g,
    );
    /* shirt, collar, lapels and tie are drawn on one smooth panel that follows the chest */
    const A9 = 1.35,
      W9 = A9 * 0.41,
      H9y = 0.66,
      panel = canvasTexture(1024, 1224, (c, w, h) => {
        const X9 = (x) => (x / W9 + 0.5) * w,
          Y9 = (y) => (1 - y / H9y) * h,
          shape = (pts, fill, line) => {
            c.beginPath();
            pts.forEach(([x, y], n) => (n ? c.lineTo(X9(x), Y9(y)) : c.moveTo(X9(x), Y9(y))));
            c.closePath();
            c.lineJoin = "round";
            c.fillStyle = fill;
            c.fill();
            if (line) {
              c.lineWidth = line;
              c.strokeStyle = fill;
              c.stroke();
            }
          };
        shape(
          [
            [-0.125, 0.66],
            [0.125, 0.66],
            [0.118, 0.56],
            [0.006, 0.17],
            [-0.006, 0.17],
            [-0.118, 0.56],
          ],
          "#fffdf9",
        );
        shape(
          [
            [-0.024, 0.47],
            [0.024, 0.47],
            [0.034, 0.25],
            [0, 0.2],
            [-0.034, 0.25],
          ],
          tok("coral-glyph"),
          6,
        );
        shape(
          [
            [-0.032, 0.525],
            [0.032, 0.525],
            [0.02, 0.468],
            [-0.02, 0.468],
          ],
          tok("coral-ink"),
          8,
        );
        for (const e of [-1, 1]) {
          shape(
            [
              [e * 0.105, 0.66],
              [e * 0.17, 0.66],
              [e * 0.178, 0.45],
              [e * 0.128, 0.425],
              [e * 0.15, 0.395],
              [e * 0.004, 0.155],
              [e * 0.004, 0.18],
              [e * 0.108, 0.5],
            ],
            "#a39384",
            10,
          );
          shape(
            [
              [e * 0.02, 0.6],
              [e * 0.125, 0.64],
              [e * 0.112, 0.49],
              [e * 0.066, 0.455],
              [e * 0.026, 0.525],
            ],
            "#ffffff",
            10,
          );
          c.lineWidth = 5;
          c.strokeStyle = "#d9cfc4";
          c.beginPath();
          c.moveTo(X9(e * 0.112), Y9(0.49));
          c.lineTo(X9(e * 0.066), Y9(0.455));
          c.lineTo(X9(e * 0.026), Y9(0.525));
          c.stroke();
        }
        c.lineWidth = 5;
        c.strokeStyle = "#54483f";
        c.beginPath();
        c.moveTo(X9(0), Y9(0.155));
        c.lineTo(X9(0), Y9(0.02));
        c.stroke();
        for (const y of [0.125, 0.06]) {
          c.fillStyle = "#a39384";
          c.beginPath();
          c.arc(X9(0.02), Y9(y), 15, 0, TAU);
          c.fill();
        }
        shape(
          [
            [0.165, 0.36],
            [0.215, 0.36],
            [0.215, 0.378],
            [0.19, 0.4],
            [0.165, 0.378],
          ],
          tok("coral-glyph"),
          4,
        );
      });
    panel.anisotropy = 8;
    const face = new THREE.Mesh(
      new THREE.LatheGeometry(
        pr.map((q) => new THREE.Vector2(q.x + 0.004, q.y)),
        48,
        -A9,
        A9 * 2,
      ).scale(1, 1, ZS),
      new THREE.MeshStandardMaterial({
        map: panel,
        transparent: true,
        roughness: 0.74,
        envMapIntensity: 0.8,
      }),
    );
    face.receiveShadow = true;
    o.front.add(face);
  } else {
    const all = [o.torso, ...o.legs, ...o.arms];
    all.forEach((l) => (l.visible = false));
    o.skin = makeSkin(g, skin, all, k / 2.05);
  }
  return o;
}
const me3 = makeBody(root, BODY, false),
  you3 = makeBody(root, mate.body, true),
  set3 = new THREE.Group();
root.add(set3);
me3.skin.lat.set(0, 0, 1);
/* a table, two chairs, a laptop and two cups */
{
  const L = [],
    chair = (e, f) => {
      const x = e * (HX3 + 0.13);
      L.push(
        part(box(0.42, 0.07, 0.46, 0.032, 4).translate(x, -0.735, 0), f),
        part(
          box(0.07, 0.5, 0.44, 0.034, 4)
            .rotateZ(-e * 0.1)
            .translate(x + e * 0.225, -0.45, 0),
          f,
        ),
      );
      for (const a of [-1, 1])
        for (const b of [-1, 1])
          L.push(
            part(
              new THREE.CylinderGeometry(0.02, 0.015, 0.42, 14)
                .rotateZ(a * 0.05)
                .translate(x + a * 0.16, -0.95, b * 0.17),
              "wood",
            ),
          );
    };
  chair(-1, "seatB");
  chair(1, "seatA");
  {
    const RX = lite ? 1.62 : 1.8;
    L.push(
      part(
        new THREE.CylinderGeometry(0.975, 0.975, 0.05, 128)
          .scale(RX, 1, 0.86)
          .translate(0, GY - 0.032, 0),
        "rug",
      ),
      part(
        new THREE.LatheGeometry(
          [
            [0.94, -0.06],
            [0.985, -0.06],
            [1.0, -0.045],
            [1.012, -0.02],
            [1.008, 0.0],
            [0.995, 0.012],
            [0.98, 0.013],
            [0.968, 0.006],
            [0.962, -0.02],
          ].map((q) => new THREE.Vector2(...q)),
          128,
        )
          .scale(RX, 1, 0.86)
          .translate(0, GY - 0.007, 0),
        "rugRim",
      ),
    );
  }
  L.push(
    part(
      new THREE.CylinderGeometry(1, 1, 0.05, 72).scale(0.68, 1, 0.46).translate(0, TOP3 - 0.03, 0),
      "pearl",
    ),
    part(
      new THREE.TorusGeometry(1, 0.02, 10, 72)
        .rotateX(PI / 2)
        .scale(0.68, 1.2, 0.46)
        .translate(0, TOP3 - 0.03, 0),
      "wood",
    ),
    part(new THREE.CylinderGeometry(0.045, 0.055, 0.62, 24).translate(0, -0.79, 0), "wood"),
    part(new THREE.CylinderGeometry(0.27, 0.3, 0.04, 44).translate(0, GY + 0.03, 0), "wood"),
  );
  const cup = (x, z, f) =>
    L.push(
      part(
        new THREE.LatheGeometry(
          [
            [0, 0],
            [0.04, 0],
            [0.05, 0.012],
            [0.058, 0.09],
            [0.052, 0.092],
            [0.046, 0.03],
            [0, 0.026],
          ].map((q) => new THREE.Vector2(...q)),
          26,
        ).translate(x, TOP3, z),
        "pearl",
      ),
      part(
        new THREE.TorusGeometry(0.026, 0.008, 8, 20).translate(x + 0.066, TOP3 + 0.05, z),
        "pearl",
      ),
      part(new THREE.CylinderGeometry(0.05, 0.05, 0.004, 24).translate(x, TOP3 + 0.072, z), f),
    );
  cup(-0.5, 0.17, "tie");
  cup(0.52, 0.12, "tie");
  const lap = [
    part(box(0.3, 0.016, 0.2, 0.008, 3), "steel"),
    part(
      box(0.3, 0.2, 0.014, 0.012, 3).translate(0, 0.1, 0).rotateX(-0.28).translate(0, 0.004, -0.1),
      "steel",
    ),
    part(
      box(0.268, 0.165, 0.004, 0.004, 1)
        .translate(0, 0.1, 0.009)
        .rotateX(-0.28)
        .translate(0, 0.004, -0.1),
      "screen",
    ),
    ...[0.05, 0, -0.05].map((q, i) =>
      part(
        box([0.16, 0.2, 0.12][i], 0.018, 0.004, 0.002, 1)
          .translate([-0.03, -0.01, -0.05][i], 0.1 + q, 0.013)
          .rotateX(-0.28)
          .translate(0, 0.004, -0.1),
        ["sage", "groove", "deep"][i],
      ),
    ),
  ];
  for (const q of lap)
    L.push(
      q.applyMatrix4(new THREE.Matrix4().makeRotationY(0.75).setPosition(-0.4, TOP3 + 0.01, -0.2)),
    );
  add(build(L), STUDIO, set3);
}
/* what they say: a small bubble each, with one simple sign that changes with the four steps */
const say3 = [-1, 1].map((e) => {
  const g = new THREE.Group();
  root.add(g);
  const q = new THREE.Shape(),
    x = 0.2,
    y = 0.135,
    a = 0.1;
  q.moveTo(-x + a, -y);
  if (e < 0) {
    q.lineTo(-x + a * 1.05, -y - 0.07);
    q.lineTo(-x + a * 1.95, -y);
  } else {
    q.lineTo(x - a * 1.95, -y);
    q.lineTo(x - a * 1.05, -y - 0.07);
  }
  q.lineTo(x - a, -y);
  q.absarc(x - a, -y + a, a, -PI / 2, 0);
  q.absarc(x - a, y - a, a, 0, PI / 2);
  q.absarc(-x + a, y - a, a, PI / 2, PI);
  q.absarc(-x + a, -y + a, a, PI, PI * 1.5);
  add(build([part(ext(q, 0.03, 0.014, 5), "linen")]), STUDIO, g);
  const bar = (f, w, h, x, y, r = 0) =>
      part(
        box(w, h, 0.02, min(w, h) * 0.45, 3)
          .rotateZ(r)
          .translate(x, y, 0.056),
        f,
      ),
    ring = (f, R, x = 0, y = 0) => part(torus(R, 0.013, 36, 8).translate(x, y, 0.056), f),
    dots = (f) =>
      [-1, 0, 1].map((k) => part(cyl(0.022, 0.02, 20).translate(k * 0.07, 0, 0.056), f));
  const signs = (
    e > 0
      ? [
          [
            ring("deep", 0.068),
            bar("ink", 0.014, 0.05, 0, 0.02),
            bar("ink", 0.036, 0.014, 0.014, 0),
          ],
          dots("ink"),
          [bar("ink", 0.17, 0.018, 0, 0.03), bar("ink", 0.11, 0.018, -0.03, -0.02)],
          [
            bar("sage", 0.03, 0.075, -0.042, -0.018, 0.78),
            bar("sage", 0.03, 0.14, 0.02, 0.008, -0.7),
          ],
        ]
      : [
          dots("ink"),
          [ring("ink", 0.05, -0.014, 0.016), bar("ink", 0.022, 0.065, 0.044, -0.044, 0.78)],
          [
            bar("deep", 0.12, 0.018, -0.012, 0.034),
            bar("deep", 0.05, 0.018, 0.036, 0.049, -0.75),
            bar("deep", 0.05, 0.018, 0.036, 0.019, 0.75),
            bar("sage", 0.12, 0.018, 0.012, -0.034),
            bar("sage", 0.05, 0.018, -0.036, -0.019, -0.75),
            bar("sage", 0.05, 0.018, -0.036, -0.049, 0.75),
          ],
          [
            bar("deep", 0.03, 0.03, 0, 0),
            ...[0, 1, 2, 3, 4, 5].map((k) =>
              bar(
                "deep",
                0.018,
                0.045,
                -sin((k * PI) / 3) * 0.055,
                cos((k * PI) / 3) * 0.055,
                (k * PI) / 3,
              ),
            ),
          ],
        ]
  ).map((l) => add(build(l), STUDIO, g));
  g.signs = signs;
  g.v = signs.map((_, i) => (i ? 0 : 1));
  return g;
});
/* their workflow. On the table it is a row with a pile in front of the step that holds everything up; later it is the running chain */
const bead3 = [...Array(8)].map(() => ({
    ...mass(0.14),
    p: V(),
    q: new THREE.Quaternion(),
    h: V(),
    d: 0,
    seq: 0,
  })),
  ends3 = [0, 1].map((d) => ({ p: V(), h: V(1e-3, 0, 0), d })),
  T3 = 0.2;
const ROW3 = [
    [-0.57, 0, 0.06],
    [-0.33, 0, -0.07],
    [0.15, 0, 0.04],
    [0.39, 0, -0.05],
    [0.61, 0, 0.06],
    [-0.09, 0, 0.1],
    [-0.11, 0.112, -0.14],
    [-0.075, 0.222, 0.08],
  ],
  KIND3 = [0, 1, 2, 3, 5, 4, 1, 0],
  ORD3 = [0, 1, 5, 6, 7, 2, 3, 4];
const arch9 = (u, o) => {
  const a = PI * (1 - u);
  return o.set(
    cos(a) * (HX3 - 0.42),
    TOP3 + 0.17 + (lite ? 0.98 : 0.92) * sin(a),
    0.12 + 0.1 * sin(a),
  );
};
function together(t, on) {
  const G = chain,
    used = G.tiles.map(() => 0),
    b = [0, 1, 2, 3].map((i) => smooth(1 - abs(live.talk - i))),
    runs = smooth((live.talk - 2.25) / 0.7),
    up = smooth((live.talk - 1.2) / 0.75),
    grow = smooth(on * 1.4);
  G.show(true);
  G.step9.forEach((o) => (o.visible = false));
  G.bead.visible = G.hand.visible = false;
  flow3 += live.step * 0.035;
  let pt = 0;
  const lay = (kind, z, g = 0) => {
    S.setScalar(max(0.0001, z));
    setTint(G.tiles[kind], used[kind]++, HUE9[kind], g);
  };
  for (let i = 0; i < 8; i++) {
    const o = bead3[i],
      [x, y, r] = ROW3[i],
      k = ORD3.indexOf(i),
      q = fract((7 - k) / 8 + flow3),
      a = (k / 8) * TAU - t * 0.42,
      stuck = i == 2 ? 1 : 0;
    o.b.set(x, TOP3 + 0.125 + y, 0.16 + (i > 4 ? 0.03 : 0));
    o.q.setFromEuler(E.set(-0.34, -0.05, r));
    if (up > 0) {
      live.v2.set(0.4 * cos(a), TOP3 + 0.5 + 0.24 * sin(a), 0.24 + 0.08 * sin(a));
      o.b.lerp(live.v2, up);
      Q.setFromEuler(E.set(-0.05, -0.1, 0.08 * sin(t * 0.9 + i)));
      o.q.slerp(Q, up);
    }
    if (runs > 0) {
      arch9(q, live.v2);
      o.b.lerp(live.v2, runs);
      arch9(min(1, q + 0.01), g2);
      arch9(max(0, q - 0.01), g0);
      g2.sub(g0);
      Q.setFromEuler(E.set(-0.05, -0.1, lean9(g2)));
      o.q.slerp(Q, runs);
    }
    o.b.y +=
      0.01 * sin(t * 1.2 + i * 1.7) * up +
      (stuck ? 0.012 * sin(t * 9) * (1 - up) * max(0, sin(t * 1.3)) : 0);
    o.seq = runs > 0.5 ? q : k / 8 + 0.06;
    o.z9 = ((grow * T3) / TILE9) * mix(1, smooth(min(q, 1 - q) * 14), runs);
    o.h.set((TILE9 / 2) * max(o.z9, 0.001), 0, 0).applyQuaternion(o.q);
    o.d = o.seq;
    o.k9 = stuck * (1 - up);
  }
  solve(bead3, 8, { K: 24, C: 3.6, lim: 0.24 });
  for (let i = 0; i < 8; i++) {
    const o = bead3[i];
    o.p.copy(o.out);
    o.q.multiply(QE.setFromAxisAngle(Z, o.ang * 0.5));
    socket(o, -1, 0, 0, pt++);
    socket(o, 1, 0, 0, pt++);
    under(o.p, o.q, o.z9 * 0.9, i);
    P.copy(o.p);
    Q.copy(o.q);
    const beat = 0.5 + 0.5 * sin(t * 4.2),
      z = o.z9 * (1 + 0.09 * beat * o.k9);
    if (o.k9 > 0.01) {
      S.setScalar(max(0.0001, z));
      setTint(
        G.tiles[2],
        used[2]++,
        col.copy(HUE9[2]).lerp(LIT9, o.k9),
        0.75 * o.k9 * (0.45 + 0.55 * beat),
      );
    } else lay(KIND3[i], z, runs * passing(o.d, (flow3 * 6) % 0.5, 0.5));
  }
  const L9 = through([...bead3].sort((a, c) => a.seq - c.seq)),
    rope3 = max(1 - smooth((live.talk - 1.12) / 0.3), smooth((live.talk - 2.6) / 0.35));
  ends3[0].d = 0;
  ends3[1].d = 1;
  if (runs > 0.5) {
    arch9(0, ends3[0].p);
    arch9(1, ends3[1].p);
    ends3[0].h.set(0.004, 0.02, 0);
    ends3[1].h.set(0.004, -0.02, 0);
  } else {
    ends3[0].p.set(-0.63, TOP3 + 0.03, 0.16);
    ends3[1].p.set(0.66, TOP3 + 0.05, 0.16);
    ends3[0].h.set(0.02, 0.004, 0);
    ends3[1].h.set(0.02, 0.004, 0);
  }
  G.thread([ends3[0], ...L9, ends3[1]], 10, 20, max(0.0002, 0.014 * grow * rope3));
  G.wire.material.uniforms.uEvery.value = 0.5;
  G.wire.material.uniforms.uFlow.value = (flow3 * (runs > 0.5 ? 6 : 1)) % 0.5;
  P.set(0, 0, -3);
  Q.identity();
  S.setScalar(0.0001);
  G.tiles.forEach((o, q) => {
    while (used[q] < o.count) setTint(o, used[q]++, HUE9[q], 0);
  });
  while (pt < G.port.count) setTint(G.port, pt++, PLAIN, 0);
  for (let i = 8; i < G.shade.count; i++) setTint(G.shade, i, PLAIN, 0);
  G.done();
  /* the set and the two bodies stand up from the floor */
  [set3, me3.g, you3.g].forEach((g, i) => {
    const z = max(0.001, i ? smooth(on * 1.7 - 0.25) : grow);
    g.visible = z > 0.01;
    if (i) g.scale.setScalar(z);
    else g.scale.set(1, z, 1);
    g.position.set([0, -1, 1][i] * (HX3 + 0.13) * (1 - z), (i ? HY3 - HR3 : GY) * (1 - z), 0);
  });
  const joy = b[3] * abs(sin(t * 2.6)) * 0.035,
    lensOn = b[1] * (on > 0.6 ? 1 : 0);
  /* the lens comes out for the second step only, over the piece that is stuck */
  {
    const z = 0.64 * lensOn * grow;
    lens.visible = z > 0.02;
    if (lens.visible) {
      ax9.set(0.96, 0.27, 0).normalize();
      live.v2.copy(bead3[2].p);
      cam9.copy(camera.position);
      root.worldToLocal(cam9);
      lens.position.lerpVectors(live.v2, cam9, 0.34 / max(0.5, cam9.z - live.v2.z));
      lens.position.x += 0.03 * sin(t * 0.9);
      lens.position.y += 0.015 * sin(t * 1.3);
      lens.rotation.set(0, 0, Math.atan2(-ax9.x, ax9.y));
      lens.scale.setScalar(z);
      lens.face.rotation.z = -lens.rotation.z;
      lens.updateMatrix();
    }
  }
  [
    [me3, -1, core.position],
    [you3, 1, mate.m.position],
  ].forEach(([B, e, head]) => {
    const hx = e * (HX3 + 0.13),
      hy = -0.62,
      nx = head.x + e * 0.02,
      ny = head.y - HR3 * 0.8,
      mine = e < 0,
      bob = mine ? 0 : joy;
    if (B.torso) {
      B.torso.u.uA.value.set(hx, hy + 0.06, 0);
      B.torso.u.uC.value.set(nx, ny - 0.04, 0);
      B.torso.u.uB.value.set(mix(hx, nx, 0.5) + e * 0.03, mix(hy, ny, 0.5), 0);
    } else {
      const dx = nx - hx,
        dy = ny - hy;
      B.front.position.set(hx, hy - 0.05 + bob * 0.4, 0);
      B.front.rotation.set(0, -e * 0.62, 0);
      B.front.scale.set(1, (dy + 0.1) / 0.66, 1);
      QE.setFromAxisAngle(Z, -Math.atan2(dx, dy));
      B.front.quaternion.premultiply(QE);
    }
    B.legs.forEach((l, i) => {
      const z = i ? 0.1 : -0.1;
      l.u.uA.value.set(hx - e * 0.02, hy + 0.02, z);
      l.u.uB.value.set(hx - e * 0.56, hy + 0.12, z * 1.1);
      l.u.uC.value.set(hx - e * (0.4 + 0.05 * i), GY + 0.075, z * 1.25);
    });
    const sy = ny - 0.17,
      sx = mix(hx, nx, 0.72),
      talkB = mine ? b[2] * 0.6 + b[1] * 0.4 : b[0],
      g1 = 0.05 * sin(t * 2.1 + (mine ? 0 : 1)),
      g9 = 0.04 * sin(t * 1.6 + 2);
    B.arms.forEach((l, i) => {
      const f = i ? 1 : -1,
        a = l.u.uA.value,
        c = l.u.uC.value;
      a.set(sx - e * 0.02, sy, f * 0.17);
      c.set(e * (0.72 - 0.04 * i), TOP3 + 0.05, f * 0.3); // resting on the table
      if (i) {
        if (mine) {
          if (ARMS) {
            live.v2.copy(lens.position).addScaledVector(ax9, -HOLD9 * lens.scale.x);
            c.lerp(live.v2, lensOn);
          }
          c.lerp(live.v2.set(-0.42 + g1, TOP3 + 0.36 + g9, 0.34), b[2]);
          c.lerp(live.v2.set(-0.56, TOP3 + 0.12 + 0.02 * sin(t * 1.3), 0.3), b[3]);
        } else {
          c.lerp(
            live.v2.set(0.52 + 0.03 * sin(t * 2.4), TOP3 + 0.36 + 0.03 * sin(t * 2.4 + 1), 0.34),
            b[0],
          );
          c.lerp(live.v2.set(0.42 - g1, TOP3 + 0.32 - g9, 0.34), b[2]);
          c.lerp(live.v2.set(0.47, TOP3 + 0.4 + joy * 2, 0.36), b[3]);
        }
      } else c.y += max(0, g1) * talkB * 2;
      elbow(l, 0.84, e * 0.5, -0.7, f * 0.45);
      if (i && mine && ARMS && lensOn > 0.5)
        lens.position.lerp(
          live.v2.copy(c).addScaledVector(ax9, HOLD9 * lens.scale.x),
          smooth(lensOn * 2 - 1),
        );
      if (B.tips) {
        const q = B.tips[i].u;
        q.uC.value.copy(c);
        D.subVectors(c, l.u.uB.value).normalize();
        q.uA.value.copy(c).addScaledVector(D, -0.05);
        q.uB.value.copy(c).addScaledVector(D, -0.025);
        c.addScaledVector(D, -0.075);
      }
    });
  });
  say3.forEach((g, i) => {
    const e = i ? 1 : -1,
      who = floor(t / 2.2) % 2,
      w = i == [1, 0, 0, 1][round(clamp(live.talk, 0, 3))] ? 1 : 0.0;
    g.on =
      (g.on ?? 0) +
      (w + (1 - w) * (who == i ? 1 : 0) * (round(live.talk) > 1 ? 0 : 0.0) - (g.on ?? 0)) *
        (calm ? 1 : min(1, live.step * 6));
    const v = g.on * smooth(on * 2 - 1);
    g.visible = v > 0.01;
    g.scale.setScalar(max(0.001, v * (1 + 0.02 * sin(t * 2)) * (lite ? 1.32 : 1.08)));
    g.position.set(
      e * (HX3 - 0.3),
      HY3 + HR3 + (lite ? 0.36 : 0.31) + 0.012 * sin(t * 1.4 + i),
      0.14,
    );
    g.rotation.set(0, -0.05 * e, 0);
    g.signs.forEach((q, k) => {
      g.v[k] += ((round(live.talk) == k ? 1 : 0) - g.v[k]) * (calm ? 1 : min(1, live.step * 9));
      q.visible = g.v[k] > 0.02;
      q.scale.setScalar(max(0.001, g.v[k]));
    });
  });
}
function meetingOff() {
  for (const g of [set3, me3.g, you3.g, ...say3]) g.visible = false;
}

export {
  look,
  QI,
  QT,
  QI0,
  FLAT0,
  BODIES,
  GY,
  HX3,
  HR3,
  HY3,
  SIZE3,
  ground3,
  mate,
  elbow,
  makeBody,
  together,
  meetingOff,
};
