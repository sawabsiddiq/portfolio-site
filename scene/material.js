// One material shared by every small part, and the tools to build parts.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { joinParts, shareCorners } from "./merge";
import { live } from "./live";
import { accent, lite, tok, PAL, V, C, PI } from "./helpers";

/* ---------- one material for every small part ----------
   Each vertex says what it is made of (colour, metal, roughness, brand colour, shade), so a tile or a
   whole gate with gold, steel, enamel and jewels is a single draw call. */
const U = { uAccent: { value: accent }, uNight: live.night };
/* edges are blended from several samples per pixel. Without this, colours and normals are read just outside a shape's edge there,
   which left dark specks */
for (const lib of [THREE.ShaderChunk, ...Object.values(THREE.ShaderLib)])
  for (const k in lib)
    if (typeof lib[k] == "string")
      lib[k] = lib[k].replace(/^([ \t]*)varying /gm, "$1centroid varying ");
/* right at an outline a surface may point a little away from the viewer and mirror the dark side of the room: turn it back */
const faceViewer = (n) =>
  `{ vec3 v9=normalize(vViewPosition); ${n}=normalize(${n}+v9*max(0.,.22-dot(${n},v9))); }`;
function studio(loose = false) {
  const m = new THREE.MeshPhysicalMaterial({
    color: "#fff",
    clearcoat: 0.85,
    clearcoatRoughness: 0.09,
    anisotropy: lite ? 0 : 0.7,
    side: loose ? THREE.DoubleSide : THREE.FrontSide,
  });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        attribute vec4 aPart; attribute vec4 aSurf; centroid varying vec4 vPart,vSurf,vTint; centroid varying vec3 vGrain;
        #ifdef USE_INSTANCING
        attribute vec4 iTint;
        #endif`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vPart=aPart; vSurf=aSurf; vGrain=position; vTint=vec4(1.,1.,1.,0.);
        #ifdef USE_INSTANCING
        vTint=iTint;
        #endif`,
      );
    const lights = THREE.ShaderChunk.lights_physical_fragment
      .replace("material.clearcoat = clearcoat;", "material.clearcoat = clearcoat*(1.-vSurf.x);")
      .replace(
        "vec2 anisotropyV = anisotropyVector;",
        "vec2 anisotropyV = anisotropyVector*vSurf.x;",
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        centroid varying vec4 vPart,vSurf,vTint; centroid varying vec3 vGrain; uniform vec3 uAccent; uniform float uNight; float heat;
        float grain(vec3 p){ return fract(sin(dot(floor(p*300.),vec3(12.99,78.23,37.72)))*43758.5453); }`,
      )
      .replace(
        "#include <color_fragment>",
        `${loose ? "if(vTint.w<0.&&grain(vGrain)*.8+.2*(vGrain.x*2.4+.5)<-vTint.w*1.02) discard;" : ""}                       // a loose icon breaks into grains
        heat=clamp(vSurf.z+vTint.w*vPart.a,0.,1.);
        diffuseColor.rgb=mix(mix(vPart.rgb,vTint.rgb,vPart.a),uAccent*.92,heat)*mix(.38,1.,vSurf.w);`,
      )
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=vSurf.y;")
      .replace(
        "#include <metalnessmap_fragment>",
        "float metalnessFactor=vSurf.x*(1.-.85*vTint.w*vPart.a);",
      )
      .replace(
        "#include <normal_fragment_maps>",
        "#include <normal_fragment_maps>\n" + faceViewer("normal"),
      )
      .replace(
        "#include <clearcoat_normal_fragment_maps>",
        `#include <clearcoat_normal_fragment_maps>\n#ifdef USE_CLEARCOAT\n${faceViewer("clearcoatNormal")}\n#endif`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `totalEmissiveRadiance+=uAccent*heat*.1;
        if(uNight>0.) { float dark9=1.-smoothstep(.015,.2,dot(diffuseColor.rgb,vec3(.3,.6,.1))), edge9=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
          totalEmissiveRadiance+=vec3(.36,.27,.2)*uNight*dark9*(.05+smoothstep(.25,.95,edge9)); }   // in the evening dark things keep a soft warm edge`,
      )
      .replace("#include <lights_physical_fragment>", lights);
  };
  m.customProgramCacheKey = () => "studio" + loose;
  return m;
}
const STUDIO = studio(),
  GRAINS = studio(true);

/* What parts can be made of: [colour, metalness, roughness, takes the tile's tint, takes the brand colour] */
const F = {
  frame: ["#d79a62", 0.9, 0.34, 0, 0],
  board: ["#bcdac3", 0, 0.6, 0, 0],
  plate: [tok("coral"), 0, 0.55, 0, 0],
  rug: ["#f8efe1", 0, 0.85, 0, 0],
  rugRim: ["#efd8b4", 0, 0.8, 0, 0],
  suit: ["#6a5d54", 0, 0.78, 0, 0],
  lapel: ["#978778", 0, 0.74, 0, 0],
  blush: ["#fbd3c6", 0, 0.6, 0, 0],
  stepA: ["#fbeecb", 0, 0.6, 0, 0],
  stepB: ["#fae0a0", 0, 0.6, 0, 0],
  stepC: ["#f7cf6b", 0, 0.6, 0, 0],
  stepD: ["#f5c0bf", 0, 0.6, 0, 0],
  stepE: ["#f0a9b4", 0, 0.6, 0, 0],
  butter: ["#fae3ab", 0, 0.6, 0, 0],
  linen: ["#fffdf9", 0, 0.6, 0, 0],
  tie: [tok("coral-glyph"), 0, 0.5, 0, 0],
  wood: ["#ead7bb", 0, 0.55, 0, 0],
  seatA: [tok("rose"), 0, 0.55, 0, 0],
  seatB: [tok("butter"), 0, 0.55, 0, 0],
  screen: ["#fffaf2", 0, 0.4, 0, 0],
  shell: ["#fbf8f3", 0, 0.36, 0, 0],
  tint: ["#fff", 0, 0.3, 1, 0],
  tintMetal: ["#fff", 0.72, 0.34, 1, 0],
  gold: [PAL.gold, 1, 0.2, 0, 0],
  goldSatin: [PAL.gold, 1, 0.36, 0, 0],
  steel: [PAL.steel, 1, 0.3, 0, 0],
  bright: ["#e8ebef", 1, 0.14, 0, 0],
  ink: [PAL.ink, 0.15, 0.3, 0, 0],
  inkTint: [PAL.ink, 0.1, 0.3, 0.62, 0],
  groove: ["#b5aca1", 1, 0.4, 0, 0],
  ivory: [PAL.ivory, 0, 0.34, 0, 0],
  back: ["#ece4d9", 0, 0.5, 0, 0],
  pearl: [PAL.pearl, 0, 0.3, 0, 0],
  sage: [PAL.sage, 0, 0.3, 0, 0],
  blue: [tok("sage"), 0, 0.28, 0, 0],
  azure: [tok("butter"), 0, 0.28, 0, 0],
  deep: [tok("coral"), 0, 0.2, 0, 0],
  sand: [tok("rose"), 0, 0.4, 0, 0],
  black: ["#0e0d0d", 0, 0.22, 0, 0],
  lining: ["#4a4440", 0.6, 0.35, 0, 0],
  mist: ["#e4ddd3", 0, 0.4, 0, 0],
  sky: ["#f3e6cf", 0, 0.32, 0, 0],
  skyPale: ["#f8f1e6", 0, 0.32, 0, 0],
  brand: ["#fff", 0, 0.24, 0, 1],
};
const at = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) =>
  g.applyMatrix4(
    new THREE.Matrix4().compose(
      V(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
      V(1, 1, 1),
    ),
  );
function part(geo, finish, shade) {
  const [col, metal, rough, tint, brand] = F[finish],
    g = geo.index ? geo.toNonIndexed() : geo,
    n = g.attributes.position.count,
    c = C(col),
    a = new Float32Array(n * 4),
    b = new Float32Array(n * 4),
    p = g.attributes.position;
  for (let i = 0; i < n; i++) {
    const j = i * 4;
    a[j] = c.r;
    a[j + 1] = c.g;
    a[j + 2] = c.b;
    a[j + 3] = tint;
    b[j] = metal;
    b[j + 1] = rough;
    b[j + 2] = brand;
    b[j + 3] = shade ? shade(p.getX(i), p.getY(i), p.getZ(i)) : 1;
  }
  g.setAttribute("aPart", new THREE.BufferAttribute(a, 4));
  g.setAttribute("aSurf", new THREE.BufferAttribute(b, 4));
  return g;
}
const build = (list) => shareCorners(joinParts(list), 1e-5);
const box = (w, h, d, r = 0.02, s = 2) => new RoundedBoxGeometry(w, h, d, s, r);
const torus = (r, t, a = 96, b = 8) => new THREE.TorusGeometry(r, t, b, a);
const cyl = (r, h, n = 16) => new THREE.CylinderGeometry(r, r, h, n).rotateX(PI / 2); // axis towards the viewer
const ball = (r, a = 16, b = 12) => new THREE.SphereGeometry(r, a, b);
const ext = (s, depth, bevel = 0.01, seg = 3, curve = 12) =>
  new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    bevelSegments: seg,
    curveSegments: curve,
  });
const poly = (pts) => {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => s[i ? "lineTo" : "moveTo"](x, y));
  s.closePath();
  return s;
};
function roundRect(w, h, r) {
  const s = new THREE.Shape(),
    x = w / 2,
    y = h / 2;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.absarc(x - r, -y + r, r, -PI / 2, 0);
  s.lineTo(x, y - r);
  s.absarc(x - r, y - r, r, 0, PI / 2);
  s.lineTo(-x + r, y);
  s.absarc(-x + r, y - r, r, PI / 2, PI);
  s.lineTo(-x, -y + r);
  s.absarc(-x + r, -y + r, r, PI, PI * 1.5);
  return s;
}
const add = (geo, mat, parent) => {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
};

export {
  U,
  studio,
  STUDIO,
  GRAINS,
  at,
  part,
  build,
  box,
  torus,
  cyl,
  ball,
  ext,
  poly,
  roundRect,
  add,
};
