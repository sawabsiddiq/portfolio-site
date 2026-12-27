// Makes the sharing images (1200×630) by photographing the built site in headless Chrome.
//   npm run build && node scripts/preview-server.mjs   (leave it running)
//   node scripts/generate-og.mjs            (all, or add file names to make only those)
// Outputs public/og/*.png (committed — the deploy doesn't need Chrome).
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const SITE = process.env.SITE ?? "http://127.0.0.1:4173";
const CHROME =
  process.env.CHROME_BIN ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

// file name → section on the home page
const cards = {
  home: 0,
  "insurance-ai-support-agent": 1,
  "wizhire-ai": 2,
  "healthcare-network-finder-ai": 3,
  "claimcpu-claims-rule-engine": 4,
  "ai-assistant": 5,
  "workflow-automation": 7,
  "browser-automation": 8,
};

// Only the name and the headline, large enough to read in a small preview.
const css = `
  #note, #tag, .home .cta, #again svg { display: none !important }
  .home section > div { top: 150px !important; width: 600px !important }
  .home section p:not(.who, #role) { display: none }
  .home #role { font-size: 28px; line-height: 1.4 }
  .home h1 { font-size: 54px !important }
  .home h2 { font-size: 60px !important }
  .home .who { font-size: 24px !important; margin-bottom: 12px !important }
`;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), "og-"));
const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "--host-resolver-rules=MAP *.googletagmanager.com 127.0.0.1:9",
    "about:blank",
  ],
  { stdio: "ignore" },
);

try {
  let port;
  for (let i = 0; i < 40 && !port; i++) {
    await wait(250);
    try {
      port = readFileSync(join(profile, "DevToolsActivePort"), "utf8").split("\n")[0];
    } catch {}
  }
  const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const socket = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => (socket.onopen = r));
  const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const { id, result } = JSON.parse(data);
    waiting.get(id)?.(result);
    waiting.delete(id);
  };
  let last = 0;
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      waiting.set(++last, resolve);
      socket.send(JSON.stringify({ id: last, method, params }));
    });
  const run = (expression) => send("Runtime.evaluate", { expression, awaitPromise: true });

  await send("Emulation.setDeviceMetricsOverride", {
    width: 1200,
    height: 630,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Page.navigate", { url: `${SITE}/?hello=off` });
  await wait(4000);
  await run(`document.head.append(Object.assign(document.createElement("style"), { textContent: ${JSON.stringify(css)} }));
    document.querySelectorAll(".who").forEach((e, i) => { e.textContent = i ? "Case study by Sawab P Siddiq" : "Sawab P Siddiq"; });
    document.querySelector("h1").insertAdjacentHTML("afterend", '<p id="role">Applied AI Engineer in Dubai</p>');
    dispatchEvent(new Event("resize"))`);
  for (const [name, section] of Object.entries(cards)) {
    if (process.argv.length > 2 && !process.argv.includes(name)) continue;
    await run(
      `scrollTo({ top: document.querySelectorAll("section")[${section}].offsetTop, behavior: "instant" })`,
    );
    await wait(section === 3 ? 2400 : 4500); // the pin on the map needs to be in sight
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(join(ROOT, "public/og", `${name}.png`), Buffer.from(data, "base64"));
    console.log(`og: ${name}.png`);
  }
} finally {
  chrome.kill();
  await wait(500);
  rmSync(profile, { recursive: true, force: true });
}
