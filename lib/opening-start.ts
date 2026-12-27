/**
 * Runs inside the page before the first paint. It decides whether the opening plays: on a fresh visit or a reload at the
 * top, not on the way back from a case study or for a link to a section. Then it puts the still picture of the opening's
 * first moment exactly where the 3D scene will start.
 */
export const openingStart = `(() => {
  const h = document.documentElement,
    n = performance.getEntriesByType("navigation")[0]?.type,
    t0 = performance.now();
  /* a reload further down the page goes straight back there */
  let low = 0;
  try {
    low = +sessionStorage.getItem("low");
    addEventListener("pagehide", () => sessionStorage.setItem("low", scrollY > 40 ? 1 : 0));
  } catch {}
  if (
    location.hash ||
    (n == "reload" && low) ||
    n == "back_forward" ||
    (n != "reload" && document.referrer.startsWith(location.origin + "/")) ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;

  /* where the opening starts: the same rule as spot(0) and opCam() in the scene */
  const pic = document.querySelector("#still i"),
    place = () => {
      const v = document.getElementById("view"),
        w = v.clientWidth,
        vh = v.clientHeight,
        tall = matchMedia("(max-aspect-ratio: 1/1)").matches,
        /* phones: the object's place is below the words; the numbers as in the scene (REACH, LOW, MOST, LEAST) */
        top = tall ? parseFloat(getComputedStyle(v).top) : 0,
        full = top / 0.2,
        low = full * 0.92 - (tall ? parseFloat(getComputedStyle(v).paddingBottom) : 0),
        words = document.querySelector("#top > div"),
        up = Math.min(
          (words ? words.getBoundingClientRect().bottom + scrollY : full * 0.52) +
            (full < 700 ? 32 : 40),
          low - 0.26 * full,
        ),
        room = Math.min(low - up, 0.42 * full),
        tn = Math.tan((14 * Math.PI) / 180),
        H = 26 * tn,
        W = (H * w) / vh,
        px = H / vh,
        X = (x) => (x - w / 2) * px,
        l = tall ? 10 : Math.max(0.06 * w, 20) + Math.min(720, 0.44 * w) + 36,
        r = tall ? w - 10 : w - 20;
      const s = tall
          ? Math.min(W * 0.25, (room * px) / 3.15)
          : Math.min((((r - l) * px) / 3.7) * 0.98, (H / 4.25) * 0.8),
        x0 = tall
          ? -0.24 * s
          : Math.max(X(l) + 1.3 * s, Math.min(W / 2 - 2.7 * s, X(l) + (X(r) - X(l)) * 0.42)),
        y0 = tall ? (vh / 2 - up + top) * px - 1.07 * s : H * 0.08,
        x = x0 + s * (tall ? 1.162 : 1.125),
        y = y0 - 0.004 * s,
        D = 13 - s * (tall ? 0.8904 : 0.894),
        k = vh / 2 / tn / D,
        down = tall ? (innerHeight - vh) * 0.42 : 0,
        R = 0.42 * Math.min(vh, w);
      /* back in its place: the sphere of the picture ends where the sphere of the scene stands */
      const k0 = vh / 2 / tn / 13,
        [a, b, c] = tall ? [-2.418, 0.041, 1.659] : [-2.387, -0.033, 1.403],
        q = (0.82 * s * k0) / (c * R),
        ex = x0 * k0 - (x * k) / 2 - q * a * R,
        ey = -y0 * k0 + (y * k) / 2 - down + top - q * b * R;
      const o = {
        "--x": w / 2 + (x * k) / 2 + "px",
        "--y": vh / 2 - (y * k) / 2 + down + "px",
        "--r": R + "px",
        "--end": "translate(" + ex + "px," + ey + "px) scale(" + q + ")",
      };
      for (const n in o) pic.style.setProperty(n, o[n]);
    };
  place();
  h.classList.add("wait", "still");
  const again = () => h.classList.contains("still") && place();
  addEventListener("resize", again);
  addEventListener("words", again);
  document.fonts?.ready.then(again);
  /* anything the visitor does brings the words at once and sends the picture to its place */
  const now = () => {
    if (!h.classList.contains("wait") || performance.now() - t0 > 2500) return;
    h.classList.add("now");
    const m = getComputedStyle(pic).transform;
    pic.style.animation = "none";
    pic.animate(
      [{ transform: m }, { transform: getComputedStyle(pic).getPropertyValue("--end") }],
      { duration: 400, easing: "cubic-bezier(.3,0,.2,1)", fill: "forwards" },
    );
  };
  /* a tap on a button that can't be seen yet only skips the opening */
  addEventListener(
    "click",
    (e) => {
      if (
        e.detail &&
        ["#top>div", "#top h1"].some(
          (q) => getComputedStyle(document.querySelector(q)).opacity < 0.4,
        )
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );
  addEventListener(
    "scroll",
    () => {
      if (h.classList.contains("wait")) h.classList.toggle("gone", scrollY > 40);
    },
    { passive: true },
  );
  for (const k of ["wheel", "touchmove", "keydown", "pointerdown", "scroll"])
    addEventListener(k, now, { passive: true, once: true });
})();`;
