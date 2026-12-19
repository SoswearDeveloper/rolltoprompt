const W = 48, H = 27, FPS = 8, BEAT = 4, NOISE = 12;
const LEVELS = [[0.004, "still"], [0.02, "low"], [0.06, "mid"], [Infinity, "high"]];
const LEXICON = {
  "low:left": "shff", "low:right": "hrrnk", "low:up": "nngh", "low:down": "plorp",
  "mid:left": "skrrt", "mid:right": "ghhk", "mid:up": "hup", "mid:down": "ploop",
  "high:left": "WHAP", "high:right": "BRRAP", "high:up": "KAAH", "high:down": "WHUMP",
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const canvas = document.createElement("canvas");
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext("2d", { willReadFrequently: true });

function grab(source) {
  ctx.drawImage(source, 0, 0, W, H);
  const d = ctx.getImageData(0, 0, W, H).data;
  const g = new Uint8Array(W * H);
  for (let i = 0; i < g.length; i++) g[i] = (d[4 * i] * 299 + d[4 * i + 1] * 587 + d[4 * i + 2] * 114) / 1000;
  return g;
}

function motion(prev, cur) {
  let total = 0, sx = 0, sy = 0;
  for (let i = 0; i < cur.length; i++) {
    const d = Math.abs(prev[i] - cur[i]);
    if (d > NOISE) { total += d; sx += d * (i % W); sy += d * Math.floor(i / W); }
  }
  return total ? [total / (W * H * 255), [sx / total, sy / total]] : [0, null];
}

function sound(energy, start, end) {
  const level = LEVELS.find(([limit]) => energy < limit)[1];
  if (level === "still") return "mmm";
  let dir = "down";
  if (start && end && (start[0] !== end[0] || start[1] !== end[1])) {
    const dx = end[0] - start[0], dy = end[1] - start[1];
    dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
  }
  return LEXICON[`${level}:${dir}`];
}

function tokenizer() {
  let prev = null, beat = [];
  return (frame) => {
    let out = null;
    if (prev) {
      beat.push(motion(prev, frame));
      if (beat.length === BEAT) {
        const energy = beat.reduce((s, [e]) => s + e, 0) / BEAT;
        const cs = beat.map(([, c]) => c).filter(Boolean);
        out = sound(energy, cs[0], cs[cs.length - 1]);
        beat = [];
      }
    }
    prev = frame;
    return out;
  };
}

function toPrompt(sounds) {
  const words = [];
  let run = [];
  const flush = () => {
    if (!run.length) return;
    if (run[0] === "mmm") words.push("m".repeat(Math.min(3 + 2 * run.length, 24)));
    else words.push(run.slice(0, 4).join("-") + "!".repeat(Math.max(0, run.length - 4)));
  };
  for (const s of sounds) {
    if (run.length && s === run[run.length - 1]) { run.push(s); continue; }
    flush();
    run = [s];
  }
  flush();
  return words.join(" ");
}

const out = $("#out"), bar = $("#bar"), preview = $("#preview");
let stopper = null;

function begin() {
  stopper?.();
  out.value = "";
  bar.style.width = "0%";
  $("#jargon").hidden = true;
  $("#steps").hidden = true;
  $("#vibe").hidden = true;
  $("#stop").hidden = false;
}

function finish(sounds) {
  out.value = toPrompt(sounds) || "mmm";
  const vibe = $("#vibe");
  vibe.hidden = false;
  vibe.innerHTML = `🎯 Vibe Roll Score: <b>${3 + (hash(out.value) % 38)}/100</b> — SKILL ISSUE DETECTED.<br>
    Your prompt is perfect. Your rolling isn't. The Semantic Transpiler™ can close the gap.`;
  $("#stop").hidden = true;
  stopper = null;
}

const once = (el, ev) => new Promise((r) => el.addEventListener(ev, r, { once: true }));

$("#file").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  begin();
  let cancelled = false;
  stopper = () => { cancelled = true; };
  preview.hidden = false;
  preview.style.transform = "none";
  preview.srcObject = null;
  preview.src = URL.createObjectURL(file);
  await once(preview, "loadedmetadata");
  const dur = Math.min(preview.duration || 0, 180);
  const push = tokenizer();
  const sounds = [];
  for (let t = 0; t < dur && !cancelled; t += 1 / FPS) {
    preview.currentTime = t;
    await once(preview, "seeked");
    const s = push(grab(preview));
    if (s) { sounds.push(s); out.value += s + " "; out.scrollTop = out.scrollHeight; }
    bar.style.width = `${(100 * t) / dur}%`;
  }
  bar.style.width = "100%";
  finish(sounds);
});

$("#cam").addEventListener("click", async () => {
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: true });
  } catch {
    out.value = "📵 No webcam access. Refusing the camera is a skill issue. Your prompt: mmmmmmmmmmmm";
    return;
  }
  begin();
  preview.hidden = false;
  preview.style.transform = "";
  preview.removeAttribute("src");
  preview.srcObject = stream;
  await preview.play();
  const push = tokenizer();
  const sounds = [];
  let n = 0;
  const timer = setInterval(() => {
    const s = push(grab(preview));
    bar.style.width = `${(++n % 40) * 2.5}%`;
    if (s) { sounds.push(s); out.value += s + " "; out.scrollTop = out.scrollHeight; }
  }, 1000 / FPS);
  stopper = () => {
    clearInterval(timer);
    stream.getTracks().forEach((t) => t.stop());
    finish(sounds);
  };
});

$("#stop").addEventListener("click", () => stopper?.());

// ─── RollToPrompt Pro™ Semantic Transpiler — CLOSED SOURCE, DO NOT READ ───

const JARGON = {
  shff: ["a textbook hip escape", "a crisp shrimp back to guard", "a defensive frame-and-shrimp"],
  hrrnk: ["a lateral re-guard", "a knee-elbow escape", "an underhook recovery"],
  nngh: ["a high-effort bridge", "an upa escape attempt", "a sweep from bottom half guard"],
  plorp: ["a sit-through to knee shield", "a butterfly guard re-entry", "a seated guard reset"],
  skrrt: ["a knee-cut pass", "a toreando pass", "a leg-drag to the far side"],
  ghhk: ["a collar-sleeve grip break", "a cross-collar choke setup", "a two-on-one grip fight"],
  hup: ["a technical stand-up", "a wrestle-up from guard", "a dogfight scramble to the feet"],
  ploop: ["a guard pull into closed guard", "a sacrifice to De La Riva", "a butt-scoot into single-leg X"],
  WHAP: ["an explosive single-leg entry", "an ankle pick", "a snap-down to front headlock"],
  BRRAP: ["a full berimbolo inversion", "a kiss of the dragon", "a crab-ride to back take"],
  KAAH: ["a flying armbar entry", "a flying triangle attempt", "a jumping guard pull of questionable legality"],
  WHUMP: ["a double-leg takedown to side control", "a hip throw (o-goshi)", "a slam-adjacent guard pass"],
  mmm: ["a strategic positional stall", "advantage-farming of the highest order", "an extended period of active waiting"],
};
const CONNECTORS = ["then transitioned seamlessly into", "before threatening", "which set up", "followed by"];
const BELTS = ["white (4 stripes, pending payment)", "blue, emotionally", "purple with brown energy", "brown (Pro Max to confirm)", "black, according to your mom"];

function hash(s) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
}

function transpile(prompt) {
  const words = prompt.trim().split(/\s+/).filter(Boolean);
  const shown = words.slice(0, 7);
  const phrases = shown.map((w, i) => {
    const base = /^m+$/i.test(w) ? "mmm" : w.split("-")[0].replace(/!+$/, "");
    const options = JARGON[base] ?? ["an undocumented technique only Pro Max can name"];
    let p = options[hash(w + i) % options.length];
    const reps = w.split("-").length;
    if (reps > 1) p += ` (chained ×${reps})`;
    if (w.endsWith("!")) p += " with world-class urgency";
    const lead = i === 0 ? "Opened with" : i === shown.length - 1 ? "culminating in" : CONNECTORS[(i - 1) % CONNECTORS.length];
    return `${lead} ${p}`;
  });
  const rest = words.length - 7;
  const h = hash(prompt);
  return {
    text: phrases.join(", ") + "." + (rest > 0 ? ` …and ${rest} more techniques (upgrade to Enterprise to see the rest).` : ""),
    belt: BELTS[h % BELTS.length],
    confidence: (99 + (h % 100) / 100).toFixed(2),
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

$("#transpile").addEventListener("click", async () => {
  const used = Number(localStorage.getItem("r2p_free") || 0);
  if (used >= 1) return paywall();
  const prompt = out.value.trim() || "mmm";
  const steps = $("#steps");
  steps.hidden = false;
  steps.innerHTML = "";
  $("#jargon").hidden = true;
  for (const line of [
    "> Detecting skill issue… found",
    "> Uploading to LatentMat™ cloud (a laptop)…",
    "> Consulting 14 black belts in a datacenter…",
    "> Applying blockchain to the guard pass…",
    "> Transpiling vibes into jargon…",
    "> Deducting 1 free Semantic Transpile™…",
  ]) {
    steps.insertAdjacentHTML("beforeend", `<p>${line}</p>`);
    await sleep(650);
  }
  localStorage.setItem("r2p_free", String(used + 1));
  const t = transpile(prompt);
  const j = $("#jargon");
  j.hidden = false;
  j.innerHTML = `<h3>📜 Transpiled Technique Report</h3><p>${t.text}</p>
    <p class="meta">🎓 Estimated belt: <b>${t.belt}</b> · Confidence: <b>${t.confidence}%</b> · Free Semantic Transpiles™ left: <b>0</b></p>`;
});

const modal = $("#modal"), modalBody = $("#modalBody");
function openModal(html) { modalBody.innerHTML = html; modal.hidden = false; }
modal.addEventListener("click", (e) => { if (e.target === modal || e.target.closest("[data-close]")) modal.hidden = true; });

function paywall() {
  openModal(`<h2>🔒 OUT OF SEMANTIC TRANSPILES™</h2>
    <p>You've used <b>1/1</b> free transpiles this lifetime.</p>
    <p>Your prompt is perfect. Your rolling isn't. Let the Semantic Transpiler™ close the skill gap so nobody has to know.</p>
    <div class="row"><button class="buy" data-buy>UPGRADE TO PRO — $49/mo</button></div>
    <div class="row"><button class="nope" data-exposure>Pay with exposure instead</button></div>
    <div class="row"><button class="nope" data-close>No thanks, I'll just get good</button></div>`);
}

document.addEventListener("click", (e) => {
  if (e.target.closest("[data-buy]")) {
    e.preventDefault();
    openModal(`<h2>💳 CHECKOUT</h2>
      <p>Payment processing is also closed source.</p>
      <p>Please roll your credit card number in front of the webcam.</p>
      <p class="fine">(This is a parody. Nothing is for sale and no payment is ever taken.)</p>
      <div class="row"><button class="btn" data-close>OK fine 😔</button></div>`);
  }
  if (e.target.closest("[data-exposure]")) {
    localStorage.removeItem("r2p_free");
    openModal(`<h2>🙏 DEAL.</h2><p>Your free Semantic Transpile™ has been restored. Please tell 10 friends.</p>
      <div class="row"><button class="btn" data-close>Osu</button></div>`);
  }
  if (e.target.closest("[data-cookie]")) $("#cookie").remove();
});

let secs = 299;
setInterval(() => {
  secs = secs <= 0 ? 299 : secs - 1;
  const t = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
  $$(".countdown").forEach((el) => { el.textContent = t; });
}, 1000);

let spots = 3;
setInterval(() => {
  spots = spots <= 1 ? 7 : spots - 1;
  $("#spots").textContent = spots;
}, 4200);

const CITIES = ["Ohio", "a gym in Lisbon", "São Paulo", "a garage in Texas", "Melbourne", "the parking lot", "your gym (probably)", "Narnia"];
const ACTS = ["just upgraded to Pro 🔥", "rolled a full SaaS 💻", "transpiled a skill issue into a berimbolo 🌀", "admitted it was a skill issue 🐌", "bought the Lifetime Deal (billed weekly) 🤑", "tapped to the paywall 🏳️"];
const toast = $("#toast");
setInterval(() => {
  toast.textContent = `🔔 Someone in ${pick(CITIES)} ${pick(ACTS)}`;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3500);
}, 9000);

const counters = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    counters.unobserve(target);
    const goal = Number(target.dataset.count), dec = Number(target.dataset.dec || 0);
    const t0 = performance.now();
    const tick = (now) => {
      const k = Math.min((now - t0) / 1600, 1);
      target.textContent = (goal * (1 - (1 - k) ** 3)).toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec });
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
});
$$("[data-count]").forEach((el) => counters.observe(el));

let exitShown = sessionStorage.getItem("r2p_exit");
const exitIntent = () => {
  if (exitShown || !modal.hidden) return;
  exitShown = "1";
  sessionStorage.setItem("r2p_exit", "1");
  openModal(`<h2>WAIT!! DON'T TAP OUT!! 🛑</h2>
    <p>Here's an exclusive <b>90% OFF</b>* just for you.</p>
    <p class="fine">*off the free tier</p>
    <div class="row"><button class="buy" data-buy>CLAIM MY 90% OFF</button></div>
    <div class="row"><button class="nope" data-close>No, I hate saving money</button></div>`);
};
document.addEventListener("mouseout", (e) => { if (!e.relatedTarget && e.clientY < 10) exitIntent(); });
setTimeout(exitIntent, 45000);

const chat = $("#chat"), chatLog = $("#chatLog");
const REPLIES = [
  "Great question! The answer is available in Pro. 🔒",
  "Have you tried rolling it instead of typing it?",
  "I rolled your message: <code>hrrnk mmmm</code>. It's perfect. If it looks wrong to you, that's a skill issue.",
  "Sounds like a skill issue. The Semantic Transpiler™ can help.",
  "Osu! 🙇 Upgrade to Pro.",
  "Our engineers (Gary) are looking into it.",
  "That sounds like a Black Belt Enterprise problem. Contact sales (me). Upgrade to Pro.",
  "Interesting. Interesting. Pro.",
];
$("#chatBtn").addEventListener("click", () => { chat.hidden = !chat.hidden; $(".dot")?.remove(); });
$("#chatX").addEventListener("click", () => { chat.hidden = true; });
$("#chatForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = $("#chatIn");
  const msg = input.value.trim();
  if (!msg) return;
  const me = document.createElement("p");
  me.className = "me";
  me.textContent = msg;
  chatLog.append(me);
  input.value = "";
  chatLog.scrollTop = chatLog.scrollHeight;
  await sleep(700 + Math.random() * 900);
  chatLog.insertAdjacentHTML("beforeend", `<p class="bot">${pick(REPLIES)}</p>`);
  chatLog.scrollTop = chatLog.scrollHeight;
});
