// The opening: loose apps come in, one connected chain runs out.
import * as THREE from "three";
import { shareCorners } from "./merge";
import { live } from "./live";
import {
  lite,
  V,
  max,
  mix,
  tok,
  C,
  min,
  floor,
  fract,
  smooth,
  PAL,
  round,
  TAU,
  sin,
  cos,
  clamp,
  abs,
  PI,
  exp,
  calm,
  hash,
} from "./helpers";
import { scene } from "./studio";
import {
  STUDIO,
  build,
  part,
  box,
  add,
  cyl,
  ext,
  poly,
  roundRect,
  GRAINS,
  ball,
  torus,
} from "./material";
import { TW, TH } from "./tiles";
import { appGeos } from "./apps";
import { makeCore, JM } from "./orb";
import { mass, solve, ptr } from "./physics";

/* ---------- the sculpture ---------- */
const COLS = lite ? 6 : 8,
  ROWS = 6,
  N = COLS * ROWS,
  CHIPS = 5; // large plain pieces, seen only while one shape becomes the next
const root = new THREE.Group(),
  core = makeCore(root);
live.root = root;
const stage = new THREE.Group();
live.stage = stage;
scene.add(stage);
stage.add(root);

/* The opening has three things in it: loose icons drifting in from the upper right, the jelly in its own light, and one
   open ribbon of tiles that gathers beneath it and runs off the edge of the screen. */
const HOME = V(0, 0, 0),
  CORE = 0.82,
  PATH = 288,
  path = [...Array(PATH + 1)].map(() => ({ c: V(), t: V(), a: V(), n: V(), w: 0, ca: 0 }));
live.inTop = 4;
live.inRight = 3;
live.inBottom = 3;
live.pathLen = 4;
live.inLeft = 9;
function layPath(tall) {
  const E = live.inRight,
    pts = tall
      ? [
          V(-0.1, 0.2, -0.15),
          V(-0.46, -0.44, -0.12),
          V(-0.32, -1.06, 0.05),
          V(0.2, -1.5, 0.18),
          V(0.86, -1.66, 0.28),
          V(1.5, -1.54, 0.34),
          V(max(2.1, E + 0.6), -1.46, 0.4),
          V(E + 9, -2.2, 0.4),
        ]
      : [
          V(-0.1, 0.2, -0.15),
          V(-0.48, -0.44, -0.12),
          V(-0.34, -1.1, 0.05),
          V(0.32, -1.66, 0.2),
          V(1.2, -1.82, 0.3),
          V(2.05, -1.55, 0.38),
          V(max(2.7, mix(2.05, E, 0.8)), -1.28, 0.46),
          V(max(3.4, E + 0.7), -1.3, 0.52),
          V(E + 9, -2.4, 0.55),
        ];
  const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
  curve.arcLengthDivisions = 400;
  live.pathLen = curve.getLength();
  path.forEach((o, k) => {
    const u = k / PATH;
    curve.getPointAt(u, o.c);
    curve.getTangentAt(u, o.t);
    o.a.set(-o.t.y, o.t.x, 0).normalize();
  });
}
const instanced = (geo, n) => {
  const g = geo.clone(),
    o = new THREE.InstancedMesh(g, STUDIO, n);
  o.tint = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
  o.tint.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute("iTint", o.tint);
  o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  o.frustumCulled = false;
  o.castShadow = o.receiveShadow = true;
  return o;
};
const LINKS = lite ? 20 : 26,
  plates = [instanced(build([part(new THREE.CapsuleGeometry(0.5, 0.5, 8, 20), "tint")]), LINKS)];
root.add(plates[0]); // the pearl links that draw the phone's frame
const chipGeo = build([part(box(0.12, 0.15, 0.035, 0.016, 4), "tint")]),
  chips = instanced(chipGeo, CHIPS);
stage.add(chips);
const apps = appGeos.map((g) => add(g, STUDIO, root)); // docked by the agent
/* the loose work: crumpled-in letters, pages, messages, dates and charts, nothing lined up */
const APP = [
  tok("coral-glyph"),
  tok("sage-glyph"),
  tok("rose-glyph"),
  tok("butter-glyph"),
  tok("ink-soft"),
  tok("sage"),
].map(C); // letter, page, calendar, chart, message, and the finished result
const glyph = (k) => {
  const bar = (f, w, h, x, y, rz = 0, d = 0.034, l = 0) =>
      part(
        box(w, h, d, min(w, h, d * 1.6) * 0.42, 3)
          .rotateZ(rz)
          .translate(x, y, l),
        f,
      ),
    dot = (f, q, x, y) => part(cyl(q, 0.012, 24).translate(x, y, 0.02), f),
    flat = (f, shape) => part(ext(shape, 0.02, 0.007, 3).translate(0, 0, -0.014), f);
  return [
    () => [
      bar("tint", 0.25, 0.18, 0, 0),
      bar("shell", 0.15, 0.016, -0.056, 0.024, -0.6, 0.012, 0.016),
      bar("shell", 0.15, 0.016, 0.056, 0.024, 0.6, 0.012, 0.016),
    ],
    () => [
      flat(
        "tint",
        poly([
          [-0.088, -0.122],
          [0.088, -0.122],
          [0.088, 0.066],
          [0.032, 0.122],
          [-0.088, 0.122],
        ]),
      ),
      ...[0.036, -0.012, -0.06].map((y, i) =>
        bar("shell", i == 2 ? 0.065 : 0.108, 0.016, i == 2 ? -0.0215 : 0, y, 0, 0.012, 0.018),
      ),
    ],
    () => [
      bar("tint", 0.226, 0.216, 0, 0),
      bar("shell", 0.17, 0.022, 0, 0.066, 0, 0.012, 0.016),
      ...[0, 1, 2, 3, 4, 5].map((q) =>
        bar(
          "shell",
          0.036,
          0.034,
          ((q % 3) - 1) * 0.06,
          -0.002 - floor(q / 3) * 0.054,
          0,
          0.012,
          0.016,
        ),
      ),
    ],
    () => [
      bar("tint", 0.044, 0.1, -0.087, -0.055),
      bar("tint", 0.044, 0.165, -0.029, -0.0225),
      bar("tint", 0.044, 0.13, 0.029, -0.04),
      bar("tint", 0.044, 0.215, 0.087, 0.0025),
    ],
    () => [
      flat("tint", roundRect(0.25, 0.165, 0.06)),
      part(
        ext(
          poly([
            [-0.08, -0.06],
            [-0.088, -0.122],
            [-0.012, -0.07],
          ]),
          0.02,
          0.004,
          1,
        ).translate(0, 0, -0.014),
        "tint",
      ),
      ...[-1, 0, 1].map((q) => dot("shell", 0.017, q * 0.062, 0)),
    ],
    () => [
      bar("ink", 0.048, 0.12, -0.066, -0.03, 0.78),
      bar("ink", 0.048, 0.22, 0.038, 0.01, -0.7),
    ],
  ][k]();
};
const LOOSE = lite ? 10 : 20,
  looseGeos = [0, 1, 2, 3, 4].map((k) => {
    const g = build(glyph(k));
    g.scale(1.3, 1.3, 1.5);
    return g;
  }),
  loose = looseGeos.map((g) => {
    const o = instanced(g, LOOSE / 5);
    o.material = GRAINS;
    o.castShadow = false;
    root.add(o);
    return o;
  });
/* colour drifts slowly along the band instead of changing from tile to tile */
const ramp = (stops, k) => {
  k = fract(k) * stops.length;
  const i = floor(k);
  return stops[i].clone().lerp(stops[(i + 1) % stops.length], smooth(k - i));
};
const tI = C(PAL.ivory),
  tP = C(PAL.pearl),
  tB = C(PAL.blue),
  tG = C("#fffdfa"),
  tL = C("#fbdcd0"),
  tD = C("#dfeee2"),
  tA = C("#f9dfa0"),
  tC = C(tok("coral"));

/* spread n pieces over rings, more on the longer ones, so rows close up like masonry */
function onRings(n, radii) {
  const sum = radii.reduce((a, b) => a + b),
    out = [];
  let acc = 0,
    done = 0;
  radii.forEach((r, k) => {
    acc += r;
    const end = round((acc / sum) * n),
      m = end - done;
    for (let i = 0; i < m; i++)
      out.push({ k, a: ((i + 0.5 * (k % 2)) / m) * TAU, w: (TAU * r) / m });
    done = end;
  });
  return out;
}
const m4 = new THREE.Matrix4(),
  Z = V(0, 0, 1),
  Y = V(0, 1, 0),
  X = V(1, 0, 0);
const basis = (x, y, z) => new THREE.Quaternion().setFromRotationMatrix(m4.makeBasis(x, y, z));
const OPEN = 0.8,
  BR = 1.34,
  RN = 4,
  ball0 = [],
  col1 = [];
{
  const step = (3.06 - OPEN) / RN,
    lat = [...Array(RN)].map((_, k) => OPEN + (k + 0.5) * step);
  onRings(
    N,
    lat.map((b) => BR * sin(b)),
  ).forEach(({ k, a, w }, i) => {
    const b = lat[k],
      n = V(sin(b) * cos(a), sin(b) * sin(a), cos(b)),
      x = V(-sin(a), cos(a), 0),
      y = V().crossVectors(n, x);
    let turn = fract((a - (floor(i / ROWS) / COLS) * TAU) / TAU) * TAU; // always travel the same way round, so pieces stream
    /* stored as seen from the piece's own place on the band; the update turns it home */
    const back = new THREE.Quaternion().setFromAxisAngle(Z, -turn),
      q = basis(x, y, n);
    ball0.push({
      p: n.clone().multiplyScalar(BR).applyQuaternion(back),
      q: q.premultiply(back),
      turn,
      sx: (w * 0.93) / TW,
      sy: (BR * step * 0.93) / TH,
      k,
    });
    const kk = k / RN;
    col1.push(ramp([tP, tI, tL, tB, tL, tI, tA, tC, tI], kk * 0.92));
  });
}

live.heroT = 3.3 * 20 + 3.3 * 0.6;
live.lastT = 0;
const P = V(),
  D = V(),
  S = V(),
  W0 = V(),
  Q = new THREE.Quaternion(),
  QC = new THREE.Quaternion(),
  QE = new THREE.Quaternion(),
  E = new THREE.Euler(),
  M = new THREE.Matrix4(),
  col = new THREE.Color();

/* the order the shapes appear in: opening, five projects, smaller projects, tools, browser, together, history, skills, about, contact */
const ORDER = [0, 8, 9, 10, 11, 1, 13, 2, 7, 3, 12, 14, 5, 6];
/* the outcome: one line with the icons on it, like beads on a necklace. d is the distance along it */
/* one cycle: the arm takes one app, shows it to the lens and puts it behind the back; one app and its step join the line */
const CYCLE = 3.3,
  GRAB = 0.3,
  PAIR = 1.16,
  DROP9 = 0.12,
  SEQ9 = [0, 2, 3, 1, 4],
  cycle = () => live.heroT / CYCLE; // which app is taken, in order; the line reads the other way round
const NODES = 20,
  TILE9 = 0.4,
  chainQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.09, -0.2, 0)),
  nodeAt = [...Array(NODES)].map(() => ({
    ...mass(0.2),
    n: -1,
    kind: 0,
    p: V(),
    q: new THREE.Quaternion(),
    h: V(),
    d: 0,
    u: 0,
  })),
  g0 = V(),
  g2 = V(),
  g3 = V();
const onPath = (d, o, dir) => {
  const x = clamp(d / live.pathLen) * PATH,
    i = min(PATH - 1, floor(x)),
    k = x - i,
    a = path[i],
    b = path[i + 1];
  o.lerpVectors(a.c, b.c, k);
  if (dir) dir.lerpVectors(a.t, b.t, k);
  return o;
};
const HUE9 = APP,
  chain = (() => {
    /* rounded all the way, with smooth normals: a tile that catches the light along its edge */
    const soft = (g) => {
      g.deleteAttribute("uv");
      g.deleteAttribute("normal");
      g = shareCorners(g, 1e-4);
      g.computeVertexNormals();
      g.setAttribute(
        "uv",
        new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2),
      );
      return g;
    };
    const squircle = (w, n = 4.4) => {
      const q = [];
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * TAU,
          x = cos(a),
          y = sin(a);
        q.push([
          (Math.sign(x) * abs(x) ** (2 / n) * w) / 2,
          (Math.sign(y) * abs(y) ** (2 / n) * w) / 2,
        ]);
      }
      return poly(q);
    };
    /* satin pearl of its own, so every tile looks the same wherever it hangs; w of the tint is the light passing through */
    const satin = new THREE.ShaderMaterial({
      toneMapped: false,
      uniforms: { uNight: live.night },
      vertexShader:
        "attribute vec4 aPart,iTint; varying vec4 vP,vT; varying vec3 vN,vV; void main(){ vP=aPart; vT=iTint; vN=normalMatrix*mat3(instanceMatrix)*normal; vec4 e=modelViewMatrix*instanceMatrix*vec4(position,1.); vV=-e.xyz; gl_Position=projectionMatrix*e; }",
      fragmentShader: `varying vec4 vP,vT; varying vec3 vN,vV; uniform float uNight; void main(){ vec3 N=normalize(vN), V=normalize(vV), L=normalize(vec3(-.5,.74,.5)); float nv=clamp(dot(N,V),0.,1.), w=smoothstep(-.7,.8,dot(N,L)), g=vT.w;
      vec3 base=mix(vP.rgb,vT.rgb,vP.a), c=mix(base*mix(vec3(.8,.7,.6),vec3(.84,.76,.7),vP.a),base,w);
      c=mix(c,mix(c,vT.rgb,.2),g*(1.-vP.a)); c=mix(c,min(base*1.35+.1,vec3(1.)),g*vP.a*.75);
      c=mix(c,vec3(1.),.55*pow(1.-nv,2.6)*w); c+=(1.-c)*(pow(max(dot(N,normalize(L+V)),0.),46.)*.5);
      c*=mix(vec3(1.),mix(vec3(.24,.19,.16),vec3(.64,.56,.49),w)*(1.+.2*clamp(dot(vV.xy,vec2(.35,-.6)),-1.,1.)),uNight);
      c+=vec3(.2,.14,.1)*uNight*(1.-smoothstep(.05,.25,dot(base,vec3(.3,.6,.1))))*(.2+pow(1.-nv,1.6)*w);
      gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`,
    });
    const icons = [0, 1, 2, 3, 4, 5].map((k) => glyph(k).map((g) => g.translate(0, 0, 0.0717)));
    const tiles = icons.map((l, k) => {
      l.forEach((g) => g.scale(0.92, 0.92, 0.92));
      const o = instanced(
        build([
          part(
            soft(ext(squircle(TILE9), 0.05, 0.036, lite ? 4 : 5).translate(0, 0, -0.025)),
            k == 5 ? "tint" : "shell",
          ),
          ...l,
        ]),
        4,
      );
      o.material = satin;
      root.add(o);
      return o;
    });
    /* the small steps between the apps, and the parts of them that move */
    const arc = new THREE.CatmullRomCurve3(
      [
        V(-0.25, 0, -0.03),
        V(-0.17, 0.15, -0.03),
        V(0, 0.235, -0.03),
        V(0.17, 0.15, -0.03),
        V(0.25, 0, -0.03),
      ],
      false,
      "centripetal",
    );
    const pill = (w, h) =>
      soft(ext(roundRect(w, h, h / 2 - 0.002), 0.03, 0.018, 5).translate(0, 0, -0.018));
    const step9 = [
      [part(ball(0.125, 36, 24), "tint"), part(torus(0.158, 0.011, 48, 8), "steel")],
      [
        part(
          soft(ext(squircle(0.215, 3.4), 0.035, 0.022, 5).translate(0, 0, -0.02)).rotateZ(PI / 4),
          "shell",
        ),
        part(cyl(0.026, 0.012, 20).translate(0, 0, 0.042), "tint"),
        part(new THREE.TubeGeometry(arc, 30, 0.0125, 8), "steel"),
      ],
      [part(pill(0.33, 0.18), "shell"), part(pill(0.265, 0.115).translate(0, 0, 0.012), "tint")],
      [
        part(cyl(0.135, 0.05, 44), "shell"),
        part(torus(0.135, 0.017, 48, 10), "tint"),
        ...[0, 1, 2, 3].map((q) =>
          part(
            box(0.012, 0.03, 0.01, 0.004, 1)
              .translate(0, 0.098, 0.028)
              .rotateZ((q * PI) / 2),
            "groove",
          ),
        ),
      ],
    ].map((l) => {
      const o = instanced(build(l), 2);
      o.material = satin;
      root.add(o);
      return o;
    });
    const bead = instanced(build([part(ball(1, 24, 16), "tint")]), 4),
      hand = instanced(
        build([
          part(box(0.02, 0.085, 0.014, 0.006, 2).translate(0, 0.034, 0.034), "tint"),
          part(cyl(0.016, 0.018, 16).translate(0, 0, 0.034), "tint"),
        ]),
        2,
      );
    bead.material = hand.material = satin;
    root.add(bead, hand);
    const port = instanced(
      build([
        part(new THREE.CylinderGeometry(0.043, 0.046, 0.024, 28), "shell"),
        part(
          new THREE.CylinderGeometry(0.0465, 0.0465, 0.007, 28).translate(0, -0.009, 0),
          "steel",
        ),
      ]),
      NODES * 2,
    );
    port.material = satin;
    root.add(port);
    const shade = instanced(build([part(new THREE.PlaneGeometry(1, 1), "tint")]), NODES);
    shade.castShadow = false;
    shade.renderOrder = 1;
    shade.material = new THREE.ShaderMaterial({
      uniforms: { uNight: live.night },
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      vertexShader:
        "varying vec2 vQ; void main(){ vQ=position.xy*2.; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }",
      fragmentShader:
        "varying vec2 vQ; uniform float uNight; void main(){ vec2 q=abs(vQ); float d=pow(pow(q.x,3.4)+pow(q.y,3.4),1./3.4), k=1.-smoothstep(.34,1.,d); gl_FragColor=vec4(mix(vec3(.3,.19,.1),vec3(.002),uNight),.3*k*k*(1.+uNight)); \n#include <colorspace_fragment>\n}",
    });
    root.add(shade);
    /* the line itself: one tube, a fresh curve every frame, with light gliding along it */
    const RINGS = 300,
      SIDES = lite ? 10 : 14,
      geo = new THREE.BufferGeometry(),
      n = RINGS * (SIDES + 1),
      at9 = (k, c) => {
        const a = new THREE.BufferAttribute(new Float32Array(n * c), c).setUsage(
          THREE.DynamicDrawUsage,
        );
        geo.setAttribute(k, a);
        return a;
      },
      pos = at9("position", 3),
      nor = at9("normal", 3),
      far = at9("aD", 1),
      ix = [];
    for (let i = 0; i < RINGS - 1; i++)
      for (let j = 0; j < SIDES; j++) {
        const a = i * (SIDES + 1) + j,
          b = a + SIDES + 1;
        ix.push(a, b, a + 1, b, b + 1, a + 1);
      }
    geo.setIndex(ix);
    const wire = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        toneMapped: false,
        uniforms: { uFlow: { value: 0 }, uEvery: { value: 2.4 }, uNight: live.night },
        vertexShader:
          "attribute float aD; varying float vD; varying vec3 vN,vV; void main(){ vD=aD; vN=normalMatrix*normal; vec4 e=modelViewMatrix*vec4(position,1.); vV=-e.xyz; gl_Position=projectionMatrix*e; }",
        fragmentShader: `varying float vD; varying vec3 vN,vV; uniform float uFlow,uEvery,uNight; void main(){ vec3 N=normalize(vN), V=normalize(vV); if(dot(N,V)<0.) N=-N; vec3 L=normalize(vec3(-.5,.74,.5)); float nv=dot(N,V), w=smoothstep(-.75,.8,dot(N,L));
      vec3 c=mix(vec3(.62,.5,.42),vec3(.93,.88,.82),w); c=mix(c,vec3(1.),.45*pow(1.-nv,3.)); c+=(1.-c)*pow(max(dot(N,normalize(L+V)),0.),40.)*.8; c*=mix(vec3(1.),mix(vec3(.24,.19,.16),vec3(.56,.47,.385),w),uNight);
      float x=(fract((vD-uFlow)/uEvery)-.5)*2.4, g=exp(-x*x*(x<0.?7.:26.)); c=mix(c,mix(vec3(.9,.3,.14),vec3(1.,.66,.34),g),g*.92);
      gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`,
      }),
    );
    wire.position.z = -0.05;
    wire.frustumCulled = false;
    wire.castShadow = true;
    root.add(wire);
    const c = [...Array(RINGS)].map(() => V()),
      ds = new Float32Array(RINGS),
      T = V(),
      A = V(),
      B = V(),
      a = V(),
      b = V(),
      da = V(),
      db = V();
    /* n beads in order, each {p, h: half its width along the line, d}. Between two beads the line leaves one straight and meets the next straight. */
    const thread = (L9, n, R, rad, bend) => {
      let k = 0;
      const put = (d) => {
        ds[k] = d;
        if (bend) bend(d, c[k]);
        k++;
      };
      for (let i = 0; i < n; i++) {
        const q = L9[i],
          z = L9[i + 1];
        c[k].copy(q.p).sub(q.h);
        put(q.d - 0.004);
        c[k].copy(q.p).add(q.h);
        put(q.d + 0.004);
        if (!z) break;
        a.copy(q.p).add(q.h);
        b.copy(z.p).sub(z.h);
        const l = a.distanceTo(b);
        da.copy(q.h).setLength(l || 1e-5);
        db.copy(z.h).setLength(l || 1e-5);
        for (let j = 1; j <= R; j++) {
          const u = j / (R + 1),
            u2 = u * u,
            u3 = u2 * u;
          c[k]
            .copy(a)
            .multiplyScalar(2 * u3 - 3 * u2 + 1)
            .addScaledVector(da, u3 - 2 * u2 + u)
            .addScaledVector(b, 3 * u2 - 2 * u3)
            .addScaledVector(db, u3 - u2);
          put(mix(q.d, z.d, u));
        }
      }
      for (let i = k; i < RINGS; i++) {
        c[i].copy(c[k - 1]);
        ds[i] = ds[k - 1];
      }
      A.set(0, 0, 1);
      for (let i = 0; i < RINGS; i++) {
        T.subVectors(c[min(k - 1, i + 1)], c[max(0, min(k - 1, i) - 1)]);
        if (T.lengthSq() < 1e-12) T.set(1, 0, 0);
        T.normalize();
        A.addScaledVector(T, -A.dot(T));
        if (A.lengthSq() < 1e-6) A.set(T.y, -T.x, 0.01);
        A.normalize();
        B.crossVectors(T, A);
        for (let j = 0; j <= SIDES; j++) {
          const w = (j / SIDES) * TAU,
            x = cos(w),
            y = sin(w),
            m = i * (SIDES + 1) + j,
            nx = A.x * x + B.x * y,
            ny = A.y * x + B.y * y,
            nz = A.z * x + B.z * y;
          nor.array[m * 3] = nx;
          nor.array[m * 3 + 1] = ny;
          nor.array[m * 3 + 2] = nz;
          pos.array[m * 3] = c[i].x + nx * rad;
          pos.array[m * 3 + 1] = c[i].y + ny * rad;
          pos.array[m * 3 + 2] = c[i].z + nz * rad;
          far.array[m] = ds[i];
        }
      }
      pos.needsUpdate = nor.needsUpdate = far.needsUpdate = true;
      geo.boundingBox = geo.boundingSphere = null;
    };
    const all = [...tiles, ...step9, bead, hand, port, wire, shade];
    return {
      satin,
      arc,
      step9,
      bead,
      hand,
      plain: (w) =>
        build([
          part(
            soft(ext(squircle(TILE9), 0.05, 0.036, 3).translate(0, 0, -0.025)).scale(
              w / TILE9,
              w / TILE9,
              w / TILE9,
            ),
            "shell",
          ),
        ]),
      tiles,
      wire,
      port,
      shade,
      thread,
      all,
      show: (v) => {
        for (const o of all) o.visible = v;
      },
      done() {
        for (const o of [...tiles, ...step9, bead, hand, port, shade])
          o.instanceMatrix.needsUpdate = o.tint.needsUpdate = true;
      },
    };
  })();
const PLAIN = C("#ffffff"),
  socket = (o, e, k, size, at) => {
    P.copy(o.p).addScaledVector(o.h, e * 1.02);
    Q.copy(o.q).multiply(QE.setFromAxisAngle(Z, (e * -PI) / 2));
    S.setScalar(max(0.0001, size));
    setTint(chain.port, at, PLAIN, 0);
  };
const under = (p, q, z, i) => {
    P.copy(p).add(v3.set(0.035, -0.075, -0.1).multiplyScalar(z));
    Q.copy(q);
    S.setScalar(max(0.0001, z * TILE9 * 1.72));
    setTint(chain.shade, i, PLAIN, 0);
  },
  passing = (d, flow, every) => {
    const x = (fract((d - flow) / every) - 0.5) * 2.4;
    return exp(-x * x * 9);
  };
const lean9 = (t) => 0.2 * Math.tanh(Math.atan2(t.y, t.x) * 1.6); // upright, tipping a few degrees with the curve
/* the line's direction at a tile comes from its two neighbours, so it bends evenly all the way */
const through = (L) => {
  L.forEach((o, i) => {
    const a = L[max(0, i - 1)],
      b = L[min(L.length - 1, i + 1)];
    o.h.subVectors(b.p, a.p);
    o.h.setLength(min(0.1, o.h.length() * 0.12 + 1e-4));
  });
  return L;
};
const ON9 = C(tok("sage")),
  OFF9 = C(tok("sand")),
  LIT9 = C(tok("coral")),
  ORB9 = C("#fdebe2"),
  GOLD9 = C(tok("butter-glyph")),
  EVERY = 2.9;
function deal(f) {
  const on = f < 0.6;
  chain.show(on);
  if (!on) return;
  const open = 1 - smooth(f * 7),
    used = [0, 0, 0, 0, 0, 0],
    us = [0, 0, 0, 0],
    X9 = cycle(),
    now = floor(X9),
    flow = live.heroT * 0.98,
    sm = (q) => S.setScalar(max(0.0001, q));
  let pt = 0,
    bd = 0;
  for (let j = 0; j < NODES / 2; j++) {
    const n = now - j,
      i = 2 * (((n % 10) + 10) % 10),
      a = nodeAt[i],
      b = nodeAt[i + 1],
      fresh = a.n !== n;
    if (fresh || j == 0) {
      a.kind = kindOf9(n);
      b.kind = 4 - (((n % 5) + 5) % 5);
    }
    if (fresh) {
      a.n = n;
      for (const o of [a, b]) {
        o.of.set(0, 0, 0);
        o.ofp.set(0, 0, 0);
        o.v.set(0, 0, 0);
      }
    }
    a.d = DROP9 + PAIR * (X9 - n - 1);
    b.d = a.d + PAIR / 2;
    for (const o of [a, b]) {
      onPath(o.d, o.b, g2);
      o.tilt = lean9(g2);
      o.b.y += 0.012 * sin(live.heroT * 0.7 - o.d * 1.3);
      o.free = open;
    }
  }
  solve(nodeAt, NODES, { K: 16, C: 2.6, rope: 95, lim: 0.42, sweep: 0.22 });
  for (let i = 0; i < NODES; i++) {
    const a = nodeAt[i],
      d = a.d,
      step = i % 2,
      kd = a.kind;
    a.u = clamp(d / 5);
    a.p.copy(a.out);
    a.q.copy(chainQ).multiply(QE.setFromAxisAngle(Z, a.tilt + a.ang * 0.5));
    socket(a, -1, 0, 0, pt++);
    socket(a, 1, 0, 0, pt++);
    const q = f <= 0 ? 0 : smooth((f - leave9(d)) / 0.36),
      away = f <= 0 ? 1 : 1 - smooth((f - leave9(d) + 0.03) / 0.12);
    P.copy(a.p);
    if (q > 0) P.lerp(onPath(max(0, d) * (1 - q), v3), smooth(q * 4));
    Q.copy(a.q);
    const since = (((flow - d) % EVERY) + EVERY) % EVERY,
      glow = passing(d, flow, EVERY) * open;
    g3.copy(P);
    QC.copy(Q); // how far the light has moved on since it went through here
    if (!step) {
      sm(away);
      setTint(chain.tiles[kd], used[kd]++, HUE9[kd], glow);
      under(a.p, a.q, open, i);
    } else if (kd == 4) {
      sm(away * 0.8);
      setTint(chain.tiles[5], used[5]++, HUE9[5], glow);
      under(a.p, a.q, open * 0.8, i);
    } else {
      const on9 = smooth(since / 0.3) * (1 - smooth((since - EVERY + 0.55) / 0.4)),
        t9 = [ORB9, LIT9, OFF9, GOLD9][kd],
        m = us[kd]++;
      col.copy(t9);
      if (kd == 0) col.lerp(LIT9, glow * 0.85);
      if (kd == 2) col.lerp(ON9, on9);
      sm(away * (kd == 0 ? 1 + 0.12 * glow : 1));
      setTint(chain.step9[kd], m, col, glow * (kd == 0 ? 1 : 0.5));
      if (kd == 1) {
        const w = (fract((since + 0.45) / EVERY) * EVERY) / 0.95;
        chain.arc.getPoint(clamp(w), v3);
        P.copy(g3).add(v3.multiplyScalar(away).applyQuaternion(QC));
        sm(w < 1 ? 0.03 * away * smooth(w * 6) * smooth((1 - w) * 6) : 0);
        setTint(chain.bead, bd++, LIT9, 0.6);
      }
      if (kd == 2) {
        P.copy(g3).add(
          v3
            .set(mix(-0.074, 0.074, on9), 0, 0.045)
            .multiplyScalar(away)
            .applyQuaternion(QC),
        );
        sm(0.052 * away);
        setTint(chain.bead, bd++, PLAIN, 0);
      }
      if (kd == 3) {
        P.copy(g3);
        Q.copy(QC).multiply(QE.setFromAxisAngle(Z, -TAU * smooth(since / 1.1)));
        sm(away);
        setTint(chain.hand, m, LIT9, 0);
      }
      under(a.p, a.q, open * 0.62, i);
    }
  }
  P.set(0, 0, -3);
  Q.identity();
  sm(0);
  chain.tiles.forEach((o, k) => {
    while (used[k] < o.count) setTint(o, used[k]++, PLAIN, 0);
  });
  chain.thread(
    through([...nodeAt].sort((a, b) => a.d - b.d)),
    NODES,
    12,
    max(0.0002, 0.031 * open),
  );
  chain.wire.material.uniforms.uEvery.value = EVERY;
  chain.wire.material.uniforms.uFlow.value = flow % EVERY;
  chain.done();
}
const PEARL8 = C("#fbf5ea"),
  leave9 = (d) => 0.06 + 0.27 * clamp(d / live.pathLen);
const v3 = V(),
  setTint = (o, i, c, h) => {
    o.setMatrixAt(i, M.compose(P, Q, S));
    const A = o.tint.array;
    A[i * 4] = c.r;
    A[i * 4 + 1] = c.g;
    A[i * 4 + 2] = c.b;
    A[i * 4 + 3] = h;
  };
/* the loose apps wait their turn: each belongs to one coming cycle, drifts in and closes up towards the arm */
const PAPER = C("#ffffff"),
  turn9 = [...Array(LOOSE)].map((_, i) => i),
  slotOf = (n) => turn9[((n % LOOSE) + LOOSE) % LOOSE],
  kindOf9 = (n) => SEQ9[slotOf(n) % 5];
const air9 = [...Array(LOOSE)].map(() => ({ ...mass(0.36), p: V(), n: -1, a: 9 })),
  take9 = V(),
  held9 = V();
function drift(f, tall) {
  const leave = smooth(f * 3);
  JM.uSort.value = 1 - leave;
  loose.forEach((o) => (o.visible = f < 0.62));
  if (f >= 0.62) return;
  const X9 = cycle(),
    now = floor(X9),
    u = X9 - now;
  /* flicked away or held by the reader: the arm takes the next one instead */
  if (!calm && u < GRAB - 0.03) {
    const i = ((now % LOOSE) + LOOSE) % LOOSE,
      k = (i + 1) % LOOSE,
      A = air9[turn9[i]],
      B9 = air9[turn9[k]];
    if ((ptr.held === A || A.of.length() > 0.5) && ptr.held !== B9 && B9.of.length() < 0.4) {
      [turn9[i], turn9[k]] = [turn9[k], turn9[i]];
      const a = V().copy(A.p),
        b = V().copy(B9.p);
      for (const [o, x, y] of [
        [A, a, b],
        [B9, b, a],
      ]) {
        o.of.add(x).sub(y);
        o.ofp.add(x).sub(y);
      }
    }
  }
  for (let j = 0; j < LOOSE; j++) {
    const n = now + j,
      i = slotOf(n),
      o = air9[i],
      a = max(0, n + GRAB - X9),
      w = fract(n * 0.618 + 0.13),
      a3 = hash(i + 0.87),
      size = (tall ? 0.95 : 1.15) * mix(0.88, 1.14, a3);
    if (o.n >= 0 && n - o.n > LOOSE / 2) {
      o.of.set(0, 0, 0);
      o.ofp.set(0, 0, 0);
      o.v.set(0, 0, 0);
    }
    o.n = n;
    o.a = a;
    const far = (tall ? 0.42 : 0.5) * a ** (tall ? 0.8 : 0.76),
      th = (mix(48, -34, w) * PI) / 180 + 0.5 * sin(a * 0.42 + w * 5) * exp(-a * 0.12);
    o.p.set(
      take9.x + cos(th) * far,
      take9.y + sin(th) * far,
      take9.z + (mix(-2.2, 0.7, fract(n * 0.382 + 0.4)) - take9.z) * smooth(a / 3.5),
    );
    if (tall) o.p.y = min(o.p.y, live.inTop - 0.2);
    if (!j && u > GRAB) o.p.lerp(held9, smooth((u - GRAB) / 0.09)); // the one in the arm goes with it, so nothing bumps into an empty place
    o.r = size * (tall ? 0.42 : 0.38) * max(0.02, smooth((LOOSE - 0.75 - a) / 1.2));
    o.m = mix(0.8, 1.35, a3);
    o.free = smooth(a * 2.4);
    o.size = size;
  }
  for (let k = 0; k < 6; k++)
    for (let i = 0; i < LOOSE; i++)
      for (let j = 0; j < i; j++) {
        const a = air9[i],
          b = air9[j],
          dx = a.p.x - b.p.x,
          dy = a.p.y - b.p.y,
          R = a.r + b.r,
          l = Math.hypot(dx, dy);
        if (l >= R || l < 1e-5) continue;
        const e = 1 - l / R,
          w = (R * e * e * (3 - 2 * e) * 0.62) / l;
        a.p.x += dx * w * a.free;
        a.p.y += dy * w * a.free;
        b.p.x -= dx * w * b.free;
        b.p.y -= dy * w * b.free;
      }
  for (const o of air9) o.b.copy(o.p);
  solve(air9, LOOSE, { K: 3.2, C: 1.7, hit: 0.4, lim: 1.5, sweep: 0.5 });
  for (let i = 0; i < LOOSE; i++) {
    const o = air9[i],
      a2 = hash(i + 0.53),
      a3 = hash(i + 0.87),
      g = o.a <= 0 ? smooth((u - GRAB) / 0.09) : 0;
    P.copy(o.out);
    /* they fly along with the chain and end up in the phone's frame too */
    const fly = smooth((f - 0.04 - 0.008 * i) / 0.42),
      edge = live.rim((i + 0.5) / LOOSE);
    if (g > 0) P.lerp(held9, g);
    else {
      if (tall) P.y = min(P.y, live.inTop - 0.14);
      else P.x = max(P.x, -live.inLeft + 0.3);
    }
    P.lerp(v3.set(edge.x, edge.y, 0.02), fly);
    Q.setFromEuler(
      E.set(
        0.35 * sin(live.heroT * 0.31 + a2 * 9),
        0.5 * sin(live.heroT * 0.27 + a3 * 9) - 0.15,
        0.55 * (a2 - 0.5) + 0.22 * sin(live.heroT * 0.23 + a3 * 7) + o.ang * 1.6,
      ),
    );
    if (g > 0) Q.slerp(QE.setFromAxisAngle(Z, 0.1 * sin(u * 9)), 0.75 * g);
    const born = smooth((LOOSE - 0.75 - o.a) / 1.2),
      soft = clamp(-P.z / 3.4) * (1 - g),
      kd = SEQ9[i % 5],
      m = loose[kd],
      n = floor(i / 5),
      A = m.tint.array,
      gone = g > 0 ? smooth((1.005 - u) / 0.04) : 1;
    m.setMatrixAt(
      n,
      M.compose(
        P,
        Q,
        S.setScalar(
          max(
            0.0001,
            o.size *
              born *
              gone *
              mix(1, 0.4, fly) *
              (1 - smooth((f - 0.5) / 0.1)) *
              mix(1, 0.92, g),
          ),
        ),
      ),
    );
    col.copy(APP[kd]).lerp(PAPER, soft * 0.45);
    A[n * 4] = col.r;
    A[n * 4 + 1] = col.g;
    A[n * 4 + 2] = col.b;
    A[n * 4 + 3] = 0;
  }
  loose.forEach((o) => {
    o.instanceMatrix.needsUpdate = o.tint.needsUpdate = true;
  });
}

export {
  air9,
  CYCLE,
  N,
  CHIPS,
  root,
  core,
  stage,
  HOME,
  CORE,
  layPath,
  instanced,
  LINKS,
  plates,
  chips,
  apps,
  loose,
  ramp,
  tP,
  tB,
  tG,
  tL,
  tD,
  tA,
  onRings,
  Z,
  Y,
  X,
  basis,
  OPEN,
  BR,
  RN,
  ball0,
  col1,
  P,
  D,
  S,
  W0,
  Q,
  QE,
  E,
  M,
  col,
  ORDER,
  DROP9,
  cycle,
  NODES,
  TILE9,
  nodeAt,
  g0,
  g2,
  onPath,
  HUE9,
  chain,
  PLAIN,
  socket,
  under,
  passing,
  lean9,
  through,
  LIT9,
  deal,
  PEARL8,
  leave9,
  v3,
  setTint,
  take9,
  held9,
  drift,
};
