// About and contact: the group round the table, and the speech bubble.
import * as THREE from "three";
import { live } from "./live";
import {
  V,
  sin,
  cos,
  lite,
  PI,
  max,
  smooth,
  round,
  floor,
  clamp,
  C,
  PAL,
  abs,
  exp,
  calm,
  min,
} from "./helpers";
import { add, build, part, torus, STUDIO, ext, ball } from "./material";
import { TW, TH } from "./tiles";
import { jellyOf, makeCore, plainOf } from "./orb";
import { mass, H9, ptr } from "./physics";
import { onRings, N, basis, Y, tG, ramp, tP, tL, tB, tA, tD, root, ORDER } from "./sculpture";
import { QI } from "./together";
import { acts } from "./projects";

/* six: everyone round one table of tiles */
const RT = 1.12,
  table = [],
  SEAT = [
    [-1.98, 0.3],
    [-0.88, 0.3],
    [0, 0.53],
    [0.88, 0.3],
    [1.98, 0.3],
  ].map(([a, r], i) => ({
    r,
    p: i == 2 ? V(0, 0.62, -1.14) : V(sin(a) * 1.66, 0.56 - 0.02 * (i % 3), -cos(a) * 1.3),
  }));
{
  const nr = 3,
    st = (RT - 0.2) / nr,
    rad = [...Array(nr)].map((_, k) => 0.2 + (k + 0.5) * st);
  onRings(N, rad).forEach(({ k, a, w }) => {
    const y = V(sin(a), 0, cos(a)),
      z = k / (nr - 1);
    table.push({
      p: y.clone().multiplyScalar(rad[k]),
      q: basis(V().crossVectors(y, Y), y, Y),
      sx: (w * 0.93) / TW,
      sy: (st * 0.93) / TH,
      d: z,
      c: k == nr - 1 ? tG : ramp([tP, tL, tB, tL, tP, tA, tD, tD], z * 0.94),
      h: 0,
    });
  });
}
{
  const g = new THREE.Group(),
    R = RT + 0.05;
  root.add(g);
  const top = [
      [0, 0.035],
      [R - 0.06, 0.035],
      [R - 0.02, 0.028],
      [R, 0.0],
      [R - 0.02, -0.045],
      [R - 0.09, -0.07],
      [0.3, -0.09],
      [0, -0.09],
    ].map((q) => new THREE.Vector2(...q)),
    foot = [
      [0, -0.84],
      [0.34, -0.84],
      [0.36, -0.82],
      [0.32, -0.79],
      [0.15, -0.75],
      [0.075, -0.66],
      [0.07, -0.25],
      [0.13, -0.09],
      [0, -0.08],
    ].map((q) => new THREE.Vector2(...q));
  add(
    build([
      part(
        new THREE.LatheGeometry(
          new THREE.SplineCurve(top.slice(1, 6)).getPoints(28).concat(top.slice(6)),
          lite ? 72 : 112,
        ),
        "wood",
      ),
      part(
        new THREE.CylinderGeometry(R - 0.055, R - 0.055, 0.02, lite ? 72 : 112).translate(
          0,
          0.032,
          0,
        ),
        "linen",
      ),
      part(
        torus(R * 0.72, 0.008, lite ? 72 : 112, 8)
          .rotateX(PI / 2)
          .translate(0, 0.042, 0),
        "seatB",
      ),
      part(new THREE.LatheGeometry(new THREE.SplineCurve(foot).getPoints(40), 64), "wood"),
    ]),
    STUDIO,
    g,
  );
  acts[5] = {
    g,
    update(t, on) {
      g.scale.set(1, max(0.001, smooth(on)), 1);
    },
  };
}
/* the team: painted wooden figures, each in their own clothes, so nobody takes them for another pearl */
const crew = [
  [0, ["#4f8a63", "#9fcfa6"], "seatA"],
  [1, ["#c08a34", "#f3cf86"], "suit"],
  [3, ["#b8606f", "#efb0b8"], "board"],
  [4, ["#b9583c", "#f0a083"], "seatB"],
].map(([seat, c, wear], i) => {
  const j = jellyOf(),
    m = makeCore(root, plainOf(...c), j, 3.3 * i + 1.7),
    /* from the collar down to the floor, in the size of the head */
    line = [
      [0.42, -0.78],
      [0.66, -0.98],
      [0.86, -1.4],
      [0.98, -2.2],
      [1.08, -3.3],
      [1.1, -4.3],
      [1.04, -4.52],
      [0.9, -4.6],
    ].map((q) => new THREE.Vector2(...q)),
    body = add(
      build([
        part(
          new THREE.LatheGeometry(
            [...new THREE.SplineCurve(line).getPoints(36), new THREE.Vector2(0, -4.6)].reverse(),
            48,
          ),
          wear,
        ),
        part(
          torus(0.5, 0.13, 48, 14)
            .rotateX(PI / 2)
            .translate(0, -0.86, 0),
          "linen",
        ),
      ]),
      STUDIO,
      root,
    );
  m.visible = body.visible = false;
  return { m, j, seat, body, B: mass(0.35, 1.3) };
});
/* seven: a speech bubble beside the jelly */
const bubble7 = [],
  BX = 0.34,
  BY = 0.42,
  BW = 1.42,
  BH = 0.86,
  BRR = 0.42,
  TIP = [-0.86, -0.92];
{
  const at7 = () => {
    const s = new THREE.Path();
    s.moveTo(TIP[0], TIP[1]);
    s.lineTo(BX - 0.42, BY - BH);
    s.lineTo(BX + BW - BRR, BY - BH);
    s.absarc(BX + BW - BRR, BY - BH + BRR, BRR, -PI / 2, 0);
    s.absarc(BX + BW - BRR, BY + BH - BRR, BRR, 0, PI / 2);
    s.absarc(BX - BW + BRR, BY + BH - BRR, BRR, PI / 2, PI);
    s.absarc(BX - BW + BRR, BY - BH + BRR, BRR, PI, PI * 1.5 - 0.35);
    s.lineTo(TIP[0], TIP[1]);
    return s;
  };
  const line = at7().getPoints(40),
    top = BY + BH,
    nr = round((5 * (top - TIP[1])) / (2 * BH)),
    hh = (top - TIP[1]) / nr,
    rows = [];
  for (let r = 0; r < nr; r++) {
    const y = TIP[1] + (r + 0.5) * hh,
      xs = [];
    for (let i = 0; i < line.length; i++) {
      const a = line[i],
        b = line[(i + 1) % line.length];
      if (a.y > y != b.y > y) xs.push(a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x));
    }
    rows.push([Math.min(...xs), Math.max(...xs), y]);
  }
  const sum = rows.reduce((a, [x, y]) => a + y - x, 0),
    num = rows.map(([a, b]) => max(1, round(((b - a) / sum) * N)));
  for (let d = N - num.reduce((a, b) => a + b), k = 0; d; k++) {
    const q = nr - 1 - ((k * 7) % floor(nr * 0.7));
    num[q] += Math.sign(d);
    d -= Math.sign(d);
  }
  rows.forEach(([x0, x1, y], r) => {
    const m = num[r];
    for (let i = 0; i < m; i++) {
      const w = (x1 - x0) / m,
        x = x0 + (i + 0.5) * w;
      const dot = -1;
      bubble7.push({
        p: V(x, y, 0),
        q: QI,
        sx: (w * 0.94) / TW,
        sy: (hh * 0.94) / TH,
        d: clamp(Math.hypot(x - TIP[0], y - TIP[1]) / 3),
        c:
          dot >= 0
            ? C(PAL.ink)
            : tP.clone().lerp(C("#fbd0c2"), clamp((BY + BH - y) / 2 / BH) * 0.95),
        h: 0,
        dot,
      });
    }
  });
  {
    const g = new THREE.Group();
    add(
      build([
        part(
          ext(new THREE.Shape(at7().getPoints(24)), 0.1, 0.045, 6).translate(0, 0, -0.08),
          "blush",
        ),
      ]),
      STUDIO,
      g,
    );
    root.add(g);
    const dots = [0, 1, 2].map((j) => {
      const o = add(build([part(ball(0.135, 48, 32).scale(1, 1, 0.42), "brand")]), STUDIO, g);
      o.position.set(BX + (j - 1) * 0.56, BY, 0.1);
      return o;
    });
    acts[6] = {
      g,
      update(t, on) {
        const z7 = 0.97 + 0.03 * smooth(on);
        g.scale.set(z7, z7, max(0.001, smooth(on)));
        g.position.set(BX * (1 - z7), BY * (1 - z7), 0);
        dots.forEach((o, j) => {
          const u = 0.5 + 0.5 * sin(t * 2 - j * 0.9),
            v = u * u * u;
          let z = 0;
          for (const q of rings6) {
            const e = Math.hypot(o.position.x - q.x, BY - q.y) - q.t * 1.5;
            if (abs(e) < 0.6)
              z += q.a * exp(-e * e * 16) * exp(-q.t * 1.5) * smooth(q.t * 8) * cos(e * 9);
          }
          o.position.y = BY + 0.05 * v;
          o.position.z = 0.1 + 0.05 * v + z;
          o.scale.setScalar(max(0.001, smooth((on - 0.1) * 2.6) * (1 + 0.07 * v)));
        });
      },
    };
  } // a back, so the raised dots never leave a hole
}
const rings6 = [];
let ringAt = 0;
const ring6 = (x, y, a) => {
  if (calm) return;
  rings6.push({ x, y, a, t: 0 });
  if (rings6.length > 4) rings6.shift();
};
function rings(t) {
  for (const q of rings6) q.t += live.ticks * H9;
  while (rings6[0]?.t > 2.4) rings6.shift();
  if (abs(live.p - ORDER.length + 1) < 0.05 && ptr.on > 0.5 && live.ticks) {
    const sp = ptr.v.length();
    if (sp > 0.5 && t - ringAt > 0.22 && abs(ptr.l.x - BX) < BW && abs(ptr.l.y - BY) < BH) {
      ringAt = t;
      ring6(ptr.l.x, ptr.l.y, min(0.07, 0.02 + sp * 0.012));
    }
  }
}
live.rings = rings;

export { RT, table, SEAT, crew, bubble7, BX, BY, BW, BH, BRR, rings6, ring6 };
