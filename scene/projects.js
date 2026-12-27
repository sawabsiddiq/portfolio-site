// The project shapes: phone, steps, map, processor and agent.
import * as THREE from "three";
import { live } from "./live";

import {
  floor,
  blend,
  clamp,
  C,
  tok,
  lite,
  max,
  abs,
  round,
  V,
  min,
  PI,
  mix,
  TAU,
  cos,
  sin,
  hash,
  smooth,
  fract,
  exp,
  calm,
} from "./helpers";
import { canvasTexture } from "./studio";
import { dim } from "./night";
import {
  studio,
  roundRect,
  part,
  add,
  STUDIO,
  box,
  build,
  ext,
  ball,
  cyl,
  torus,
} from "./material";
import { TW, TH } from "./tiles";

import { mass, solve, arrive } from "./physics";
import { N, root, basis, X, Y, Z, tP, tG, M, P, Q, S, instanced, col, E } from "./sculpture";
import { QI0, FLAT0 } from "./together";

/* the four projects. Tiles, ribs and rings make the body; a few moving parts make it act. `w[k]` is how far the reader is
   into part k of the open story: the problem, what I built, how it works, the result. */
const w4 = [0, 0, 0, 0],
  grid = (w, h, f) => {
    const nr = Math.ceil(Math.sqrt((N * h) / w)),
      nc = Math.ceil(N / nr);
    for (let i = 0; i < N; i++) {
      const r = floor(i / nc),
        m = r == floor((N - 1) / nc) ? N - nc * r : nc,
        c = i % nc,
        rows = floor((N - 1) / nc) + 1;
      f((c + 0.5) / m, (r + 0.5) / rows, w / m, h / rows, c, r, m, rows);
    }
  };
const mixC = (a, b, k) => blend(a, b, clamp(k), new THREE.Color()),
  cB = C(tok("sage")),
  cG = C(tok("sage")),
  cY = C(tok("butter")),
  cR = C(tok("rose")),
  cV = C(tok("coral")),
  cGrey = C("#d3cabf");
/* AIVA: a handset with a conversation running up it */
const DOT9 = C("#f4896b"),
  FRAME8 = studio();
FRAME8.side = THREE.DoubleSide;
const PX = 0.76,
  PY = 1.48,
  PRR = 0.24,
  phone8 = [];
{
  const nr = lite ? 7 : 8,
    hh = (2 * PY) / nr,
    half = (y) => {
      const v = max(0, abs(y) - (PY - PRR));
      return PX - PRR + Math.sqrt(max(0, PRR * PRR - v * v));
    },
    ys = [...Array(nr)].map((_, r) => -PY + (r + 0.5) * hh),
    sum = ys.reduce((a, y) => a + half(y), 0);
  let acc = 0,
    done = 0;
  ys.forEach((y, r) => {
    acc += half(y);
    const end = round((acc / sum) * N),
      m = end - done,
      w = (2 * half(y)) / m;
    for (let i = 0; i < m; i++) {
      const edge = i == 0 || i == m - 1 || r == 0 || r == nr - 1,
        u = (r + 0.5) / nr;
      phone8.push({
        p: V((-half(y) + (i + 0.5) * w) * 0.93, y * 0.95, -0.02),
        sx: (w * 0.94) / TW,
        sy: (hh * 0.94) / TH,
        d: u,
        u,
        c: edge ? C("#e6cfa6") : C("#f6eee0"),
      });
    }
    done = end;
  });
}
/* arriving from the opening, the last links of the chain run in and draw the phone's frame, one after another */
const form8 = { slab: 1, lit: 1, talk: 1 },
  FR8 = lite ? 120 : 200,
  FC8 = 16,
  RIM8 = (() => {
    const x = PX - 0.012,
      y = PY - 0.012,
      sh = roundRect(x * 2, y * 2, PRR - 0.012),
      L = [...Array(FR8 + 1)].map((_, i) => {
        const u = min(0.99999, i / FR8),
          a = sh.getPointAt(u),
          t = sh.getTangentAt(u);
        return { x: a.x, y: a.y, a: Math.atan2(t.y, t.x) - PI / 2, nx: t.y, ny: -t.x };
      });
    return {
      L,
      at: (u) => {
        const q = clamp(u) * FR8,
          i = min(FR8 - 1, floor(q)),
          e = q - i,
          a = L[i],
          b = L[i + 1];
        return { x: mix(a.x, b.x, e), y: mix(a.y, b.y, e), a: a.a };
      },
    };
  })();
const frame8 = (() => {
  /* satin metal outside, black bezel inside, swept along the outline so that it can be drawn from its start to its end */
  const halfs = (w0, w1, d) =>
    [...Array(FC8)].map((_, k) => {
      const a = (k / FC8) * TAU,
        c = cos(a),
        q = sin(a),
        e = 0.35,
        m = (w0 + w1) / 2,
        h = (w1 - w0) / 2;
      return [m + h * Math.sign(c) * abs(c) ** e, d * Math.sign(q) * abs(q) ** e];
    });
  const sweep = (sec, f) => {
    const pos = [],
      ix = [];
    for (const o of RIM8.L)
      for (const [w, z] of sec) pos.push(o.x + o.nx * w, o.y + o.ny * w, z - 0.012);
    for (let i = 0; i < FR8; i++)
      for (let k = 0; k < FC8; k++) {
        const a = i * FC8 + k,
          b = i * FC8 + ((k + 1) % FC8),
          c = a + FC8,
          d = b + FC8;
        ix.push(a, b, c, b, d, c);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    g.setAttribute(
      "uv",
      new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2),
    );
    return part(g, f);
  };
  const g = new THREE.Group();
  root.add(g);
  for (const q of [
    sweep(halfs(-0.012, 0.03, 0.072), "goldSatin"),
    sweep(halfs(-0.046, -0.006, 0.071), "black"),
  ]) {
    const o = add(q, STUDIO, g);
    o.material = FRAME8;
  }
  g.visible = false;
  g.geometry = { setDrawRange: (a, b) => g.children.forEach((o) => o.geometry.setDrawRange(a, b)) };
  return g;
})();
/* WizHire AI: five steps, and candidates finding their own place on them */
const STEP = 0.58,
  SDEP = 0.52,
  SBOT = -1.24,
  stepH = (k) => 0.4 + 0.34 * k,
  stairs9 = [];
{
  const faces = [];
  for (let k = 0; k < 5; k++) {
    const x = (k - 2) * STEP,
      h = stepH(k),
      prev = k ? stepH(k - 1) : 0;
    faces.push(
      [x, h, "f", k, STEP * 0.97, h],
      [x, h, "t", k, STEP * 0.97, SDEP],
      [x, h, "l", k, SDEP, h - prev],
    );
  }
  const area = faces.reduce((a, q) => a + q[4] * q[5], 0);
  let acc = 0,
    done = 0;
  faces.forEach(([x, h, t, k, w, z]) => {
    acc += w * z;
    const end = round((acc / area) * N),
      m = end - done;
    done = end;
    if (!m) return;
    const nr = max(1, round(Math.sqrt((m * z) / w)));
    for (let i = 0; i < m; i++) {
      const r = floor((i * nr) / m),
        a = Math.ceil((r * m) / nr),
        b = Math.ceil(((r + 1) * m) / nr),
        nc = b - a,
        u = (i - a + 0.5) / nc,
        v = (r + 0.5) / nr,
        W = w / nc,
        Hh = z / nr;
      let P0, q;
      if (t == "f") {
        P0 = V(x + (u - 0.5) * w, SBOT + v * z, SDEP / 2);
        q = QI0;
      } else if (t == "t") {
        P0 = V(x + (u - 0.5) * w, SBOT + h, SDEP / 2 - v * z);
        q = basis(X, V(0, 0, -1), Y);
      } else {
        P0 = V(x - STEP * 0.485, SBOT + h - z + v * z, (u - 0.5) * w);
        q = basis(Z, Y, V(-1, 0, 0));
      }
      stairs9.push({
        p: P0,
        q,
        sx: (W * 0.94) / TW,
        sy: (Hh * 0.94) / TH,
        d: k * 0.16 + v * 0.3,
        c:
          t == "t"
            ? tP
            : mixC(
                [C("#fdf1d2"), C("#fbe3a8"), C("#f9d98a"), C("#f6cfc4"), C("#f0a9b4")][k],
                tP,
                (1 - v) * 0.4 + (t == "l" ? 0.12 : 0),
              ),
        k,
      });
    }
  });
}
/* Healthcare Network Finder AI: a folded map with a pin gliding over it */
const MW = 3.3,
  MD = 2.1,
  foldY = (x) => {
    const u = (x / MW + 0.5) * 4,
      k = floor(clamp(u, 0, 3.999)),
      e = u - k;
    return 0.17 * (k % 2 ? 1 - e : e) - 0.085;
  },
  map10 = [];
/* how far the map is open: 0 is folded up, 1 is spread out */
const fold9 = { k: 1 },
  FREST = Math.atan((0.17 * 4) / MW),
  FPAN = MW / 4 / cos(FREST),
  foldIn = (q) => {
    const al = mix(1.42, FREST, fold9.k),
      u = clamp((q.x / MW + 0.5) * 4, 0, 4),
      k = min(3, floor(u)),
      e = u - k;
    q.y += FPAN * sin(al) * (k % 2 ? 1 - e : e) - 0.085 - foldY(q.x);
    q.x = (u - 2) * FPAN * cos(al);
    return q;
  };
grid(MW, MD, (u, v, w, h) => {
  const x = (u - 0.5) * MW,
    z = (v - 0.5) * MD,
    k = min(3, floor(u * 4)),
    sl = ((k % 2 ? -1 : 1) * 0.17 * 4) / MW,
    tx = V(1, sl, 0).normalize(),
    n = V(-sl, 1, 0).normalize();
  const river = abs(z - 0.36 * sin(x * 1.7 + 0.6) - 0.12) < 0.13,
    road =
      abs(x * 0.5 + z + 0.55) < 0.05 ||
      abs(x - 0.62 - 0.2 * z) < 0.045 ||
      abs(z + 0.62 - 0.1 * x) < 0.04,
    park = Math.hypot(x + 0.95, z + 0.35) < 0.36 || Math.hypot(x - 1.2, z - 0.5) < 0.3;
  map10.push({
    p: V(x * 0.94, foldY(x * 0.94) - 0.035, z * 0.93),
    q: basis(tx, V(0, 0, -1), n),
    sx: (w * 0.95) / TW,
    sy: (h * 0.95) / TH,
    d: u,
    c: river
      ? C("#d5ebf0")
      : road
        ? C("#f9dfa0")
        : park
          ? C("#a9cfb3")
          : mixC(C("#efe5d4"), C("#fbf5e9"), hash(floor(u * 13) * 7 + floor(v * 9) * 3)),
  });
});
/* ClaimCPU: a processor lying flat, the jelly in its socket */
const CS = 2.16,
  chip11 = [];
grid(CS, CS, (u, v, w, h) => {
  const x = (u - 0.5) * CS,
    z = (v - 0.5) * CS,
    m = max(abs(x), abs(z));
  chip11.push({
    p: V(x * 0.95, -0.035, z * 0.95),
    q: FLAT0,
    sx: (w * 0.94) / TW,
    sy: (h * 0.94) / TH,
    d: (m / CS) * 2,
    c:
      m > CS / 2 - 0.09
        ? tG
        : m < 0.56
          ? mixC(C("#f7a68e"), C("#ee7f60"), m / 0.56)
          : m < 0.64
            ? tP
            : mixC(C("#a9cfb3"), C("#dcecdf"), 1 - m),
  });
});
const docGeo = (tint = "tint") => [
  part(box(0.2, 0.26, 0.022, 0.01, 2), "pearl"),
  part(box(0.11, 0.034, 0.012, 0.005, 1).translate(-0.025, 0.07, 0.014), tint),
  part(box(0.13, 0.018, 0.01, 0.004, 1).translate(0, 0.015, 0.013), "groove"),
  part(box(0.13, 0.018, 0.01, 0.004, 1).translate(0, -0.03, 0.013), "groove"),
  part(box(0.09, 0.018, 0.01, 0.004, 1).translate(-0.02, -0.075, 0.013), "groove"),
];
const setI = (o, i, c, heat = 0) => {
    o.setMatrixAt(i, M.compose(P, Q, S));
    const A = o.tint.array;
    A[i * 4] = c.r;
    A[i * 4 + 1] = c.g;
    A[i * 4 + 2] = c.b;
    A[i * 4 + 3] = heat;
  },
  done4 = (...a) =>
    a.forEach((o) => {
      o.instanceMatrix.needsUpdate = o.tint.needsUpdate = true;
    });
live.rim = (u) => RIM8.at(u);
const acts = {};
/* a small part of the old object becomes a part of the new one: a message a candidate card, a card a place on the map, and so on.
   Both travel the same line and change places halfway. */
const HANDS = { 8: 6, 9: 5, 10: 9, 11: 12, 1: 10 },
  hands = {},
  xf = { n: 0, m: 8, f: 0 };
function carry(id, k) {
  const h = (hands[id] ??= []),
    { n, m, f } = xf;
  (h[k] ??= V()).copy(P);
  if (f <= 0 || (id != n && id != m)) return 1;
  const lead = id == n,
    o = hands[lead ? m : n]?.[k];
  if (!HANDS[n] || !HANDS[m] || k >= min(HANDS[n], HANDS[m]) || !o)
    return lead ? 1 - smooth(m == 2 ? (f - 0.2) / 0.2 : f * 2.8) : smooth(f * 2.8 - 1.8);
  const q = smooth((f - 0.22 - 0.025 * (n == 1 ? k % 5 : k)) / 0.42),
    w = sin(q * PI);
  if (lead) P.lerp(o, q);
  else P.lerpVectors(o, P, q);
  P.y += 0.3 * w;
  P.z += 0.5 * w;
  return lead ? 1 - smooth((q - 0.32) / 0.3) : smooth((q - 0.38) / 0.3);
}
{
  /* messages: questions from the left, answers from the right */
  const g = new THREE.Group();
  root.add(g);
  const talk = (w, h, r, side) => {
      const q = new THREE.Shape(),
        x = w / 2,
        y = h / 2;
      q.moveTo(-x + r, -y);
      if (side < 0) {
        q.lineTo(-x + r * 1.08, -y - 0.07);
        q.lineTo(-x + r * 2.1, -y);
      } else {
        q.lineTo(x - r * 2.1, -y);
        q.lineTo(x - r * 1.08, -y - 0.07);
      }
      q.lineTo(x - r, -y);
      q.absarc(x - r, -y + r, r, -PI / 2, 0);
      q.absarc(x - r, y - r, r, 0, PI / 2);
      q.absarc(-x + r, y - r, r, PI / 2, PI);
      q.absarc(-x + r, -y + r, r, PI, PI * 1.5);
      return q;
    },
    ln = (f, w, x, y) => part(box(w, 0.036, 0.02, 0.009, 2).translate(x, y, 0.075), f);
  const ask = instanced(
      build([
        part(ext(talk(0.84, 0.27, 0.11, -1), 0.022, 0.01, 4), "tint"),
        ln("pearl", 0.56, -0.06, 0.045).translate(0, 0, -0.032),
        ln("pearl", 0.36, -0.16, -0.045).translate(0, 0, -0.032),
      ]),
      3,
    ),
    say = instanced(
      build([
        part(ext(talk(0.84, 0.31, 0.11, 1), 0.022, 0.01, 4), "linen"),
        ln("ink", 0.6, -0.05, 0.065).translate(0, 0, -0.032),
        ln("groove", 0.62, -0.04, -0.005).translate(0, 0, -0.032),
        ln("groove", 0.4, -0.15, -0.075).translate(0, 0, -0.032),
      ]),
      3,
    );
  g.add(ask, say);
  /* the handset: satin frame, a slim even black bezel, a fine lining and a lit screen */
  const SLAB8 = studio();
  SLAB8.transparent = true;
  const W8 = 2 * PX,
    H8 = 2 * PY,
    BZ = W8 * 0.03,
    set8 = new THREE.Group();
  g.add(set8);
  add(
    build([
      part(
        ext(roundRect(W8 + 0.036, H8 + 0.036, PRR + 0.018), 0.1, 0.024, 6, 20).translate(
          0,
          0,
          -0.075,
        ),
        "goldSatin",
      ),
      part(ext(roundRect(W8, H8, PRR), 0.012, 0.006, 3, 20).translate(0, 0, 0.043), "black"),
      part(
        ext(
          roundRect(W8 - BZ * 2 + 0.014, H8 - BZ * 2 + 0.014, PRR - BZ + 0.007),
          0.003,
          0,
          1,
          20,
        ).translate(0, 0, 0.061),
        "lining",
      ),
      ...[
        [1, 0.42, 0.3],
        [-1, 0.62, 0.17],
        [-1, 0.38, 0.17],
      ].map(([e, y, h]) =>
        part(box(0.022, h, 0.05, 0.01, 2).translate(e * (W8 / 2 + 0.034), y, -0.02), "goldSatin"),
      ),
    ]),
    SLAB8,
    set8,
  );
  const sw = W8 - BZ * 2,
    sh = H8 - BZ * 2,
    sr = PRR - BZ,
    TW8 = lite ? 512 : 900,
    scr = new THREE.Mesh(
      new THREE.PlaneGeometry(sw, sh),
      new THREE.MeshBasicMaterial({
        transparent: true,
        toneMapped: false,
        map: canvasTexture(TW8, round((TW8 * sh) / sw), (c, w, h) => {
          const k = w / sw,
            R = (x, y, a, b, q, f) => {
              c.fillStyle = f;
              c.beginPath();
              c.roundRect(x * k, y * k, a * k, b * k, q * k);
              c.fill();
            };
          c.beginPath();
          c.roundRect(0, 0, w, h, sr * k);
          c.clip();
          c.fillStyle = "#ebe2d4";
          c.fillRect(0, 0, w, h);
          R(0, 0, sw, 0.4, 0, "#ffffff");
          c.fillStyle = "#ece4d9";
          c.fillRect(0, 0.4 * k, w, 2);
          c.fillStyle = "#8dbf9a";
          c.beginPath();
          c.arc(0.2 * k, 0.255 * k, 0.085 * k, 0, TAU);
          c.fill();
          R(0.165, 0.235, 0.028, 0.05, 0.014, "#2b2522");
          R(0.21, 0.235, 0.028, 0.05, 0.014, "#2b2522");
          R(0.34, 0.205, 0.42, 0.042, 0.021, "#2b2522");
          R(0.34, 0.275, 0.26, 0.028, 0.014, "#b9aea2");
          R(0.12, 0.075, 0.13, 0.028, 0.014, "#2b2522");
          R(sw - 0.26, 0.07, 0.14, 0.036, 0.012, "#2b2522");
          R(sw / 2 - 0.13, 0.06, 0.26, 0.062, 0.031, "#0e0d0d");
          R(0, sh - 0.36, sw, 0.36, 0, "#ffffff");
          c.fillStyle = "#ece4d9";
          c.fillRect(0, (sh - 0.36) * k, w, 2);
          R(0.07, sh - 0.29, sw - 0.35, 0.17, 0.085, "#f6f1e9");
          R(0.16, sh - 0.22, 0.34, 0.03, 0.015, "#b9aea2");
          c.fillStyle = "#4c8a5e";
          c.beginPath();
          c.arc((sw - 0.155) * k, (sh - 0.205) * k, 0.085 * k, 0, TAU);
          c.fill();
          c.strokeStyle = "#fff";
          c.lineWidth = 0.02 * k;
          c.lineCap = c.lineJoin = "round";
          c.beginPath();
          c.moveTo((sw - 0.155) * k, (sh - 0.168) * k);
          c.lineTo((sw - 0.155) * k, (sh - 0.243) * k);
          c.moveTo((sw - 0.187) * k, (sh - 0.212) * k);
          c.lineTo((sw - 0.155) * k, (sh - 0.244) * k);
          c.lineTo((sw - 0.123) * k, (sh - 0.212) * k);
          c.stroke();
          R(sw / 2 - 0.2, sh - 0.06, 0.4, 0.02, 0.01, "#2b2522");
        }),
      }),
    );
  scr.material.map.anisotropy = 8;
  dim(scr.material);
  scr.position.z = 0.067;
  scr.renderOrder = 1;
  set8.add(scr);
  const cols = [cB, C("#7fb58d"), cB],
    B9 = [...Array(6)].map(() => mass(0.36, 1.3));
  let was = 0;
  acts[8] = {
    g,
    update(t) {
      set8.visible = form8.slab > 0.004;
      SLAB8.opacity = form8.slab;
      set8.children[0].material = form8.slab < 0.999 ? SLAB8 : STUDIO;
      set8.children[0].castShadow = form8.slab > 0.5;
      scr.material.opacity = form8.lit;
      scr.visible = form8.lit > 0.004;
      const V8 = [];
      for (let k = 0; k < 6; k++) {
        const o = k % 2 ? say : ask,
          i = k >> 1,
          q = fract(k / 6 + t * 0.036),
          y = mix(-1.02, 0.98, q),
          mess = w4[0],
          out = k % 4 == 2 ? w4[2] : 0;
        P.set(
          (k % 2 ? 0.19 : -0.19) + mess * (hash(k) - 0.5) * 1.1 + out * 0.75,
          y + mess * 0.16 * (hash(k * 3) - 0.5),
          0.1 + mess * 0.35 * hash(k * 5) + out * 0.35,
        );
        B9[k].b.copy(P);
        B9[k].d = q * 6;
        V8.push([q, mess, out, o, i]);
      }
      solve(B9, 6, { K: 26, C: 4.6, rope: 60, lim: 0.3 });
      if (form8.talk > 0.02 && was <= 0.02) arrive(B9, 6);
      was = form8.talk;
      for (let k = 0; k < 6; k++) {
        const [q, mess, out, o, i] = V8[k];
        P.copy(B9[k].out);
        Q.setFromAxisAngle(Z, mess * (hash(k * 7) - 0.5) * 0.7 + B9[k].ang * 0.35);
        {
          const z =
            smooth(form8.talk * 2.2 - 0.24 * k) *
            smooth(min(q, 1 - q) * 8) *
            (1 + 0.1 * out) *
            (xf.n == 0 && xf.m == 8 ? 1 : carry(8, k));
          S.setScalar(z < 0.3 ? 0.0001 : z);
        }
        col.copy(cols[i]).lerp(cGrey, mess * 0.8);
        setI(o, i, col, k % 2 ? 0.9 * (1 - mess) : out * 0.95);
      }
      done4(ask, say);
    },
  };
}
{
  /* candidates: scores drift, and every card glides to the step it has earned */
  const g = new THREE.Group();
  root.add(g);
  const HUE = [cB, cG, cR, cV, C("#e8b04a")],
    card = instanced(
      build([
        part(box(0.5, 0.64, 0.045, 0.045, 4), "pearl"),
        part(ball(0.075, 24, 16).scale(1, 1, 0.45).translate(0, 0.17, 0.03), "tint"),
        part(
          new THREE.SphereGeometry(0.115, 24, 12, 0, TAU, 0, PI / 2)
            .scale(1, 0.62, 0.4)
            .translate(0, 0.018, 0.022),
          "tint",
        ),
        part(box(0.26, 0.026, 0.012, 0.005, 1).translate(0, -0.055, 0.026), "ink"),
        part(box(0.38, 0.05, 0.012, 0.012, 2).translate(0, -0.2, 0.024), "steel"),
      ]),
      5,
    ),
    bar = instanced(build([part(box(1, 0.05, 0.02, 0.01, 2), "tint")]), 5);
  g.add(card, bar);
  const sc = [0, 0, 0, 0, 0],
    B9 = sc.map(() => mass(0.3, 1.1));
  let was = 0;
  const top9 = new THREE.Group(); // what stands on the plate, and moves with it
  g.add(top9);
  const stairs = [0, 1, 2, 3, 4].map((k) => {
      const h = stepH(k),
        o = add(
          build([
            part(box(STEP * 0.965, h, SDEP, 0.045, 5).translate(0, h / 2, 0), "step" + "ABCDE"[k]),
          ]),
          STUDIO,
          top9,
        );
      o.position.set((k - 2) * STEP, SBOT, 0);
      return o;
    }),
    plinth = add(
      build([
        part(
          ext(roundRect(STEP * 5 + 0.3, SDEP + 0.36, 0.2), 0.05, 0.02, 5, 20).rotateX(-PI / 2),
          "linen",
        ),
      ]),
      STUDIO,
      top9,
    );
  plinth.position.y = SBOT - 0.075;
  const won = add(
    build([
      part(cyl(0.13, 0.04, 40), "pearl"),
      part(box(0.034, 0.08, 0.02, 0.008, 1).rotateZ(0.8).translate(-0.034, -0.014, 0.028), "sage"),
      part(box(0.034, 0.145, 0.02, 0.008, 1).rotateZ(-0.7).translate(0.024, 0.006, 0.028), "sage"),
    ]),
    STUDIO,
    g,
  );
  acts[9] = {
    g,
    ride: top9,
    update(t, on) {
      stairs.forEach((o, k) => {
        const v = smooth(on * 1.7 - 0.14 * k);
        o.scale.set(1, max(0.001, v), 1);
        o.visible = v > 0.004;
      });
      {
        const v = smooth(on * 2.4);
        plinth.scale.set(1, max(0.001, v), 1);
        plinth.visible = v > 0.004;
      }
      won.position.set(2 * STEP, SBOT + stepH(4) * 0.62, SDEP / 2 + 0.02);
      won.scale.setScalar(max(0.001, w4[3] * on));
      won.visible = w4[3] * on > 0.01;
      for (let k = 0; k < 5; k++)
        sc[k] =
          0.56 + 0.24 * sin(t * (0.17 + 0.023 * k) + k * 2.1) + 0.12 * sin(t * 0.11 + k * 4.3);
      for (let k = 0; k < 5; k++) {
        let rk = 0;
        for (let j = 0; j < 5; j++) if (j != k) rk += 1 / (1 + exp(-(sc[k] - sc[j]) * 22));
        const e = rk - floor(rk),
          hop = sin(e * PI),
          mess = w4[0],
          best = smooth((rk - 3.2) * 2) * w4[3];
        P.set(
          (rk - 2) * STEP,
          SBOT + stepH(rk) + 0.34 + 0.1 * hop,
          0.02 + (k % 2 ? 0.34 : 0.05) * hop,
        );
        P.lerp(
          live.v2.set(
            (hash(k * 3.1 + 0.3) - 0.5) * 2.7,
            -0.2 + hash(k * 5.3) * 1.1,
            0.55 + 0.1 * k,
          ),
          mess,
        );
        P.z += 0.42 * best;
        B9[k].b.copy(P);
        B9[k].x = [best, mess];
      }
      solve(B9, 5, { K: 58, C: 7, lim: 0.4, lag: 0.55, sweep: 0.4 });
      if (on > 0.3 && was <= 0.3) arrive(B9, 5);
      was = on;
      for (let k = 0; k < 5; k++) {
        const [best, mess] = B9[k].x;
        let rk = 0;
        for (let j = 0; j < 5; j++) if (j != k) rk += 1 / (1 + exp(-(sc[k] - sc[j]) * 22));
        P.copy(B9[k].out);
        Q.setFromEuler(
          E.set(
            -0.05,
            0,
            mess * (hash(k * 9) - 0.5) * 1.1 - clamp(B9[k].of.x * 0.5, -0.2, 0.2) + B9[k].ang * 0.5,
          ),
        );
        const z = carry(9, k) * (1 + 0.22 * best);
        S.setScalar(max(0.001, z));
        setI(card, k, HUE[k]);
        const L =
          0.36 *
          clamp(sc[k]) *
          (1 - w4[0] * 0.85) *
          mix(1, 0.5 + 0.5 * sin(t * 1.1 - k * 0.9), w4[1]);
        P.add(live.v2.set((-0.18 + L / 2) * z, -0.2 * z, 0.036 * z).applyQuaternion(Q));
        S.set(max(0.001, L * z), z, z);
        setI(bar, k, HUE[k], smooth((rk - 3) * 2) * 0.95);
      }
      done4(card, bar);
    },
  };
}
{
  /* the network: places on the map, arcs between them, and the pin */
  const g = new THREE.Group();
  root.add(g);
  const pl = [
      [-1.35, -0.6],
      [-0.95, 0.35],
      [-0.3, -0.7],
      [-0.15, 0.55],
      [0.45, -0.1],
      [0.75, 0.75],
      [1.05, -0.65],
      [1.42, 0.12],
      [-1.42, 0.8],
    ].map(([x, z]) => V(x, foldY(x), z)),
    way = [1, 2, 4, 6, 7, 5, 3];
  const arcs = [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 4],
    [3, 4],
    [4, 6],
    [4, 7],
    [5, 7],
    [3, 5],
    [1, 8],
  ].map(([a, b]) => {
    const A = pl[a],
      B = pl[b],
      m = A.clone().add(B).multiplyScalar(0.5);
    m.y += 0.2 + 0.24 * A.distanceTo(B);
    return part(
      new THREE.TubeGeometry(
        new THREE.QuadraticBezierCurve3(A.clone().setY(A.y + 0.2), m, B.clone().setY(B.y + 0.2)),
        28,
        0.0085,
        8,
      ),
      "blue",
    );
  });
  const net = add(build(arcs), STUDIO, g);
  const node = instanced(
    build([
      part(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8).translate(0, 0.1, 0), "steel"),
      part(ball(0.062, 24, 16).translate(0, 0.22, 0), "tint"),
      part(new THREE.CylinderGeometry(0.075, 0.075, 0.014, 28).translate(0, 0.012, 0), "pearl"),
    ]),
    pl.length,
  );
  g.add(node);
  const pinGeo = (f) =>
      build([
        part(new THREE.SphereGeometry(0.27, 40, 28).translate(0, 0.74, 0), f),
        part(new THREE.CylinderGeometry(0.243, 0.012, 0.42, 40, 1, true).translate(0, 0.41, 0), f),
        part(cyl(0.115, 0.05, 36).translate(0, 0.74, 0.255), "pearl"),
      ]),
    pin = add(pinGeo("brand"), STUDIO, g),
    pin2 = add(pinGeo("sand"), STUDIO, g),
    curve = new THREE.CatmullRomCurve3(
      way.map((i) => pl[i]),
      true,
      "centripetal",
    ),
    at = V(),
    pinB = mass(0.3, 1.2);
  /* the sheet itself: printed streets on cream paper, folded in four across and once along */
  const sheet9 = canvasTexture(lite ? 1280 : 2200, lite ? 815 : 1400, (c, w, h) => {
    const k = w / 2200,
      W = 2200,
      H = 1400;
    c.save();
    c.scale(k, k);
    c.fillStyle = "#fbf4e6";
    c.fillRect(0, 0, W, H);
    const bank = (x) => 800 + 150 * sin(x / 330 + 0.5) + 60 * sin(x / 170 + 1),
      RV = 84,
      shape = (up) => {
        c.beginPath();
        c.moveTo(0, up ? 0 : H);
        for (let x = 0; x <= W; x += 20) c.lineTo(x, bank(x));
        c.lineTo(W, up ? 0 : H);
        c.closePath();
      };
    const parks = [
      [1, 3],
      [2, 3],
      [6, 1],
      [7, 1],
      [11, 4],
      [4, 9],
      [9, 8],
      [10, 8],
      [13, 9],
    ];
    for (const [up, rot, sx, sy] of [
      [1, -0.09, 158, 122],
      [0, 0.13, 150, 128],
    ]) {
      c.save();
      shape(up);
      c.clip();
      c.translate(W / 2, H / 2);
      c.rotate(rot);
      c.translate(-W / 2 - 160, -H / 2 - 160);
      for (let i = -1; i < 18; i++)
        for (let j = -1; j < 15; j++) {
          const x = i * sx,
            y = j * sy,
            a = sx - 22,
            b = sy - 22,
            seed = i * 31 + j * 17 + (up ? 0 : 500);
          if (parks.some((q) => q[0] == i && q[1] == j)) {
            c.fillStyle = "#bcdcc1";
            c.beginPath();
            c.roundRect(x + 6, y + 6, sx - 12, sy - 12, 14);
            c.fill();
            c.strokeStyle = "#8dbf9a";
            c.lineWidth = 2;
            c.stroke();
            for (let q = 0; q < 9; q++) {
              c.fillStyle = q % 3 ? "#8dbf9a" : "#a3cfab";
              c.beginPath();
              c.arc(
                x + 22 + hash(seed + q) * (sx - 44),
                y + 20 + hash(seed + q * 3.1) * (sy - 40),
                6 + 5 * hash(q + seed * 2),
                0,
                TAU,
              );
              c.fill();
            }
            continue;
          }
          c.fillStyle = "#f6ecda";
          c.fillRect(x + 11, y + 11, a, b);
          const n = 2 + floor(hash(seed) * 3),
            m = hash(seed + 9) < 0.35 ? 1 : 2;
          for (let p1 = 0; p1 < n; p1++)
            for (let p2 = 0; p2 < m; p2++) {
              const v = hash(seed + p1 * 7 + p2 * 13);
              if (v < 0.12) continue;
              const bw = (a - 10) / n,
                bh = (b - 10) / m;
              c.fillStyle = v > 0.8 ? "#e9d9c0" : "#f0e3ce";
              c.strokeStyle = "#d8c6aa";
              c.lineWidth = 1.6;
              c.beginPath();
              c.rect(
                x + 17 + p1 * bw,
                y + 17 + p2 * bh + (v > 0.6 ? bh * 0.18 : 0),
                bw - 7,
                (bh - 7) * (v > 0.6 ? 0.78 : 1),
              );
              c.fill();
              c.stroke();
            }
        }
      for (const pass of [0, 1]) {
        c.strokeStyle = pass ? "#ffffff" : "#d9c9ae";
        for (let i = -1; i < 18; i++) {
          c.lineWidth = (i % 4 == 1 ? 19 : 12) + (pass ? 0 : 4);
          c.beginPath();
          c.moveTo(i * sx, -300);
          c.lineTo(i * sx, H + 500);
          c.stroke();
        }
        for (let j = -1; j < 15; j++) {
          c.lineWidth = (j % 4 == 2 ? 19 : 12) + (pass ? 0 : 4);
          c.beginPath();
          c.moveTo(-300, j * sy);
          c.lineTo(W + 500, j * sy);
          c.stroke();
        }
      }
      c.restore();
    }
    const line = (f, ws) => {
      for (const [cl, lw] of ws) {
        c.strokeStyle = cl;
        c.lineWidth = lw;
        c.beginPath();
        f();
        c.stroke();
      }
    };
    c.lineJoin = "round";
    const flow9 = () => {
      for (let x = -40; x <= W + 40; x += 20) c[x < -30 ? "moveTo" : "lineTo"](x, bank(x));
    };
    line(flow9, [
      ["#e2d3b8", RV * 2 + 40],
      ["#ffffff", RV * 2 + 30],
      ["#d9c9ae", RV * 2 + 6],
      ["#bfe0ea", RV * 2],
    ]);
    c.save();
    c.globalAlpha = 0.55;
    for (const o of [-44, -8, 30]) {
      c.setLineDash([90, 130]);
      c.lineDashOffset = o * 5;
      line(() => {
        for (let x = 0; x <= W; x += 20) c[x ? "lineTo" : "moveTo"](x, bank(x) + o);
      }, [["#ffffff", 3.5]]);
    }
    c.restore();
    c.setLineDash([]);
    /* the main roads run over the water */
    const BR9 = [
      ["#c9983a", 32],
      ["#f7cf6b", 25],
      ["#fbe3a8", 4],
    ];
    line(() => {
      c.moveTo(430, -20);
      c.bezierCurveTo(500, 420, 560, 820, 470, H + 20);
    }, BR9);
    line(() => {
      c.moveTo(1640, -20);
      c.bezierCurveTo(1560, 480, 1650, 860, 1790, H + 20);
    }, BR9);
    line(() => {
      c.moveTo(-20, 330);
      c.bezierCurveTo(560, 240, 1200, 470, W + 20, 250);
    }, BR9);
    line(() => {
      c.moveTo(1075, 390);
      c.bezierCurveTo(1120, 700, 1090, 960, 1130, H + 20);
    }, BR9);
    for (const [x, y] of [
      [486, 300],
      [1075, 372],
      [1606, 349],
    ]) {
      c.fillStyle = "#f7cf6b";
      c.strokeStyle = "#c9983a";
      c.lineWidth = 4;
      c.beginPath();
      c.arc(x, y, 36, 0, TAU);
      c.fill();
      c.stroke();
      c.fillStyle = "#bcdcc1";
      c.beginPath();
      c.arc(x, y, 17, 0, TAU);
      c.fill();
      c.lineWidth = 2;
      c.stroke();
    }
    /* printed lines, a scale and a small compass */
    c.strokeStyle = "rgba(140,110,70,.2)";
    c.lineWidth = 2;
    for (let i = 1; i < 8; i++) {
      c.beginPath();
      c.moveTo(i * 275, 0);
      c.lineTo(i * 275, H);
      c.stroke();
    }
    for (let i = 1; i < 5; i++) {
      c.beginPath();
      c.moveTo(0, i * 280);
      c.lineTo(W, i * 280);
      c.stroke();
    }
    c.strokeStyle = "#fbf4e6";
    c.lineWidth = 68;
    c.strokeRect(0, 0, W, H);
    c.strokeStyle = "#a48f72";
    c.lineWidth = 3;
    c.strokeRect(36, 36, W - 72, H - 72);
    c.lineWidth = 1.5;
    c.strokeRect(46, 46, W - 92, H - 92);
    c.save();
    c.translate(2010, 1190);
    c.fillStyle = "#fbf4e6";
    c.beginPath();
    c.arc(0, 0, 98, 0, TAU);
    c.fill();
    c.strokeStyle = "#8c7759";
    c.lineWidth = 3;
    c.stroke();
    c.beginPath();
    c.arc(0, 0, 86, 0, TAU);
    c.lineWidth = 1.5;
    c.stroke();
    for (let q = 0; q < 8; q++) {
      c.save();
      c.rotate((q * PI) / 4);
      const L = q % 2 ? 46 : 78;
      c.fillStyle = q == 0 ? "#f4896b" : "#8c7759";
      c.beginPath();
      c.moveTo(0, -L);
      c.lineTo(11, -13);
      c.lineTo(0, 0);
      c.fill();
      c.fillStyle = q == 0 ? "#f9b9a5" : "#dccbb0";
      c.beginPath();
      c.moveTo(0, -L);
      c.lineTo(-11, -13);
      c.lineTo(0, 0);
      c.fill();
      c.restore();
    }
    c.restore();
    c.fillStyle = "#fbf4e6";
    c.beginPath();
    c.roundRect(80, 1262, 420, 62, 8);
    c.fill();
    for (let q = 0; q < 4; q++) {
      c.fillStyle = q % 2 ? "#ffffff" : "#8c7759";
      c.fillRect(100 + q * 95, 1288, 95, 14);
    }
    c.strokeStyle = "#8c7759";
    c.lineWidth = 2;
    c.strokeRect(100, 1288, 380, 14);
    /* the folds catch the light */
    for (let q = 1; q < 4; q++) {
      const x = (q * W) / 4,
        l = c.createLinearGradient(x - 70, 0, x + 70, 0),
        up = q % 2;
      l.addColorStop(0, "rgba(120,85,45,0)");
      l.addColorStop(0.49, up ? "rgba(255,255,255,.5)" : "rgba(120,85,45,.2)");
      l.addColorStop(0.51, up ? "rgba(120,85,45,.16)" : "rgba(120,85,45,.12)");
      l.addColorStop(1, "rgba(120,85,45,0)");
      c.fillStyle = l;
      c.fillRect(x - 70, 0, 140, H);
    }
    {
      const l = c.createLinearGradient(0, H / 2 - 55, 0, H / 2 + 55);
      l.addColorStop(0, "rgba(120,85,45,0)");
      l.addColorStop(0.49, "rgba(120,85,45,.13)");
      l.addColorStop(0.51, "rgba(255,255,255,.42)");
      l.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = l;
      c.fillRect(0, H / 2 - 55, W, 110);
    }
    c.restore();
    const im = c.getImageData(0, 0, w, h),
      d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (Math.random() - 0.5) * 11;
      d[i] += n;
      d[i + 1] += n;
      d[i + 2] += n;
    }
    c.putImageData(im, 0, 0);
  });
  sheet9.anisotropy = 8;
  const LX = 24,
    LZ = 8,
    paper = new THREE.PlaneGeometry(1, 1, LX, LZ),
    sheet = new THREE.Mesh(
      paper,
      new THREE.MeshStandardMaterial({
        map: sheet9,
        roughness: 0.95,
        metalness: 0,
        side: THREE.DoubleSide,
        transparent: true,
        envMapIntensity: 0.62,
      }),
    );
  sheet.castShadow = sheet.receiveShadow = true;
  const top10 = new THREE.Group();
  g.add(top10.add(sheet));
  let open9 = -1;
  const unfold = (k) => {
    if (abs(k - open9) < 1e-4) return;
    open9 = fold9.k = k;
    const al = mix(1.42, FREST, k),
      pw = FPAN,
      A = paper.attributes.position;
    for (let i = 0; i < A.count; i++) {
      const ix = i % (LX + 1),
        iz = floor(i / (LX + 1)),
        u = (ix / LX) * 4,
        q = min(3, floor(u)),
        e = u - q,
        v = iz / LZ - 0.5,
        side = (u - 2) / 2;
      A.setXYZ(
        i,
        (u - 2) * pw * cos(al),
        pw * sin(al) * (q % 2 ? 1 - e : e) -
          0.085 +
          0.05 * side * side * 4 * v * v +
          0.018 * abs(v) * 2,
        v * MD,
      );
    }
    A.needsUpdate = true;
    paper.computeVertexNormals();
    paper.computeBoundingBox();
    paper.computeBoundingSphere();
  };
  const KFLAT = 1.42 / (1.42 - FREST);
  unfold(1);
  acts[10] = {
    g,
    ride: top10,
    at,
    update(t, on) {
      const mess = w4[0];
      unfold(calm ? 1 : mix(KFLAT, 1, smooth(on * 1.05)));
      sheet.material.opacity = calm ? 1 : smooth(on * 6);
      sheet.visible = on > 0.01;
      on *= calm ? 1 : smooth((on - 0.8) / 0.2);
      curve.getPointAt(fract(t * 0.022), at);
      pin.position.copy(at);
      pin.position.y += 0.1 + 0.04 * sin(t * 1.3);
      pin.scale.setScalar(max(0.001, on * 1.02 * (1 - mess)));
      pin2.position.set(-0.85, foldY(-0.85) + 0.12 + 0.04 * sin(t * 1.1 + 1), -0.15);
      pin2.scale.setScalar(max(0.001, on * w4[1] * 0.85));
      pinB.b.copy(pin.position);
      pinB.b.y += 0.74;
      solve([pinB], 1, { K: 46, C: 4, lim: 0.3, lag: 0.6 });
      for (const q of [pin, pin2]) q.rotation.set(-0.42, 0, 0);
      pin.rotation.z = clamp(-pinB.out.x + pinB.b.x, -0.35, 0.35) * 1.1;
      pin.rotation.x += clamp(pinB.out.y - pinB.b.y, -0.3, 0.3) * 0.8;
      net.scale.set(1, max(0.001, on * (1 - mess)), 1);
      net.visible = on * (1 - mess) > 0.01;
      pl.forEach((q, i) => {
        const near = exp(-(q.distanceTo(at) ** 2) * 7) * (1 - mess);
        P.copy(q);
        Q.identity();
        S.setScalar(max(0.001, carry(10, i) * (1 + 0.45 * near + 0.3 * w4[3])));
        col
          .copy(i % 2 ? cB : cG)
          .lerp(cGrey, mess)
          .lerp(cG, w4[3]);
        setI(node, i, col, near * 0.95 * (1 - w4[3]));
      });
      done4(node);
    },
  };
}
{
  /* claims: in along one side, through the jelly, out sorted on the other */
  const g = new THREE.Group();
  root.add(g);
  const lane = [-0.82, -0.41, 0, 0.41, 0.82],
    pathOf = (i) => {
      const z = lane[i];
      return new THREE.CatmullRomCurve3(
        [
          V(-1.75, 0.07, z),
          V(-1.05, 0.07, z),
          V(-0.8, 0.075, z * 0.86),
          V(-0.62, 0.09, z * 0.42),
          V(-0.2, 0.1, z * 0.1),
        ],
        false,
        "centripetal",
      );
    },
    ways = lane.map((_, i) => pathOf(i));
  const SEG = lite ? 14 : 22,
    tr = instanced(build([part(box(1, 0.012, 0.034, 0.004, 1), "tint")]), SEG * 10),
    doc = instanced(build(docGeo().map((q) => q.rotateX(-PI / 2 + 0.5))), 12);
  const top11 = new THREE.Group();
  g.add(top11.add(tr), doc);
  const board = (() => {
    const L = [],
      flat = (w, r, h, y, f) =>
        part(
          ext(roundRect(w, w, r), h, 0.012, 4, 18)
            .rotateX(-PI / 2)
            .translate(0, y, 0),
          f,
        ),
      B = CS + 0.04;
    L.push(
      flat(B, 0.16, 0.09, -0.075, "board"),
      flat(B - 0.16, 0.1, 0.002, 0.02, "pearl"),
      flat(B - 0.19, 0.09, 0.003, 0.022, "board"),
      flat(1.2, 0.12, 0.035, 0.02, "linen"),
      flat(1.1, 0.09, 0.02, 0.055, "plate"),
      part(
        torus(0.42, 0.022, 72, 10)
          .rotateX(PI / 2)
          .translate(0, 0.09, 0),
        "linen",
      ),
    );
    for (let k = 0; k < 4; k++)
      for (let i = 0; i < 7; i++)
        L.push(
          part(
            box(0.13, 0.05, 0.17, 0.022, 3)
              .translate((i - 3) * 0.27, -0.035, B / 2 + 0.085)
              .rotateY((k * PI) / 2),
            "goldSatin",
          ),
        );
    for (const x of [-1, 1])
      for (const z of [-1, 1])
        L.push(
          part(
            cyl(0.06, 0.02, 32)
              .rotateX(-PI / 2)
              .translate(x * 0.86, 0.035, z * 0.86),
            "linen",
          ),
        );
    return add(build(L), STUDIO, top11);
  })();
  const a = V(),
    b = V(),
    TONE = [cG, cV, cB, cG, cR],
    B9 = [...Array(12)].map(() => mass(0.17));
  acts[11] = {
    g,
    ride: top11,
    update(t, on) {
      {
        const v = smooth(on * 1.6);
        board.scale.set(1, max(0.001, v), 1);
        board.visible = v > 0.004;
      }
      let n = 0;
      for (let d = 0; d < 2; d++)
        for (let i = 0; i < 5; i++)
          for (let k = 0; k < SEG; k++) {
            ways[i].getPointAt(k / SEG, a);
            ways[i].getPointAt((k + 1) / SEG, b);
            if (d) {
              a.x *= -1;
              b.x *= -1;
            }
            P.copy(a).add(b).multiplyScalar(0.5);
            P.y = 0.034 + (Math.max(abs(P.x), abs(P.z)) < 0.62 ? 0.052 : 0);
            Q.setFromUnitVectors(X, live.v2.copy(b).sub(a).setY(0).normalize());
            const off = abs(P.x) > 1.0 ? 0 : 1;
            S.set(
              max(0.001, a.distanceTo(b) * 1.02 * on * off),
              max(0.001, on * off),
              max(0.001, off),
            );
            const u = (d ? 1 + (1 - k / SEG) : k / SEG) / 2,
              run = fract(u * 1.2 - t * 0.12 + i * 0.23),
              hot = smooth((run - 0.7) * 6) * (1 - smooth((run - 0.9) * 10));
            col.copy(d ? TONE[i] : tP).lerp(cGrey, w4[0] * 0.8);
            setI(
              tr,
              n++,
              col,
              clamp(
                hot * (1 - w4[0]) +
                  (i == 1 ? w4[2] : 0) +
                  w4[1] * smooth(1.6 - u * 1.6 + 0.3 * sin(t - u * 5)),
              ) * 0.95,
            );
          }
      for (let k = 0; k < 12; k++) {
        const q = fract(k / 12 + t * 0.03),
          i = (k * 2) % 5,
          out = q > 0.5,
          e = out ? 1 - (q - 0.5) * 2 : q * 2,
          mess = w4[0] * (out ? 0 : 1);
        ways[i].getPointAt(clamp(e), P);
        if (out) P.x *= -1;
        P.y += 0.13 + mess * 0.4 * hash(k * 3);
        P.z += mess * (hash(k * 5) - 0.5) * 0.7;
        const o9 = B9[k];
        o9.b.copy(P);
        if (out && o9.was9 === false && o9.live) o9.v.y += 1.5;
        if (out && e < 0.42 && !o9.down) {
          o9.v.y -= 1.1;
          o9.rv += 2;
        }
        o9.down = out && e < 0.42;
        o9.was9 = out;
        o9.x = [q, i, out, e, mess];
      }
      solve(B9, 12, { K: 75, C: 6.5, lim: 0.24, sweep: 0.25 });
      for (let k = 0; k < 12; k++) {
        const [q, i, out, e, mess] = B9[k].x;
        P.copy(B9[k].out);
        P.y = max(P.y, 0.1);
        Q.setFromEuler(E.set(0, mess * (hash(k) - 0.5) * 2 + B9[k].ang, 0));
        S.setScalar(
          max(0.001, carry(11, k) * 1.12 * smooth(min(q, 1 - q) * 12) * smooth((1 - e) * 5)),
        );
        setI(doc, k, out ? TONE[i] : cGrey, out ? 0 : 0.9 * (1 - mess));
      }
      done4(tr, doc);
    },
  };
}
const coreB = mass(0.4, 1.4),
  mateB = mass(0.4, 1.4),
  CORELIM = [0.03, 0.05, 0.05, 0.16, 0, 0.2, 0.16, 0.16, 0.2, 0.2, 0.16, 0.07, 0.12, 0.03, 0.05];

export {
  w4,
  cB,
  cG,
  cY,
  cR,
  cV,
  DOT9,
  phone8,
  form8,
  FR8,
  FC8,
  RIM8,
  frame8,
  STEP,
  SDEP,
  SBOT,
  stairs9,
  map10,
  fold9,
  foldIn,
  CS,
  chip11,
  acts,
  HANDS,
  xf,
  carry,
  setI,
  done4,
  coreB,
  mateB,
  CORELIM,
};
