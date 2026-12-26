// Your tools should work as one: logos on slow orbits.
import * as THREE from "three";
import { live } from "./live";
import { LOGOS } from "./logos";
import {
  C,
  lite,
  TAU,
  V,
  floor,
  PAL,
  max,
  cos,
  sin,
  abs,
  PI,
  mix,
  hash,
  smooth,
  min,
  calm,
} from "./helpers";
import { canvasTexture } from "./studio";
import { mass, solve } from "./physics";
import { instanced, chain, root } from "./sculpture";

const KIND = ["#f6efe4", "#fbe9c4", "#fbdcd0", "#dcecdf", "#f9dce0", "#f3ebe0"].map(C),
  ORB = lite
    ? [
        [7, 0.98],
        [15, 1.62],
      ]
    : [
        [8, 0.96],
        [13, 1.44],
        [19, 1.94],
        [26, 2.42],
      ],
  SL = ORB.reduce((a, b) => a + b[0], 0),
  CARD = lite ? 0.42 : 0.325;
const slots = [];
ORB.forEach(([n, r], k) => {
  for (let i = 0; i < n; i++)
    slots.push({
      ...mass(CARD * 0.6),
      k,
      r,
      a: (((i + 0.5 * (k % 2) + 0.13 * k) / n) * TAU) % TAU,
      z: lite ? 0.1 - 0.25 * k : 0.35 - 0.26 * k,
      p: V(),
      s: 1,
      x: 1,
      logo: 0,
      up: 0,
    });
});
slots.sort((a, b) => a.a - b.a);
const cards = instanced(chain.plain(CARD * 1.06), SL);
cards.material = chain.satin;
root.add(cards);
document.getElementById("tools").innerHTML = LOGOS.map((l) => `<li>${l[0]}</li>`).join("");
/* all logos on one sheet, drawn from their own outlines, in their own colour; very pale ones in ink */
const faces = (() => {
  const CELL = lite ? 144 : 224,
    A = 9,
    sheet = canvasTexture(CELL * A, CELL * 8, (g) => {
      LOGOS.forEach(([name, , hex, d], i) => {
        g.save();
        g.translate((i % A) * CELL, floor(i / A) * CELL);
        const lum = hex
          ? 0.3 * parseInt(hex.slice(0, 2), 16) +
            0.59 * parseInt(hex.slice(2, 4), 16) +
            0.11 * parseInt(hex.slice(4), 16)
          : 0;
        g.fillStyle = hex && lum < 205 ? "#" + hex : PAL.ink;
        if (d) {
          const z = CELL * 0.62;
          g.translate((CELL - z) / 2, (CELL - z) / 2);
          g.scale(z / 24, z / 24);
          g.fill(new Path2D(d));
        } else {
          const w = name.length > 9 && name.includes(" ") ? name.split(" ") : [name];
          let z = CELL * 0.26;
          g.textAlign = "center";
          g.textBaseline = "middle";
          do {
            z -= 1;
            g.font = `700 ${z}px 'Schibsted Grotesk',system-ui,sans-serif`;
          } while (max(...w.map((x) => g.measureText(x).width)) > CELL * 0.84);
          w.forEach((x, k) =>
            g.fillText(x, CELL / 2, CELL / 2 + (k - (w.length - 1) / 2) * z * 1.1),
          );
        }
        g.restore();
      });
    });
  document.fonts?.load("700 40px 'Schibsted Grotesk'").then(() => {
    sheet.paint();
    sheet.needsUpdate = true;
    live.dirty = 3;
  });
  sheet.anisotropy = 8;
  sheet.generateMipmaps = true;
  const g = new THREE.PlaneGeometry(CARD * 0.985, CARD * 0.985);
  const cell = new THREE.InstancedBufferAttribute(new Float32Array(SL * 3), 3);
  cell.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute("iCell", cell);
  const m = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uMap: { value: sheet } },
    vertexShader:
      "attribute vec3 iCell; varying vec2 vU; varying float vF; void main(){ vU=(vec2(mod(iCell.x,9.),7.-floor(iCell.x/9.))+uv)/vec2(9.,8.); vF=iCell.y; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }",
    fragmentShader:
      "uniform sampler2D uMap; varying vec2 vU; varying float vF; void main(){ vec4 c=texture2D(uMap,vU); if(c.a<.02) discard; gl_FragColor=vec4(mix(c.rgb,vec3(1.),vF),c.a);\n#include <colorspace_fragment>\n}",
  });
  const o = new THREE.InstancedMesh(g, m, SL);
  o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  o.frustumCulled = false;
  o.renderOrder = 4;
  o.cell = cell;
  o.sheet = sheet;
  root.add(o);
  return o;
})();
/* fine strands: each tool reaches in to its nearest neighbour, the innermost ones to the jelly */
const webLines = (() => {
  const pos = [],
    side = [],
    run = [],
    cc = [],
    ix = [],
    SG = 14;
  slots.forEach((o, i) => {
    const A = V(cos(o.a) * o.r, sin(o.a) * o.r, o.z - 0.06);
    let B = V(cos(o.a) * 0.5, sin(o.a) * 0.5, 0.05),
      best = 9;
    if (o.k)
      slots.forEach((q) => {
        if (q.k == o.k - 1) {
          const d = abs(((q.a - o.a + PI * 3) % TAU) - PI);
          if (d < best) {
            best = d;
            B.set(cos(q.a) * q.r, sin(q.a) * q.r, q.z - 0.06);
          }
        }
      });
    const c = KIND[LOGOS[i % LOGOS.length][1]],
      sd = V(-(B.y - A.y), B.x - A.x, 0).normalize(),
      base = pos.length / 3;
    for (let k = 0; k <= SG; k++)
      for (const e of [-1, 1]) {
        const u = k / SG;
        pos.push(
          mix(A.x, B.x, u) + sd.x * 0.05 * sin(u * PI),
          mix(A.y, B.y, u) + sd.y * 0.05 * sin(u * PI),
          mix(A.z, B.z, u),
        );
        side.push(sd.x * e, sd.y * e, 0);
        run.push(u * A.distanceTo(B), hash(i * 2.3), e);
        cc.push(c.r, c.g, c.b);
        if (k < SG && e > 0) {
          const n = base + k * 2;
          ix.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
        }
      }
  });
  const g = new THREE.BufferGeometry();
  for (const [n, a] of [
    ["position", pos],
    ["aSide", side],
    ["aRun", run],
    ["aCol", cc],
  ])
    g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3));
  g.setIndex(ix);
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uShow: { value: 0 } },
    vertexShader:
      "attribute vec3 aSide,aRun,aCol; varying vec3 vR,vC; void main(){ vR=aRun; vC=aCol; gl_Position=projectionMatrix*modelViewMatrix*vec4(position+aSide*.009,1.); }",
    fragmentShader:
      "uniform float uTime,uShow; varying vec3 vR,vC; void main(){ float q=fract(vR.x*1.1-uTime*.16+vR.y), glow=smoothstep(.72,.9,q)*(1.-smoothstep(.9,1.,q)), x=1.-abs(vR.z), a=(smoothstep(0.,.9,x)*.6*smoothstep(0.,.6,x)+glow*smoothstep(0.,.5,x)*.75)*uShow; if(a<.004) discard; gl_FragColor=vec4(mix(vC,vec3(1.,.36,.1),glow*.5),a);\n#include <colorspace_fragment>\n}",
  });
  const o = new THREE.Mesh(g, m);
  o.frustumCulled = false;
  o.renderOrder = 1;
  root.add(o);
  return o;
})();
live.picked = -1;
const turnOf = (t) => -t * 0.026;
/* where every tool is right now; on phones a few at a time, turning over to the next */
function orbits(t) {
  const w = turnOf(t);
  slots.forEach((o, i) => {
    const a = o.a + w;
    let logo = i % LOGOS.length,
      x = 1;
    if (SL < LOGOS.length) {
      const sets = LOGOS.length / SL,
        u = t / 5.2 + hash(i * 1.7),
        n = floor(u),
        e = u - n;
      logo = (i * sets + (n % sets)) % LOGOS.length;
      if (live.picked == i) {
        logo = o.logo;
      } else x = smooth(min(e, 1 - e) * 14);
    }
    o.logo = logo;
    o.x = 1;
    const pop9 = x;
    o.up += ((live.picked == i ? 1 : 0) - o.up) * min(1, live.step * 7 + (calm ? 1 : 0));
    o.b.set(cos(a) * o.r, sin(a) * o.r, o.z + 0.03 * sin(t * 0.6 + i));
    o.v9 = [cos(a) * o.r * 0.72, sin(a) * o.r * 0.72];
    o.free = 1 - o.up;
    o.s = (1 + o.up * (lite ? 0.9 : 1.15)) * pop9;
  });
  solve(slots, SL, { K: 17, C: 4.2, hit: 0.01, lim: 0.34, sweep: 0.14 });
  slots.forEach((o) => {
    o.p.copy(o.out).lerp(live.v1.set(o.v9[0], o.v9[1], 1.3), o.up);
  });
}

export { KIND, ORB, SL, CARD, slots, cards, faces, webLines, turnOf, orbits };
