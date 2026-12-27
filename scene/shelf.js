// The smaller projects: seven small objects on a round table that turns as the list is read.
import * as THREE from "three";
import { live } from "./live";
import { V, PI, TAU, abs, calm, cos, exp, floor, max, mix, sin, smooth } from "./helpers";
import { STUDIO, add, ball, box, build, cyl, ext, part, poly, roundRect, torus } from "./material";
import { inSteps } from "./steps";
import { P, root } from "./sculpture";
import { HANDS, acts, carry, xf } from "./projects";

const SHELF = 7,
  FLOOR13 = -0.98,
  RING13 = 1.22,
  /* where each object stands now; the logos of the next section leave from here */
  stands = [...Array(SHELF)].map(() => V());
HANDS[13] = 10;
/* which arm of the assistant sets each object down: the one on its own side, so nothing crosses in front of the pearl */
const ARM13 = [4, 8, 7, 6, 0, 2, 3];
{
  const g = new THREE.Group(),
    li = [...document.querySelectorAll("#small li")],
    things = [];
  root.add(g);
  const line = (w, x, y, z, f = "groove") =>
      part(box(w, 0.034, 0.016, 0.007, 2).translate(x, y, z), f),
    sheet = (w, h, r, f, x = 0, y = 0, z = 0, d = 0.03) =>
      part(ext(roundRect(w, h, r), d, 0.01, 3, 10).translate(x, y, z), f),
    foot = (f = "linen") =>
      part(new THREE.CylinderGeometry(0.21, 0.23, 0.05, 36).translate(0, 0.025, 0), f),
    disc = (r, x, y, z, f, d = 0.04) => part(cyl(r, d, 28).translate(x, y, z), f),
    tick = (x, y, z, s) =>
      part(
        ext(
          poly([
            [-0.5, 0.02],
            [-0.36, 0.16],
            [-0.14, -0.06],
            [0.36, 0.44],
            [0.5, 0.3],
            [-0.14, -0.34],
          ]).clone(),
          0.12,
          0.02,
          1,
        )
          .scale(s, s, s)
          .translate(x, y, z),
        "linen",
      );
  const lists = [
    /* a dashboard */
    () => [
      foot(),
      part(box(0.07, 0.16, 0.05, 0.015).translate(0, 0.1, 0), "stepB"),
      sheet(0.72, 0.48, 0.06, "linen", 0, 0.4, -0.02),
      ...[
        ["plate", 0.14],
        ["stepC", 0.24],
        ["board", 0.19],
        ["stepE", 0.3],
      ].map(([f, h], i) =>
        part(box(0.09, h, 0.05, 0.018).translate(-0.23 + i * 0.13, 0.22 + h / 2, 0.035), f),
      ),
      disc(0.045, 0.27, 0.54, 0.03, "plate", 0.03),
    ],
    /* a first notice: a form with a message on it */
    () => [
      foot(),
      sheet(0.5, 0.64, 0.05, "wood", 0, 0.37, -0.04),
      sheet(0.42, 0.52, 0.03, "linen", 0, 0.35, 0.0, 0.012),
      part(box(0.2, 0.07, 0.06, 0.02).translate(0, 0.66, 0.02), "stepC"),
      line(0.26, -0.03, 0.5, 0.03, "ink"),
      line(0.28, -0.02, 0.42, 0.03),
      line(0.2, -0.06, 0.34, 0.03),
      sheet(0.32, 0.22, 0.09, "sage", 0.17, 0.2, 0.05, 0.04),
      ...[-1, 0, 1].map((k) => disc(0.022, 0.17 + k * 0.075, 0.2, 0.11, "linen", 0.02)),
    ],
    /* an approved invoice */
    () => [
      foot(),
      sheet(0.5, 0.66, 0.04, "linen", 0, 0.38, -0.02),
      part(box(0.42, 0.1, 0.02, 0.008).translate(0, 0.61, 0.025), "stepC"),
      line(0.2, -0.1, 0.5, 0.025),
      line(0.09, 0.15, 0.5, 0.025),
      line(0.2, -0.1, 0.42, 0.025),
      line(0.09, 0.15, 0.42, 0.025),
      line(0.24, -0.08, 0.31, 0.025, "ink"),
      disc(0.13, 0.19, 0.18, 0.05, "sage", 0.05),
      tick(0.19, 0.17, 0.07, 0.15),
    ],
    /* people found and lined up */
    () => {
      const card = (x, y, z, f) => [
        sheet(0.4, 0.5, 0.06, "linen", x, y, z),
        disc(0.075, x, y + 0.1, z + 0.045, f),
        part(
          ext(
            (() => {
              const s = new THREE.Shape();
              s.absarc(0, 0, 0.13, 0, PI);
              s.closePath();
              return s;
            })(),
            0.022,
            0.008,
            2,
            12,
          ).translate(x, y - 0.09, z + 0.03),
          f,
        ),
        line(0.22, x, y - 0.17, z + 0.03),
      ];
      return [
        foot(),
        ...card(-0.14, 0.42, -0.12, "stepC"),
        ...card(0.0, 0.36, -0.02, "stepE"),
        ...card(0.14, 0.3, 0.08, "plate"),
      ];
    },
    /* a telephone receiver */
    () => {
      const arc = new THREE.TorusGeometry(0.27, 0.055, 14, 40, PI * 0.86);
      arc.rotateZ(PI * 0.07).translate(0, 0.33, 0);
      const cup = (e) =>
        new THREE.CylinderGeometry(0.115, 0.135, 0.11, 28)
          .rotateZ(e * 0.24)
          .translate(e * 0.27, 0.28, 0);
      return [
        foot("stepB"),
        part(box(0.62, 0.12, 0.34, 0.055, 4).translate(0, 0.1, 0), "linen"),
        part(arc, "plate"),
        part(cup(1), "plate"),
        part(cup(-1), "plate"),
        ...[-1, 0, 1].map((k) => part(ball(0.03, 12, 10).translate(k * 0.1, 0.1, 0.17), "sage")),
      ];
    },
    /* two gears */
    () => {
      const gear = (r, n, x, y, z, f, turn = 0) => {
        const s = new THREE.Shape(),
          at = (a, q) => [cos(a) * q, sin(a) * q];
        for (let i = 0; i < n; i++)
          for (const [o, q] of [
            [-0.3, 0.8],
            [-0.17, 1],
            [0.17, 1],
            [0.3, 0.8],
          ]) {
            const p = at(((i + o) * TAU) / n + turn, r * q);
            s[i || o > -0.3 ? "lineTo" : "moveTo"](...p);
          }
        s.closePath();
        const hole = new THREE.Path();
        hole.absarc(0, 0, r * 0.34, 0, TAU, true);
        s.holes.push(hole);
        return part(ext(s, 0.08, 0.016, 2, 16).translate(x, y, z), f);
      };
      return [
        foot(),
        gear(0.3, 10, -0.07, 0.35, -0.05, "stepC"),
        gear(0.17, 8, 0.27, 0.58, -0.03, "sage", 0.2),
        part(torus(0.12, 0.018, 28, 8).translate(-0.07, 0.35, 0.05), "linen"),
      ];
    },
    /* a letter and its table */
    () => [
      foot(),
      sheet(0.5, 0.5, 0.04, "linen", 0.05, 0.45, -0.08),
      part(box(0.42, 0.08, 0.02, 0.008).translate(0.05, 0.63, -0.035), "sage"),
      ...[0, 1, 2].flatMap((r) =>
        [0, 1, 2].map((c) =>
          part(
            box(0.115, 0.055, 0.016, 0.006).translate(-0.09 + c * 0.14, 0.54 - r * 0.085, -0.035),
            c ? "mist" : "stepB",
          ),
        ),
      ),
      sheet(0.52, 0.34, 0.04, "stepE", -0.03, 0.23, 0.04),
      part(
        ext(
          poly([
            [-0.24, 0.155],
            [0.24, 0.155],
            [0, -0.05],
          ]),
          0.018,
          0.008,
          2,
        ).translate(-0.03, 0.23, 0.085),
        "blush",
      ),
      disc(0.04, -0.03, 0.2, 0.115, "plate", 0.02),
    ],
  ];
  let seat, table;
  const make = inSteps(g, [
    () => {
      table = add(
        build([
          part(new THREE.CylinderGeometry(1.6, 1.6, 0.05, 96).translate(0, -0.035, 0), "linen"),
          part(
            torus(1.6, 0.03, 120, 10)
              .rotateX(PI / 2)
              .translate(0, -0.03, 0),
            "stepB",
          ),
        ]),
        STUDIO,
        g,
      );
      table.position.y = FLOOR13;
    },
    () => {
      /* the pearl's seat keeps the rim and colours of the machine it just left */
      seat = add(
        build([
          part(new THREE.CylinderGeometry(0.3, 0.4, 0.42, 48).translate(0, 0.21, 0), "stepB"),
          part(
            torus(0.31, 0.035, 60, 10)
              .rotateX(PI / 2)
              .translate(0, 0.42, 0),
            "plate",
          ),
        ]),
        STUDIO,
        g,
      );
      seat.position.y = FLOOR13;
    },
    ...lists.map((l) => () => things.push(add(build(l()), STUDIO, g))),
  ]);
  let read = 0,
    mark = -1;
  acts[13] = {
    g,
    update(t, on) {
      make();
      const { n, f } = xf,
        goal = calm ? 0 : live.reading(13);
      read += (goal - read) * (calm ? 1 : 1 - exp(-live.step * 14));
      const x = read * (SHELF - 1),
        j = floor(x),
        now = j + smooth(x - j),
        flat = smooth(on);
      table.visible = seat.visible = on > 0.004;
      table.scale.setScalar(mix(0.9, 1, flat));
      seat.scale.set(1, max(0.001, flat), 1);
      things.forEach((o, i) => {
        const a = ((i - now) * TAU) / SHELF + 0.06 * sin(t * 0.35),
          near = smooth(max(0, 1 - abs(i - now)));
        P.set(sin(a) * RING13, FLOOR13 + 0.02 + 0.05 * near, cos(a) * RING13 * (1 - 0.06 * near));
        stands[i].copy(P).setY(P.y + 0.3);
        const s = carry(13, ARM13[i]) * mix(0.84, 1.16, near);
        o.visible = s > 0.004;
        o.position.copy(P);
        /* turned towards the reader, so none is ever seen from behind */
        o.rotation.y = 0.5 * sin(a) + 0.12 * near * sin(t * 0.8);
        o.scale.setScalar(max(0.001, s));
      });
      const k = calm || (f > 0 && n != 13) ? -1 : Math.round(x);
      if (k != mark) {
        mark = k;
        li.forEach((q, i) => q.classList.toggle("on", i == k));
      }
    },
  };
}

export { stands, FLOOR13 };
