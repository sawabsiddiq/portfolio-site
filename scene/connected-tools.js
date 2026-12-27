// Your tools should work as one: logos on slow orbits.
import * as THREE from "three";
import { live } from "./live";
import { LOGOS, drawMark, logosReady } from "./logos";
import {
  C,
  lite,
  TAU,
  V,
  floor,
  PAL,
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

/* the rings: how many tiles, and how far out */
const ORB = lite
    ? [[innerHeight < 700 ? 6 : 7, 1.36]]
    : [
        [8, 0.93],
        [13, 1.6],
        [19, 2.26],
      ],
  WIDE = lite ? 1.47 : 1, // on phones the ring is wider than it is tall
  HOLD = lite ? 5.2 : 9, // seconds before a tile turns over to the next tool
  SL = ORB.reduce((a, b) => a + b[0], 0),
  CARD = lite ? (innerHeight < 700 ? 1.08 : 0.95) : 0.47,
  THIN = 0.6; // flatter than the links of the chain, so a logo sits in the middle of its tile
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
      logo: 0,
      flip: 0,
      turn: 0,
      up: 0,
    });
});
slots.sort((a, b) => a.a - b.a);
/* every place has a few tools of its own, and they take turns */
slots.forEach((o, i) => {
  o.deck = LOGOS.map((_, l) => l).slice(
    floor((i * LOGOS.length) / SL),
    floor(((i + 1) * LOGOS.length) / SL),
  );
  o.logo = o.deck[0];
});
const cards = instanced(chain.plain(CARD * 1.06), SL);
cards.material = chain.satin;
root.add(cards);
cards.geometry.computeBoundingBox();
const FRONT = cards.geometry.boundingBox.max.z * THIN + 0.006; // just clear of the tile's front, at any size
document.getElementById("tools").innerHTML = LOGOS.map((l) => `<li>${l[0]}</li>`).join("");
/* all logos on one sheet */
const faces = (() => {
  const CELL = lite ? 192 : 224,
    A = 9,
    sheet = canvasTexture(CELL * A, CELL * 8, (g) => {
      LOGOS.forEach(([name], i) => {
        g.save();
        g.translate((i % A) * CELL, floor(i / A) * CELL);
        drawMark(g, name, CELL);
        g.restore();
      });
    });
  logosReady.then(() => {
    sheet.paint();
    sheet.needsUpdate = true;
    live.dirty = 3;
  });
  sheet.anisotropy = 8;
  sheet.generateMipmaps = true;
  const g = new THREE.PlaneGeometry(CARD * 0.985, CARD * 0.985);
  const cell = new THREE.InstancedBufferAttribute(new Float32Array(SL), 1);
  cell.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute("iCell", cell);
  const m = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uMap: { value: sheet } },
    vertexShader:
      "attribute float iCell; varying vec2 vU; void main(){ vU=(vec2(mod(iCell,9.),7.-floor(iCell/9.))+uv)/vec2(9.,8.); gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }",
    fragmentShader:
      "uniform sampler2D uMap; varying vec2 vU; void main(){ vec4 c=texture2D(uMap,vU); if(c.a<.02) discard; gl_FragColor=c;\n#include <colorspace_fragment>\n}",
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
  const THREAD = C(PAL.gold),
    pos = [],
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
    const c = THREAD,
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
  const o = new THREE.Mesh(g, m),
    ring = new THREE.Group();
  o.frustumCulled = false;
  o.renderOrder = 1;
  ring.scale.x = WIDE;
  root.add(ring.add(o));
  return o;
})();
live.picked = -1;
const turnOf = (t) => -t * 0.026;
/* where every tool is right now; a tile keeps its face until it has turned edge-on, and comes round with the next one */
let last9 = -9;
function orbits(t) {
  const w = turnOf(t),
    fresh = abs(t - last9) > 0.5; // nobody was looking: no need to turn
  last9 = t;
  slots.forEach((o, i) => {
    const a = o.a + w,
      due = o.deck[calm ? 0 : floor(t / HOLD + hash(i * 1.7)) % o.deck.length];
    if (fresh) {
      o.logo = due;
      o.flip = 0;
    } else if (o.flip || (due !== o.logo && live.picked != i && o.up < 0.02)) {
      o.flip = min(1, o.flip + live.step / 0.7);
      if (o.flip >= 0.5) o.logo = due;
      if (o.flip >= 1) o.flip = 0;
    }
    o.turn = (smooth(o.flip) - (o.flip >= 0.5 ? 1 : 0)) * PI;
    o.up += ((live.picked == i ? 1 : 0) - o.up) * min(1, live.step * 7 + (calm ? 1 : 0));
    o.b.set(cos(a) * o.r * WIDE, sin(a) * o.r, o.z + 0.03 * sin(t * 0.6 + i));
    o.v9 = [o.b.x * 0.72, o.b.y * 0.72];
    o.free = 1 - o.up;
    o.s = 1 + o.up * (lite ? 0.15 : 0.6);
  });
  solve(slots, SL, { K: 17, C: 4.2, hit: 0.01, lim: 0.34, sweep: 0.14 });
  slots.forEach((o) => {
    o.p.copy(o.out).lerp(live.v1.set(o.v9[0], o.v9[1], 1.3), o.up);
  });
}

export { ORB, SL, CARD, THIN, FRONT, slots, cards, faces, webLines, turnOf, orbits };
