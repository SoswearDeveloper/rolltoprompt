import * as THREE from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";

const DURATION = 24;
const W = 1080, H = 1920;
const params = new URLSearchParams(location.search);

const WORDS = ["hrrnk", "ploop", "ploop", "ghhk-ghhk", "mmmmmmm", "skrrt", "WHUMP", "BRRAP", "shff", "KAAH"];
const WORD_COLORS = ["#39ff14", "#ff3df5", "#ffe600", "#00e5ff", "#ff7a00"];
const WORD_START = 8.7, WORD_GAP = 0.58;
const TYPED = "hrrnk ploop ploop ghhk-ghhk mmmmmmm skrrt WHUMP";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const backOut = (x) => 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2;
const cubicOut = (x) => 1 - (1 - x) ** 3;
const inOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const after = (t, t0, rate) => (t >= t0 ? Math.exp(-(t - t0) * rate) : 0);

function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(42);

function warp(t) {
  if (t >= 3 && t < 8) return Math.floor(t * 12) / 12;
  if (t >= 11 && t < 11.5) return 11;
  return t;
}

const stage = document.getElementById("stage");
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("gl"), antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.autoClear = false;

function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  stage.style.transform = `translate(${(innerWidth - W * s) / 2}px, ${(innerHeight - H * s) / 2}px) scale(${s})`;
}
addEventListener("resize", fit);
fit();

const bgScene = new THREE.Scene();
const bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const bgMat = new THREE.ShaderMaterial({
  uniforms: { t: { value: 0 }, gold: { value: 0 }, dark: { value: 0 } },
  vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }",
  fragmentShader: `uniform float t, gold, dark; varying vec2 v;
    void main() {
      vec2 p = (v - .5) * vec2(.5625, 1.);
      float a = atan(p.y, p.x), r = length(p);
      float rays = step(.5, fract(a / 6.2832 * 12. + t * .15));
      vec3 c = .5 + .5 * cos(6.2832 * (vec3(0., .33, .67) + r * 1.5 - t * .4));
      c = mix(c, c * .72, rays);
      c = mix(c, mix(vec3(1., .72, .08), vec3(1., .9, .35), rays), gold);
      c = mix(c, vec3(.06, .0, .12) + .18 * c, dark);
      gl_FragColor = vec4(c, 1.);
    }`,
  depthTest: false,
  depthWrite: false,
});
bgScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 200);
scene.add(new THREE.AmbientLight(0xffffff, 1.3));
const sun = new THREE.DirectionalLight(0xffffff, 2.4);
sun.position.set(4, 8, 6);
scene.add(sun);
const disco = new THREE.PointLight(0xff00ff, 60, 40);
scene.add(disco);

const toon = (color) => new THREE.MeshToonMaterial({ color });
const flatNormals = new THREE.MeshNormalMaterial({ flatShading: true });

function textSprite(text, color, height) {
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d");
  const font = "700 120px 'Comic Neue'";
  ctx.font = font;
  c.width = Math.ceil(ctx.measureText(text).width) + 60;
  c.height = 180;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = 18;
  ctx.strokeStyle = "#000";
  ctx.strokeText(text, c.width / 2, 95);
  ctx.fillStyle = color;
  ctx.fillText(text, c.width / 2, 95);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthTest: false }));
  s.userData = { aspect: c.width / c.height, h: height };
  s.renderOrder = 10;
  size(s, 1);
  return s;
}
const size = (s, k) => s.scale.set(s.userData.h * s.userData.aspect * k, s.userData.h * k, 1);

function glowSprite(color) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.2, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthTest: false, transparent: true }));
  s.renderOrder = 20;
  return s;
}

function grappler(gi, belt) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 1.3, 2, 6), toon(gi));
  body.rotation.x = Math.PI / 2;
  g.add(body);
  const beltRing = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.09, 4, 10), toon(belt));
  g.add(beltRing);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.55, 7, 5), toon(0xf1c27d));
  head.position.z = 1.55;
  g.add(head);
  const pupils = [];
  for (const sx of [-0.22, 0.22]) {
    const white = new THREE.Mesh(new THREE.SphereGeometry(0.21, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    white.position.set(sx, 0.15, 1.98);
    g.add(white);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 4), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    pupil.position.set(sx, 0.15, 2.17);
    g.add(pupil);
    pupils.push(pupil);
  }
  const arms = [], legs = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(side * 0.6, 0, 0.75);
    const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.8, 2, 5), toon(gi));
    a.rotation.z = Math.PI / 2;
    a.position.x = side * 0.5;
    arm.add(a);
    g.add(arm);
    arms.push(arm);
    const leg = new THREE.Group();
    leg.position.set(side * 0.3, 0, -1.0);
    const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.0, 2, 5), toon(gi));
    l.rotation.x = Math.PI / 2;
    l.position.z = -0.7;
    leg.add(l);
    g.add(leg);
    legs.push(leg);
  }
  g.userData = { pupils, arms, legs };
  return g;
}

function flail(g, t, phase) {
  const { pupils, arms, legs } = g.userData;
  pupils.forEach((p, i) => {
    p.position.x = (i ? 0.22 : -0.22) + Math.sin(t * 23 + i * 2 + phase) * 0.08;
    p.position.y = 0.15 + Math.cos(t * 19 + i + phase) * 0.08;
  });
  arms.forEach((a, i) => { a.rotation.z = Math.sin(t * 9 + i * 3 + phase) * 1.1; a.rotation.y = Math.cos(t * 7 + i) * 0.6; });
  legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 8 + i * Math.PI + phase) * 0.9; l.rotation.y = Math.sin(t * 5 + i) * 0.4; });
}

const CAM = [
  [0, [0, 0, 16], [0, 0, 0]],
  [7.6, [0, 0, 16], [0, 0, 0]],
  [8.4, [0, 6.5, 11.5], [0, 0.8, 0]],
  [14.6, [0, 6.5, 11.5], [0, 0.8, 0]],
  [15.4, [0, 1.2, 12], [0, 1.2, 0]],
  [18.8, [0, 1.2, 12], [0, 1.2, 0]],
  [19.4, [0, 0, 15], [0, 0, 0]],
  [99, [0, 0, 15], [0, 0, 0]],
];
const SHAKES = [[5, 0.5], [17.5, 0.6], [17.8, 0.4], [19.2, 0.3]];
const tmpLook = new THREE.Vector3();

function placeCamera(t) {
  let i = 0;
  while (CAM[i + 1][0] <= t) i++;
  const [t0, p0, l0] = CAM[i], [t1, p1, l1] = CAM[i + 1];
  const k = inOut(seg(t, t0, t1));
  camera.position.set(lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k), lerp(p0[2], p1[2], k));
  tmpLook.set(lerp(l0[0], l1[0], k), lerp(l0[1], l1[1], k), lerp(l0[2], l1[2], k));
  const shake = SHAKES.reduce((s, [ts, amp]) => s + amp * after(t, ts, 6), 0);
  camera.position.x += Math.sin(t * 91) * shake;
  camera.position.y += Math.cos(t * 77) * shake;
  camera.lookAt(tmpLook);
  camera.rotateZ(Math.sin(t * 0.7) * 0.06);
}

const caps = [...document.querySelectorAll(".cap")].map((el) => ({
  el,
  from: Number(el.dataset.from),
  to: Number(el.dataset.to),
  anims: el.dataset.anim.split(" "),
  rot: Number(el.dataset.rot || 0),
}));
const wordEl = document.getElementById("word");
const typedEl = document.getElementById("typed");

function overlays(t) {
  for (const c of caps) {
    const local = t - c.from;
    if (t < c.from || t >= c.to) { c.el.style.opacity = 0; continue; }
    let s = 1, r = c.rot, dx = 0, dy = 0, o = 1;
    if (c.anims.includes("pop")) s = backOut(clamp(local / 0.35));
    if (c.anims.includes("slam")) { s = 1 + 2.5 * (1 - cubicOut(clamp(local / 0.18))); o = clamp(local / 0.08); }
    if (c.anims.includes("shake")) { dx = Math.sin(t * 97) * 9; dy = Math.cos(t * 83) * 9; }
    if (c.anims.includes("wobble")) r += Math.sin(local * 5) * 5;
    if (c.anims.includes("bounce")) dy -= Math.abs(Math.sin(local * 5)) * 50;
    o *= clamp((c.to - t) / 0.12);
    c.el.style.opacity = o;
    c.el.style.transform = `translate(${dx}px, ${dy}px) scale(${s}) rotate(${r}deg)`;
  }
  const k = clamp(Math.floor((t - WORD_START) / WORD_GAP), 0, WORDS.length - 1);
  wordEl.textContent = WORDS[k];
  wordEl.style.color = WORD_COLORS[k % WORD_COLORS.length];
  typedEl.textContent = TYPED.slice(0, Math.floor(clamp((t - 16.0) * 28, 0, TYPED.length)));
}

async function build() {
  await Promise.all([document.fonts.load("700 120px 'Comic Neue'"), document.fonts.load("100px Anton")]);
  const font = await new FontLoader().loadAsync("https://cdn.jsdelivr.net/npm/three@0.170.0/examples/fonts/helvetiker_bold.typeface.json");
  const text3d = (word, s, depth) => {
    const g = new TextGeometry(word, { font, size: s, depth, curveSegments: 2, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.05, bevelSegments: 1 });
    g.center();
    return g;
  };

  const title = new THREE.Group();
  ["ROLL", "TO", "PROMPT"].forEach((w, i) => {
    const m = new THREE.Mesh(text3d(w, 1.25, 0.7), flatNormals);
    m.position.y = 1.9 - i * 1.75;
    title.add(m);
  });
  const tm = textSprite("™", "#ffffff", 0.9);
  tm.position.set(3.4, -1.0, 0.6);
  title.add(tm);
  scene.add(title);
  const flare = glowSprite("rgba(255,240,150,0.9)");
  scene.add(flare);

  const keyboard = new THREE.Group();
  keyboard.add(new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.45, 2.7), toon(0xd8cfb5)));
  const keys = [];
  const loud = [0xff3b3b, 0x3bff6b, 0x3b8bff, 0xffe600];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 11; c++) {
      const k = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.46), toon(rand() < 0.15 ? loud[Math.floor(rand() * 4)] : 0xf4efe1));
      const p = new THREE.Vector3(-2.75 + c * 0.55, 0.35, -0.85 + r * 0.57);
      k.position.copy(p);
      keyboard.add(k);
      keys.push({ k, p, v: new THREE.Vector3((rand() - 0.5) * 11, 5 + rand() * 7, rand() * 7), w: new THREE.Vector3(rand() * 14, rand() * 14, rand() * 14) });
    }
  }
  scene.add(keyboard);
  const no = new THREE.Group();
  no.add(new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.36, 6, 20), toon(0xff1a1a)));
  const bar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.6, 0.5), toon(0xff1a1a));
  bar.rotation.z = Math.PI / 4;
  no.add(bar);
  scene.add(no);

  const dojo = new THREE.Group();
  const mat = new THREE.Mesh(new THREE.BoxGeometry(11, 0.3, 8), toon(0x1f6fd1));
  mat.position.y = -0.15;
  dojo.add(mat);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.26, 8.6), toon(0xffd400));
  edge.position.y = -0.2;
  dojo.add(edge);
  const pair = new THREE.Group();
  const A = grappler(0xffffff, 0x111111);
  A.position.y = 0.7;
  const B = grappler(0x2a4dff, 0x8a2be2);
  B.position.y = -0.7;
  B.rotation.z = Math.PI;
  pair.add(A, B);
  dojo.add(pair);
  scene.add(dojo);
  const pairAt = (t) => {
    const x = Math.sin((t - 8) * 1.15) * 2.3;
    return new THREE.Vector3(x, 1.35 + Math.abs(Math.sin(t * 3)) * 0.25, Math.sin(t * 0.8) * 0.8);
  };

  const words = WORDS.map((w, k) => {
    const s = textSprite(w, WORD_COLORS[k % WORD_COLORS.length], 0.95);
    const ts = WORD_START + k * WORD_GAP;
    s.userData.ts = ts;
    s.userData.start = pairAt(ts).add(new THREE.Vector3(0, 1.3, 0));
    s.userData.drift = (rand() - 0.5) * 3;
    scene.add(s);
    return s;
  });
  const floatPos = (s, t) => {
    const { ts, start, drift } = s.userData;
    const k = 1 - Math.exp(-(t - ts) * 0.9);
    return start.clone().add(new THREE.Vector3(drift * k, 3.0 * k, 0));
  };

  const brainGeo = new THREE.IcosahedronGeometry(2.1, 3);
  const brainBase = brainGeo.attributes.position.array.slice();
  const brain = new THREE.Mesh(brainGeo, new THREE.MeshPhongMaterial({ color: 0xff6fc2, shininess: 80, flatShading: true }));
  brain.position.y = 1.2;
  scene.add(brain);
  const brainLabel = textSprite("LARGE ROLL MODEL™", "#ffffff", 0.6);
  scene.add(brainLabel);

  const coin = new THREE.Group();
  const gold = new THREE.MeshPhongMaterial({ color: 0xffc21a, specular: 0xffffff, shininess: 90, flatShading: true });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.45, 18), gold);
  disc.rotation.x = Math.PI / 2;
  coin.add(disc, new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.18, 5, 18), gold));
  const proGeo = text3d("PRO", 1.05, 0.2);
  const front = new THREE.Mesh(proGeo, toon(0xb3001b));
  front.position.z = 0.32;
  const back = front.clone();
  back.rotation.y = Math.PI;
  back.position.z = -0.32;
  coin.add(front, back);
  scene.add(coin);
  const rays = new THREE.Group();
  const rayGeo = new THREE.PlaneGeometry(1.1, 16).translate(0, 8, 0);
  const rayMat = new THREE.MeshBasicMaterial({ color: 0xfff3a0, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (let i = 0; i < 14; i++) {
    const ray = new THREE.Mesh(rayGeo, rayMat);
    ray.rotation.z = (i / 14) * Math.PI * 2;
    rays.add(ray);
  }
  rays.position.z = -3;
  scene.add(rays);
  const sparkles = Array.from({ length: 26 }, () => {
    const s = glowSprite("rgba(255,255,255,0.8)");
    s.position.set((rand() - 0.5) * 8, (rand() - 0.5) * 13, 1 + rand() * 2);
    s.userData.phase = rand() * 10;
    scene.add(s);
    return s;
  });

  return (tReal) => {
    const t = warp(tReal);
    bgMat.uniforms.t.value = t;
    bgMat.uniforms.gold.value = seg(t, 18.9, 19.4);
    bgMat.uniforms.dark.value = seg(t, 14.8, 15.3) * (1 - seg(t, 18.9, 19.3)) * 0.85;
    disco.position.set(Math.cos(t * 2) * 6, 4, Math.sin(t * 2) * 6 + 4);
    disco.color.setHSL((t * 0.3) % 1, 1, 0.5);

    title.visible = t < 3.5;
    if (title.visible) {
      const p = backOut(seg(t, 0, 1.4));
      title.position.set(0, 0.2 + seg(t, 2.8, 3.4) ** 2 * 22, -50 * (1 - p));
      title.rotation.set(0, (1 - p) * Math.PI * 4 + Math.sin(t * 3) * 0.25, Math.sin(t * 2) * 0.08);
      title.children.forEach((m, i) => { if (m.isMesh) m.rotation.x = Math.sin(t * 4 + i) * 0.22; });
    }
    flare.visible = t < 3.2;
    flare.position.set(lerp(-7, 7, seg(t, 0.3, 3)), 3 - seg(t, 0.3, 3) * 2, 3);
    flare.scale.setScalar(6 + Math.sin(t * 9) * 1.5);

    keyboard.visible = t >= 3 && t < 8.2;
    if (keyboard.visible) {
      const inK = backOut(seg(t, 3, 3.6));
      const dt = Math.max(0, t - 5);
      keyboard.position.set(0, lerp(-12, -0.5, inK) - dt * dt * 3, 0);
      keyboard.rotation.set(0.95 + dt * 2.5, Math.sin(t * 2) * 0.3, Math.sin(t * 3) * 0.08);
      keyboard.scale.setScalar(1);
      for (const { k, p, v, w } of keys) {
        k.position.set(p.x + v.x * dt, p.y + v.y * dt - 4.5 * dt * dt, p.z + v.z * dt);
        k.rotation.set(w.x * dt, w.y * dt, w.z * dt);
      }
    }
    no.visible = t >= 4.2 && t < 8.2;
    if (no.visible) {
      no.scale.setScalar(1 + 2.5 * (1 - cubicOut(seg(t, 4.2, 4.4))));
      no.position.set(Math.sin(t * 3) * 0.3, 0.2, 2);
      no.rotation.set(0, Math.sin(t * 2.5) * 0.5, Math.sin(t * 4) * 0.1);
    }

    dojo.visible = t >= 7.7 && t < 15.7;
    if (dojo.visible) {
      dojo.position.y = lerp(-9, 0, backOut(seg(t, 7.7, 8.4)));
      const suck = inOut(seg(t, 15.0, 15.6));
      const pos = pairAt(t).lerp(new THREE.Vector3(0, 1.2, 0), suck);
      pair.position.copy(pos);
      pair.rotation.set(Math.sin(t * 1.7) * 0.25, Math.sin(t * 1.3) * 0.3, -pos.x / 1.35 - t * 1.5);
      pair.scale.setScalar(1 - suck);
      flail(A, t, 0);
      flail(B, t, 2);
    }

    for (const s of words) {
      const { ts } = s.userData;
      s.visible = t >= ts && t < 16.6;
      if (!s.visible) continue;
      const idx = words.indexOf(s);
      const fly = inOut(seg(t, 15 + idx * 0.07, 15.9 + idx * 0.07));
      s.position.copy(floatPos(s, Math.min(t, 15))).lerp(brain.position, fly);
      s.material.rotation = Math.sin(t * 4 + idx) * 0.3 + fly * 6;
      size(s, backOut(seg(t, ts, ts + 0.25)) * (1 - fly));
    }

    brain.visible = t >= 14.9 && t < 19.2;
    brainLabel.visible = brain.visible;
    if (brain.visible) {
      const pos = brainGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = brainBase[3 * i], y = brainBase[3 * i + 1], z = brainBase[3 * i + 2];
        const r = 1 + 0.13 * Math.sin(3 * x + t * 4) * Math.sin(3 * y + t * 3) * Math.sin(3 * z + t * 5);
        pos.setXYZ(i, x * r, y * r, z * r);
      }
      pos.needsUpdate = true;
      brainGeo.computeVertexNormals();
      const boom = 1 + 0.4 * after(t, 17.5, 7);
      brain.scale.setScalar(backOut(seg(t, 14.9, 15.4)) * boom * (1 - seg(t, 18.9, 19.2)));
      brain.rotation.set(t * 0.7, t * 1.1, 0);
      brainLabel.position.set(Math.cos(t * 2.2) * 2.9, 1.2 + Math.sin(t * 2.2) * 2.6, 2.5);
    }

    const showCoin = t >= 18.9;
    coin.visible = rays.visible = showCoin;
    sparkles.forEach((s) => { s.visible = showCoin; });
    if (showCoin) {
      const up = backOut(seg(t, 18.9, 19.6));
      const outro = inOut(seg(t, 22, 22.7));
      coin.position.set(0, lerp(-10, 0.6, up) + outro * 3.8, 0);
      coin.scale.setScalar(lerp(1, 0.75, outro));
      coin.rotation.set(Math.sin(t * 2) * 0.2, (t - 18.9) * 6, Math.sin(t * 3) * 0.1);
      rays.position.y = coin.position.y;
      rays.rotation.z = t * 0.8;
      rays.scale.setScalar(up);
      sparkles.forEach((s) => s.scale.setScalar(0.6 + 0.6 * Math.max(0, Math.sin(t * 6 + s.userData.phase))));
    }

    placeCamera(t);
    renderer.clear();
    renderer.render(bgScene, bgCam);
    renderer.clearDepth();
    renderer.render(scene, camera);
    overlays(t);
  };
}

const renderAt = await build();
window.DURATION = DURATION;
window.renderAt = renderAt;
window.ready = true;

if (params.has("t")) {
  renderAt(Number(params.get("t")));
} else if (!params.has("render")) {
  const t0 = performance.now();
  const loop = () => {
    renderAt(((performance.now() - t0) / 1000) % DURATION);
    requestAnimationFrame(loop);
  };
  loop();
}
