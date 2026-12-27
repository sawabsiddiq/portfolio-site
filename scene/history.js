// Where I've worked: two blocks, one for each job. The sphere goes from the newer one to the older one, then the results stack up.
import * as THREE from "three";
import { live } from "./live";
import { C, PAL, calm, clamp, exp, max, mix, smooth } from "./helpers";
import { canvasTexture } from "./studio";
import { add, box, build, part, STUDIO } from "./material";
import { root } from "./sculpture";
import { acts, xf } from "./projects";
import { inSteps } from "./steps";

const FLOOR = -0.98,
  WIDE = 1.28,
  BLOCKS12 = [
    { year: "2021", x: -0.68, h: 0.6, finish: "stepC" },
    { year: "2025", x: 0.68, h: 1.12, finish: "plate" },
  ],
  BALL12 = 0.44,
  /* where the sphere stands: x, y and which way it looks */
  STEP12 = { floor: FLOOR, x: 0, y: 0, yaw: 0 };
{
  const g = new THREE.Group(),
    lines = [...document.querySelectorAll("#experience [data-read]")],
    BEATS = max(2, lines.length);
  root.add(g);
  let base;
  const blocks = [],
    plates12 = [];
  const make = inSteps(g, [
    () => {
      base = add(build([part(box(3.1, 0.07, 1.36, 0.034, 6), "linen")]), STUDIO, g);
      base.position.y = FLOOR - 0.035;
    },
    ...BLOCKS12.map(({ year, x, h, finish }, i) => () => {
      const b = new THREE.Group();
      b.position.set(x, FLOOR, 0);
      g.add(b);
      add(build([part(box(WIDE, h, 0.98, 0.1, 8).translate(0, h / 2, 0), finish)]), STUDIO, b);
      const label = new THREE.Mesh(
        new THREE.PlaneGeometry(0.88, 0.33),
        new THREE.MeshBasicMaterial({
          transparent: true,
          depthWrite: false,
          toneMapped: false,
          color: C("#fff"),
        }),
      );
      label.position.set(0, h / 2, 0.492);
      b.add(label);
      b.label = label;
      const write = () => {
        label.material.map?.dispose();
        label.material.map = canvasTexture(512, 192, (c, w, k) => {
          c.fillStyle = PAL.ink;
          c.font = "800 168px Nunito, sans-serif";
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.fillText(year, w / 2, k / 2 + 8);
        });
        label.material.needsUpdate = true;
      };
      write();
      document.fonts?.load("800 40px Nunito").then(write, () => {});
      blocks[i] = b;
    }),
    /* one plate for every result */
    ...["stepC", "stepE", "board", "linen", "stepC", "sage"]
      .slice(0, BEATS - 2)
      .map(
        (f) => () =>
          plates12.push(add(build([part(box(0.94, 0.082, 0.72, 0.036, 4), f)]), STUDIO, g)),
      ),
  ]);
  let read = 0,
    mark = -1;
  acts[12] = {
    g,
    /* its blocks come apart into the pieces of the next section */
    stay: true,
    lead() {
      read += ((calm ? 1 : live.reading(12)) - read) * (calm ? 1 : 1 - exp(-live.step * 14));
      const u = clamp((read * (BEATS - 1)) / 1.1),
        [a, b] = BLOCKS12;
      /* across first and only then down, so it never cuts through the taller block */
      STEP12.x = mix(b.x, a.x, smooth(u / 0.72));
      STEP12.y = mix(b.h, a.h, smooth((u - 0.5) / 0.5)) + FLOOR + BALL12 - 0.02;
      STEP12.yaw = mix(-0.3, 0.42, smooth(u));
    },
    update(t, on) {
      make();
      const { n, m, f } = xf,
        x = read * (BEATS - 1),
        apart = n == 12 && m == 14 && f > 0;
      base.visible = on > 0.004;
      base.scale.setScalar(0.97 + 0.03 * smooth(on));
      blocks.forEach((b, i) => {
        const z = apart
          ? 1 - smooth((f - 0.12) / 0.34)
          : n != 12 && f > 0
            ? smooth((f - (n == 3 ? 0.3 : 0.48) - 0.08 * i) / 0.34)
            : smooth(on * 1.4 - 0.4 * i);
        b.visible = z > 0.004;
        /* after the conversation, each block grows where a chair stood */
        b.position.x =
          BLOCKS12[i].x + (n == 3 ? (i ? 0.45 : -0.45) * (1 - smooth((f - 0.36) / 0.4)) : 0);
        b.scale.set(1, max(0.001, z), 1);
        b.label.material.opacity = apart ? 1 - smooth(f / 0.1) : 1;
      });
      plates12.forEach((o, i) => {
        const e = smooth((x - 1.35 - i) / 0.65),
          z = e * (n == 12 && f > 0 ? 1 - smooth(f / 0.2) : on);
        o.visible = z > 0.004;
        o.scale.setScalar(max(0.001, smooth(z * 2)));
        o.position.set(
          BLOCKS12[1].x,
          FLOOR + BLOCKS12[1].h + 0.041 + i * 0.084 + 0.22 * (1 - e),
          0,
        );
        o.rotation.y = 0.05 * (i % 2 ? 1 : -1) * (1 + (i % 3));
      });
      const k = calm || (f > 0 && n != 12) ? -1 : Math.round(x);
      if (k != mark) {
        mark = k;
        lines.forEach((q, i) => q.classList.toggle("on", i == k));
      }
    },
  };
}

export { STEP12, BLOCKS12, BALL12 };
