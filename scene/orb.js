// The sphere: a milky jelly in one flowing gradient.
import * as THREE from "three";
import { live } from "./live";
import { C, V, clamp, cos, exp, fract, max, min, mix, sin, tok } from "./helpers";
import { add } from "./material";

/* ---------- the orb: a milky, matte jelly ----------
   One wobble formula, written twice: the graphics chip bends the ball with it, the script seats the eyes with it. */
const jellyOf = () => {
    const j = {
      uTime: { value: 0 },
      uJig: { value: V() },
      uSort: { value: 0 },
      uPk: { value: new THREE.Vector4(0, 0, 1, 0) },
      uRp: { value: new THREE.Vector2(9, 0) },
    };
    j.uJig.value.pk = j.uPk.value;
    j.uJig.value.rp = j.uRp.value;
    j.va = 0;
    j.ra = 0;
    jellies.push(j);
    return j;
  },
  jellies = [];
const JM = jellyOf(); // uJig: sideways lean, up-down squash
const wobble = (n, t, j, o) => {
  const f =
      0.5 * sin(2.1 * n.x + 1.3 * n.y + t * 0.9) +
      0.32 * sin(2.4 * n.y - 1.7 * n.z + t * 0.7) +
      0.22 * sin(2.2 * n.z + 1.9 * n.x - t * 0.8),
    q = 0.004 * sin(t * 0.85) + j.y,
    w = 1 / Math.sqrt(1 + q);
  let k = 1 + 0.008 * f;
  if (j.pk && (j.pk.w || j.rp.y)) {
    const c = clamp(n.x * j.pk.x + n.y * j.pk.y + n.z * j.pk.z, -1, 1),
      g = Math.acos(c),
      e = g - j.rp.x * 2.3;
    k += -j.pk.w * exp((c - 1) * 7) + j.rp.y * cos(e * 9) * exp(-e * e * 7);
  }
  return o.set(n.x * k * w + j.x * n.y, n.y * k * (1 + q), n.z * k * w + j.z * n.y);
};
const WOBBLE = `uniform float uTime; uniform vec3 uJig; uniform vec4 uPk; uniform vec2 uRp;
  vec3 wobble(vec3 n){ float t=uTime, f=.5*sin(2.1*n.x+1.3*n.y+t*.9)+.32*sin(2.4*n.y-1.7*n.z+t*.7)+.22*sin(2.2*n.z+1.9*n.x-t*.8), q=.004*sin(t*.85)+uJig.y, k=1.+.008*f, w=1./sqrt(1.+q), c=clamp(dot(n,uPk.xyz),-1.,1.), e=acos(c)-uRp.x*2.3; k+=-uPk.w*exp((c-1.)*7.)+uRp.y*cos(e*9.)*exp(-e*e*7.);
    return vec3(n.x*k*w+uJig.x*n.y, n.y*k*(1.+q), n.z*k*w+uJig.z*n.y); }`;
/* a body is pearl on the lit side with colour gathering towards the shadow and the rim. MIX is the one setting between the two: 0 is all pearl, 1 all colour */
const MIX = 0.75,
  bodyOf = (deep, mid, bright, alt, edge, airA, airB, iri = 0.42, pink = 0.95) => {
    const o = {
      uMix: { value: MIX },
      uIri: { value: iri },
      uPink: { value: pink },
      uPlain: { value: 0 },
      uNight: live.night,
    };
    Object.entries({
      uDeep: deep,
      uMid: mid,
      uBright: bright,
      uAlt: alt,
      uEdge: edge,
      uAirA: airA,
      uAirB: airB,
    }).forEach(([k, c]) => (o[k] = { value: C(c) }));
    return o;
  };
/* everybody else: one plain matte colour, like painted wood. Only the pearl has the glow, the changing colours and the aura */
const plainOf = (shade, base) => {
  const o = bodyOf(shade, base, base, base, base, base, base, 0, 0);
  o.uPlain.value = 1;
  return o;
};
/* tones are mixed in OKLab so nothing turns muddy between them */
const LAB = `vec3 toLab(vec3 c){ return pow(max(vec3(dot(c,vec3(.4122,.5363,.0515)),dot(c,vec3(.2119,.6807,.1074)),dot(c,vec3(.0883,.2817,.63))),vec3(0.)),vec3(1./3.)); }
  vec3 fromLab(vec3 q){ q=q*q*q; return max(vec3(dot(q,vec3(4.0767,-3.3077,.231)),dot(q,vec3(-1.2685,2.6098,-.3413)),dot(q,vec3(-.0042,-.7034,1.7076))),vec3(0.)); }`;
const SOUL =
  LAB +
  `
  uniform vec3 uDeep,uMid,uBright,uAlt,uEdge; uniform float uMix,uIri,uPink,uPlain,uNight;
  vec3 soul(vec3 N,vec3 V,float t,float more){ vec3 L=normalize(vec3(-.5,.74,.5)); float nv=clamp(dot(N,V),0.,1.);
    if(uPlain>.5){ float w=.5+.5*dot(N,normalize(vec3(-.45,.8,.5))); return (fromLab(mix(toLab(uDeep),toLab(uMid),smoothstep(.02,.72,w)))+.05*smoothstep(.8,1.,w))*mix(vec3(1.),mix(vec3(.24,.19,.16),vec3(.7,.61,.53),w),uNight); }
    /* the look follows the ray as it bends into the body and passes the light inside */
    vec3 R=refract(-V,N,1./1.32), c=vec3(-.1+.05*sin(t*.31),.05+.05*sin(t*.23+1.),.12); float far=max(0.,-2.*dot(N,R)), glow=0., st=far/12.;
    for(int i=0;i<12;i++){ float x=(float(i)+.5)*st; vec3 q=N+R*x-c; glow+=exp(-dot(q,q)*2.6)*exp(-x*.42); } glow*=st;
    vec3 back=N+L*vec3(1.,1.,-.35); float wrap=.5+.5*dot(N,L), through=exp(-dot(back,back)*1.5), h=clamp(.02+.3*smoothstep(0.,1.,wrap)+.72*glow+.5*through,0.,1.); h=mix(h,h*h*(3.-2.*h),.35);
    float d=clamp(.5+.5*dot(N.xy,normalize(vec2(.8,-.62)))+.04*sin(t*.2),0.,1.), two=smoothstep(.12,.88,d), m=clamp(uMix+more,0.,1.);
    vec3 lo=mix(toLab(uDeep),toLab(uAlt)*.86,two), mi=mix(toLab(uMid),toLab(uAlt),two), hi=mix(toLab(uBright),mix(toLab(uAlt),toLab(vec3(1.)),.55),two*.8);
    vec3 lab=h<.5?mix(lo,mi,smoothstep(0.,.5,h)*.5+h):mix(mi,hi,(h-.5)*2.); lab=mix(lab,toLab(uEdge),uPink*smoothstep(.55,1.,d)*smoothstep(.75,.15,nv)*.9);
    vec3 pl=mix(toLab(mix(uMid,vec3(1.),.4)),toLab(mix(vec3(1.),uMid,.1)),smoothstep(0.,.72,h));
    float side=.5+.5*dot(N,normalize(vec3(.62,-.6,-.32))), g=clamp(side*.78+(1.-nv)*.34+.035*sin(t*.23+N.y*2.2+N.x*1.4),0.,1.);
    lab=mix(pl,lab,smoothstep(.98-m*1.1,1.6-m*1.1,g+.28)*mix(.72,1.,m));
    /* mother-of-pearl: the tone turns gently with the angle */
    vec3 film=.5+.5*cos(6.2831*(vec3(.0,.33,.62)+1.25*(1.-nv)+.12*N.y+.02*sin(t*.3))); lab=mix(lab,toLab(mix(vec3(.62,.68,1.),film*vec3(.45,.35,.2)+vec3(.55,.62,.86),.75)),uIri*smoothstep(1.,.12,nv)*.62);
    vec3 body=fromLab(lab); body=mix(body,vec3(.91,.87,1.),clamp(pow(1.-nv,3.2)*(.55+.6*smoothstep(-.6,.9,dot(N,-L))),0.,.92)*(1.-.8*uNight));      // a fine glowing rim, brighter away from the lamp
    float nh=clamp(dot(N,normalize(normalize(vec3(-.62,1.18,.4))+V)),0.,1.); return body+(vec3(1.)-body)*clamp(pow(nh,34.)*.3+pow(nh,220.)*.16,0.,.97); }`;
const BODY = bodyOf("#1f46e6", "#3f86ff", "#a9e6ff", "#8a4dff", "#ff8fd6", "#8cc4ff", "#b48cff");
function makeCore(parent, body = BODY, J = JM, late = 0) {
  const g = new THREE.Group();
  parent.add(g);
  const jelly = new THREE.MeshLambertMaterial({
    color: "#fff",
    transparent: true,
    toneMapped: false,
  });
  jelly.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, J, body);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\n" + WOBBLE)
      .replace(
        "#include <beginnormal_vertex>",
        `vec3 dir=normalize(position), ta=normalize(cross(dir,abs(dir.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))), tb=cross(dir,ta), at0=wobble(dir);
        vec3 objectNormal=normalize(cross(wobble(normalize(dir+ta*.02))-at0,wobble(normalize(dir+tb*.02))-at0)); if(dot(objectNormal,dir)<0.) objectNormal=-objectNormal;`,
      )
      .replace("#include <begin_vertex>", "vec3 transformed=at0;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uTime,uSort;\n" + SOUL)
      .replace("#include <color_fragment>", "diffuseColor.rgb=vec3(.0);")
      .replace(
        "#include <emissivemap_fragment>",
        `vec3 toEye=normalize(vViewPosition), N=normalize(normal); vec3 body=soul(N,toEye,uTime,0.);
        body=mix(body,vec3(1.),.3*uSort*exp(-dot(N.xy-vec2(.46,.5),N.xy-vec2(.46,.5))*6.));   // where the work lands
        diffuseColor.a=smoothstep(0.,.075,clamp(dot(N,toEye),0.,1.));
        totalEmissiveRadiance+=body+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/200.;`,
      );
  };
  const skin = add(new THREE.SphereGeometry(1, 96, 72), jelly, g);
  skin.receiveShadow = false;
  skin.renderOrder = 3;
  const white = new THREE.MeshBasicMaterial({ color: tok("ink"), toneMapped: false }),
    eye = new THREE.CapsuleGeometry(0.085, 0.17, 8, 24),
    smile = { value: 0 };
  /* a smile is only in the eyes: they get a little wider and flatter and bow upwards */
  white.onBeforeCompile = (q) => {
    q.uniforms.uSmile = smile;
    q.vertexShader = q.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uSmile;")
      .replace(
        "#include <begin_vertex>",
        "vec3 transformed=position; float e9=clamp(position.x/.085,-1.,1.); transformed.y*=mix(1.,.25*(.72+.28*sqrt(1.-e9*e9*.98)),uSmile); transformed.x*=1.+.85*uSmile; transformed.y+=uSmile*(.05-4.6*transformed.x*transformed.x);",
      );
  };
  white.customProgramCacheKey = () => "eye";
  /* what the face does on top of just being there: gx, gy where the eyes look, l and r how far each is open, own = 1 stops the everyday blinking */
  const F = (g.face = { gx: 0, gy: 0, l: 1, r: 1, smile: 0, roll: 0, blink: 1, own: 0 });
  g.calmFace = () =>
    Object.assign(F, { gx: 0, gy: 0, l: 1, r: 1, smile: 0, roll: 0, blink: 1, own: 0 });
  const eyes = [-1, 1].map((s) => {
    const e = new THREE.Mesh(eye, white);
    e.dir = V(s * 0.27, 0.07, 0.96).normalize();
    g.add(e);
    return e;
  });
  const n = V(),
    a = V(),
    b = V(),
    c = V(),
    x = V(),
    y = V(),
    z = V(),
    m = new THREE.Matrix4();
  g.update = (t, open, size, yaw = 0, pitch = 0) => {
    t += late;
    g.scale.setScalar(size);
    g.visible = size > 0.01;
    J.uTime.value = t;
    const blink = mix(1 - 0.92 * exp(-(((fract(t / 3.7) - 0.5) * 60) ** 2)), F.blink, F.own),
      j = J.uJig.value;
    smile.value = F.smile * min(1, blink * 1.5);
    for (const e of eyes) {
      const left = e === eyes[0],
        wide = left ? F.l : F.r;
      e.dir.set((left ? -0.27 : 0.27) + F.gx, 0.07 + F.gy, 0.96).normalize();
      // sit on the moving skin, facing along it
      wobble(e.dir, t, j, a);
      wobble(
        n
          .copy(e.dir)
          .add(x.set(0.02, 0, 0))
          .normalize(),
        t,
        j,
        b,
      ).sub(a);
      wobble(
        n
          .copy(e.dir)
          .add(y.set(0, 0.02, 0))
          .normalize(),
        t,
        j,
        c,
      ).sub(a);
      z.crossVectors(b, c).normalize();
      x.copy(b).addScaledVector(z, -b.dot(z)).normalize();
      y.crossVectors(z, x);
      e.quaternion.setFromRotationMatrix(m.makeBasis(x, y, z));
      e.position.copy(a).addScaledVector(z, -0.004);
      e.visible = open > 0.02;
      e.scale.set(open, max(0.02, open * blink * wide), open * 0.36);
    }
    g.rotation.set(
      0.05 * sin(t * 0.7) * open + pitch,
      0.15 * sin(t * 0.45) * open * (yaw || pitch ? 0.3 : 1) + yaw,
      F.roll,
      "YXZ",
    );
  };
  return g;
}

export { jellyOf, jellies, JM, bodyOf, plainOf, LAB, SOUL, BODY, makeCore };
