// The renderer, camera, light and reflections.
import * as THREE from "three";
import { exp, round, C, lite } from "./helpers";
// fewer, simpler pieces on phones

/* ---------- renderer, studio and light ---------- */
const canvas = document.getElementById("view");
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true, // phones: the words show through above the object
  powerPreference: "high-performance",
});
renderer.debug.checkShaderErrors = false; // asking makes the browser wait
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.04;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
/* the evening colour of the page comes in as the light one goes. Mixed as the page mixes it, so they always match */
THREE.ShaderLib.background.fragmentShader = THREE.ShaderLib.background.fragmentShader.replace(
  "texColor.rgb *= backgroundIntensity;",
  "if(backgroundIntensity<1.) texColor.rgb=sRGBTransferEOTF(vec4(mix(vec3(26.,22.,20.)/255.,sRGBTransferOETF(texColor).rgb,backgroundIntensity),1.)).rgb;",
);
const scene = new THREE.Scene(),
  camera = new THREE.PerspectiveCamera(28, 1, 1, 40);
const DIST = 13;
camera.position.z = DIST;

function canvasTexture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.paint = () => {
    const g = c.getContext("2d");
    g.clearRect(0, 0, w, h);
    draw(g, w, h);
  };
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const gradient = (stops) =>
  canvasTexture(16, 512, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, 0, h);
    stops.forEach(([k, c]) => l.addColorStop(k, c));
    g.fillStyle = l;
    g.fillRect(0, 0, w, h);
  });
const bell = (d, s) => exp(-((d * d) / (s * s)));
scene.background = canvasTexture(1024, 1024, (g, w, h) => {
  // a little grain keeps the gradient from banding
  const d = g.createImageData(w, h),
    wash = [
      [0.86, 0.1, 0.5, [0, -2, -4]],
      [0.2, 0.95, 0.55, [0, -3, -5]],
      [0.95, 0.9, 0.45, [0, -4, -4]],
      [0.05, 0.2, 0.4, [0, -2, -4]],
    ],
    /* each wash is a bell curve across times one down, so two short lists are enough */
    across = wash.map((q) => Float64Array.from({ length: w }, (_, x) => bell(x / w - q[0], q[2]))),
    down = wash.map((q) => Float64Array.from({ length: h }, (_, y) => bell(y / h - q[1], q[2]))),
    c = [0, 0, 0];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4,
        n = 254.6 + Math.random() - 0.5;
      c[0] = c[1] = c[2] = n;
      for (let m = 0; m < 4; m++) {
        const e = across[m][x] * down[m][y],
          k = wash[m][3];
        c[1] += k[1] * e;
        c[2] += k[2] * e;
      }
      d.data[i] = round(c[0]);
      d.data[i + 1] = round(c[1]);
      d.data[i + 2] = round(c[2]);
      d.data[i + 3] = 255;
    }
  g.putImageData(d, 0, 0);
});

/* The room the metal reflects: a graded dome, long softboxes and thin dark flags that give edges their snap. */
{
  const s = new THREE.Scene();
  s.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(20, 48, 32),
      new THREE.MeshBasicMaterial({
        map: gradient([
          [0, "#ffffff"],
          [0.36, "#f7f3ee"],
          [0.5, "#e0d9d0"],
          [0.62, "#bbb1a6"],
          [1, "#efe8df"],
        ]),
        side: THREE.BackSide,
      }),
    ),
  );
  const card = (color, k, w, h, x, y, z) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: C(color).multiplyScalar(k), side: THREE.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  card("#ffffff", 9, 10, 4, -4, 11, 6);
  card("#ffffff", 6, 2.2, 14, 12, 3, 5);
  card("#ffffff", 5, 1.6, 14, -12, 2, 6);
  card("#ffffff", 4, 7, 1.2, 2, 4, 13);
  card("#ffffff", 5, 14, 2, 0, 3, -13);
  card("#3d352e", 1, 1.3, 16, -8.5, 0, 9);
  card("#3d352e", 1, 1.1, 16, 8, -1, 10);
  card("#4b423a", 1, 16, 1.4, 0, -5.5, 10);
  card("#ffdcc4", 1.3, 7, 4, 7, -10, 2);
  card("#fff0dc", 1.4, 7, 7, -11, -3, -5);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(s, 0.012).texture;
  scene.environmentIntensity = 0.84;
}
const sun = new THREE.DirectionalLight("#ffffff", 1.75);
sun.castShadow = true;
sun.shadow.mapSize.setScalar(lite ? 1024 : 2048);
sun.shadow.radius = lite ? 3 : 5;
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.018;
Object.assign(sun.shadow.camera, { near: 1, far: 18 });
scene.add(sun, sun.target);

export { canvas, renderer, scene, camera, DIST, canvasTexture, sun };
