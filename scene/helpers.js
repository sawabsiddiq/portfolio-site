// Maths, colours and the design tokens the scene uses.
import * as THREE from "three";

/* ---------- helpers ---------- */
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  C = (h) => new THREE.Color(h);
const { sin, cos, PI, abs, exp, floor, min, max, round } = Math,
  TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)),
  mix = (a, b, k) => a + (b - a) * k;
const smooth = (x) => ((x = clamp(x)), x * x * x * (x * (x * 6 - 15) + 10));
const fract = (x) => x - floor(x),
  hash = (n) => fract(sin(n * 127.1 + 11.7) * 43758.5453);
const lin3 = (r, g, b) => [
  Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b),
  Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b),
  Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b),
];
const blend = (a, b, k, o) => {
  const p = lin3(a.r, a.g, a.b),
    q = lin3(b.r, b.g, b.b),
    [l, m, s] = p.map((v, i) => (v + (q[i] - v) * k) ** 3);
  return o.setRGB(
    max(0, 4.0767 * l - 3.3077 * m + 0.231 * s),
    max(0, -1.2685 * l + 2.6098 * m - 0.3413 * s),
    max(0, -0.0042 * l - 0.7034 * m + 1.7076 * s),
    THREE.LinearSRGBColorSpace,
  );
};
const css = getComputedStyle(document.documentElement);
/* what the objects are made of: the light tokens of DESIGN.md. They stay the same in the dark, only the light on them changes */
const COLOURS = {
    pearl: "#faf7f2",
    sand: "#ece4d9",
    ink: "#2b2522",
    "ink-soft": "#655b54",
    coral: "#f4896b",
    butter: "#f7cf6b",
    sage: "#8dbf9a",
    rose: "#f0a9b4",
    "coral-glyph": "#d9603f",
    "butter-glyph": "#b07a12",
    "sage-glyph": "#4c8a5e",
    "rose-glyph": "#cb5c74",
  },
  tok = (n) => COLOURS[n] ?? "";
const PAL = {
  ivory: tok("pearl"),
  pearl: "#ffffff",
  steel: "#ddd8d1",
  gold: "#ebe5dc",
  sage: tok("sage"),
  blue: tok("butter"),
  ink: tok("ink"),
}; /* 'gold' is now a light silver */
const accent = C(tok("coral")),
  accentTo = accent.clone();
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lite = min(innerWidth, innerHeight) < 600 || (navigator.hardwareConcurrency || 8) <= 4;

export {
  V,
  C,
  sin,
  cos,
  PI,
  abs,
  exp,
  floor,
  min,
  max,
  round,
  TAU,
  clamp,
  mix,
  smooth,
  fract,
  hash,
  blend,
  css,
  tok,
  PAL,
  accent,
  accentTo,
  calm,
  lite,
};
