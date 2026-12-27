// Old systems: a form in a browser window and the extension that fills it in.
import * as THREE from "three";
import { lite, floor, V, C, PI, tok, fract, max, smooth, hash, sin } from "./helpers";
import { part, box, ext, roundRect, cyl, add, build, STUDIO, poly } from "./material";
import { TW, TH } from "./tiles";
import { LOGOS } from "./logos";
import { faces } from "./connected-tools";
import { N, root, instanced, Q, Z, P, M, S } from "./sculpture";

/* eight: a tired old form in a browser window, and the extension that fills it in */
const WW = 3.1,
  WH = 2.16,
  ICON = 0.135,
  win8 = [],
  NCOL = lite ? 6 : 8;
{
  const nr = Math.ceil(N / NCOL),
    GX = lite ? 11 : 11,
    GY = lite ? 2 : 6,
    cells = [];
  for (let i = 0; i < N; i++) {
    const r = floor(i / NCOL),
      last = r == nr - 1,
      inRow = last ? N - NCOL * (nr - 1) : NCOL,
      c = i % NCOL,
      w = WW / inRow,
      h = WH / nr,
      x = (c + 0.5) * w - WW / 2,
      y = WH / 2 - (r + 0.5) * h,
      k = r / (nr - 1);
    cells.push({
      p: V(x * 0.95, y * 0.95, -0.035),
      sx: (w * 0.95) / TW,
      sy: (h * 0.95) / TH,
      d: k * 0.5 + (c / inRow) * 0.5,
      b: floor((c / inRow) * GX) + GX * floor(k * 0.999 * GY),
      c: C(
        r < nr * 0.075
          ? "#e6dac9"
          : r < nr * 0.17
            ? "#f1e9dd"
            : (r + c) % 7 == 0
              ? "#f0e8dc"
              : "#faf6ef",
      ),
    });
  }
  cells.sort((a, b) => a.b - b.b);
  win8.push(...cells);
}
const oldForm = (() => {
  const g = new THREE.Group();
  root.add(g);
  const L = -WW / 2,
    T = WH / 2,
    fields = [],
    fix = [];
  fix.push(
    part(
      ext(roundRect(WW + 0.07, WH + 0.07, 0.15), 0.07, 0.014, 5, 20).translate(0, 0, -0.085),
      "goldSatin",
    ),
    part(ext(roundRect(WW, WH, 0.115), 0.02, 0.006, 4, 20).translate(0, 0, -0.006), "pearl"),
  );
  const slabR = (f, w, h, x, y, rr, z = 0.02, d = 0.012) =>
    part(ext(roundRect(w, h, rr), d, 0.004, 2, 12).translate(x, y, z), f);
  fix.push(slabR("back", WW - 0.12, 0.22, 0, T - 0.17, 0.08));
  ["deep", "azure", "sage"].forEach((q, i) =>
    fix.push(part(cyl(0.034, 0.02, 24).translate(L + 0.18 + i * 0.105, T - 0.17, 0.045), q)),
  );
  fix.push(
    slabR("linen", 1.75, 0.13, -0.02, T - 0.17, 0.065, 0.034),
    slabR("groove", 0.62, 0.026, -0.5, T - 0.17, 0.013, 0.05, 0.006),
  );
  /* eight tools stay in the window as small icons: at the start of the menu's items and of the table's rows */
  const icons = [
    ...[0, 1, 2, 3, 4].map((i) => ({ x: L + 0.145, y: T - 0.48 - i * 0.23 })),
    ...[0, 1, 2].map((q) => ({ x: L + 0.645, y: T - 1.475 - q * 0.18 })),
  ];
  icons.forEach(({ x, y }) =>
    fix.push(
      part(ext(roundRect(ICON, ICON, 0.035), 0.01, 0.004, 2, 8).translate(x, y, 0.042), "linen"),
    ),
  );
  /* the side menu: five items, one of them open */
  fix.push(slabR("back", 0.52, WH - 0.42, L + 0.32, -0.15, 0.07));
  for (let i = 0; i < 5; i++)
    fix.push(
      ...(i == 1 ? [slabR("linen", 0.44, 0.15, L + 0.32, T - 0.48 - i * 0.23, 0.045, 0.034)] : []),
      slabR(
        i == 1 ? "ink" : "groove",
        [0.26, 0.3, 0.22, 0.28, 0.24][i],
        0.032,
        L + 0.24 + [0.26, 0.3, 0.22, 0.28, 0.24][i] / 2,
        T - 0.48 - i * 0.23,
        0.016,
        0.05,
        0.006,
      ),
    );
  fix.push(slabR("ink", 0.7, 0.042, L + 1.07, T - 0.44, 0.021, 0.024, 0.008));
  /* two columns of three fields, then a table of three by three */
  for (let c = 0; c < 2; c++)
    for (let q = 0; q < 3; q++) {
      const x = L + 0.72 + c * 1.16,
        y = T - 0.65 - q * 0.2;
      fix.push(
        slabR(
          "groove",
          [0.24, 0.3, 0.26][(q + c) % 3],
          0.03,
          x + [0.24, 0.3, 0.26][(q + c) % 3] / 2,
          y,
          0.015,
          0.024,
          0.008,
        ),
      );
      fields.push({
        x: x + 0.38,
        y,
        w: 0.7,
        h: 0.135,
        v: [0.5, 0.38, 0.56][(q + c) % 3],
        col: c ? 1 : 0,
      });
    }
  fix.push(slabR("sage", 2.24, 0.13, L + 1.84, T - 1.29, 0.045));
  for (let i = 0; i < 3; i++)
    fix.push(slabR("linen", 0.3, 0.03, L + 0.96 + i * 0.76, T - 1.29, 0.015, 0.036, 0.006));
  for (let q = 0; q < 3; q++)
    for (let i = 0; i < 3; i++)
      fields.push({
        x: L + 0.72 + i * 0.76,
        y: T - 1.475 - q * 0.18,
        w: 0.72,
        h: 0.135,
        v: [0.5, 0.36, 0.56][(q + i) % 3],
        col: i,
        row: q,
      });
  add(build(fix), STUDIO, g);
  const slab = instanced(build([part(box(1, 1, 1, 0.02, 1), "tint")]), fields.length * 2);
  slab.castShadow = false;
  g.add(slab);
  const face = new THREE.PlaneGeometry(1, 1),
    cell = new THREE.InstancedBufferAttribute(new Float32Array(icons.length), 1),
    marks = new THREE.InstancedMesh(face, faces.material, icons.length);
  face.setAttribute("iCell", cell);
  marks.frustumCulled = false;
  marks.renderOrder = 4;
  g.add(marks);
  g.icons = icons;
  icons.forEach((q, k) => {
    q.z = 0.062; // the front of its small plate
    q.logo = (k * 9 + 2) % LOGOS.length;
    q.on = 1;
  });
  /* the extension: a small block with a tab, pushed into the toolbar */
  const sh = new THREE.Shape();
  sh.moveTo(-0.075, -0.075);
  sh.lineTo(0.075, -0.075);
  sh.lineTo(0.075, -0.03);
  sh.absarc(0.087, 0, 0.032, -PI / 2, PI / 2);
  sh.lineTo(0.075, 0.075);
  sh.lineTo(0.03, 0.075);
  sh.absarc(0, 0.087, 0.032, 0, PI);
  sh.lineTo(-0.075, 0.075);
  sh.closePath();
  const plug = add(build([part(ext(sh, 0.035, 0.01), "brand")]), STUDIO, g);
  const ar = poly([
      [0, 0],
      [0.052, -0.17],
      [0.084, -0.105],
      [0.155, -0.105],
    ]),
    big = poly([
      [-0.02, 0.036],
      [0.046, -0.225],
      [0.098, -0.13],
      [0.215, -0.13],
    ]);
  const cursor = add(
    build([
      part(ext(big, 0.016, 0.004), "pearl"),
      part(ext(ar, 0.022, 0.004).translate(0, 0, 0.012), "ink"),
    ]),
    STUDIO,
    g,
  );
  /* the cursor's way: along every field, line by line, and home again, as one closed curve */
  const way = [];
  for (let q = 0; q < 3; q++) for (const c of q % 2 ? [1, 0] : [0, 1]) way.push(c * 3 + q);
  for (let q = 0; q < 3; q++)
    for (const i of q % 2 ? [2, 1, 0] : [0, 1, 2]) way.push(6 + q * 3 + i);
  const pts = way.map((i) => V(fields[i].x + fields[i].w * 0.5, fields[i].y - 0.01, 0.12));
  pts.push(V(L + 2.95, -0.9, 0.22), V(L + 3.0, 0.1, 0.28), V(L + 2.2, T - 0.5, 0.2));
  const curve = new THREE.CatmullRomCurve3(pts, true, "centripetal"),
    M8 = 600,
    all = curve.getSpacedPoints(M8);
  way.forEach((i, k) => {
    let b = 0,
      bd = 9;
    all.forEach((q, n) => {
      const d = q.distanceTo(pts[k]);
      if (d < bd - 1e-6) {
        bd = d;
        b = n;
      }
    });
    fields[i].at = b / M8;
  });
  const COL = ["sage", "butter", "coral", "rose"].map(tok).map(C),
    G0 = C("#efe6d8"),
    at0 = V();
  g.visible = false;
  /* on: how far the cursor and the extension are in; from: where the extension comes from */
  g.update = (t, on, from) => {
    icons.forEach((q, k) => {
      cell.array[k] = q.logo;
      marks.setMatrixAt(
        k,
        M.compose(P.set(q.x, q.y, q.z), Q.identity(), S.setScalar(q.on ? ICON * 1.12 : 1e-4)),
      );
    });
    marks.instanceMatrix.needsUpdate = cell.needsUpdate = true;
    const u = fract(t * 0.052 + 0.62);
    curve.getPointAt(u, at0);
    cursor.position.copy(at0);
    cursor.scale.setScalar(max(0.001, on));
    const A = slab.tint.array;
    fields.forEach((o, i) => {
      const age = fract(u - o.at),
        full = smooth(age * 22) * (1 - smooth((age - 0.9) / 0.08)),
        hot = smooth(age * 30) * (1 - smooth((age - 0.12) / 0.22)),
        off = o.row === undefined ? 0 : (1 - full) * (hash(i * 3.1) - 0.5);
      Q.setFromAxisAngle(Z, off * 0.09);
      P.set(o.x + o.w / 2 + off * 0.09, o.y + off * 0.02, 0.034);
      slab.setMatrixAt(i * 2, M.compose(P, Q, S.set(o.w, o.h, 0.022)));
      A.set([G0.r, G0.g, G0.b, 0], i * 8);
      const w = max(0.001, o.v * full);
      P.x += -o.w / 2 + 0.035 + w / 2;
      P.z = 0.05;
      slab.setMatrixAt(i * 2 + 1, M.compose(P, Q, S.set(w, o.h * 0.44, 0.02 + 0.02 * hot)));
      const c = COL[o.col];
      A.set([c.r, c.g, c.b, hot * 0.97], i * 8 + 4);
    });
    slab.instanceMatrix.needsUpdate = slab.tint.needsUpdate = true;
    /* the pearl hands it over: it comes out from behind it and clicks into the toolbar */
    const drop = from ? smooth(on * 1.4) : 1;
    plug.visible = drop > 0.01;
    plug.position.set(WW / 2 - 0.26, T - 0.175, 0.045);
    if (from) plug.position.lerp(at0.copy(from), 1 - drop);
    plug.position.z += 0.35 * sin(drop * PI);
    plug.rotation.z = (1 - drop) * -1.2;
    plug.scale.setScalar(0.8);
  };
  return g;
})();

export { WW, WH, ICON, win8, oldForm };
