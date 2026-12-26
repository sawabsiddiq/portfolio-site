// The connected apps.
import * as THREE from "three";
import { PI, floor, sin, cos, V, TAU } from "./helpers";
import { part, cyl, torus, box, at, ext, poly, ball, build } from "./material";

/* ---------- the six connected apps, each standing on a small dial ---------- */
const appGeos = (() => {
  const dial = () => [
    part(cyl(0.205, 0.012, 64).translate(0, 0, -0.1), "ivory"),
    part(torus(0.21, 0.006, 72, 8).translate(0, 0, -0.094), "gold"),
    part(torus(0.55, 0.0085, 110, 8).translate(0, 0, -0.085), "gold"),
    part(torus(0.573, 0.0035, 110, 6).translate(0, 0, -0.085), "bright"),
  ];
  const line = (f, w, x, y, z, h = 0.022) =>
    part(box(w, h, 0.012, 0.0055, 2).translate(x, y, z), f);
  const tilt = (list, rx = 0.1, ry = -0.24, rz = 0) =>
    list.map((g) => at(g, 0, 0, 0.12, rx, ry, rz));
  /* mail: a letter rising out of an envelope */
  const mail = tilt([
    part(box(0.7, 0.47, 0.05, 0.024, 4).translate(0, -0.04, -0.02), "sand"),
    part(box(0.58, 0.42, 0.014, 0.007, 2).translate(0, 0.1, 0.012), "pearl"),
    line("brand", 0.2, -0.14, 0.255, 0.024),
    line("ink", 0.42, 0, 0.205, 0.024, 0.016),
    part(
      ext(
        poly([
          [-0.35, 0.19],
          [-0.01, -0.06],
          [-0.35, -0.275],
        ]),
        0.012,
        0.007,
      ).translate(0, 0, 0.02),
      "sky",
    ),
    part(
      ext(
        poly([
          [0.35, 0.19],
          [0.35, -0.275],
          [0.01, -0.06],
        ]),
        0.012,
        0.007,
      ).translate(0, 0, 0.02),
      "sky",
    ),
    part(
      ext(
        poly([
          [-0.345, -0.275],
          [0, 0.0],
          [0.345, -0.275],
        ]),
        0.014,
        0.009,
      ).translate(0, 0, 0.034),
      "skyPale",
    ),
    part(cyl(0.062, 0.02, 40).translate(0, -0.055, 0.066), "brand"),
    part(torus(0.047, 0.005, 40, 8).translate(0, -0.055, 0.077), "gold"),
  ]);
  /* calendar */
  const cal = [
    part(box(0.6, 0.58, 0.05, 0.024, 4).translate(0, -0.01, -0.03), "sand"),
    part(box(0.6, 0.58, 0.05, 0.024, 4), "pearl"),
    part(box(0.604, 0.15, 0.062, 0.024, 4).translate(0, 0.217, 0.002), "ink"),
    line("pearl", 0.2, 0, 0.205, 0.034, 0.026),
  ];
  for (const x of [-0.17, 0.17])
    cal.push(
      part(
        torus(0.04, 0.0095, 28, 10)
          .rotateY(PI / 2)
          .translate(x, 0.29, 0.012),
        "gold",
      ),
    );
  for (let i = 0; i < 15; i++) {
    const x = ((i % 5) - 2) * 0.108,
      y = 0.075 - floor(i / 5) * 0.122,
      on = i == 8;
    cal.push(
      part(
        box(
          on ? 0.098 : 0.078,
          on ? 0.098 : 0.078,
          on ? 0.034 : 0.016,
          on ? 0.012 : 0.007,
          2,
        ).translate(x, y, 0.03),
        on ? "brand" : i == 1 || i == 12 ? "blue" : "sand",
      ),
    );
  }
  /* database */
  const data = [];
  for (let i = 0; i < 3; i++) {
    const y = (i - 1) * 0.185,
      prof = [
        [0, -0.074],
        [0.262, -0.074],
        [0.276, -0.06],
        [0.276, 0.06],
        [0.262, 0.074],
        [0, 0.074],
      ].map((p) => new THREE.Vector2(...p));
    data.push(
      part(new THREE.LatheGeometry(prof, 64).translate(0, y, 0), i == 1 ? "pearl" : "azure"),
      part(
        torus(0.27, 0.0085, 72, 8)
          .rotateX(PI / 2)
          .translate(0, y + 0.074, 0),
        "gold",
      ),
    );
    [
      [0.0, "brand"],
      [0.2, "bright"],
      [0.36, "bright"],
    ].forEach(([a, f]) =>
      data.push(
        part(ball(0.017, 14, 10).translate(sin(a - 0.55) * 0.276, y, cos(a - 0.55) * 0.276), f),
      ),
    );
    data.push(part(box(0.13, 0.016, 0.012, 0.005, 2).translate(0, y, 0.276).rotateY(0.32), "ink"));
  }
  data.push(
    part(
      torus(0.17, 0.007, 60, 8)
        .rotateX(PI / 2)
        .translate(0, 0.262, 0),
      "gold",
    ),
  );
  /* chat: two bubbles in conversation */
  const bubble = (w, h, r, side) => {
    const s = new THREE.Shape(),
      x = w / 2,
      y = h / 2;
    s.moveTo(-x + r, -y);
    if (side < 0) {
      s.lineTo(-x + r * 0.95, -y);
      s.lineTo(-x + r * 0.35, -y - 0.105);
      s.lineTo(-x + r * 2.1, -y);
    } else {
      s.lineTo(x - r * 2.1, -y);
      s.lineTo(x - r * 0.35, -y - 0.095);
      s.lineTo(x - r * 0.95, -y);
    }
    s.lineTo(x - r, -y);
    s.absarc(x - r, -y + r, r, -PI / 2, 0);
    s.absarc(x - r, y - r, r, 0, PI / 2);
    s.absarc(-x + r, y - r, r, PI / 2, PI);
    s.absarc(-x + r, -y + r, r, PI, PI * 1.5);
    return s;
  };
  const chat = tilt([
    part(ext(bubble(0.44, 0.29, 0.1, 1), 0.03, 0.014).translate(0.13, 0.15, -0.05), "pearl"),
    line("brand", 0.2, 0.12, 0.215, 0.012),
    part(ext(bubble(0.56, 0.35, 0.125, -1), 0.05, 0.02, 4).translate(-0.06, -0.055, 0.02), "sage"),
    ...[-1, 0, 1].map((i) =>
      part(
        ball(0.037, 20, 14)
          .scale(1, 1, 0.6)
          .translate(-0.06 + i * 0.125, -0.055, 0.092),
        "pearl",
      ),
    ),
  ]);
  /* documents with a folded corner and a clip */
  const sheet = (w, h, f) =>
    ext(
      poly([
        [-w / 2, -h / 2],
        [w / 2, -h / 2],
        [w / 2, h / 2 - f],
        [w / 2 - f, h / 2],
        [-w / 2, h / 2],
      ]),
      0.012,
      0.005,
      2,
    );
  const docs = tilt([
    at(part(sheet(0.44, 0.58, 0.0001), "blue"), -0.055, 0.012, -0.06, 0, 0, 0.16),
    at(part(sheet(0.44, 0.58, 0.0001), "sand"), -0.02, 0.006, -0.025, 0, 0, 0.07),
    part(sheet(0.44, 0.58, 0.12).translate(0.02, -0.005, 0.01), "pearl"),
    part(
      ext(
        poly([
          [0.12, 0.285],
          [0.12, 0.165],
          [0.24, 0.165],
        ]),
        0.014,
        0.005,
        2,
      ).translate(0, 0, 0.026),
      "sage",
    ),
    line("brand", 0.18, -0.07, 0.13, 0.034, 0.034),
    ...[0.33, 0.33, 0.26, 0.33, 0.2].map((w, i) =>
      line("ink", w, 0.005 - (0.33 - w) / 2, 0.055 - i * 0.066, 0.031, 0.018),
    ),
    part(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          [
            [-0.155, 0.2, 0.05],
            [-0.155, 0.33, 0.04],
            [-0.125, 0.355, 0.035],
            [-0.095, 0.33, 0.04],
            [-0.095, 0.17, 0.055],
            [-0.118, 0.15, 0.055],
            [-0.14, 0.17, 0.055],
            [-0.14, 0.3, 0.045],
          ].map((p) => V(...p)),
        ),
        60,
        0.0075,
        8,
      ),
      "gold",
    ),
  ]);
  /* dashboard */
  const dash = [
    part(box(0.72, 0.52, 0.05, 0.03, 4), "ink"),
    part(box(0.66, 0.46, 0.02, 0.01, 3).translate(0, 0, 0.022), "pearl"),
    part(
      new THREE.TorusGeometry(0.066, 0.02, 10, 40, TAU * 0.7)
        .rotateZ(PI / 2)
        .translate(-0.215, 0.115, 0.042),
      "brand",
    ),
    part(
      new THREE.TorusGeometry(0.066, 0.02, 10, 20, TAU * 0.24)
        .rotateZ(PI / 2 + TAU * 0.73)
        .translate(-0.215, 0.115, 0.042),
      "blue",
    ),
  ];
  [0.1, 0.17, 0.13, 0.24, 0.31].forEach((h, i) =>
    dash.push(
      part(
        box(0.066, h, 0.045, 0.012, 3).translate(-0.03 + i * 0.085, -0.195 + h / 2, 0.042),
        ["sage", "blue", "sage", "blue", "brand"][i],
      ),
    ),
  );
  [
    [0.1, 0.17],
    [0.13, 0.12],
    [0.09, 0.07],
  ].forEach(([w], i) =>
    dash.push(line(i ? "sand" : "ink", w, -0.27 + w / 2, -0.045 - i * 0.055, 0.036, 0.022)),
  );
  const pts = [
    [-0.03, 0.0],
    [0.055, 0.07],
    [0.14, 0.05],
    [0.225, 0.14],
    [0.31, 0.19],
  ].map(([x, y]) => V(x, y, 0.082));
  dash.push(
    part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.0075, 8), "gold"),
    ...pts.map((p) => part(ball(0.016, 14, 10).translate(p.x, p.y, p.z), "gold")),
  );
  return [mail, tilt(cal), tilt(data, 0.36, 0), chat, docs, tilt(dash)].map((l) =>
    build([...l, ...dial()]),
  );
})();
const appPos = (j) => {
  const a = (TAU * j) / 6 + PI / 6;
  return V(cos(a) * 1.72, sin(a) * 1.72, 0.14 * sin(a * 2 + 1));
};

export { appGeos, appPos };
