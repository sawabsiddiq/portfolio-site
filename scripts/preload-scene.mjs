// After the build: let the home page ask for the 3D scene's file right away, instead of only once the page's own
// scripts run. On a phone connection the opening is ready about a quarter of a second sooner. If the file isn't found,
// the page simply loads it later, as before.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const page = "out/index.html",
  dir = "out/_next/static/chunks/",
  html = readFileSync(page, "utf8");
const links = readdirSync(dir)
  .filter((name) => name.endsWith(".js") && !html.includes(name))
  .filter((name) => readFileSync(dir + name, "utf8").includes("#top>div"))
  .map(
    (name) =>
      `<link rel="preload" as="script" fetchpriority="low" href="/_next/static/chunks/${name}"/>`,
  );
if (links.length) writeFileSync(page, html.replace("</head>", links.join("") + "</head>"));
console.log(`Scene files asked for early: ${links.length}`);
