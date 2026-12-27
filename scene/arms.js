// The arms, and the bodies of the two people in the meeting.
import * as THREE from "three";
import { lite, PI, sin, cos, TAU, V, mix, smooth, clamp, max, abs, min, calm } from "./helpers";
import { dim } from "./night";
import { BODY, JM, SOUL } from "./orb";

/* ---------- arms ----------
   A short, plain arm: its own object, never part of the sphere. Always the same length and thickness; it only turns, slides and bends a little.
   The bend happens on the graphics card, so an arm costs next to nothing. A and C are its two ends, B is where the one soft bend pulls it. */
const ARMS = !/[?&]arms=off\b/.test(location.search); // the one switch: false (or ?arms=off) leaves the sphere without arms, and the lens glides on its own
const LIMB = (() => {
  const CAP = 8,
    TU = 26,
    NA = lite ? 22 : 32,
    p = [],
    ix = [],
    rows = [];
  for (let i = 0; i <= CAP; i++) {
    const a = (PI / 2) * (1 - i / CAP);
    rows.push([0, -sin(a), cos(a)]);
  }
  for (let i = 1; i < TU; i++) rows.push([i / TU, 0, 1]);
  for (let i = 0; i <= CAP; i++) {
    const a = ((PI / 2) * i) / CAP;
    rows.push([1, sin(a), cos(a)]);
  }
  const nor = [],
    uv = [];
  rows.forEach(([e, h, w], i) => {
    for (let a = 0; a <= NA; a++) {
      const t = (a / NA) * TAU;
      p.push(e, h, w);
      nor.push(cos(t), sin(t), 0);
      uv.push(e, a / NA);
      if (i < rows.length - 1 && a < NA) {
        const q = i * (NA + 1) + a;
        ix.push(q, q + NA + 1, q + 1, q + 1, q + NA + 1, q + NA + 2);
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  return g;
})();
function makeLimb(parent, r0, r1, body = BODY, cloth = null) {
  const u = {
    uA: { value: V() },
    uB: { value: V() },
    uC: { value: V() },
    uSide: { value: V(0, 0, 1) },
    uR: { value: new THREE.Vector2(r0, r1) },
  };
  const m = cloth
    ? dim(
        new THREE.MeshStandardMaterial({
          color: cloth,
          roughness: 0.82,
          side: THREE.DoubleSide,
          envMapIntensity: 0.7,
        }),
        ...[2, 1.85, 1.75], // dark cloth on a dark page: a little lighter instead
      )
    : new THREE.MeshLambertMaterial({ color: "#fff", toneMapped: false, side: THREE.DoubleSide });
  m.onBeforeCompile = (q) => {
    Object.assign(q.uniforms, cloth ? {} : body, u, { uTime: JM.uTime });
    q.vertexShader = q.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform vec3 uA,uB,uC,uSide; uniform vec2 uR; varying vec3 vOut;",
      )
      .replace(
        "#include <beginnormal_vertex>",
        `float e9=position.x, y9=1.-e9; vec3 T9=normalize(mix(uB-uA,uC-uB,e9)), W9=normalize(uSide-T9*dot(uSide,T9)), U9=cross(W9,T9), O9=U9*normal.x+W9*normal.y, objectNormal=normalize(O9*position.z+T9*position.y);`,
      )
      .replace(
        "#include <begin_vertex>",
        "vec3 transformed=uA*y9*y9+uB*2.*y9*e9+uC*e9*e9+(O9*position.z+T9*position.y)*mix(uR.x,uR.y,e9); vOut=normalMatrix*T9;",
      );
    if (cloth) return;
    q.fragmentShader = q.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform float uTime; varying vec3 vOut;\n" + SOUL,
      )
      .replace("#include <color_fragment>", "diffuseColor.rgb=vec3(0.);")
      .replace(
        "#include <emissivemap_fragment>",
        `vec3 toEye=normalize(vViewPosition), N=normalize(vNormal); if(dot(N,toEye)<0.) N=-N; totalEmissiveRadiance+=soul(normalize(N+normalize(vOut)*.3),toEye,uTime,.1)+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/200.;`,
      );
  };
  m.customProgramCacheKey = () => (cloth ? "cloth" : "limb");
  const g = new THREE.Mesh(LIMB, m);
  g.frustumCulled = false;
  g.layers.enable(1);
  parent.add(g);
  g.u = u;
  return g;
}
/* one continuous skin over a torso, two legs and two arms. It is grown once around the limbs in a standing pose with soft
   joins, and every point then follows the curves of the limbs nearest to it, so there is no seam at the hips or shoulders. */
const SKIN = (() => {
  const T = [V(0, 1.57, 0), V(0, 2.5, 0)],
    B = [
      [
        ...T,
        (u) => (u < 0.55 ? mix(0.33, 0.31, u / 0.55) : mix(0.31, 0.19, smooth((u - 0.55) / 0.45))),
      ],
    ];
  for (const e of [-1, 1])
    B.push([V(e * 0.155, 1.43, 0), V(e * 0.42, 0.17, 0), (u) => mix(0.18, 0.1435, u)]);
  for (const e of [-1, 1])
    B.push([V(e * 0.27, 2.17, 0), V(e * 1.07, 1.68, 0), (u) => mix(0.135, 0.118, u)]);
  const q = V(),
    c9 = V(),
    at = (k, x, y, z) => {
      const [a, b, rad] = B[k];
      q.subVectors(b, a);
      const L = q.lengthSq(),
        u = clamp(((x - a.x) * q.x + (y - a.y) * q.y + (z - a.z) * q.z) / L);
      c9.copy(a).addScaledVector(q, u);
      return [Math.hypot(x - c9.x, y - c9.y, z - c9.z) - rad(u), u];
    };
  const smin = (a, b, k) => {
      const h = max(k - abs(a - b), 0) / k;
      return min(a, b) - h * h * k * 0.25;
    },
    sd = (x, y, z) =>
      smin(
        smin(at(0, x, y, z)[0], smin(at(1, x, y, z)[0], at(2, x, y, z)[0], 0.05), 0.24),
        min(at(3, x, y, z)[0], at(4, x, y, z)[0]),
        0.16,
      );
  const h = lite ? 0.065 : 0.05,
    X0 = -1.26,
    Y0 = -0.04,
    Z0 = -0.44,
    nx = Math.ceil(2.52 / h) + 1,
    ny = Math.ceil(2.84 / h) + 1,
    nz = Math.ceil(0.88 / h) + 1,
    F = new Float32Array(nx * ny * nz),
    id = (i, j, k) => i + nx * (j + ny * k),
    cell = new Int32Array(nx * ny * nz).fill(-1),
    pts = [],
    ix = [];
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) F[id(i, j, k)] = sd(X0 + i * h, Y0 + j * h, Z0 + k * h);
  const grad = (p) => {
    const e = 0.004;
    return V(
      sd(p.x + e, p.y, p.z) - sd(p.x - e, p.y, p.z),
      sd(p.x, p.y + e, p.z) - sd(p.x, p.y - e, p.z),
      sd(p.x, p.y, p.z + e) - sd(p.x, p.y, p.z - e),
    ).normalize();
  };
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let n = 0;
        const p = V(),
          c = (a, b, d) => F[id(i + a, j + b, k + d)];
        for (const [a, b] of [
          [0, 1],
          [0, 2],
          [0, 4],
          [1, 3],
          [1, 5],
          [2, 3],
          [2, 6],
          [4, 5],
          [4, 6],
          [3, 7],
          [5, 7],
          [6, 7],
        ]) {
          const A = [a & 1, (a >> 1) & 1, a >> 2],
            D9 = [b & 1, (b >> 1) & 1, b >> 2],
            fa = c(...A),
            fb = c(...D9);
          if (fa < 0 == fb < 0) continue;
          const u = fa / (fa - fb);
          p.x += mix(A[0], D9[0], u);
          p.y += mix(A[1], D9[1], u);
          p.z += mix(A[2], D9[2], u);
          n++;
        }
        if (!n) continue;
        p.multiplyScalar(h / n);
        p.x += X0 + i * h;
        p.y += Y0 + j * h;
        p.z += Z0 + k * h;
        for (let w = 0; w < 3; w++) p.addScaledVector(grad(p), -sd(p.x, p.y, p.z));
        cell[id(i, j, k)] = pts.length;
        pts.push(p);
      }
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const f0 = F[id(i, j, k)] < 0;
        for (const [d, u, w] of [
          [
            [1, 0, 0],
            [0, 1, 0],
            [0, 0, 1],
          ],
          [
            [0, 1, 0],
            [0, 0, 1],
            [1, 0, 0],
          ],
          [
            [0, 0, 1],
            [1, 0, 0],
            [0, 1, 0],
          ],
        ]) {
          if (f0 == F[id(i + d[0], j + d[1], k + d[2])] < 0) continue;
          const g = (a, b) =>
              cell[id(i - a * u[0] - b * w[0], j - a * u[1] - b * w[1], k - a * u[2] - b * w[2])],
            a = g(0, 0),
            b = g(1, 0),
            c = g(1, 1),
            e = g(0, 1);
          if (f0) ix.push(a, b, c, a, c, e);
          else ix.push(a, c, b, a, e, c);
        }
      }
  const A1 = [],
    A2 = [],
    A3 = [],
    O = [[], [], []],
    N9 = [[], [], []];
  for (const p of pts) {
    const n = grad(p),
      L = B.map((_, k) => {
        const [d, u] = at(k, p.x, p.y, p.z),
          e = k ? (k % 2 ? -1 : 1) : 0;
        let w = max(0, 1 - max(0, d) / (k > 2 ? 0.17 : 0.2)) ** 2;
        if (e) w *= smooth(0.5 + (e * p.x) / 0.16);
        return { k, u, w };
      })
        .sort((a, b) => b.w - a.w)
        .slice(0, 3),
      sum = L[0].w + L[1].w + L[2].w;
    A1.push(L[0].k, L[0].u, L[0].w / sum, L[1].k);
    A2.push(L[1].u, L[1].w / sum, L[2].k, L[2].u);
    A3.push(L[2].w / sum);
    L.forEach(({ k, u }, j) => {
      const [a, b] = B[k],
        o = p.clone().sub(a.clone().lerp(b, u));
      O[j].push(o.x, o.y, o.z);
      N9[j].push(n.x, n.y, n.z);
    });
  }
  const g = new THREE.BufferGeometry(),
    put = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
  put(
    "position",
    pts.flatMap((p) => [p.x, p.y, p.z]),
    3,
  );
  put("w1", A1, 4);
  put("w2", A2, 4);
  put("w3", A3, 1);
  for (let j = 0; j < 3; j++) {
    put("o" + j, O[j], 3);
    put("n" + j, N9[j], 3);
  }
  g.setIndex(ix);
  g.rest = B.map(([a, b]) => b.clone().sub(a).normalize());
  return g;
})();
function makeSkin(parent, body, limbs, size) {
  const lat = V(1, 0, 0),
    u = { uK: { value: [] }, uLat: { value: lat }, uS: { value: size }, uT0: { value: SKIN.rest } },
    m = new THREE.MeshLambertMaterial({ color: "#fff", toneMapped: false, side: THREE.DoubleSide });
  m.onBeforeCompile = (q) => {
    Object.assign(q.uniforms, body, u, { uTime: JM.uTime });
    q.vertexShader = q.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
uniform vec3 uK[15],uT0[5],uLat; uniform float uS; attribute vec4 w1,w2; attribute float w3; attribute vec3 o0,o1,o2,n0,n1,n2; varying vec3 vOut;
void bone(float k,float u,float w,vec3 o,vec3 n,inout vec3 P,inout vec3 N,inout vec3 T){ if(w<.001) return; int i=int(k+.5)*3; vec3 A=uK[i],B=uK[i+1],C=uK[i+2]; float y=1.-u; vec3 t=normalize(mix(B-A,C-B,u)+vec3(0.,1e-5,0.)); mat3 F=mat3(uLat,vec3(0.,1.,0.),cross(uLat,vec3(0.,1.,0.)));
  vec3 a=F*uT0[int(k+.5)], c=cross(a,t), p=F*o*uS, q=F*n; float e=1./max(.08,1.+dot(a,t)); P+=w*(A*y*y+B*2.*y*u+C*u*u+p+cross(c,p)+cross(c,cross(c,p))*e); N+=w*(q+cross(c,q)+cross(c,cross(c,q))*e); T+=w*t; }`,
      )
      .replace(
        "#include <beginnormal_vertex>",
        "vec3 P9=vec3(0.),N9=vec3(0.),T9=vec3(0.); bone(w1.x,w1.y,w1.z,o0,n0,P9,N9,T9); bone(w1.w,w2.x,w2.y,o1,n1,P9,N9,T9); bone(w2.z,w2.w,w3,o2,n2,P9,N9,T9); vec3 objectNormal=normalize(N9);",
      )
      .replace("#include <begin_vertex>", "vec3 transformed=P9; vOut=normalMatrix*T9;");
    q.fragmentShader = q.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform float uTime; varying vec3 vOut;\n" + SOUL,
      )
      .replace("#include <color_fragment>", "diffuseColor.rgb=vec3(0.);")
      .replace(
        "#include <emissivemap_fragment>",
        `vec3 toEye=normalize(vViewPosition), N=normalize(vNormal); if(dot(N,toEye)<0.) N=-N; totalEmissiveRadiance+=soul(normalize(N+vOut*.3),toEye,uTime,.1)+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/200.;`,
      );
  };
  m.customProgramCacheKey = () => "skin";
  const g = new THREE.Mesh(SKIN, m);
  g.frustumCulled = false;
  g.layers.enable(1);
  parent.add(g);
  g.lat = lat;
  g.follow = (L) => {
    g.limbs = L;
    u.uK.value = L.flatMap((l) => [l.u.uA.value, l.u.uB.value, l.u.uC.value]);
  };
  g.follow(limbs);
  return g;
}
/* a damped spring: when the sculpture is thrown about, the jelly arrives a moment later */
const jig = { v: V(), last: V(), vel: V(), ready: false };
function jiggle(dt, now) {
  if (calm || dt <= 0) return;
  const j = JM.uJig.value,
    vx = jig.ready ? (now.x - jig.last.x) / dt : 0,
    vy = jig.ready ? (now.y - jig.last.y) / dt : 0,
    vz = now.z;
  jig.last.copy(now);
  jig.ready = true;
  D3.set(vx, vy, vz).clampScalar(-12, 12);
  const kick = (k) => D3.getComponent(k) - jig.vel.getComponent(k);
  const push = [-kick(0) * 0.05, -kick(1) * 0.045, kick(2) * 0.05];
  jig.vel.copy(D3);
  for (let i = 0; i < 3; i++) {
    let q = j.getComponent(i),
      v = jig.v.getComponent(i) + push[i];
    for (let s = 0; s < 4; s++) {
      v += ((-90 * q - 7 * v) * dt) / 4;
      q += (v * dt) / 4;
    }
    q = clamp(q, -0.06, 0.06);
    j.setComponent(i, q);
    jig.v.setComponent(i, v);
  }
}
const D3 = V();

/* a soft bend for an arm or leg of length L, towards (ux, uy, uz) */
const bend1 = V(),
  bend2 = V();
function elbow(l, L, ux, uy, uz) {
  const a = l.u.uA.value,
    b = l.u.uB.value,
    c = l.u.uC.value;
  if (a.distanceTo(c) > L * 0.985)
    c.sub(a)
      .setLength(L * 0.985)
      .add(a);
  const d = a.distanceTo(c),
    h = Math.sqrt(max(0, L * L - d * d)) * 0.86;
  b.copy(a).add(c).multiplyScalar(0.5);
  bend1.set(ux, uy, uz);
  bend2.subVectors(c, a).normalize();
  bend1.addScaledVector(bend2, -bend1.dot(bend2)).normalize();
  b.addScaledVector(bend1, h);
}

export { ARMS, makeLimb, makeSkin, elbow, jiggle, D3 };
