// Dark mode: the same room in the evening. One value, night, goes from 0 (light) to 1 and dims everything from here.
// The objects keep their own colours. At 0 nothing in this file changes a single pixel.
import * as THREE from "three";
import { live } from "./live";
import { C, clamp, css, mix } from "./helpers";
import { renderer, scene, sun } from "./studio";

/* ---------- the light ---------- */
const DAY = { sun: C("#ffffff"), power: 1.75, room: 0.84, expo: 1.04, clear: C("#ffffff") },
  EVENING = { sun: C("#ffe2c4"), power: 1.32, room: 0.28, expo: 1, clear: C("#1a1614") };
/* what doesn't answer to the lights is dimmed by hand: screens, printed marks, logos. Linear, a little warm */
const dimmed = [];
const dim = (material, r = 0.66, g = 0.59, b = 0.52) => {
  dimmed.push([material, C(material.color), C().setRGB(r, g, b, THREE.LinearSRGBColorSpace)]);
  return material;
};

/* ---------- on the floor: a faint warm pool of lamplight with the shadow in it, so that nothing hovers ---------- */
const lamp = new THREE.Mesh(
  new THREE.PlaneGeometry(1, 1),
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: { uAmt: { value: 0 } },
    vertexShader:
      "varying vec2 vP; void main(){ vP=position.xy*2.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    /* the grain keeps it from banding */
    fragmentShader: `varying vec2 vP; uniform float uAmt; void main(){ float r=length(vP), light=exp(-r*r*3.4)*(1.-smoothstep(.6,1.,r))*.72, s=length(vP*vec2(1.5,1.7)-vec2(.1,0.)), dark=.74*(1.-smoothstep(.1,1.05,s));
      float a=(dark+light*(1.-dark))*uAmt; vec3 c=vec3(.15,.085,.05)*light*(1.-dark)/max(dark+light*(1.-dark),.001)+vec3(.0022,.0014,.001);
      a+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/70.*step(.002,a);
      gl_FragColor=vec4(c,clamp(a,0.,1.));
      #include <colorspace_fragment>
    }`,
  }),
);
lamp.renderOrder = -2;
lamp.visible = false;
scene.add(lamp);

/* ---------- following the page ---------- */
/* the page blends --night itself (globals.css), so both are always at the same moment */
const read = () => clamp(parseFloat(css.getPropertyValue("--night")) || 0);
let until = 0,
  now = -1;
addEventListener("mode", () => {
  until = performance.now() + 900;
  live.dirty = 60;
});
function nightfall() {
  const n = now < 0 || performance.now() < until ? read() : now;
  if (n === now) return;
  now = live.night.value = n;
  live.dirty = Math.max(live.dirty, 3);
  sun.color.lerpColors(DAY.sun, EVENING.sun, n);
  sun.intensity = mix(DAY.power, EVENING.power, n);
  scene.environmentIntensity = mix(DAY.room, EVENING.room, n);
  scene.backgroundIntensity = 1 - n; // see the background in studio.js
  renderer.toneMappingExposure = mix(DAY.expo, EVENING.expo, n);
  renderer.setClearColor(C().lerpColors(DAY.clear, EVENING.clear, n), 0);
  lamp.visible = n > 0;
  for (const [m, day, low] of dimmed) m.color.copy(day).multiply(C("#fff").lerp(low, n));
}

export { dim, lamp, nightfall };
