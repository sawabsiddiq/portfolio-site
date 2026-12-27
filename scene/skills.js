// Skills: one piece for each, sorted into a stack for every group, with languages and certificates in front.
import * as THREE from "three";
import { live } from "./live";
import { C, PI, V, abs, calm, clamp, exp, floor, max, mix, sin, smooth } from "./helpers";
import { STUDIO, add, box, build, cyl, ext, part, roundRect } from "./material";
import { inSteps } from "./steps";
import { P, Q, S, instanced, root } from "./sculpture";
import { acts, done4, setI, xf } from "./projects";
import { BLOCKS12 } from "./history";

const FLOOR14 = -0.98,
  TOP14 = 0.56,
  GAP14 = 0.52;
{
  const g = new THREE.Group(),
    groups = [...document.querySelectorAll("#skills [data-read]")],
    counts = groups.map((q) => +q.dataset.read).filter((n) => n > 0),
    COLS = counts.length,
    BEATS = groups.length,
    ROW = 0.128,
    tones = ["#f4896b", "#f7cf6b", "#8dbf9a", "#f0a9b4", "#ead7bb", "#f5b98f"].map((c) => C(c)),
    colX = (k) => (k - (COLS - 1) / 2) * GAP14,
    pieces = [];
  root.add(g);
  counts.forEach((n, k) => {
    for (let i = 0; i < n; i++)
      pieces.push({
        k,
        row: floor(i / 2),
        x: colX(k) + (i % 2 ? 0.112 : i == n - 1 ? 0 : -0.112),
        y: FLOOR14 + ROW * (floor(i / 2) + 0.5),
        from: V(),
        late: 0,
      });
  });
  /* before they are sorted: mixed together in the two blocks of the section before */
  {
    const order = pieces.map((_, i) => i).sort((a, b) => ((a * 37) % 83) - ((b * 37) % 83)),
      first = Math.round((order.length * BLOCKS12[0].h) / (BLOCKS12[0].h + BLOCKS12[1].h));
    order.forEach((id, i) => {
      const b = BLOCKS12[i < first ? 0 : 1],
        j = i < first ? i : i - first,
        rows = Math.ceil((i < first ? first : order.length - first) / 5),
        r = floor(j / 5);
      pieces[id].from.set(b.x + ((j % 5) - 2) * 0.23, FLOOR14 + ((r + 0.5) / rows) * b.h, 0.36);
      pieces[id].late = 0.2 * (1 - (r + 0.5) / rows) + 0.004 * (j % 5);
    });
  }
  const Q0 = V();
  let base, bricks, words, papers;
  const make = inSteps(g, [
    () => {
      base = add(build([part(box(3.3, 0.07, 1.5, 0.034, 6), "linen")]), STUDIO, g);
      base.position.y = FLOOR14 - 0.035;
    },
    () => {
      bricks = instanced(build([part(box(0.212, 0.116, 0.36, 0.03, 3), "tint")]), pieces.length);
      g.add(bricks);
    },
    () => {
      const bubble = (() => {
        const s = new THREE.Shape(),
          w = 0.17,
          h = 0.11,
          r = 0.08;
        s.moveTo(-w + r, -h);
        s.lineTo(-w + r * 1.1, -h - 0.07);
        s.lineTo(-w + r * 2.2, -h);
        s.lineTo(w - r, -h);
        s.absarc(w - r, -h + r, r, -PI / 2, 0);
        s.absarc(w - r, h - r, r, 0, PI / 2);
        s.absarc(-w + r, h - r, r, PI / 2, PI);
        s.absarc(-w + r, -h + r, r, PI, PI * 1.5);
        return s;
      })();
      words = instanced(
        build([
          part(ext(bubble, 0.05, 0.014, 3, 10).translate(0, 0.2, 0), "tint"),
          part(box(0.2, 0.026, 0.014, 0.006).translate(0, 0.235, 0.068), "linen"),
          part(box(0.13, 0.026, 0.014, 0.006).translate(-0.035, 0.175, 0.068), "linen"),
        ]),
        4,
      );
      g.add(words);
    },
    () => {
      papers = instanced(
        build([
          part(ext(roundRect(0.34, 0.26, 0.03), 0.024, 0.008, 2, 8).translate(0, 0.17, 0), "linen"),
          part(box(0.2, 0.026, 0.014, 0.006).translate(-0.03, 0.235, 0.036), "ink"),
          part(box(0.14, 0.022, 0.014, 0.006).translate(-0.06, 0.185, 0.036), "groove"),
          part(box(0.036, 0.11, 0.012, 0.004).translate(0.085, 0.07, 0.036), "tint"),
          part(cyl(0.052, 0.03, 24).translate(0.085, 0.125, 0.045), "tint"),
        ]),
        4,
      );
      g.add(papers);
    },
  ]);
  let read = 0,
    mark = -1;
  /* the pearl floats along above the stack that is being read */
  const spotX = () => colX(clamp(read * (BEATS - 1), 0, COLS - 1));
  acts[14] = {
    g,
    /* its pieces are on the move for the whole way from the section before */
    stay: true,
    at: spotX,
    lead() {
      read += ((calm ? 0.4 : live.reading(14)) - read) * (calm ? 1 : 1 - exp(-live.step * 14));
    },
    update(t, on) {
      make();
      const { n, m, f } = xf,
        x = read * (BEATS - 1),
        sort = n == 12 && m == 14 && f > 0,
        leave = n == 14 && f > 0;
      base.visible = on > 0.004;
      base.scale.setScalar(mix(0.94, 1, smooth(on)));
      pieces.forEach((q, i) => {
        const near = calm ? 0 : smooth(max(0, 1 - abs(q.k - x)));
        P.set(q.x, q.y + 0.012 * q.row * near, 0.17 * near - 0.22);
        let s = 1;
        if (sort) {
          const u = clamp((f - 0.16 - q.late) / 0.44),
            e = smooth(u);
          P.lerpVectors(q.from, P, e);
          P.z += 0.45 * sin(e * PI);
          s = smooth(u * 7);
        } else if (leave && m == 5) {
          /* the stacks go to the table and turn into the people round it */
          const e = smooth((f - 0.06 - 0.018 * (9 - q.row)) / 0.4),
            to = acts[14].seats[floor((q.k * 4) / COLS)];
          Q0.set(
            to.x + 0.3 * (((i * 0.37) % 1) - 0.5),
            to.y - 0.3 + 0.5 * (((i * 0.61) % 1) - 0.5),
            to.z + 0.1,
          );
          P.lerp(Q0, e);
          P.y += 0.3 * sin(e * PI);
          s = mix(1, 0.7, e) * (1 - smooth((e - 0.9) / 0.1));
        } else if (leave) s = 1 - smooth((f - 0.05 - 0.028 * (9 - q.row)) / 0.2);
        else if (f > 0) s = smooth((f - 0.62 - 0.02 * q.row) / 0.16);
        Q.identity();
        S.setScalar(max(0.0001, s));
        setI(bricks, i, tones[q.k % tones.length]);
      });
      done4(bricks);
      [words, papers].forEach((o, w) => {
        for (let i = 0; i < 4; i++) {
          const up = calm ? 1 : smooth((x - (COLS - 0.75) - w - 0.16 * i) / 0.4),
            s = up * smooth(on);
          P.set(
            (w ? 0.28 : -1.4) + i * 0.375,
            FLOOR14 + 0.02 * sin(t * 1.1 + i + w * 2) * (w ? 0 : 1),
            w ? 0.52 : 0.5,
          );
          Q.identity();
          S.setScalar(max(0.0001, s));
          setI(o, i, tones[w ? (i % 2 ? 1 : 0) : i % 2 ? 3 : 2]);
        }
        done4(o);
      });
      const k = calm || (f > 0 && n != 14) ? -1 : Math.round(x);
      if (k != mark) {
        mark = k;
        groups.forEach((q, i) => q.classList.toggle("on", i == k));
      }
    },
  };
}

export { TOP14 };
