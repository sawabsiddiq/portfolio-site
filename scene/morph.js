// Where every part belongs in each shape, and the moves between them.
import * as THREE from "three";
import { live } from "./live";
import {
  floor,
  sin,
  cos,
  abs,
  smooth,
  max,
  clamp,
  V,
  PI,
  hash,
  mix,
  lite,
  min,
  C,
  fract,
} from "./helpers";
import { canvasTexture, scene } from "./studio";
import { appPos } from "./apps";
import { JM } from "./orb";
import { solve } from "./physics";
import {
  QE,
  X,
  Z,
  HOME,
  CORE,
  root,
  Y,
  loose,
  chain,
  deal,
  P,
  Q,
  M,
  S,
  plates,
  LINKS,
  DROP9,
  leave9,
  onPath,
  PEARL8,
  core,
  drift,
  CHIPS,
  E,
  chips,
  col,
  apps,
} from "./sculpture";
import { gather, lens, gaze, armR, armL } from "./lens";
import {
  BODIES,
  QT,
  ground3,
  HX3,
  HY3,
  HR3,
  GY,
  FLAT0,
  QI0,
  SIZE3,
  mate,
  together,
  meetingOff,
  look,
} from "./together";
import {
  slots,
  CARD,
  TILE,
  lineUp,
  THIN,
  FRONT,
  orbits,
  cards,
  faces,
  webLines,
  turnOf,
} from "./connected-tools";
import { win8, WW, WH, ICON, oldForm } from "./browser";
import {
  cG,
  phone8,
  stairs9,
  map10,
  chip11,
  SBOT,
  STEP,
  SDEP,
  CS,
  xf,
  acts,
  HANDS,
  form8,
  frame8,
  FR8,
  FC8,
  RIM8,
  coreB,
  mateB,
  CORELIM,
  cY,
  cR,
  DOT9,
  cV,
  cB,
} from "./projects";
import { bits, FLOOR1, SEAT1, PEARL1 } from "./assistant";
import { STEP12, BALL12 } from "./history";
import { stands, FLOOR13 } from "./shelf";
import { TOP14 } from "./skills";
import { table, bubble7, SEAT, RT, BX, BY, BW, BH, BRR, crew } from "./team";
Object.assign(BODIES, {
  3: ground3,
  5: table,
  6: bubble7,
  7: win8,
  8: phone8,
  9: stairs9,
  10: map10,
  11: chip11,
});
const turn9 = new THREE.Quaternion();
const v1 = V(),
  v2 = V();
live.v1 = v1;
live.v2 = v2;
/* where the jelly is, how big, and where it looks: [x,y,z,size,yaw,pitch] */
const CORE_AT = [
  [HOME.x, HOME.y, HOME.z, CORE, -0.12, -0.2],
  [0, SEAT1, 0, PEARL1, 0, 0],
  [0, 0, 0, 0.43, 0, 0],
  [-HX3, HY3, 0, HR3, 0.5, -0.08],
  0,
  [SEAT[2].p.x, SEAT[2].p.y, SEAT[2].p.z, SEAT[2].r, 0, -0.28],
  [-1.12, -0.96, 0.25, 0.5, -0.5, -0.12],
  [1.72, -1.0, 0.55, 0.4, -0.62, -0.3],
  [0.93, -1.14, 0.5, 0.4, -0.45, -0.05],
  [-1.12, 0.86, 0.2, 0.42, 0.5, 0.2],
  [1.3, 0.62, 0.6, 0.34, -0.55, -0.4],
  [0, 0.5, 0, 0.5, 0, -0.5],
  [0, 0, 0, BALL12, 0, -0.05],
  [0, FLOOR13 + 0.98, 0, 0.56, 0, 0.06],
  [0, TOP14, 0, 0.36, 0, 0.12],
];
const TILT = [
  [0, 0],
  [0.09, 0],
  [0, 0],
  [0.2, 0.04],
  [0, 0],
  [0.46, 0],
  [0, 0.1],
  [0.04, 0.1],
  [0.03, 0.32],
  [0.2, -0.42],
  [0.62, 0.16],
  [0.66, 0.5],
  [0.2, -0.3],
  [0.3, 0],
  [0.24, 0],
];
const glance = (k, t) => {
  const u = t / 2.8 + k * 0.37,
    a = floor(u),
    e = smooth((u - a) * 3.2),
    v = (n) => {
      const h = hash(n * 1.7 + k * 9.1);
      return h < 0.45 ? 0 : h < 0.72 ? -1 : 1;
    };
  return mix(v(a - 1), v(a), e);
};
/* one solid body goes through the whole page: the handset lies down and becomes the base of the steps, that opens into the map, the map
   into the board, and so on. Its corners stay truly round at every size, because the outline is worked out afresh. */
const BODY9 = {
  8: [0, 0, -0.02, 0, 1.5, 2.94, 0.08, 0.24, "#f3e9da"],
  9: [0, SBOT - 0.045, 0, 1, STEP * 5 + 0.28, SDEP + 0.34, 0.05, 0.2, "#fffdf9"],
  10: [0, -0.1, 0, 1, 3.24, 2.05, 0.03, 0.05, "#fbf4e6"],
  11: [0, -0.035, 0, 1, CS, CS, 0.08, 0.16, "#bcdac3"],
  1: [0, FLOOR1 + 0.05, 0, 1, 1.24, 1.24, 0.09, 0.62, "#fbf7f1"],
  2: [0, 0, 0, 0, 0.5, 0.5, 0.3, 0.25, "#fae3ab"],
  7: [0, 0, -0.05, 0, WW + 0.04, WH + 0.04, 0.05, 0.14, "#f3ead9"],
  3: [0, GY - 0.035, 0, 1, (lite ? 1.6 : 1.78) * 2, 1.5, 0.05, 0.75, "#f8efe1"],
  5: [0, -0.015, 0, 1, RT * 2.04, RT * 2.04, 0.08, RT * 1.02, "#ead7bb"],
  13: [0, FLOOR13 - 0.035, 0, 1, 3.2, 3.2, 0.05, 1.6, "#fffdf9"],
  14: [0, STEP12.floor - 0.035, 0, 1, 3.3, 1.5, 0.05, 0.3, "#fffdf9"],
  12: [0, STEP12.floor - 0.035, 0, 1, 3.1, 1.36, 0.05, 0.3, "#fffdf9"],
  6: [BX, BY, -0.03, 0, BW * 2 - 0.04, BH * 2 - 0.04, 0.12, BRR - 0.02, "#fbd3c6"],
};
const slab9 = (() => {
  const M9 = 10,
    RG = [
      [0, -1],
      [0.35, -1],
      [0.75, -0.92],
      [1, -0.6],
      [1, 0.6],
      [0.75, 0.92],
      [0.35, 1],
      [0, 1],
    ],
    K = 4 * M9,
    dirs = [];
  for (let c = 0; c < 4; c++)
    for (let i = 0; i < M9; i++) {
      const a = (c * PI) / 2 + ((i / (M9 - 1)) * PI) / 2;
      dirs.push([cos(a), sin(a), [1, -1, -1, 1][c], [1, 1, -1, -1][c]]);
    }
  const g = new THREE.BufferGeometry(),
    V9 = RG.length * K + 2,
    ix = [];
  g.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(V9 * 3), 3).setUsage(THREE.DynamicDrawUsage),
  );
  g.setAttribute(
    "normal",
    new THREE.BufferAttribute(new Float32Array(V9 * 3), 3).setUsage(THREE.DynamicDrawUsage),
  );
  for (let q = 0; q < RG.length - 1; q++)
    for (let i = 0; i < K; i++) {
      const a = q * K + i,
        b = q * K + ((i + 1) % K);
      ix.push(a, b, a + K, b, b + K, a + K);
    }
  for (let i = 0; i < K; i++) {
    ix.push(V9 - 2, (i + 1) % K, i);
    const o = (RG.length - 1) * K;
    ix.push(V9 - 1, o + i, o + ((i + 1) % K));
  }
  g.setIndex(ix);
  const m = new THREE.Mesh(
    g,
    new THREE.MeshPhysicalMaterial({ roughness: 0.6, clearcoat: 0.4, clearcoatRoughness: 0.3 }),
  );
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  m.visible = false;
  root.add(m);
  m.fit = (w, h, d, r) => {
    const A = g.attributes.position.array,
      B = g.attributes.normal.array,
      e = min(d / 2, r * 0.9);
    let j = 0;
    for (const [ro, zo] of RG) {
      for (const [c, q, sx, sy] of dirs) {
        const R = r - e + e * ro;
        A[j] = sx * (w / 2 - r) + c * R;
        A[j + 1] = sy * (h / 2 - r) + q * R;
        A[j + 2] = (zo * d) / 2;
        const nz = zo * (1 - ro * 0.55) * (abs(zo) > 0.7 ? 1 : 0.2),
          l = Math.hypot(ro, nz) || 1;
        B[j] = (c * ro) / l;
        B[j + 1] = (q * ro) / l;
        B[j + 2] = nz / l;
        if (!ro) {
          B[j] = B[j + 1] = 0;
          B[j + 2] = Math.sign(zo);
        }
        j += 3;
      }
    }
    for (const z of [-1, 1]) {
      A[j] = A[j + 1] = 0;
      A[j + 2] = (z * d) / 2;
      B[j] = B[j + 1] = 0;
      B[j + 2] = z;
      j += 3;
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  };
  return m;
})();
for (const k in BODY9) BODY9[k][8] = C(BODY9[k][8]);
/* what lies on that body rides along with it, so the old picture stays until the new one is there and no bare board ever travels */
const R9 = new THREE.Matrix4(),
  R8 = new THREE.Matrix4(),
  poseOf = (id, o) =>
    o.compose(v1.fromArray(BODY9[id]), BODY9[id][3] ? FLAT0 : QI0, v2.set(1, 1, 1));
function ride(g, id, n, m, f) {
  g.matrixAutoUpdate = false;
  if (f <= 0 || f >= 1 || !BODY9[n] || !BODY9[m]) return void g.matrix.identity();
  const A = BODY9[n],
    B = BODY9[m],
    own = BODY9[id],
    other = id == n ? B : A,
    q = smooth((f - 0.3) / 0.4),
    away = id == n ? q : 1 - q,
    /* clear of the other shape's rounder corners */
    fit = 1 - 0.22 * away * min(1, (2 * other[7]) / min(other[4], other[5]));
  place9(A, B, q, n, R9);
  R9.scale(v1.set((mix(A[4], B[4], q) / own[4]) * fit, (mix(A[5], B[5], q) / own[5]) * fit, 1));
  g.matrix.multiplyMatrices(R9, poseOf(id, R8).invert());
}
const p9 = V(),
  q9 = new THREE.Quaternion();
function place9(A, B, q, n, o) {
  const at = (k) => mix(A[k], B[k], q);
  p9.set(
    at(0),
    at(1) + (A[3] != B[3] ? 0.25 : 0.12) * sin(q * PI),
    at(2) - (n == 5 ? 1.15 : 0.25) * sin(q * PI),
  );
  q9.copy(A[3] ? FLAT0 : QI0).slerp(B[3] ? FLAT0 : QI0, q);
  return o.compose(p9, q9, v2.set(1, 1, 1));
}
function pour(n, m, f) {
  const A = n == 0 && m != 8 ? BODY9[2] : BODY9[n],
    B = BODY9[m],
    v =
      A && B && !(n == 1 && m == 2) && !(n == 2 && m == 7) // the tools make the window themselves
        ? smooth((f - 0.16) / 0.14) * (1 - smooth((f - 0.74) / 0.16))
        : 0;
  slab9.visible = v > 0.01;
  if (!slab9.visible) return;
  const q = smooth((f - 0.3) / 0.4),
    at = (k) => mix(A[k], B[k], q),
    z = mix(0.94, 1, v);
  place9(A, B, q, n, R9);
  slab9.position.copy(p9);
  slab9.quaternion.copy(q9);
  slab9.receiveShadow = n != 2;
  slab9.fit(at(4) * z, at(5) * z, max(0.004, at(6) * v), min(at(7), at(4) / 2, at(5) / 2) * z);
  slab9.material.color.lerpColors(A[8], B[8], q);
}
/* one tool on its way into the window. It moves to its cell and closes up with the others into one surface; then it turns over like
   a sign on a departure board and shows its piece of the window, or settles as a small icon and stays */
const settle = (o, f) => smooth((f - 0.62 - 0.14 * o.cell.v) / 0.18),
  icon9 = V();
function tileInto(o, i, f) {
  const c = o.cell,
    q = smooth((f - 0.08 - 0.05 * c.u) / 0.42),
    shut = smooth((f - 0.44) / 0.12),
    over = o.icon < 0 ? smooth((f - 0.6 - 0.2 * c.v - 0.06 * c.u) / 0.12) : 0,
    home = o.icon < 0 ? 0 : settle(o, f),
    part9 = mix(0.88, 1.01, shut), // how much of its cell a tile fills
    live9 = o.icon >= 0 ? oldForm.icons[o.icon] : null;
  let w = mix(TILE * o.s, c.w * part9, q),
    h = mix(TILE * o.s, c.h * part9, q),
    thick = mix(o.s, 0.35, shut);
  P.copy(o.p).lerp(v2.set(c.x, c.y, 0.12), q);
  P.z += 0.2 * sin(q * PI);
  Q.identity();
  if (live9) {
    P.lerp(icon9.set(live9.x, live9.y, 0.045), home);
    P.z += 0.12 * sin(home * PI);
    w = mix(w, ICON, home);
    h = mix(h, ICON, home);
    thick = mix(thick, 0.06, home);
  }
  const mark = live9 ? mix(min(w, h) * 0.95, ICON * 1.12, home) : min(w, h) * 0.95,
    gone = over >= 1 || home >= 1;
  if (over > 0) Q.setFromAxisAngle(X, -over * PI * 0.5);
  cards.setMatrixAt(
    i,
    M.compose(P, Q, gone ? S.setScalar(1e-4) : S.set(w / TILE, h / TILE, thick * THIN)),
  );
  P.addScaledVector(v2.set(0, 0, 1).applyQuaternion(Q), FRONT * thick + 0.002);
  faces.setMatrixAt(i, M.compose(P, Q, S.setScalar(gone ? 1e-4 : mark / (CARD * 0.985))));
  faces.cell.array[i] = o.logo;
}
let paired = false,
  lined = false,
  before = 0; // the shape of the last picture, to know from which side a change starts
function later(t, f, n, m, tall) {
  CORE_AT[2][3] = live.hub;
  const k = smooth(f);
  /* in the work history and the skills the sphere moves along as the reader does */
  for (const id of [12, 14]) {
    if (id != n && id != m) continue;
    acts[id].lead();
    if (id == 14) CORE_AT[14][0] = acts[14].at();
    else [CORE_AT[12][0], CORE_AT[12][1], CORE_AT[12][4]] = [STEP12.x, STEP12.y, STEP12.yaw];
  }
  const turn = [
    0.1 * sin(t * 0.23),
    0.06 * sin(t * 0.4),
    0.07 * sin(t * 0.25),
    0.22 * sin(t * 0.22),
    0,
    0.12 * sin(t * 0.25),
    0.05 * sin(t * 0.3),
    0.06 * sin(t * 0.27),
    0.08 * sin(t * 0.24),
    0.07 * sin(t * 0.22),
    0.07 * sin(t * 0.21),
    0.09 * sin(t * 0.2),
    0.07 * sin(t * 0.23),
    0.06 * sin(t * 0.22),
    0.05 * sin(t * 0.21),
  ]; // one quiet idle movement each
  root.rotation.set(
    mix(TILT[n][0], TILT[m][0], k),
    mix(TILT[n][1] + turn[n], TILT[m][1] + turn[m], k),
    0,
  );
  root.updateMatrix();
  QT.setFromAxisAngle(Y, t * 0.05);
  loose.forEach((o) => (o.visible = false));
  chain.show(false);
  chain.step9.forEach((o) => (o.visible = n == 0));
  chain.bead.visible = chain.hand.visible = n == 0;
  if (n == 0) deal(f);
  const window9 = n == 2 && m == 7 && f > 0; // the tools are becoming the browser window
  const two = n == 2 ? 1 : m == 2 ? 1 : 0,
    in2 =
      n == 2
        ? window9
          ? 1
          : 1 - smooth(f * 2.2 - 0.2)
        : m == 2
          ? n == 1 || n == 13
            ? smooth((f - 0.1) / 0.12)
            : smooth(f * 3 - 1.9)
          : 0;
  live.hold = window9;
  if (two) orbits(t);
  if (window9 && (!lined || slots[0].cell === undefined)) {
    lined = true;
    lineUp(WW, WH, oldForm.icons);
    slots.forEach((o) => {
      const q = oldForm.icons[o.icon];
      if (!q) return;
      /* going forwards the window takes over the logo that is there, going back the tile does */
      if (before === 2) q.logo = o.logo;
      else {
        const twin = slots.find((k) => k.logo === q.logo); // no logo twice
        if (twin) twin.logo = o.logo;
        o.logo = q.logo;
      }
      o.flip = 0;
    });
  } else if (!window9) lined = false;
  before = f > 0 ? before : n;
  if (!two) live.picked = -1;
  cards.visible = faces.visible = in2 > 0.004;
  webLines.visible = in2 > 0.01;
  if (webLines.visible) {
    webLines.rotation.z = turnOf(t);
    webLines.material.uniforms.uTime.value = t;
    webLines.material.uniforms.uShow.value =
      n == 2 ? 1 - smooth(f * (m == 7 ? 7 : 4)) : smooth(f * 4 - 3);
  }
  const on8 =
    n == 7
      ? 1 - smooth((f - 0.16) / 0.48)
      : window9
        ? smooth((f - 0.5) / 0.08)
        : m == 7
          ? smooth(f * 2.6 - 1.6)
          : 0;
  oldForm.visible = on8 > 0.004;
  if (oldForm.visible) {
    /* its frame grows out from behind the tiles at the edge */
    const z = window9 ? mix(0.95, 1, smooth((f - 0.52) / 0.12)) : 1;
    ride(oldForm, 7, n, window9 ? 0 : m, f);
    R9.makeScale(z, z, max(0.01, on8)).setPosition(0, 0, 0.012 - (1 - on8) * 0.02);
    oldForm.matrix.multiply(R9);
    oldForm.icons.forEach((q) => (q.on = 1));
    if (window9)
      slots.forEach((o) => {
        if (o.icon >= 0) oldForm.icons[o.icon].on = settle(o, f) >= 1;
      });
    oldForm.update(
      t,
      window9 ? smooth((f - 0.78) / 0.2) : on8,
      m == 7 && f > 0 ? core.position : null,
    );
  }
  xf.n = n;
  xf.m = m;
  xf.f = f;
  for (const id in acts) {
    const a = acts[id],
      on =
        id == 8
          ? n == 8
            ? 1 - smooth((f - 0.24) / 0.12)
            : n == 0 && m == 8
              ? smooth((f - 0.68) / 0.08)
              : 0
          : n == id
            ? a.ride && BODY9[m]
              ? 1 - smooth((f - 0.08) / 0.46)
              : 1 - smooth(f * 2.8)
            : m == id
              ? a.ride && BODY9[n]
                ? smooth((f - (m == 11 ? 0.24 : 0.36)) / 0.5)
                : smooth(f * 2.8 - 1.8)
              : 0;
    if (a.ride) ride(a.ride, +id, n, m, f);
    const part9 = on > 0.004 || (!!(HANDS[id] || a.stay) && (id == n || id == m) && f > 0);
    a.g.visible = part9;
    if (part9) a.update(t, on);
    else if (a.off && a.was9) a.off();
    a.was9 = part9;
  }
  /* from the assistant, every logo leaves from the arm that points its way, and they are shared out between the arms */
  const pads = n == 1 ? bits.pads : stands;
  if ((n == 1 || n == 13) && m == 2 && f > 0) {
    if (!paired || slots[0].pad === undefined) {
      paired = true;
      const used = Array(10).fill(0);
      slots.forEach((o) => {
        let best = 0,
          d0 = 1e9;
        pads.forEach((q, k) => {
          const d = Math.hypot(q.x * 1.25 - o.p.x, q.y * 1.25 - o.p.y) + used[k] * 0.45;
          if (d < d0) {
            d0 = d;
            best = k;
          }
        });
        used[best]++;
        o.pad = best;
      });
    }
  } else paired = false;
  if (cards.visible) {
    slots.forEach((o, i) => {
      const pad = paired ? pads[o.pad] : null;
      let e =
        n == 2
          ? 1
          : pad
            ? n == 13
              ? /* each object on the table hands over to a tile of the same size */
                smooth((f - 0.18 - 0.012 * o.pad) / 0.14) *
                mix(live.tall ? 1 : 0.6, 1, smooth((f - 0.3) / 0.4))
              : smooth((f - 0.16 - 0.012 * (o.pad % 5)) / 0.12) *
                mix(0.4, 1, smooth((f - 0.3) / 0.4))
            : smooth((f - 0.52) / 0.07);
      P.copy(o.p);
      if (pad)
        P.lerp(v2.set(pad.x, pad.y, pad.z + 0.1), 1 - smooth((f - 0.24 - 0.025 * o.k) / 0.56));
      else if (n != 2) P.multiplyScalar(mix(0.08, 1, smooth((f - 0.55 - 0.03 * o.k) / 0.27)));
      Q.identity();
      let z = 1;
      if (n == 2 && f > 0 && m != 7) {
        P.multiplyScalar(mix(0.08, 1, smooth((0.45 - 0.03 * o.k - f) / 0.27 + 0.0)));
        e = smooth((0.48 - f) / 0.07);
      }
      if (window9) return tileInto(o, i, f);
      if (o.turn) Q.multiply(turn9.setFromAxisAngle(Y, o.turn));
      const sc = max(0.0001, o.s * e);
      cards.setMatrixAt(i, M.compose(P, Q, S.set(sc, sc, sc * z * THIN)));
      P.addScaledVector(v2.set(0, 0, 1).applyQuaternion(Q), FRONT * sc * z);
      faces.setMatrixAt(i, M.compose(P, Q, S.set(sc, sc, sc)));
      faces.cell.array[i] = o.logo;
    });
    cards.instanceMatrix.needsUpdate =
      faces.instanceMatrix.needsUpdate =
      faces.cell.needsUpdate =
        true;
  }
  form8.slab =
    n == 0 && m == 8 ? smooth((f - 0.7) / 0.08) : n == 8 ? 1 - smooth((f - 0.24) / 0.12) : 0;
  form8.lit =
    n == 0 && m == 8 ? smooth((f - 0.7) / 0.08) : n == 8 ? 1 - smooth((f - 0.24) / 0.12) : 0;
  form8.talk = n == 0 ? smooth((f - 0.56) / 0.3) : 1; // the first messages are there before the screen lights up
  /* the last links of the chain run in one after another, and the finished frame grows out of them */
  {
    const g = plates[0],
      on = n == 0 && m == 8 && f > 0.02 && f < 0.86;
    g.visible = on;
    const drawn = n == 0 && m == 8 ? clamp(((f - 0.4) / 0.27 - 0.05) / 0.92) : 0;
    frame8.visible = n == 0 && drawn > 0 && form8.slab < 1;
    if (frame8.visible) frame8.geometry.setDrawRange(0, floor(drawn * FR8) * FC8 * 6);
    if (on) {
      const A = g.tint.array;
      for (let i = 0; i < LINKS; i++) {
        const u = (i + 0.5) / LINKS,
          d0 = DROP9 + 0.3 + u * live.pathLen * 0.92,
          t0 = leave9(d0),
          q = smooth((f - t0) / 0.36),
          a = RIM8.at(u);
        onPath(d0 * (1 - q), P);
        P.lerp(v1.set(a.x, a.y, -0.02), smooth(q * 1.25 - 0.25));
        P.z += 0.35 * sin(q * PI);
        onPath(max(0, d0 * (1 - q) - 0.05), v2);
        Q.setFromAxisAngle(
          Z,
          (q < 0.5 ? a.a * smooth(q * 2) : a.a) + (PI / 2) * (1 - smooth(q * 2)),
        );
        const z = smooth((f - t0 + 0.03) / 0.12) * (1 - smooth((drawn - u + 0.01) * LINKS * 0.7));
        S.set(0.135 * z, 0.2 * z, 0.13 * z);
        g.setMatrixAt(i, M.compose(P, Q, S.clampScalar(1e-4, 9)));
        A[i * 4] = PEARL8.r;
        A[i * 4 + 1] = PEARL8.g;
        A[i * 4 + 2] = PEARL8.b;
        A[i * 4 + 3] = 0;
      }
    }
  }
  pour(n, m, f);
  /* the jelly: hops down beside the panels, divides, gathers again */
  const A = CORE_AT[n],
    B = CORE_AT[m],
    q = live.geo.k;
  let { x, y, size } = live.ballAt(A, B, live.ball9),
    zc = mix(A[2], B[2], q),
    yaw = mix(A[4], B[4], k),
    pitch = mix(A[5], B[5], k);
  if (n == 0) zc += 0.5 * sin(k * PI);
  if (n == 3) zc += 1.1 * sin(k * PI);
  if (n == 2 || (n >= 7 && n != 13)) zc += 0.9 * sin(k * PI);
  if (n == 5) zc += 0.95 * sin(k * PI);
  if (tall) {
    const to = m == 6 ? k : 0;
    pitch = mix(pitch, -0.42, to);
    yaw = mix(yaw, 0.12, to);
  }
  const part5 =
    m == 5
      ? smooth(n == 14 ? (f - 0.26) / 0.46 : f * 1.7 - 0.7)
      : n == 5
        ? 1 - smooth((f - 0.05) / 0.52)
        : 0;
  {
    const L = [coreB];
    coreB.b.set(x, y, zc);
    coreB.r = size;
    coreB.live &&= abs(k - (coreB.k9 ?? k)) < 0.5;
    coreB.k9 = k;
    if (part5 > 0)
      crew.forEach((c, i) => {
        const st = SEAT[c.seat],
          w = smooth(clamp(part5 * 1.25 - 0.06 * i)),
          str = sin(w * PI);
        /* they come to the table from outside, never out of the pearl */
        c.B.b.set(st.p.x * mix(1.25, 1, w), st.p.y - 0.35 * (1 - w) + 0.06 * str, st.p.z);
        /* and they go behind the table as it stands up and becomes the message */
        if (n == 5)
          c.B.b.lerpVectors(
            v2.set(p9.x + 0.5 * Math.sign(st.p.x), p9.y - 0.2, p9.z - 0.5),
            st.p,
            w,
          );
        c.B.r = st.r * w;
        c.B.free = w;
        L.push(c.B);
      });
    if (n == 3 || m == 3) {
      mateB.b.set(
        HX3,
        HY3 + 0.008 * sin(t * 1.1) + smooth(1 - abs(live.talk - 3)) * abs(sin(t * 2.6)) * 0.035,
        0,
      );
      mateB.r = SIZE3[1];
      L.push(mateB);
    }
    solve(L, L.length, {
      K: 48,
      C: 5.2,
      hit: n == 5 || m == 5 ? 0.4 : 0,
      lim: max(0.02, mix(CORELIM[n], CORELIM[m], k)),
      sweep: n == 0 ? 0 : 0.3,
    });
    if (n == 0) {
      coreB.out.lerp(coreB.b, 1 - k);
    }
  }
  const on3 =
    n == 3
      ? 1 - smooth(m == 12 ? (f - 0.14) / 0.42 : f * 2.6)
      : m == 3
        ? smooth(n == 7 ? (f - 0.42) / 0.44 : f * 2.6 - 1.6)
        : 0;
  if (on3 > 0.004) {
    /* they look at the knot, then at each other, in turn */
    const b = [0, 1, 2, 3].map((i) => max(0, 1 - abs(live.talk - i))),
      turnA = smooth(sin(t * 0.7) * 1.6 + 0.5),
      turnB = smooth(sin(t * 0.7 + 2) * 1.6 + 0.5),
      nod = (k, h) => 0.1 * max(0, sin(t * 4.4 + h)) * smooth(sin(t * 0.7 + k) * 3 - 1.4); // 1: at each other, 0: at the table
    yaw = mix(yaw, mix(0.58, 0.82, turnA) * (1 - 0.28 * b[1] - 0.36 * b[2] - 0.36 * b[3]), on3);
    pitch = mix(
      pitch,
      mix(0.36 - 0.3 * b[2] - 0.5 * b[3], 0.02, turnA * (1 - b[1])) + nod(0, 0),
      on3,
    );
    /* the same searching look as in the opening, and a smile once it works */
    {
      const q = t * 0.55,
        k = floor(q),
        e = smooth((q - k) * 9),
        v = (i) => hash(i * 3.7 + 0.2) - 0.5;
      Object.assign(core.face, {
        gx: on3 * b[1] * 0.09 * mix(v(k - 1), v(k), e),
        gy: on3 * b[1] * 0.06 * mix(v(k + 8), v(k + 9), e),
        l: 1 - 0.26 * on3 * b[1],
        r: 1 + 0.08 * on3 * b[1],
        smile: on3 * 0.92 * smooth(b[3] * 2.2 - 1),
        roll: -0.03 * on3 * b[1],
        blink: 1,
        own: on3 * b[1],
      });
    }
    const c = turnB * (1 - b[1]),
      d = mix(0.36 - 0.3 * b[2] - 0.5 * b[3], 0.02, c) + nod(2.4, 1);
    mate.m.position.copy(mateB.out);
    mate.j.uJig.value.copy(JM.uJig.value).multiplyScalar(0.6);
    together(t, on3);
    mate.m.update(
      t,
      smooth(on3 * 3 - 1),
      SIZE3[1] * max(0.001, smooth(on3 * 3)),
      -mix(0.58, 0.82, c) * (1 - 0.2 * b[1]),
      d,
    );
    mate.yaw = -mix(0.58, 0.82, c) * (1 - 0.2 * b[1]);
    mate.pitch = d;
  } else {
    mate.m.visible = false;
    if (n == 3 || m == 3) meetingOff();
  }
  const party = smooth((n == 5 ? 1 - f : m == 5 ? f : 0) * 2.2 - 1.2);
  yaw += glance(2, t) * 0.5 * party + 0.3 * look.x;
  pitch += 0.2 * look.y;
  core.position.copy(coreB.out);
  if (on3 <= 0.004) core.calmFace();
  if (n == 1 || m == 1) {
    const o = { yaw, pitch },
      w = n == 1 ? 1 - smooth(f * 2.2) : smooth(f * 2.2 - 1.2);
    core.scale.setScalar(size);
    bits.face(t, w, o);
    yaw = o.yaw;
    pitch = o.pitch;
    bits.hold();
  }
  core.update(t, 1, size, yaw, pitch);
  JM.uSort.value = 0;
  if (n == 0) {
    gather(t, f);
    drift(f, tall);
    if (lens.visible) {
      const w = 1 - smooth(f * 3);
      yaw = mix(yaw, gaze.yaw + 0.1 * look.x, w);
      pitch = mix(pitch, gaze.pitch + 0.08 * look.y, w);
      core.update(t, 1, size, yaw, pitch);
    }
  } else {
    armR.visible = armL.visible = false;
    if (on3 < 0.004) lens.visible = false;
  }
  if (n != 3 && m != 3) meetingOff();
  crew.forEach(({ m: g, j, seat, body, B: cb }, i) => {
    const st = SEAT[seat],
      e = clamp(part5 * 1.25 - 0.06 * i),
      w = smooth(e),
      str = sin(w * PI);
    if (part5 > 0) g.position.copy(cb.out);
    j.uJig.value.set(
      0.1 * str * Math.sign(st.p.x - x) - clamp(cb.v.x * 0.05, -0.08, 0.08),
      -0.07 * str - clamp(cb.v.y * 0.04, -0.06, 0.06),
      0,
    );
    const back = Math.atan2(-st.p.x, 1.9) * 0.42;
    g.update(
      t,
      smooth(e * 3 - 2),
      st.r *
        (n == 5 ? mix(0.6, 1, w) * (w > 0.02 ? 1 : 0) : smooth(e * 1.6)) *
        (1 + 0.015 * sin(t * 1.1 + i * 2)),
      back + glance(seat, t) * 0.42,
      -0.3,
    );
    /* the clothes keep upright under the head */
    body.visible = g.visible;
    body.position.copy(g.position);
    body.rotation.y = back;
    body.scale.set(
      g.scale.x,
      clamp((g.scale.x * (g.position.y + 0.84)) / (4.6 * st.r), 0.001, g.scale.x),
      g.scale.x,
    );
  });
  /* pieces passed round the table */
  for (let i = 0; i < CHIPS; i++) {
    let s = 0;
    if (i < 5 && (part5 > 0.8 || (n == 5 && i < 3))) {
      const a = SEAT[i % 5].p,
        b = SEAT[(i + 1) % 5].p,
        q = fract(t * 0.13 + i * 0.2),
        e = smooth(q);
      P.lerpVectors(a, b, e).multiplyScalar(0.6);
      P.y = 0.13 + 0.16 * sin(e * PI);
      Q.setFromEuler(E.set(-0.6 + t * 0.3 + i, q * 4, 0.4));
      P.applyEuler(root.rotation);
      s =
        1.25 *
        smooth(min(q, 1 - q) * 9) *
        (n == 5 && i < 3 ? 1 - smooth((f - 0.74) / 0.12) : smooth(part5 * 5 - 4));
      if (n == 5 && i < 3 && f > 0) {
        const h = smooth((f - 0.08) / 0.5);
        v1.set(BX + (i - 1) * 0.56, BY, 0.1).applyEuler(root.rotation);
        P.lerp(v1, h);
        P.y += 0.3 * sin(h * PI);
        P.z += (n == 5 ? 0.1 : 0.4) * sin(h * PI);
        Q.slerp(QE.setFromEuler(root.rotation), smooth(h * 1.6));
        s = mix(s, 1.9, smooth(h * 2)) * (1 - smooth((f - 0.74) / 0.12));
      }
    } else {
      P.set(x, y, zc);
      Q.identity();
    }
    chips.setMatrixAt(i, M.compose(P, Q, S.setScalar(max(0.0001, s))));
    const A4 = chips.tint.array,
      c =
        n == 5 && i < 3 && f > 0
          ? col.copy([cG, cY, cR][i]).lerp(DOT9, smooth((f - 0.34) / 0.34))
          : [cG, cY, cR, cV, cB][i % 5];
    A4[i * 4] = c.r;
    A4[i * 4 + 1] = c.g;
    A4[i * 4 + 2] = c.b;
    A4[i * 4 + 3] = 0;
  }
  apps.forEach((o, i) => {
    const v = 0;
    o.visible = v > 0.01;
    o.position.copy(appPos(i));
    o.scale.setScalar(max(0.001, v));
  });
  for (const o of [...plates, chips]) {
    o.instanceMatrix.needsUpdate = true;
    o.tint.needsUpdate = true;
  }
}
live.later = later;
/* the pieces of the skills become the people round the table */
acts[14].seats = crew.map((c) => SEAT[c.seat].p);
live.step = 0;

/* soft shadow on the studio floor */
const floorShadow = new THREE.Mesh(
  new THREE.PlaneGeometry(1, 1),
  new THREE.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    map: canvasTexture(256, 256, (g, w) => {
      const l = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      for (let i = 0; i <= 10; i++)
        l.addColorStop(i / 10, `rgba(92,62,40,${0.3 * (1 - smooth(i / 10))})`);
      g.fillStyle = l;
      g.fillRect(0, 0, w, w);
    }),
  }),
);
floorShadow.renderOrder = -1;
scene.add(floorShadow);

export { v1, v2, floorShadow };
