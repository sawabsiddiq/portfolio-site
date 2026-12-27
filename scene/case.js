// Opening a project, the assistant's jobs and tapping a tool.
import { live } from "./live";
import { LOGOS } from "./logos";
import { STORIES } from "./stories";
import { calm, abs, round, PI, max, hash, floor, clamp, min } from "./helpers";
import { camera, DIST } from "./studio";
import { W0, stage, ORDER, root } from "./sculpture";
import { slots, CARD } from "./connected-tools";
import { w4 } from "./projects";
import { JOBS, agent, bits } from "./assistant";
import { v2 } from "./morph";
import { note, BOX, from } from "./stage";
import { draw, frame, prepare } from "./frame";
import { opStart, pose9, stillOff } from "./opening";

let press = null;
const story = document.getElementById("story"),
  caseBox = document.getElementById("case"),
  mainBox = document.querySelector("main");
let pushed = false,
  backTo = null,
  keepY = 0;
function acting(e) {
  const arts = live.caseOn >= 0 && live.caseOn < 4 ? story.querySelectorAll("article") : [];
  let b = -1;
  if (arts.length) {
    b = 0;
    const y = story.scrollTop + story.clientHeight * 0.45;
    arts.forEach((a, i) => {
      if (y >= a.offsetTop) b = i;
    });
  }
  for (let k = 0; k < 4; k++) w4[k] += (([0, 3, 1, 2, 2][b] === k ? 1 : 0) - w4[k]) * e;
}
live.acting = acting;
const TOOLS = ORDER.indexOf(2);
/* the three jobs take turns, five seconds each, only while they can be seen; pointing at the label or tabbing into it holds the current one */
const doing = document.getElementById("doing"),
  jobBox = doing.parentElement;
let jobT = 0,
  jobHold = false;
function setJob(i) {
  agent.job = i;
  live.dirty = 40;
  if (!doing.children.length)
    doing.innerHTML = JOBS.map((j) => `<span><b>${j.n}</b> ${j.line}</span>`).join("");
  [...doing.children].forEach((q, k) => q.classList.toggle("on", k == i));
}
const jobsPlay = (dt) => {
  if (calm || jobHold || document.hidden || abs(live.p - 5) > 0.3) return;
  jobT += dt;
  if (jobT > 5) {
    jobT = 0;
    setJob((agent.job + 1) % JOBS.length);
  }
};
live.jobsPlay = jobsPlay;
jobBox.addEventListener("pointerover", (e) => {
  if (e.pointerType == "mouse") jobHold = true;
});
jobBox.addEventListener(
  "pointerleave",
  () =>
    (jobHold =
      jobBox.contains(document.activeElement) && document.activeElement.matches(":focus-visible")),
);
jobBox.addEventListener("focusin", (e) => {
  if (e.target.matches(":focus-visible")) jobHold = true;
});
jobBox.addEventListener("focusout", () => (jobHold = false));
document.getElementById("alljobs").classList.toggle("sr", !calm);
document.getElementById("alljobs").innerHTML = JOBS.map(
  (j) => `<li><b>${j.n}</b> ${j.line}</li>`,
).join("");
setJob(0);
/* the same agent, set up for different people. It plays by itself while the project is open */
const SETUPS = [
  {
    n: "Ava",
    wear: 0,
    look: "Round glasses",
    skills: ["Sorts new email", "Drafts the replies"],
    apps: [
      [0, "Email"],
      [3, "Chat"],
    ],
    via: "WhatsApp",
  },
  {
    n: "Max",
    wear: 2,
    look: "Glasses and a headset",
    skills: ["Checks the calendar", "Prepares a short brief"],
    apps: [
      [1, "Calendar"],
      [4, "Files"],
    ],
    via: "Telegram",
  },
  {
    n: "Iris",
    wear: 1,
    look: "Glasses and a bow tie",
    skills: ["Reads the sources", "Writes up what it finds"],
    apps: [
      [6, "Browser"],
      [5, "Reports"],
    ],
    via: "WhatsApp",
  },
];
const BUILT =
  '<p class="sr">Each assistant gets its own name, look, skills and connected apps. For example, ' +
  SETUPS.map(
    (q) =>
      `${q.n}: ${q.look.toLowerCase()}, ${q.skills.join(", ").toLowerCase()}, connected to ${q.apps.map((a) => a[1]).join(", ")} and ${q.via}`,
  ).join(". ") +
  '.</p><dl class="built" aria-hidden="true"><div><dt>Name</dt><dd></dd></div><div><dt>Look</dt><dd></dd></div><div><dt>Skills</dt><dd></dd></div><div><dt>Connected apps</dt><dd></dd></div><div><dt>Status</dt><dd></dd></div></dl>';
let builtT = 0,
  builtI = 0,
  builtK = -1;
const BEATS = [0.7, 2.1, 3.5, 4.5, 5.7, 6.7, 7.7, 9],
  BUILT_END = 13;
function buildTo(k) {
  builtK = k;
  const q = SETUPS[builtI],
    box = story.querySelector(".built");
  if (k >= 1) bits.nameIt(q.n);
  agent.name = k >= 1 ? q.n : "";
  agent.glasses = k >= 2;
  agent.wear = k >= 2 ? q.wear : -1;
  agent.job = k >= 2 ? builtI : agent.job;
  agent.arms = k >= 4 ? 10 : k >= 3 ? 5 : 0;
  agent.props = k >= 6 ? 10 : k >= 5 ? 5 : 0;
  agent.tiles = k >= 7;
  agent.asks = k >= 8;
  live.dirty = 40;
  if (!box) return;
  const say = [
    k >= 1 ? q.n : "",
    k >= 2 ? q.look : "",
    q.skills.filter((_, i) => k >= 3 + i).join("<br>"),
    [...q.apps.filter((_, i) => k >= 5 + i).map((a) => a[1]), ...(k >= 7 ? [q.via] : [])].join(
      ", ",
    ),
    k >= 8 ? "Ready" : "Being set up",
  ];
  box.querySelectorAll("dd").forEach((d, i) => {
    if (d.innerHTML !== say[i]) d.innerHTML = say[i];
    d.parentElement.classList.toggle("in", !!say[i] && (i < 4 || k >= 8));
  });
}
function buildPlay(dt) {
  if (document.hidden) return;
  builtT += dt;
  if (builtT > BUILT_END) {
    builtT = 0;
    builtI = (builtI + 1) % SETUPS.length;
  }
  const k = BEATS.filter((b) => builtT >= b).length;
  if (k !== builtK) buildTo(k);
}
live.buildPlay = buildPlay;
function buildStart() {
  builtT = 0;
  builtI = 0;
  buildTo(calm ? 8 : 0);
}
function buildStop() {
  if (builtK < 0) return;
  builtK = -1;
  Object.assign(agent, {
    wear: -1,
    name: "",
    arms: 10,
    props: 10,
    tiles: true,
    asks: true,
    glasses: true,
  });
  jobT = 0;
  setJob(agent.job);
}
function fill(i) {
  const q = STORIES[i],
    pv = STORIES[(i + 4) % 5],
    nx = STORIES[(i + 1) % 5];
  story.innerHTML =
    `<header><h2 id="case-title">${q.t}</h2><p>${q.lead}</p></header>` +
    q.b
      .map(
        ([h, t]) =>
          `<article><h3>${h}</h3>${t == "@build" ? BUILT : Array.isArray(t) ? "<ul>" + t.map((x) => `<li>${x}</li>`).join("") + "</ul>" : `<p>${t}</p>`}</article>`,
      )
      .join("") +
    (q.tools ? `<p class="tools"><b>Built with</b> ${q.tools}</p>` : "") +
    (q.study ? `<p><a href="/work/${q.study}">Read the full case study</a></p>` : "") +
    `<nav aria-label="Projects"><button data-go="${(i + 4) % 5}">Previous: ${pv.t}</button><button data-go="${(i + 1) % 5}">Next: ${nx.t}</button></nav>`;
  story.scrollTop = 0;
}
function openCase(i, hist = true) {
  const first = live.caseOn < 0;
  if (first) {
    keepY = scrollY;
    backTo = document.activeElement?.dataset?.open
      ? document.activeElement
      : document.querySelector(`button[data-open="${i}"]`);
  }
  live.caseOn = i;
  live.leap = true;
  fill(i);
  if (i == 4) buildStart();
  else buildStop();
  if (hist)
    try {
      if (first) history.pushState({ c: i }, "", "#" + STORIES[i].id);
      else history.replaceState({ c: i }, "", "#" + STORIES[i].id);
      if (first) pushed = true;
    } catch {}
  mainBox.classList.add("away");
  mainBox.inert = true;
  caseBox.inert = false;
  caseBox.classList.add("open");
  document.documentElement.style.overflow = "hidden";
  note.style.opacity = 0;
  story.focus({ preventScroll: true });
  live.dirty = 40;
}
function shutCase() {
  if (live.caseOn < 0) return;
  live.caseOn = -1;
  live.leap = true;
  buildStop();
  pushed = false;
  mainBox.classList.remove("away");
  mainBox.inert = false;
  caseBox.inert = true;
  caseBox.classList.remove("open");
  document.documentElement.style.overflow = "";
  scrollTo({ top: keepY, behavior: "instant" });
  backTo?.focus({ preventScroll: true });
  live.dirty = 40;
}
const leave = () => {
  if (!pushed) return shutCase();
  history.back();
  setTimeout(shutCase, 250);
};
addEventListener("popstate", (e) => {
  if (e.state?.c >= 0) openCase(e.state.c, false);
  else shutCase();
});
addEventListener("keydown", (e) => {
  if (e.key == "Escape" && live.caseOn >= 0) leave();
});
document.getElementById("shut").onclick = leave;
story.onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.go) {
    openCase(+b.dataset.go);
    story.focus({ preventScroll: true });
    return;
  }
};
mainBox.addEventListener("click", (e) => {
  const b = e.target.closest("[data-open]");
  if (b) {
    press = null;
    openCase(+b.dataset.open);
  }
});
/* tap a tool: it comes forward and says its name */
const tag = document.getElementById("tag");
addEventListener("pointerdown", (e) => (press = [e.clientX, e.clientY]));
addEventListener("click", (e) => {
  if (
    e.target.closest("a,button,[data-open],#story") ||
    !press ||
    Math.hypot(e.clientX - press[0], e.clientY - press[1]) > 9
  )
    return;
  const near = round(live.p);
  if (live.tall && live.caseOn < 0 && near == TOOLS && abs(live.p - near) < 0.05) {
    let best = -1,
      d0 = 34;
    slots.forEach((o, i) => {
      if (o.in < 1) return;
      const q = W0.copy(o.p).applyMatrix4(root.matrixWorld).project(camera),
        d = Math.hypot(
          ((q.x + 1) / 2) * live.vw - e.clientX,
          ((1 - q.y) / 2) * live.vh + live.top - e.clientY,
        );
      if (d < d0) {
        d0 = d;
        best = i;
      }
    });
    if (best >= 0) {
      live.picked = best;
      tag.textContent = LOGOS[slots[best].logo][0];
      nameT = -2;
    }
    return;
  }
  if (live.caseOn < 0 && near > 0 && near < 6 && abs(live.p - near) < 0.12) {
    const c = W0.copy(stage.position).project(camera),
      b = BOX[ORDER[near]],
      u = live.vh / (2 * DIST * Math.tan((camera.fov * PI) / 360)),
      z = stage.scale.x * u;
    if (
      abs(((c.x + 1) / 2) * live.vw - e.clientX) < b.w * z &&
      abs(((1 - c.y) / 2) * live.vh - (e.clientY - live.top)) < max(b.u, b.d) * z
    )
      return openCase(near - 1);
  }
});
let nameT = 0;
function showName(dt) {
  if (abs(live.p - TOOLS) > 0.05 || live.caseOn >= 0) {
    nameT = 1.4;
    return;
  }
  nameT += dt;
  if (nameT < 2.6) return;
  nameT = 0;
  let best = -1,
    z0 = -9;
  slots.forEach((o, i) => {
    if (i === live.picked || o.flip) return;
    if (live.tall && o.in < 1) return;
    W0.copy(o.p).applyMatrix4(root.matrixWorld);
    const q = W0.clone().project(camera);
    if (abs(q.x) > 0.9 || abs(q.y) > 0.86) return;
    const z = W0.z + hash(i * 3.3 + floor(live.time)) * 2.2;
    if (z > z0) {
      z0 = z;
      best = i;
    }
  });
  live.picked = best;
  if (best >= 0) tag.textContent = LOGOS[slots[best].logo][0];
}
live.showName = showName;
function label() {
  const o = slots[live.picked],
    on = o && abs(live.p - TOOLS) < 0.06;
  if (live.picked >= 0 && (!on || o.in < 0.5)) live.picked = -1;
  tag.style.opacity = on ? o.up : 0;
  if (!on) return;
  const q = W0.copy(o.p)
      .add(v2.set(0, CARD * o.s * -0.53, 0))
      .applyMatrix4(root.matrixWorld)
      .project(camera),
    w = tag.offsetWidth,
    /* phones: the name stands in the free space below all the tiles, so it never covers one */
    y = live.tall ? live.view.low + 10 : min(live.vh - 44, ((1 - q.y) / 2) * live.vh - 14);
  tag.style.transform = `translate(${clamp(((q.x + 1) / 2) * live.vw - w / 2, 8, live.vw - w - 8)}px,${y}px)`;
}
live.label = label;
let noted = true;
addEventListener(
  "scroll",
  () => {
    if (scrollY <= 40 === noted) return;
    noted = !noted;
    note.style.opacity = noted ? 1 : 0;
  },
  { passive: true },
);

await prepare();
requestAnimationFrame((t) => {
  live.last = t;
  frame(t);
  note.textContent = "Scroll to watch it change shape";
  if (scrollY > 40) note.style.opacity = 0;
  // the scene only shows once the first picture of the opening is drawn
  const rest = opStart();
  if (live.op) draw();
  setTimeout(() => {
    requestAnimationFrame(() => {
      if (!live.op && document.documentElement.classList.contains("still")) pose9();
      document.body.classList.add("ready");
      if (!live.op) setTimeout(stillOff, 800);
    });
  }, rest);
  const h = STORIES.findIndex((q) => "#" + q.id == location.hash);
  if (h >= 0) {
    scrollTo({ top: from[h + 1], behavior: "instant" });
    live.p = h + 1;
    openCase(h, false);
  }
});
