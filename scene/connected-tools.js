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

/* two layouts: a few large tiles where the space is small or on a tall page, three full rings where there is room.
   The shape of the window decides, never the speed of the computer, and it can change at any time. */
const RINGS = [
    [8, 0.93],
    [13, 1.6],
    [19, 2.26],
  ],
  MOST = 40, // tiles in the fullest layout
  THIN = 0.6; // flatter than the links of the chain, so a logo sits in the middle of its tile
let WIDE = 1, // the ring of large tiles is wider than it is tall
  HOLD = 9, // seconds before a tile turns over to the next tool
  SL = 0, // tiles on show
  CARD = 0,
  GROW = 0.6, // how much the named tile grows
  PULL = 0.72, // how far the named tile comes in towards the middle
  GRID = 8, // how they line up when they become the old form
  FRONT = 0; // just clear of the tile's front, at any size
const slots = [];
function placeTiles(few, short) {
  const rings = few ? [[short ? 6 : 7, short ? 1.2 : 1.36]] : RINGS;
  WIDE = few ? (short ? 1.85 : 1.47) : 1;
  live.hub = short ? 0.54 : 0.43; // the pearl in the middle
  PULL = short ? 0.98 : 0.72;
  HOLD = few ? 5.2 : 9;
  CARD = few ? (short ? 1.08 : 0.95) : 0.47;
  GROW = few ? 0.15 : 0.6;
  GRID = few ? 4 : 8;
  SL = rings.reduce((a, b) => a + b[0], 0);
  slots.length = 0;
  rings.forEach(([n, r], k) => {
    for (let i = 0; i < n; i++)
      slots.push({
        ...mass(CARD * 0.6),
        k,
        r,
        a: (((i + 0.5 * (k % 2) + 0.13 * k) / n) * TAU) % TAU,
        z: few ? 0.1 : 0.35 - 0.26 * k,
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
}
const cards = instanced(chain.plain(0.5), MOST);
cards.material = chain.satin;
root.add(cards);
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
  const g = new THREE.PlaneGeometry(1, 1);
  const cell = new THREE.InstancedBufferAttribute(new Float32Array(MOST), 1);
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
  const o = new THREE.InstancedMesh(g, m, MOST);
  o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  o.frustumCulled = false;
  o.renderOrder = 4;
  o.cell = cell;
  o.sheet = sheet;
  root.add(o);
  return o;
})();
/* fine strands: each tool reaches in to its nearest neighbour, the innermost ones to the jelly */
function strands() {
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
  return g;
}
const webLines = (() => {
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
  const o = new THREE.Mesh(new THREE.BufferGeometry(), m),
    ring = new THREE.Group();
  o.frustumCulled = false;
  o.renderOrder = 1;
  root.add(ring.add(o));
  return o;
})();
live.picked = -1;
/* fits the tools to the space they have, w by h pixels; returns the room they need around their centre */
let laid = "";
function layTools(tall, w, h) {
  const few = tall || min(w, h) < 420,
    short = few && h < 234,
    kind = `${few} ${short}`;
  if (kind !== laid) {
    laid = kind;
    placeTiles(few, short);
    const old = [cards.geometry, faces.geometry, webLines.geometry],
      tile = chain.plain(CARD * 1.06).clone(),
      face = new THREE.PlaneGeometry(CARD * 0.985, CARD * 0.985);
    tile.setAttribute("iTint", cards.tint);
    tile.computeBoundingBox();
    FRONT = tile.boundingBox.max.z * THIN + 0.006;
    face.setAttribute("iCell", faces.cell);
    cards.geometry = tile;
    faces.geometry = face;
    webLines.geometry = strands();
    webLines.parent.scale.x = WIDE;
    cards.count = faces.count = SL;
    old.forEach((g) => g.dispose());
    live.picked = -1;
    last9 = -9;
  }
  if (short) return { w: 2.8, u: 1.72, d: 1.72 };
  return few ? { w: 2.55, u: 1.83, d: 1.83 } : { w: 2.58, u: 2.55, d: 2.55 };
}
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
    o.v9 = [o.b.x * PULL, o.b.y * PULL];
    o.free = 1 - o.up;
    o.s = 1 + o.up * GROW;
  });
  solve(slots, SL, { K: 17, C: 4.2, hit: 0.01, lim: 0.34, sweep: 0.14 });
  slots.forEach((o) => {
    o.p.copy(o.out).lerp(live.v1.set(o.v9[0], o.v9[1], 1.3), o.up);
  });
}

export { SL, CARD, GRID, THIN, FRONT, layTools, slots, cards, faces, webLines, turnOf, orbits };
