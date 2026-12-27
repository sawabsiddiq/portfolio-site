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
  round,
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
  MOST = LOGOS.length, // tiles in the fullest layout
  THIN = 0.6; // flatter than the links of the chain, so a logo sits in the middle of its tile
let WIDE = 1, // the ring of large tiles is wider than it is tall
  HOLD = 9, // seconds before a tile turns over to the next tool
  SL = 0, // tiles on show
  CARD = 0,
  GROW = 0.6, // how much the named tile grows
  PULL = 0.72, // how far the named tile comes in towards the middle
  TILE = 1, // the full width of a tile
  FRONT = 0; // just clear of the tile's front, at any size
const slots = [];
/* phones: all tools in four rings, shaped like the space they have, in units of 100 pixels. Only the innermost six are in view at
   first; the rest comes in as the view pulls back (see toolsZone in stage.js) */
const ALL = [6, 12, 20, 28],
  FIRST = ["Salesforce", "Gmail", "Slack", "WhatsApp", "Excel", "HubSpot"];
let phone = false;
function placeAll(w, h) {
  const hw = w / 200,
    hh = h / 200,
    ball = hw * 0.135;
  WIDE = 1;
  CARD = (hw * 0.865 - 0.2) / 4;
  live.hub = ball;
  HOLD = 1e9;
  PULL = 1.04;
  GROW = 0.16;
  SL = LOGOS.length;
  slots.length = 0;
  const x0 = ball + CARD / 2 + 0.05,
    y0 = x0 + 0.05,
    x1 = hw - CARD / 2,
    y1 = hh - CARD / 2,
    rest = LOGOS.map((l, i) => [l[0], i]).filter((l) => !FIRST.includes(l[0]));
  let c = 0;
  ALL.forEach((n, k) => {
    const X = mix(x0, x1, k / 3),
      Y = mix(y0, y1, k / 3),
      e = k ? 0.66 : 1, // 1: an ellipse, less: closer to a rectangle
      N = 720,
      run = [0],
      on = (i) => {
        const q = (i / N) * TAU,
          f = (v) => Math.sign(v) * abs(v) ** e;
        return [X * f(cos(q)), Y * f(sin(q))];
      };
    for (let i = 1; i <= N; i++) {
      const [a, b] = on(i - 1),
        [x, y] = on(i);
      run.push(run[i - 1] + Math.hypot(x - a, y - b));
    }
    for (let i = 0; i < n; i++) {
      const want = (((i + (k % 2 ? 0.5 : 0.25)) / n) % 1) * run[N],
        [x, y] = on(run.findIndex((v) => v >= want)),
        logo = k ? rest[(c++ * 23) % rest.length][1] : LOGOS.findIndex((l) => l[0] == FIRST[i]);
      slots.push({
        ...mass(CARD * 0.5),
        k,
        r: Math.hypot(x, y),
        a: (Math.atan2(y, x) + TAU) % TAU,
        at: [x, y],
        in: -1,
        z: 0.02,
        p: V(),
        s: 1,
        logo,
        deck: [logo],
        flip: 0,
        turn: 0,
        up: 0,
      });
    }
  });
  live.six = { x: x0 + CARD / 2, y: y0 + CARD / 2 };
  live.all = { x: hw, y: hh };
}
function placeTiles(few, short) {
  const rings = few ? [[short ? 6 : 7, short ? 1.2 : 1.36]] : RINGS;
  WIDE = few ? (short ? 1.85 : 1.47) : 1;
  live.hub = short ? 0.54 : 0.43; // the pearl in the middle
  PULL = short ? 0.98 : 0.72;
  HOLD = few ? 5.2 : 9;
  CARD = few ? (short ? 1.08 : 0.95) : 0.47;
  GROW = few ? 0.15 : 0.6;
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
    uniforms: { uMap: { value: sheet }, uNight: live.night },
    vertexShader:
      "attribute float iCell; varying vec2 vU; void main(){ vU=(vec2(mod(iCell,9.),7.-floor(iCell/9.))+uv)/vec2(9.,8.); gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }",
    fragmentShader:
      "uniform sampler2D uMap; uniform float uNight; varying vec2 vU; void main(){ vec4 c=texture2D(uMap,vU); if(c.a<.02) discard; c.rgb*=mix(vec3(1.),vec3(.66,.6,.55),uNight); gl_FragColor=c;\n#include <colorspace_fragment>\n}",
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
    show = [],
    ix = [],
    SG = 14;
  slots.forEach((o, i) => {
    const A = V(cos(o.a) * o.r, sin(o.a) * o.r, o.z - 0.06),
      hub = phone ? live.hub : 0.5;
    let B = V(cos(o.a) * hub, sin(o.a) * hub, 0.05),
      best = 9;
    if (o.k)
      slots.forEach((q) => {
        if (q.k == o.k - 1) {
          const d = phone
            ? Math.hypot(q.at[0] - o.at[0], q.at[1] - o.at[1])
            : abs(((q.a - o.a + PI * 3) % TAU) - PI);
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
        show.push(1);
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
  g.setAttribute("aShow", new THREE.Float32BufferAttribute(show, 1));
  g.setIndex(ix);
  return g;
}
const webLines = (() => {
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uShow: { value: 0 }, uNight: live.night },
    vertexShader:
      "attribute vec3 aSide,aRun,aCol; attribute float aShow; varying float vS; varying vec3 vR,vC; void main(){ vS=aShow; vR=aRun; vC=aCol; gl_Position=projectionMatrix*modelViewMatrix*vec4(position+aSide*.009,1.); }",
    fragmentShader:
      "uniform float uTime,uShow,uNight; varying float vS; varying vec3 vR,vC; void main(){ float q=fract(vR.x*1.1-uTime*.16+vR.y), glow=smoothstep(.72,.9,q)*(1.-smoothstep(.9,1.,q)), x=1.-abs(vR.z), a=(smoothstep(0.,.9,x)*.6*smoothstep(0.,.6,x)+glow*smoothstep(0.,.5,x)*.75)*uShow*vS; if(a<.004) discard; gl_FragColor=vec4(mix(vC*mix(vec3(1.),vec3(.3,.235,.19),uNight),vec3(1.,.36,.1),glow*.5),a);\n#include <colorspace_fragment>\n}",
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
    kind = tall ? `all ${round(w)} ${round(h)}` : `${few} ${short}`;
  if (kind !== laid) {
    laid = kind;
    phone = tall;
    if (tall) placeAll(w, h);
    else placeTiles(few, short);
    const old = [cards.geometry, faces.geometry, webLines.geometry],
      tile = chain.plain(CARD * 1.06).clone(),
      face = new THREE.PlaneGeometry(CARD * 0.985, CARD * 0.985);
    tile.setAttribute("iTint", cards.tint);
    tile.computeBoundingBox();
    FRONT = tile.boundingBox.max.z * THIN + 0.006;
    TILE = tile.boundingBox.max.x * 2;
    face.setAttribute("iCell", faces.cell);
    cards.geometry = tile;
    faces.geometry = face;
    webLines.geometry = strands();
    webLines.order = new Map(slots.map((o, i) => [o, i]));
    webLines.parent.scale.x = WIDE;
    cards.count = faces.count = SL;
    old.forEach((g) => g.dispose());
    live.picked = -1;
    last9 = -9;
  }
  if (tall) return { w: live.all.x, u: live.all.y, d: live.all.y };
  if (short) return { w: 2.8, u: 1.72, d: 1.72 };
  return few ? { w: 2.55, u: 1.83, d: 1.83 } : { w: 2.58, u: 2.55, d: 2.55 };
}
/* phones: they only sway a little, the scroll does the moving */
const turnOf = (t) => (phone ? 0.022 * sin(t * 0.4) : -t * 0.026);
/* the tools become the browser window: an even grid with its outline, where nobody has to cross anybody else's way.
   `icons` are the places in the window where a logo stays; the tiles closest to them take them */
function lineUp(w, h, icons) {
  const rows = SL > 50 ? 6 : SL > 20 ? 5 : 2,
    full = Math.ceil(SL / rows),
    order = [...slots].sort((a, b) => b.p.y - a.p.y);
  for (let r = 0; r < rows; r++) {
    const row = order.slice(r * full, (r + 1) * full).sort((a, b) => a.p.x - b.p.x);
    row.forEach((o, c) => {
      const u = (c + 0.5) / row.length,
        v = (r + 0.5) / rows;
      o.cell = { u, v, x: (u - 0.5) * w, y: (0.5 - v) * h, w: w / row.length, h: h / rows };
      o.icon = -1;
    });
  }
  icons.forEach((q, k) => {
    const free = slots.filter((o) => o.icon < 0);
    if (!free.length) return;
    const d = (o) => Math.hypot(o.cell.x - q.x, o.cell.y - q.y);
    free.reduce((a, b) => (d(b) < d(a) ? b : a)).icon = k;
  });
}
live.hold = false; // on their way into the window: no tile turns over
/* where every tool is right now; a tile keeps its face until it has turned edge-on, and comes round with the next one */
let last9 = -9;
function orbits(t) {
  const w = turnOf(t),
    fresh = abs(t - last9) > 0.5; // nobody was looking: no need to turn
  last9 = t;
  const V9 = live.view,
    half = CARD / 2,
    show = phone && webLines.geometry.attributes.aShow;
  slots.forEach((o, i) => {
    const a = o.a + w,
      due = o.deck[calm ? 0 : floor(t / HOLD + hash(i * 1.7)) % o.deck.length];
    if (fresh) {
      o.logo = due;
      o.flip = 0;
    } else if (o.flip || (due !== o.logo && live.picked != i && o.up < 0.02 && !live.hold)) {
      o.flip = min(1, o.flip + live.step / 0.7);
      if (o.flip >= 0.5) o.logo = due;
      if (o.flip >= 1) o.flip = 0;
    }
    o.turn = (smooth(o.flip) - (o.flip >= 0.5 ? 1 : 0)) * PI;
    o.up += ((live.picked == i ? 1 : 0) - o.up) * min(1, live.step * 7 + (calm ? 1 : 0));
    if (phone) {
      /* it comes in as soon as the view is wide enough for it */
      const room = min(V9.x / (abs(o.at[0]) + half), V9.y / (abs(o.at[1]) + half)),
        q = o.k ? smooth((room - 0.88) / 0.12) * smooth(V9.u * 12) : 1;
      if (q !== o.in) {
        const n = show.count / SL,
          k = webLines.order.get(o);
        show.array.fill(q, k * n, (k + 1) * n);
        show.needsUpdate = true;
        o.in = q;
      }
    }
    o.b.set(cos(a) * o.r * WIDE, sin(a) * o.r, o.z + 0.03 * sin(t * 0.6 + i));
    o.v9 = [o.b.x * PULL, o.b.y * PULL];
    o.free = phone ? (1 - o.up) * o.in : 1 - o.up;
    o.s = 1 + o.up * GROW;
  });
  solve(slots, SL, { K: 17, C: 4.2, hit: 0.01, lim: 0.34, sweep: 0.14 });
  slots.forEach((o) => {
    o.p.copy(o.out).lerp(live.v1.set(o.v9[0], o.v9[1], phone ? 0.12 : 1.3), o.up);
    if (phone) {
      o.p.multiplyScalar(mix(0.86, 1, o.in));
      o.s *= o.in;
    }
  });
}

export {
  SL,
  CARD,
  TILE,
  lineUp,
  THIN,
  FRONT,
  layTools,
  slots,
  cards,
  faces,
  webLines,
  turnOf,
  orbits,
};
