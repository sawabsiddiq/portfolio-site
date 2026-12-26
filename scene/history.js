// Where I've worked: two blocks, one for each job, with the sphere on the newer one.
import * as THREE from "three";
import { C, PAL, max, smooth } from "./helpers";
import { canvasTexture } from "./studio";
import { add, box, build, part, STUDIO } from "./material";
import { root } from "./sculpture";
import { acts } from "./projects";

const FLOOR = -0.98,
  WIDE = 1.28,
  JOBS12 = [
    { year: "2021", x: -0.68, h: 0.6, finish: "stepC" },
    { year: "2025", x: 0.68, h: 1.12, finish: "plate" },
  ],
  /* where the sphere stands */
  STEP12 = { x: JOBS12[1].x, y: FLOOR + JOBS12[1].h, floor: FLOOR };
{
  const g = new THREE.Group();
  root.add(g);
  add(build([part(box(3.1, 0.07, 1.36, 0.034, 6), "linen")]), STUDIO, g).position.y = FLOOR - 0.035;
  const blocks = JOBS12.map(({ year, x, h, finish }) => {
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
    return b;
  });
  acts[12] = {
    g,
    update(t, on) {
      g.scale.setScalar(0.97 + 0.03 * smooth(on));
      blocks.forEach((b, i) => {
        const z = max(0.001, smooth(on * 1.4 - 0.4 * i));
        b.scale.set(1, z, 1);
      });
    },
  };
}

export { STEP12 };
