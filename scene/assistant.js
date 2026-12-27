// An assistant that takes on the busywork: the pearl in its glasses, running a machine with ten soft arms.
import * as THREE from "three";
import { live } from "./live";
import {
  C,
  PAL,
  PI,
  TAU,
  V,
  calm,
  clamp,
  cos,
  exp,
  floor,
  fract,
  hash,
  lite,
  max,
  min,
  mix,
  sin,
  smooth,
} from "./helpers";
import { D, P, Q, S, Z, core, instanced, root } from "./sculpture";
import { drawMark } from "./logos";
import {
  STUDIO,
  U,
  add,
  at,
  ball,
  box,
  build,
  cyl,
  ext,
  part,
  poly,
  roundRect,
  torus,
} from "./material";
import { acts, cG, cV, cY, carry, done4, setI, xf } from "./projects";
import { canvasTexture } from "./studio";
import { elbow, makeLimb } from "./arms";
import { mass, solve } from "./physics";

/* what each of its three jobs is */
const JOBS = [
  { n: "Inbox", line: "Sorts messages and email, drafts replies and asks before sending." },
  {
    n: "Meetings",
    line: "Checks tomorrow’s calendar and prepares a short brief for every meeting.",
  },
  { n: "Research", line: "Reads sources in its own browser and writes up what it finds." },
];
const agent = {
  job: 0,
  arms: 10,
  props: 10,
  tiles: true,
  asks: true,
  glasses: true,
  wear: -1,
  name: "",
};
/* the machine the assistant is run with. The pearl sits on top in round glasses, two hands on the levers; ten soft arms fan out
   from the body and each has one small thing to do. The three arms of the current job come forward, the others carry on behind. */
const FLOOR1 = -1.42,
  SEAT1 = 0.76,
  PEARL1 = 0.76;
/* az: where round the body an arm begins (0 is the front). out, in: which way it leaves the body and which way it arrives. far, near: where it works, [x,y,z,size] */
const ARMS1 = [
  [
    158,
    -0.16,
    [-0.95, 0.35, -0.5],
    0.95,
    [0.05, 1, 0.1],
    0.6,
    [-1.08, 1.0, -0.1, 0.8],
    [-1.06, 0.96, 0.35, 1],
    -1,
  ],
  [
    128,
    -0.28,
    [-1, 0.3, -0.4],
    0.85,
    [-0.45, 0.85, 0],
    0.5,
    [-1.68, 0.72, -0.35, 0.74],
    [-1.48, 0.62, 0.4, 1.1],
    2,
  ],
  [
    98,
    -0.42,
    [-1, -0.05, -0.1],
    0.7,
    [-0.8, 0.45, 0.1],
    0.5,
    [-1.86, 0.08, -0.2, 0.74],
    [-1.5, 0.1, 0.5, 1.1],
    1,
  ],
  [
    72,
    -0.58,
    [-1, -0.35, 0.3],
    0.6,
    [-0.75, 0.6, 0.2],
    0.45,
    [-1.74, -0.56, 0.05, 0.72],
    [-1.36, -0.36, 0.7, 1.1],
    0,
  ],
  [
    44,
    -0.72,
    [-0.8, 0.55, 0.8],
    0.62,
    [-0.25, -1, 0.1],
    0.5,
    [-1.3, -1.0, 0.62, 0.86],
    [-1.22, -0.98, 0.8, 1],
    0,
  ],
];
const armSpec = [-1, 1].flatMap((e) =>
  ARMS1.map(([az, y, o, ol, a, al, far, near, job], j) => ({
    e,
    j,
    job: e < 0 ? job : [-1, 2, 0, 1, 2][j],
    base: V(e * sin((az * PI) / 180) * 0.62, y, cos((az * PI) / 180) * 0.56),
    out: V(-e * o[0], o[1], o[2])
      .normalize()
      .multiplyScalar(ol),
    inn: V(-e * a[0], a[1], a[2])
      .normalize()
      .multiplyScalar(al),
    far: V(-e * far[0], far[1], far[2]),
    fs: far[3],
    near: V(-e * near[0], near[1], near[2]),
    ns: near[3],
  })),
);
const bx = (w, h, d, r = 0.02, s = 2) => box(w, h, d, r, lite ? min(s, 2) : s);
const hoses = (() => {
  const N1 = 10,
    TU = lite ? 34 : 46,
    CAP = 6,
    NA = lite ? 14 : 18,
    p = [],
    nor = [],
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
  rows.forEach(([u, h, w], i) => {
    for (let a = 0; a <= NA; a++) {
      const t = (a / NA) * TAU;
      p.push(u, h, w);
      nor.push(cos(t), sin(t), 0);
      if (i < rows.length - 1 && a < NA) {
        const q = i * (NA + 1) + a;
        ix.push(q, q + NA + 1, q + 1, q + 1, q + NA + 1, q + NA + 2);
      }
    }
  });
  const g = new THREE.InstancedBufferGeometry();
  g.instanceCount = N1;
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(ix);
  const at1 = (n, k) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(N1 * k), k);
      a.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(n, a);
      return a;
    },
    A = ["iA", "iB", "iC", "iD"].map((n) => at1(n, 3)),
    R = at1("iR", 2),
    T = at1("iT", 4);
  /* the bend happens on the graphics card: one soft curve through four points, thinner towards the end */
  const head =
      "#include <common>\nattribute vec3 iA,iB,iC,iD; attribute vec2 iR; attribute vec4 iT; centroid varying vec2 vRun; centroid varying vec4 vTone;",
    bend = `float u1=position.x, w1=1.-u1; vec3 T1=normalize((iB-iA)*w1*w1+(iC-iB)*2.*w1*u1+(iD-iC)*u1*u1+vec3(0.,1e-5,0.)), S1=normalize(cross(T1,normalize(vec3(.13,.21,1.)))), U1=cross(S1,T1), O1=S1*normal.x+U1*normal.y; float r1=mix(iR.x,iR.y,pow(u1,.8));
    vec3 P1=iA*w1*w1*w1+iB*3.*w1*w1*u1+iC*3.*w1*u1*u1+iD*u1*u1*u1+(O1*position.z+T1*position.y)*r1; vRun=vec2(u1,iR.x); vTone=iT;`;
  const m = new THREE.MeshPhysicalMaterial({
    roughness: 0.5,
    clearcoat: 0.35,
    clearcoatRoughness: 0.35,
  });
  m.onBeforeCompile = (q) => {
    q.vertexShader = q.vertexShader
      .replace("#include <common>", head)
      .replace(
        "#include <beginnormal_vertex>",
        bend + " vec3 objectNormal=normalize(O1*position.z+T1*position.y);",
      )
      .replace("#include <begin_vertex>", "vec3 transformed=P1;");
    q.fragmentShader = q.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\ncentroid varying vec2 vRun; centroid varying vec4 vTone; uniform vec3 uAccent;",
      )
      .replace(
        "#include <color_fragment>",
        `float k1=vRun.x*12., d1=abs(fract(k1)-.5), s1=fwidth(k1)*.7, ring1=(1.-smoothstep(.09,.09+s1+.03,d1))*step(.5,k1)*(1.-step(11.4,k1))*clamp(1.4-s1*1.6,0.,1.); diffuseColor.rgb=mix(vTone.rgb*(1.-.07*vRun.x),uAccent,ring1*(.22+.34*vTone.a));`,
      );
    q.uniforms.uAccent = U.uAccent;
  };
  m.customProgramCacheKey = () => "hose";
  const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  dm.onBeforeCompile = (q) => {
    q.vertexShader = q.vertexShader
      .replace("#include <common>", head)
      .replace("#include <begin_vertex>", bend + " vec3 transformed=P1;");
  };
  dm.customProgramCacheKey = () => "hoseDepth";
  const o = new THREE.Mesh(g, m);
  o.customDepthMaterial = dm;
  o.castShadow = o.receiveShadow = true;
  o.frustumCulled = false;
  o.put = (i, a, b, c, d, r, s, tone, lit) => {
    [a, b, c, d].forEach((v, k) => A[k].setXYZ(i, v.x, v.y, v.z));
    R.setXY(i, r, s);
    T.setXYZW(i, tone.r, tone.g, tone.b, lit);
  };
  o.done = () => [...A, R, T].forEach((q) => (q.needsUpdate = true));
  return o;
})();
const slabY = (f) => {
  const q = smooth((f - 0.3) / 0.4);
  return mix(-0.035, FLOOR1 + 0.05, q) + 0.12 * sin(q * PI);
};
const dock = [],
  bits = (() => {
    const g = new THREE.Group();
    root.add(g);
    g.add(hoses);
    /* ---- the machine ---- */
    const body = new THREE.Group();
    g.add(body);
    const vec = (L) => L.map((q) => new THREE.Vector2(...q)),
      lathe = (L, seg = lite ? 48 : 88, n = lite ? 22 : 44) =>
        new THREE.LatheGeometry(new THREE.SplineCurve(vec(L)).getPoints(n), seg);
    {
      const y0 = FLOOR1,
        L = [
          part(
            lathe([
              [0, y0],
              [0.5, y0],
              [0.6, y0 + 0.015],
              [0.62, y0 + 0.05],
              [0.58, y0 + 0.085],
              [0.4, y0 + 0.11],
              [0.24, y0 + 0.15],
              [0.2, y0 + 0.24],
            ]),
            "pearl",
          ),
          part(
            torus(0.605, 0.022, lite ? 64 : 96, 10)
              .rotateX(PI / 2)
              .translate(0, y0 + 0.045, 0),
            "butter",
          ),
          part(
            lathe([
              [0.18, -1.24],
              [0.3, -1.2],
              [0.5, -1.08],
              [0.63, -0.9],
              [0.685, -0.68],
              [0.67, -0.45],
              [0.6, -0.25],
              [0.5, -0.1],
              [0.44, -0.03],
            ]),
            "pearl",
          ),
          part(
            torus(0.225, 0.03, 56, 12)
              .rotateX(PI / 2)
              .translate(0, -1.235, 0),
            "goldSatin",
          ),
          part(
            torus(0.683, 0.024, lite ? 72 : 112, 12)
              .rotateX(PI / 2)
              .translate(0, -0.8, 0),
            "butter",
          ),
          /* the open seat, with a soft rim */
          part(
            lathe([
              [0.2, -0.1],
              [0.38, -0.075],
              [0.53, 0.02],
              [0.63, 0.17],
              [0.655, 0.24],
              [0.63, 0.255],
              [0.6, 0.2],
              [0.5, 0.06],
              [0.34, -0.02],
              [0, -0.05],
            ]),
            "butter",
          ),
          part(
            torus(0.63, 0.036, lite ? 72 : 112, 14)
              .rotateX(PI / 2)
              .translate(0, 0.24, 0),
            "plate",
          ),
        ];
      for (const o of armSpec)
        L.push(
          part(
            torus(0.128, 0.03, lite ? 24 : 40, lite ? 8 : 10)
              .applyQuaternion(
                new THREE.Quaternion().setFromUnitVectors(Z, o.out.clone().normalize()),
              )
              .translate(o.base.x * 1.02, o.base.y, o.base.z * 1.02),
            "goldSatin",
          ),
        );
      /* a small panel in front, with a dial */
      const front = (q) => q.rotateX(-0.07).translate(0, -0.6, 0.655);
      L.push(
        front(part(ext(roundRect(0.62, 0.27, 0.12), 0.05, 0.018, 5, 16), "linen")),
        front(part(torus(0.075, 0.012, 40, 10).translate(-0.19, 0, 0.075), "goldSatin")),
        front(part(cyl(0.066, 0.012, 32).translate(-0.19, 0, 0.07), "screen")),
      );
      for (const e of [-1, 1])
        L.push(
          part(
            ball(0.1, 20, 14)
              .scale(1, 0.62, 1)
              .translate(e * 0.47, 0.045, 0.6),
            "pearl",
          ),
          part(
            torus(0.05, 0.012, 28, 8)
              .rotateX(PI / 2)
              .translate(e * 0.47, 0.105, 0.6),
            "goldSatin",
          ),
        );
      add(build(L), STUDIO, body);
    }
    const needle = add(
      build([part(bx(0.012, 0.055, 0.01, 0.004, 1).translate(0, 0.022, 0), "deep")]),
      STUDIO,
      body,
    );
    needle.position.set(-0.19, -0.588, 0.735);
    const lights = instanced(build([part(ball(0.034, 20, 14).scale(1, 1, 0.6), "tint")]), 3);
    body.add(lights);
    const levers = [-1, 1].map((e) => {
      const o = add(
        build([
          part(new THREE.CylinderGeometry(0.02, 0.024, 0.2, 16).translate(0, 0.1, 0), "goldSatin"),
          part(ball(0.07, 20, 14).translate(0, 0.22, 0), "deep"),
        ]),
        STUDIO,
        body,
      );
      o.position.set(e * 0.47, 0.08, 0.6);
      return o;
    });
    const hands1 = [-1, 1].map(() => makeLimb(g, 0.098, 0.09));
    hands1.forEach((o) => {
      o.visible = false;
      o.castShadow = false;
    });
    /* ---- glasses, and what else it can wear ---- */
    const specs = new THREE.Group();
    core.add(specs);
    {
      const LR = 0.262,
        L = [],
        glare = canvasTexture(160, 160, (c, w) => {
          const l = c.createLinearGradient(w * 0.1, w * 0.05, w * 0.85, w);
          l.addColorStop(0, "rgba(255,255,255,.62)");
          l.addColorStop(0.34, "rgba(255,255,255,.14)");
          l.addColorStop(0.6, "rgba(255,255,255,.04)");
          l.addColorStop(1, "rgba(255,255,255,.22)");
          c.fillStyle = l;
          c.beginPath();
          c.arc(w / 2, w / 2, w / 2 - 1, 0, TAU);
          c.fill();
        }),
        gm = new THREE.MeshBasicMaterial({
          map: glare,
          transparent: true,
          depthWrite: false,
          toneMapped: false,
        });
      for (const e of [-1, 1]) {
        const d = V(e * 0.298, 0.07, 0.95).normalize(),
          q = new THREE.Quaternion().setFromUnitVectors(Z, d);
        L.push(
          part(
            torus(LR, 0.023, 56, 14)
              .applyQuaternion(q)
              .translate(d.x * 1.045, d.y * 1.045, d.z * 1.045),
            "frame",
          ),
        );
        const o = new THREE.Mesh(new THREE.CircleGeometry(LR - 0.008, 48), gm);
        o.quaternion.copy(q);
        o.position.copy(d).multiplyScalar(1.05);
        o.renderOrder = 5;
        specs.add(o);
      }
      L.push(
        part(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([
              V(-0.062, 0.1, 1.035),
              V(-0.03, 0.135, 1.06),
              V(0.03, 0.135, 1.06),
              V(0.062, 0.1, 1.035),
            ]),
            16,
            0.021,
            10,
          ),
          "frame",
        ),
      );
      add(build(L), STUDIO, specs).receiveShadow = false;
    }
    specs.on = 1;
    specs.visible = false;
    const wear = [
      null,
      build([
        ...[-1, 1].map((e) =>
          part(
            ext(
              poly([
                [0, -0.03],
                [e * 0.23, -0.13],
                [e * 0.23, 0.13],
                [0, 0.03],
              ]),
              0.05,
              0.02,
              4,
            ).translate(0, -0.5, 0.86),
            "brand",
          ),
        ),
        part(ball(0.065, 24, 16).translate(0, -0.5, 0.92), "deep"),
      ]),
      build([
        part(new THREE.TorusGeometry(1.0, 0.045, 12, 64, PI).translate(0, 0.02, 0.1), "goldSatin"),
        ...[-1, 1].map((e) =>
          part(
            new THREE.CapsuleGeometry(0.13, 0.12, 8, 24).translate(e * 0.99, -0.06, 0.12),
            "brand",
          ),
        ),
        part(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([
              V(-0.97, -0.16, 0.2),
              V(-0.82, -0.42, 0.55),
              V(-0.42, -0.46, 0.88),
            ]),
            24,
            0.022,
            10,
          ),
          "goldSatin",
        ),
        part(ball(0.06, 20, 14).translate(-0.4, -0.46, 0.89), "brand"),
      ]),
    ].map((q) => {
      if (!q) return {};
      const o = add(q, STUDIO, core);
      o.on = 0;
      o.visible = false;
      return o;
    });
    const plateTex = canvasTexture(768, 224, () => {}),
      pc = plateTex.image.getContext("2d"),
      plate = new THREE.Group();
    add(
      build([part(ext(roundRect(0.98, 0.32, 0.16), 0.05, 0.014, 5, 20), "linen")]),
      STUDIO,
      plate,
    );
    const plateM = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 0.28),
      new THREE.MeshBasicMaterial({ map: plateTex, transparent: true, toneMapped: false }),
    );
    plateM.position.z = 0.068;
    plate.add(plateM);
    plate.on = 0;
    body.add(plate);
    /* ---- the ten things ---- */
    const env = (w, h, f = "linen", s = "deep") => [
      part(bx(w, h, 0.045, 0.02, 3), f),
      part(
        ext(
          poly([
            [-w / 2 + 0.02, h / 2 - 0.02],
            [w / 2 - 0.02, h / 2 - 0.02],
            [0, -h * 0.08],
          ]),
          0.01,
          0.006,
          2,
        ).translate(0, 0, 0.022),
        "sand",
      ),
      part(cyl(0.036, 0.016, 24).translate(0, -h * 0.05, 0.04), s),
    ];
    const ln = (f, w, x, y, z = 0.04, h = 0.032) =>
        part(bx(w, h, 0.012, 0.0055, 2).translate(x, y, z), f),
      page = (f = "linen", mark = "groove") => [
        part(bx(0.3, 0.4, 0.03, 0.014, 3), f),
        ln("ink", 0.15, -0.045, 0.13, 0.02),
        ln("groove", 0.21, 0, 0.06, 0.02),
        ln(mark, 0.21, 0, 0, 0.02),
        ln("groove", 0.15, -0.03, -0.06, 0.02),
      ];
    /* plain pictures for the kinds of app it works with */
    const SIGNS = {
      mail: [
        ["#f08a6c", "M3 5h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"],
        ["#fffdf9", "M2.6 7.2 12 14l9.4-6.8 1 1.5L12 16.2 1.6 8.700z"],
      ],
      video: [
        ["#86b99a", "M3 6h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"],
        ["#86b99a", "M17.500 10.500 23 7v10l-5.500-3.500z"],
      ],
      files: [
        [
          "#e9b949",
          "M3 4h6l2.500 3H21a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
        ],
        ["#fbe3a4", "M1 10.500h22V18a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2z"],
      ],
      calendar: [
        ["#f3e6d3", "M4 3h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"],
        ["#f08a6c", "M4 3h16a2 2 0 0 1 2 2v3.500H2V5a2 2 0 0 1 2-2z"],
        [
          "#5b524b",
          "M6 11h3v3H6zM10.500 11h3v3h-3zM15 11h3v3h-3zM6 15.500h3v3H6zM10.500 15.500h3v3h-3z",
        ],
      ],
      notes: [
        ["#f3e6d3", "M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"],
        ["#5b524b", "M7 6h10v1.800H7zM7 10h10v1.800H7zM7 14h6v1.800H7z"],
      ],
    };
    const appTile = (nm) => {
      const o = new THREE.Group();
      add(build([part(bx(0.27, 0.27, 0.05, 0.024, 5), "pearl")]), STUDIO, o);
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(0.19, 0.19),
        new THREE.MeshBasicMaterial({
          transparent: true,
          toneMapped: false,
          map: canvasTexture(192, 192, (c) => {
            if (SIGNS[nm]) {
              c.save();
              c.scale(8, 8);
              for (const [tone, d] of SIGNS[nm]) {
                c.fillStyle = tone;
                c.fill(new Path2D(d));
              }
              c.restore();
            } else drawMark(c, nm, 192);
          }),
        }),
      );
      m.position.z = 0.028;
      o.add(m);
      return o;
    };
    const tick = () => [
      part(cyl(0.1, 0.04, 36), "sage"),
      part(bx(0.026, 0.065, 0.02, 0.008, 1).rotateZ(0.8).translate(-0.026, -0.012, 0.026), "linen"),
      part(bx(0.026, 0.11, 0.02, 0.008, 1).rotateZ(-0.7).translate(0.018, 0.004, 0.026), "linen"),
    ];
    const things = armSpec.map(() => {
        const o = new THREE.Group();
        g.add(o);
        return o;
      }),
      on1 = (i, L) => add(build(L), STUDIO, things[i]);
    on1(0, env(0.46, 0.33));
    const okay = on1(0, tick());
    const sheets = [-1, 1].map((e) => {
      const o = on1(1, page("linen", e < 0 ? "butter" : "sage"));
      return o;
    });
    on1(2, [
      part(cyl(0.265, 0.07, 56), "pearl"),
      part(torus(0.265, 0.036, 64, 12), "butter"),
      ...[0, 1, 2, 3].map((k) =>
        part(
          bx(0.022, 0.05, 0.01, 0.004, 1)
            .translate(0, 0.195, 0.04)
            .rotateZ((k * PI) / 2),
          "groove",
        ),
      ),
      part(cyl(0.028, 0.03, 20).translate(0, 0, 0.055), "deep"),
    ]);
    const hour = on1(2, [part(bx(0.034, 0.13, 0.014, 0.006, 2).translate(0, 0.055, 0.045), "ink")]),
      minute = on1(2, [part(bx(0.026, 0.19, 0.014, 0.006, 2).translate(0, 0.085, 0.055), "ink")]);
    on1(3, [
      part(bx(0.66, 0.47, 0.06, 0.03, 4), "pearl"),
      part(bx(0.58, 0.39, 0.014, 0.006, 2).translate(0, 0, 0.03), "screen"),
      part(bx(0.15, 0.075, 0.02, 0.009, 3).translate(0.17, -0.125, 0.04), "deep"),
    ]);
    const typed = [
      [0.42, 0.11, "ink"],
      [0.46, 0.035, "groove"],
      [0.3, -0.04, "groove"],
    ].map(([w, y, f]) => {
      const o = on1(3, [part(bx(w, 0.036, 0.012, 0.0055, 2).translate(w / 2, 0, 0), f)]);
      o.position.set(-0.235, y, 0.043);
      return o;
    });
    on1(4, env(0.3, 0.21));
    const plug = on1(5, [
      part(new THREE.CapsuleGeometry(0.075, 0.1, 8, 24), "butter"),
      part(bx(0.026, 0.09, 0.02, 0.008, 1).translate(-0.035, 0.155, 0), "steel"),
      part(bx(0.026, 0.09, 0.02, 0.008, 1).translate(0.035, 0.155, 0), "steel"),
      part(
        torus(0.077, 0.012, 32, 8)
          .rotateX(PI / 2)
          .translate(0, 0.03, 0),
        "deep",
      ),
    ]);
    on1(6, [
      part(bx(0.7, 0.5, 0.06, 0.03, 4), "pearl"),
      part(bx(0.66, 0.09, 0.02, 0.009, 3).translate(0, 0.185, 0.026), "sand"),
      ...["deep", "butter", "sage"].map((f, i) =>
        part(cyl(0.022, 0.016, 16).translate(-0.27 + i * 0.065, 0.185, 0.04), f),
      ),
      part(bx(0.24, 0.23, 0.014, 0.006, 2).translate(-0.175, -0.04, 0.034), "skyPale"),
      ln("ink", 0.22, 0.12, 0.05),
      ln("groove", 0.26, 0.14, -0.02),
      ln("groove", 0.2, 0.11, -0.09),
    ]);
    const pointer1 = on1(6, [
      part(
        ext(
          poly([
            [0, 0],
            [0.04, -0.115],
            [0.062, -0.07],
            [0.11, -0.062],
          ]),
          0.016,
          0.006,
          2,
        ),
        "ink",
      ),
    ]);
    on1(7, [
      part(bx(0.36, 0.64, 0.06, 0.03, 5), "ink"),
      part(bx(0.31, 0.56, 0.014, 0.006, 3).translate(0, 0, 0.029), "screen"),
      part(bx(0.31, 0.07, 0.01, 0.004, 2).translate(0, 0.245, 0.036), "sage"),
    ]);
    const talk1 = [
      [-0.03, 0.135, 0.2, "mist"],
      [0.035, 0.045, 0.19, "sage"],
      [-0.045, -0.045, 0.17, "mist"],
      [0.025, -0.14, 0.21, "sage"],
    ].map(([x, y, w, f]) => {
      const o = on1(7, [part(bx(w, 0.066, 0.02, 0.0095, 3), f)]);
      o.position.set(x, y, 0.045);
      return o;
    });
    on1(8, [
      part(bx(0.6, 0.56, 0.06, 0.03, 4), "pearl"),
      part(bx(0.6, 0.12, 0.066, 0.03, 4).translate(0, 0.22, 0.002), "deep"),
      ...[-0.16, 0.16].map((x) =>
        part(new THREE.CapsuleGeometry(0.018, 0.05, 6, 12).translate(x, 0.285, 0.03), "goldSatin"),
      ),
      ...[...Array(12)].map((_, i) =>
        part(
          bx(0.095, 0.085, 0.012, 0.005, 2).translate(
            ((i % 4) - 1.5) * 0.128,
            0.085 - floor(i / 4) * 0.115,
            0.032,
          ),
          "mist",
        ),
      ),
    ]);
    const booked = [
      [0, 0, "butter", 1],
      [1, 1, "sage", 2],
      [3, 2, "plate", 1],
    ].map(([c, r, f, w]) => {
      const o = on1(8, [part(bx(0.095 + 0.128 * (w - 1), 0.085, 0.03, 0.012, 3), f)]);
      o.position.set((c - 1.5 + (w - 1) / 2) * 0.128, 0.085 - r * 0.115, 0.045);
      return o;
    });
    on1(
      9,
      page("linen", "butter").map((q) => q.rotateX(-PI / 2)),
    );
    /* trays and the pile of finished work stand on the floor in front */
    const low = [new THREE.Group(), new THREE.Group()];
    low.forEach((o) => g.add(o));
    const tray = (x, f) => [
      part(bx(0.4, 0.04, 0.32, 0.018, 3).translate(x, 0.02, 0), f),
      part(bx(0.4, 0.12, 0.03, 0.014, 3).translate(x, 0.06, 0.155), f),
      part(bx(0.4, 0.2, 0.03, 0.014, 3).translate(x, 0.1, -0.155), f),
      ...[-1, 1].map((e) =>
        part(bx(0.03, 0.13, 0.32, 0.014, 3).translate(x + e * 0.19, 0.07, 0), f),
      ),
    ];
    add(
      build([
        ...tray(-0.24, "butter"),
        ...tray(0.24, "seatA"),
        ...env(0.29, 0.2).map((q) => at(q, -0.24, 0.13, -0.05, -0.25)),
        ...env(0.29, 0.2).map((q) => at(q, 0.24, 0.12, -0.06, -0.2)),
      ]),
      STUDIO,
      low[0],
    );
    low[0].position.set(-1.42, FLOOR1, 0.74);
    add(
      build([part(bx(0.46, 0.05, 0.5, 0.022, 4).translate(0, 0.025, 0), "sage")]),
      STUDIO,
      low[1],
    );
    const leaf = build(page().map((q) => q.rotateX(-PI / 2))),
      pile = [0, 1, 2, 3].map((i) => {
        const o = add(leaf, STUDIO, low[1]);
        o.rotation.y = (hash(i * 3.1) - 0.5) * 0.22;
        return o;
      }),
      stamp = add(build(tick().map((q) => q.rotateX(-PI / 2 + 0.5))), STUDIO, low[1]);
    low[1].position.set(1.36, FLOOR1, 0.74);
    const tiles = ["WhatsApp", "calendar", "notes"].map((n) => {
        const o = appTile(n);
        g.add(o);
        o.on = 0;
        return o;
      }),
      pinned = ["mail", "video", "files"].map((n, j) => {
        const o = appTile(n),
          i = [3, 2, 1][j];
        things[i].add(o);
        o.position.set(
          ...[
            [0.2, 0.25, 0.07],
            [-0.14, 0.25, 0.08],
            [-0.2, 0.24, 0.07],
          ][j],
        );
        o.on = 0;
        return o;
      }),
      TO1 = [7, 8, 6],
      CORNER1 = [
        [0.13, 0.3, 0.08],
        [0.19, 0.27, 0.08],
        [0.22, 0.25, 0.08],
      ];
    /* ---- how it moves ---- */
    const arms = armSpec.map((o) => {
        const q = {
          ...mass(0.26, 1),
          o,
          act: o.job == 0 ? 1 : 0,
          on: 1,
          has: 1,
          lead: V(),
          A: V(),
          B: V(),
          C: V(),
          D: V(),
          tone: C(["#fbf7f1", "#f8e2ac"][(o.j + (o.e > 0 ? 1 : 0)) % 2]),
        };
        dock.push(q);
        return q;
      }),
      pads = instanced(
        build([
          part(ball(0.1, 28, 20).scale(1, 1, 0.8), "tint"),
          part(torus(0.092, 0.016, 36, 10).translate(0, 0, -0.03), "goldSatin"),
        ]),
        10,
      );
    g.add(pads);
    g.pads = arms.map((o) => o.out);
    const e1a = V(),
      e1b = V(),
      t1 = V(),
      look1 = V(0, 0.5, 2),
      eyes1 = V(0, 0.5, 2);
    let hold1 = [0, 0],
      T1 = 0,
      was1 = 0,
      held = 0,
      slip = 0;
    const pop = (o, a, b, z = 1) => {
      const v = smooth((a - b) / 0.22);
      o.scale.setScalar(max(0.001, v * z));
      o.visible = v > 0.01;
    };
    g.nameIt = (n) => {
      pc.clearRect(0, 0, 768, 224);
      pc.fillStyle = PAL.ink;
      pc.font = "800 132px Nunito, sans-serif";
      pc.textAlign = "center";
      pc.textBaseline = "middle";
      pc.fillText(n, 384, 118);
      plateTex.needsUpdate = true;
    };
    g.dress = (on, e) => {
      wear.forEach((o, i) => {
        if (!i) return;
        o.on += ((agent.wear === i ? 1 : 0) - o.on) * e;
        const v = smooth(o.on) * on;
        o.visible = v > 0.01;
        o.scale.setScalar(max(0.001, v));
      });
      specs.on += ((agent.glasses ? 1 : 0) - specs.on) * e;
      const w = smooth(specs.on) * on;
      specs.visible = w > 0.01;
      specs.scale.setScalar(1);
      specs.position.set(0, 0.5 * (1 - w) - 0.03 * slip, 0.35 * (1 - w));
      specs.rotation.x = 0.03 * slip;
      if (w < 0.99) specs.scale.setScalar(max(0.001, smooth((w - 0.2) / 0.3)));
      plate.on += ((agent.name ? 1 : 0) - plate.on) * e;
      const v = smooth(plate.on);
      plate.visible = v > 0.01;
      plate.position.set(0, -0.6, 0.7 + 0.2 * (1 - v));
      plate.rotation.x = -0.07;
      plate.scale.setScalar(max(0.001, v));
    };
    g.off = () => {
      g.dress(0, 1);
      hands1.forEach((o) => (o.visible = false));
    };
    g.update = (t, on) => {
      const { n, m, f } = xf,
        e = calm ? 1 : 1 - exp(-live.step * 3.4),
        into = m == 1 && f > 0 ? f : 1,
        away = n == 1 && f > 0 ? f : 0,
        e4 = calm ? 1 : 1 - exp(-live.step * 6);
      if (was1 !== agent.job) {
        was1 = agent.job;
        T1 = 0;
      } else T1 += min(live.step, 0.05);
      const T = calm ? 3.05 : T1 % 5.2,
        J = agent.job;
      const from11 = n == 11 && into < 1,
        sink = from11 ? slabY(into) - FLOOR1 - 0.05 : 0,
        up = from11
          ? smooth((into - 0.44) / 0.36)
          : into < 1
            ? smooth((into - 0.34) / 0.4)
            : 1 - smooth((away - 0.32) / 0.26),
        arrive1 = (k) => (into < 1 ? smooth((into - 0.27 - 0.012 * k) / 0.44) : 1),
        home = smooth((away - 0.2) / 0.32),
        full = up * (1 - home);
      /* the body rises out of its own base plate and, when leaving, folds up under the pearl */
      body.visible = up > 0.004;
      if (into < 1) {
        body.scale.set(1, max(0.001, up), 1);
        body.position.set(0, FLOOR1 * (1 - up) + sink, 0);
      } else {
        body.scale.setScalar(max(0.001, up));
        body.position.set(
          core.position.x * (1 - up),
          mix(-0.55, core.position.y, smooth((1 - up) * 1.5)) + 0.55 * up,
          core.position.z * (1 - up) - 1.1 * (1 - up),
        );
      }
      g.dress(full, e4);
      {
        const L = [cG, cY, cV];
        for (let i = 0; i < 3; i++) {
          P.set(0.02 + i * 0.115, -0.598, 0.728);
          Q.identity();
          S.setScalar(plate.on > 0.5 ? 0.001 : 1);
          setI(lights, i, L[i], 0);
          const q = i == J ? 0.0 : 0.5;
          lights.tint.array[i * 4] = mix(L[i].r, 1, q);
          lights.tint.array[i * 4 + 1] = mix(L[i].g, 1, q);
          lights.tint.array[i * 4 + 2] = mix(L[i].b, 1, q);
        }
        done4(lights);
        needle.visible = plate.on < 0.5;
        needle.rotation.z = 0.7 * sin(t * 1.15 + 0.5) + 0.25 * sin(t * 2.3);
      }
      /* the hands lead: whatever a lever does, the arms on that side follow a moment later */
      const beat = (k, lag) => sin(t * 1.15 + k * 1.9 - lag);
      levers.forEach((o, k) => {
        o.scale.setScalar(max(0.001, smooth(full * 2.4 - 1.4)));
        o.rotation.set(
          0.16 + 0.13 * beat(k, -0.35),
          0,
          (k ? -1 : 1) * (0.05 + 0.12 * beat(k + 0.4, -0.35)) -
            (k ? 1 : -1) * 0.22 * exp(-T * 2.2) * sin(T * 3.4),
        );
      });
      const push1 = J == 1 ? smooth((T - 3.3) / 0.45) * (1 - smooth((T - 4.15) / 0.5)) : 0;
      slip = J == 1 ? clamp(smooth(T / 3) - smooth((T - 3.75) / 0.25)) : 0;
      hold1 = [full, push1];
      /* the arms */
      const ask =
          agent.asks && J == 0 ? smooth((T - 1.7) / 0.7) * (1 - smooth((T - 4.0) / 0.55)) : 0,
        gone = agent.asks && J == 0 ? smooth((T - 3.7) / 0.6) : 0;
      held = ask;
      arms.forEach((q, i) => {
        const o = q.o,
          act = o.job == J ? 1 : 0;
        q.act += (act - q.act) * (calm ? 1 : 1 - exp(-live.step * (act ? 3.1 - 0.25 * o.j : 2.4)));
        q.on += (((i % 5) * 2 + (o.e > 0 ? 1 : 0) < agent.arms ? 1 : 0) - q.on) * e;
        q.has += (((i % 5) * 2 + (o.e > 0 ? 1 : 0) < agent.props ? 1 : 0) - q.has) * e;
        const a = smooth(q.act),
          w = o.j * 0.55 + (o.e > 0 ? 0.4 : 0),
          calmer = 0.055 * (1 - 0.35 * a);
        q.b.lerpVectors(o.far, o.near, a);
        q.b.x += calmer * sin(t * 1.15 - w - 0.5) * o.e;
        q.b.y += calmer * 1.2 * sin(t * 1.15 - w - 1.3 + (o.e > 0 ? 1.9 : 0));
        if (i == 0) {
          q.b.lerp(e1a.set(-1.08, 0.94, 0.72), ask);
        }
        if (i == 4) {
          const u = fract(t / 3.4),
            h = fract(u * 2),
            side = u < 0.5 ? -1 : 1;
          q.dip = h;
          q.b.x =
            low[0].position.x +
            side * 0.24 * smooth(h * 2.6) -
            side * 0.24 * (1 - smooth(h * 2.6)) * 0.999;
          q.b.y = FLOOR1 + 0.56 - 0.15 * smooth((h - 0.3) / 0.22) * (1 - smooth((h - 0.62) / 0.24));
          q.b.z = 0.76;
          q.side = side;
        }
        if (i == 9) {
          const u = fract(t / 4.2 + 0.3);
          q.dip = u;
          q.b.set(
            low[1].position.x + 0.1 * (1 - smooth(u * 3)),
            FLOOR1 + 0.64 - 0.26 * smooth((u - 0.25) / 0.2) * (1 - smooth((u - 0.6) / 0.2)),
            0.76,
          );
        }
        if (i == 6) q.b.y += 0.03 * sin(t * 1.7);
        q.free = 1;
      });
      solve(arms, 10, { K: 46, C: 9, lim: 0.34, sweep: 0.22, push: 0.8 });
      arms.forEach((q, i) => {
        const o = q.o,
          k = smooth(q.on) * (1 - home),
          r = arrive1(o.j),
          flat = n == 11 && into < 1 ? 1 - r : 0,
          w = o.j * 0.55 + (o.e > 0 ? 0.4 : 0);
        if (calm) q.lead.copy(q.out);
        else q.lead.lerp(q.out, 1 - exp(-live.step * 7));
        q.A.copy(o.base);
        if (into < 1) {
          q.A.y = FLOOR1 + (o.base.y - FLOOR1) * up + sink;
        }
        q.D.copy(q.out);
        q.B.copy(q.A).add(o.out);
        q.C.copy(q.lead).sub(o.inn);
        /* a slow wave runs outwards along each arm, a little later in the next one */
        q.B.x += 0.07 * sin(t * 1.15 - w + 0.2);
        q.B.y += 0.08 * sin(t * 1.15 - w + 0.6);
        q.C.x += 0.09 * sin(t * 1.15 - w - 0.6);
        q.C.y += 0.07 * sin(t * 1.15 - w - 0.9);
        q.C.z += 0.05 * sin(t * 0.9 - w);
        if (into < 1 && n != 11) {
          const z = 1 - r;
          q.B.lerp(q.A, z);
          q.C.lerp(q.A, z);
          q.D.lerp(q.A, z);
        }
        if (k < 1) {
          const z = 1 - k;
          q.B.lerp(q.A, z);
          q.C.lerp(q.A, z * 0.98);
          q.D.lerp(q.A, z);
          if (home > 0)
            for (const v of [q.A, q.B, q.C, q.D]) v.lerp(core.position, smooth(home * 1.15));
        }
        /* coming from the board, they start as its traces */
        if (flat > 0) {
          const zl = (o.j - 2) * 0.41,
            x = o.e;
          q.A.lerp(e1a.set(x * 0.5, 0.05, zl * 0.35), flat);
          q.B.lerp(e1a.set(x * 0.72, 0.05, zl * 0.8), flat);
          q.C.lerp(e1a.set(x * 0.86, 0.05, zl), flat);
          q.D.lerp(e1a.set(x * 1.04, 0.05, zl), flat);
        }
        const thick =
          (into < 1 ? smooth((into - 0.16) / 0.12) * mix(1, 0.16, flat) : 1) *
          smooth(q.on * 2.5) *
          (1 - smooth((home - 0.55) / 0.35));
        if (thick < 0.03) for (const v of [q.A, q.B, q.C, q.D]) v.copy(core.position);
        hoses.put(
          i,
          q.A,
          q.B,
          q.C,
          q.D,
          max(0.0005, 0.12 * thick),
          max(0.0005, 0.064 * thick),
          q.tone,
          smooth(q.act) * 0.8,
        );
        P.copy(q.D);
        D.subVectors(q.D, q.C).normalize();
        Q.setFromUnitVectors(Z, D);
        S.setScalar(max(0.001, thick * mix(1, 0.4, flat) * (i == 4 || i == 9 ? 0.9 : 1)));
        setI(pads, i, q.tone, 0);
      });
      hoses.done();
      done4(pads);
      hoses.visible = pads.visible = into >= 1 || f > 0.16;
      /* what they hold: the middle of a thing sits just beyond the pad, a little in front of it */
      arms.forEach((q, i) => {
        const o = q.o,
          a = smooth(q.act),
          G1 = things[i],
          z0 = mix(o.fs, o.ns, a) * (i == 0 ? mix(1, 1.12, ask) : 1);
        D.copy(o.inn).normalize();
        let up1 = [0.2, 0.24, 0.27, 0.24, 0.0, 0.17, 0.26, 0.3, 0.28, 0.0][i] * z0;
        if (i == 4 || i == 9) P.copy(q.out).add(e1a.set(0, i == 4 ? -0.15 : -0.1, 0.02));
        else
          P.copy(q.out)
            .addScaledVector(D, up1)
            .add(e1a.set(0, 0, 0.07));
        if (i == 0) {
          P.y += 0.75 * gone;
          P.x -= 0.55 * gone;
        }
        const s =
          carry(1, i) *
          z0 *
          smooth(q.has) *
          (into < 1 && n != 11 ? 1 : 1) *
          (i == 0 ? 1 - smooth(gone * 1.6 - 0.5) : 1) *
          (i == 4
            ? 1 - smooth((q.dip - 0.5) / 0.07) * (1 - smooth((q.dip - 0.93) / 0.07))
            : i == 9
              ? 1 - smooth((q.dip - 0.47) / 0.05) * (1 - smooth((q.dip - 0.93) / 0.07))
              : 1);
        G1.visible = s > 0.004;
        G1.position.copy(P);
        G1.scale.setScalar(max(0.001, s));
        G1.rotation.set(
          -0.08 + 0.03 * sin(t * 1.15 - o.j),
          -o.e * 0.24 * (i == 4 || i == 9 ? 0 : 1) + 0.05 * sin(t * 0.9 + i),
          (i == 4 ? 0.0 : o.e * -0.05) + 0.03 * sin(t * 1.15 - o.j * 0.55 - 1) + q.ang * 0.5,
        );
      });
      {
        pop(okay, ask * 2, 1.75);
        okay.position.set(0.19, -0.13, 0.06);
        if (J != 0 || T < 2.9) okay.visible = false;
        else {
          const v = smooth((T - 2.95) / 0.25);
          okay.scale.setScalar(max(0.001, v));
          okay.visible = v > 0.01;
        }
        sheets.forEach((o, k) => {
          const s = k ? 1 : -1,
            b = sin(t * 1.3) * s;
          o.position.set(s * 0.165, 0.012 * b, 0.03 * b);
          o.rotation.set(0, -s * 0.12, s * -0.05);
        });
        minute.rotation.z = -t * 1.2;
        hour.rotation.z = -t * 0.1 - 1;
        {
          const u = fract(t / 4) * 1.25;
          typed.forEach((o, k) => {
            const v = smooth((u - 0.12 - k * 0.22) / 0.2) * (1 - smooth((u - 1.12) / 0.1));
            o.scale.set(max(0.001, v), 1, 1);
            o.visible = v > 0.01;
          });
        }
        {
          const u = fract(t / 5);
          talk1.forEach((o, k) => pop(o, u * 4, 0.25 + k * 0.72));
          if (calm) talk1.forEach((o) => pop(o, 2, 0));
          booked.forEach((o, k) => pop(o, fract(t / 4.6 + 0.1) * 4, 0.4 + k * 0.8));
          if (calm) booked.forEach((o) => pop(o, 2, 0));
        }
        pointer1.position.set(0.12 + 0.1 * sin(t * 0.9), -0.08 + 0.07 * sin(t * 1.3 + 1), 0.05);
        low[0].scale.setScalar(
          max(0.001, smooth(full * 1.8 - 0.8) * smooth(arms[4].has) * (into < 1 ? on : 1)),
        );
        low[1].scale.setScalar(
          max(0.001, smooth(full * 1.8 - 0.8) * smooth(arms[9].has) * (into < 1 ? on : 1)),
        );
        low.forEach((o) => (o.visible = o.scale.x > 0.004));
        const u = fract(t / 4.2 + 0.3),
          c = floor(t / 4.2 + 0.3) % 4;
        pile.forEach((o, k) => {
          const v = k < c ? 1 : k == c ? smooth((u - 0.44) / 0.05) : 0,
            y = 0.065 + k * 0.036;
          o.position.y = y + (c == 0 && k ? 0 : 0);
          o.scale.setScalar(max(0.001, 0.98 * (k == 0 && c == 0 ? smooth((u - 0.44) / 0.05) : v)));
          o.visible = o.scale.x > 0.02;
        });
        {
          const v = c == 3 ? smooth((u - 0.62) / 0.1) * (1 - smooth((u - 0.94) / 0.06)) : 0;
          stamp.position.set(0, 0.23 + 0.2 * (1 - v), 0.1);
          stamp.scale.setScalar(max(0.001, v * 1.15));
          stamp.visible = v > 0.01;
        }
      }
      /* an app arrives, is plugged in and is handed on to the arm that needs it */
      {
        const r1 = things[5].position;
        plug.position.set(0, -0.02, 0);
        tiles.forEach((o, j) => {
          o.on += ((J == j && agent.tiles ? 1 : 0) - o.on) * (calm ? 1 : 1 - exp(-live.step * 9));
          const v = smooth(o.on) * (into < 1 ? on : 1 - smooth(away * 2.8)),
            T0 = J == j ? T1 : 9;
          if (calm) o.pass = 1;
          const come = J == j ? smooth((T0 - 0.15) / 0.75) : 1,
            go = J == j ? (calm ? 1 : smooth((T0 - 1.75) / 0.95)) : 1;
          const G1 = things[TO1[j]],
            z1 = G1.scale.x;
          e1a.set(
            r1.x + 0.02,
            r1.y + 0.27 * things[5].scale.x + 0.1 * (1 - smooth((T0 - 1.0) / 0.3)),
            r1.z + 0.02,
          );
          e1a.x += 0.55 * (1 - come);
          e1a.y += 0.1 * (1 - come);
          e1b
            .set(...CORNER1[j])
            .multiplyScalar(z1)
            .applyEuler(G1.rotation)
            .add(G1.position);
          o.position.lerpVectors(e1a, e1b, go);
          o.position.x += 0.16 * sin(go * PI);
          o.position.z += 0.3 * sin(go * PI);
          o.rotation.set(0, -0.2, 0.1 * sin(go * PI) - 0.05);
          o.scale.setScalar(max(0.001, v * smooth(come * 1.4) * mix(1.05, 1.12 * z1, go)));
          o.visible = o.scale.x > 0.01;
        });
        pinned.forEach((o, j) => {
          o.on += ((J == j && agent.tiles ? 1 : 0) - o.on) * e4;
          const v = smooth(o.on);
          o.scale.setScalar(max(0.001, v));
          o.visible = v > 0.01;
        });
      }
    };
    g.hold = () => {
      const [full, push1] = hold1;
      hands1.forEach((o, k) => {
        const s = k ? 1 : -1,
          U1 = [o.u.uA.value, o.u.uB.value, o.u.uC.value],
          z = core.scale.x / PEARL1;
        o.visible = full > 0.03 && agent.arms > 0;
        U1[0].set(s * 0.44, -0.26, 0.3);
        t1.set(0, 0.22, 0).applyEuler(levers[k].rotation).add(levers[k].position);
        t1.y += 0.05;
        t1.sub(e1a.set(0, SEAT1, 0));
        if (k && push1 > 0) {
          e1b.set(0.6, -0.02, 0.9).multiplyScalar(PEARL1).applyEuler(core.rotation);
          t1.lerp(e1b, push1);
          t1.z += 0.12 * sin(push1 * PI);
          t1.x += 0.14 * sin(push1 * PI);
        }
        U1[2].copy(t1);
        elbow(o, mix(0.56, 0.74, k ? push1 : 0), s * 0.9, -0.35, 0.25);
        for (const q of U1)
          q.lerp(e1a.set(0, -0.1, 0.1), 1 - smooth(full))
            .multiplyScalar(z)
            .add(core.position);
      });
    };
    /* the face: calm, always a moment ahead of the hands */
    g.face = (t, w, o) => {
      const J = agent.job,
        T = calm ? 3.05 : T1 % 5.2,
        L = armSpec.map((q, i) => i).filter((i) => armSpec[i].job == J),
        k = [1, 0, 2][floor(T / 1.3) % 3],
        i = held > 0.35 ? 0 : L[k % L.length],
        e = calm ? 1 : 1 - exp(-live.step * 4.2),
        e2 = calm ? 1 : 1 - exp(-live.step * 11),
        q = things[i].position;
      if (agent.props > 0) e1a.copy(q);
      else e1a.set(0, 0.6, 2.5);
      eyes1.lerp(e1a, e2);
      look1.lerp(e1a, e);
      const ang = (p) => [Math.atan2(p.x, p.z + 1.5), Math.atan2(p.y - SEAT1, 1.9)],
        [ya, pa] = ang(look1),
        [yb, pb] = ang(eyes1),
        nod =
          J == 0 && agent.asks
            ? sin(clamp((T - 2.55) / 0.75) * PI) + 0.5 * sin(clamp((T - 3.25) / 0.5) * PI)
            : 0,
        glad =
          J == 0
            ? smooth((T - 2.7) / 0.3) * (1 - smooth((T - 4.3) / 0.4))
            : J == 2
              ? smooth((T - 3.3) / 0.3) * (1 - smooth((T - 4.5) / 0.4))
              : 0;
      o.yaw = mix(o.yaw, clamp(ya * 0.4, -0.3, 0.3), w);
      o.pitch = mix(o.pitch, clamp(-pa * 0.3, -0.12, 0.16) + 0.17 * nod - 0.1, w);
      const bl = 1 - 0.94 * exp(-(((fract(t / 4.1) - 0.5) * 62) ** 2));
      Object.assign(core.face, {
        gx: w * clamp((yb - ya) * 0.12 + yb * 0.055, -0.05, 0.05),
        gy: w * clamp((pb - pa) * 0.1 + pb * 0.05, -0.035, 0.035),
        l: 1,
        r: 1,
        smile: w * glad * 0.85,
        roll: w * (-0.05 * ya + 0.02 * sin(t * 0.6)),
        blink: bl,
        own: w,
      });
    };
    return g;
  })();
acts[1] = {
  g: bits,
  update: (t, on) => bits.update(t, on),
  off() {
    bits.off();
  },
};

live.JOBS = JOBS;
export { JOBS, agent, bits, FLOOR1, SEAT1, PEARL1 };
