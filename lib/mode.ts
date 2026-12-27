/**
 * Light or dark. The one place that decides what a first-time visitor sees:
 *   "light"   always light, until they choose
 *   "device"  whatever their device is set to, until they choose
 */
export const FIRST_VISIT: "light" | "device" = "light";

/** Dark's page colour, for the browser's own bars. The same value as --page in globals.css. */
const NIGHT_PAGE = "#1a1614";

/** The still pictures of the opening in the evening; light visitors never ask for them. */
export const NIGHT_STILLS = { wide: "/still/dark-wide.webp", tall: "/still/dark-tall.webp" };

/**
 * Runs inside the head before the first paint, so there is never a flash of the other mode. Light is the page as it is: only
 * dark adds something (data-mode="dark" on <html>). It also answers the switches, so they work before the rest has loaded.
 * The 3D scene hears about a change through the "mode" event and follows --night, see scene/night.js.
 */
export const modeScript = `(() => {
  const h = document.documentElement,
    first = ${JSON.stringify(FIRST_VISIT)},
    device = matchMedia("(prefers-color-scheme: dark)"),
    kept = () => {
      try {
        return localStorage.getItem("mode");
      } catch {}
    },
    dark = () => h.dataset.mode == "dark",
    wanted = () => {
      const k = kept();
      return k ? k == "dark" : first == "device" && device.matches;
    },
    label = () => {
      for (const b of document.querySelectorAll("[data-mode-switch]"))
        b.setAttribute("aria-pressed", dark());
    },
    bar = () => {
      let m = document.querySelector("meta[name=theme-color]");
      if (!m) {
        if (!dark()) return;
        m = document.createElement("meta");
        m.name = "theme-color";
        document.head.append(m);
      }
      m.content = dark() ? "${NIGHT_PAGE}" : "#ffffff";
    };
  let timer;
  const to = (on) => {
    if (on == dark()) return;
    /* the lights go down over the page and the scene together: the change is in globals.css, under .turning */
    h.classList.add("turning");
    clearTimeout(timer);
    timer = setTimeout(() => h.classList.remove("turning"), 700);
    if (on) h.dataset.mode = "dark";
    else delete h.dataset.mode;
    bar();
    label();
    dispatchEvent(new Event("mode"));
  };
  if (wanted()) {
    h.dataset.mode = "dark";
    bar();
    if (location.pathname == "/")
      for (const [src, media] of [
        ["${NIGHT_STILLS.wide}", "(min-aspect-ratio: 1/1)"],
        ["${NIGHT_STILLS.tall}", "(max-aspect-ratio: 1/1)"],
      ]) {
        const l = document.createElement("link");
        Object.assign(l, { rel: "preload", as: "image", href: src, media, fetchPriority: "high" });
        document.head.append(l);
      }
    document.addEventListener("DOMContentLoaded", label);
  }
  document.addEventListener("click", (e) => {
    if (!e.target.closest?.("[data-mode-switch]")) return;
    const on = !dark();
    to(on);
    try {
      localStorage.setItem("mode", on ? "dark" : "light");
    } catch {}
  });
  /* chosen in another tab, or on the way back to a page that was kept */
  addEventListener("storage", (e) => e.key == "mode" && to(wanted()));
  addEventListener("pageshow", (e) => e.persisted && to(wanted()));
  if (first == "device") device.addEventListener("change", () => to(wanted()));
})();`;
