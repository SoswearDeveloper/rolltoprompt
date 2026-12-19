import {
  THREE, rng, seg, lerp, backOut, cubicOut, inOut, after, clamp,
  toon, textSprite, size, glowSprite, text3d, rig, pose, googly, proCoin, cameraPath,
} from "../kit.js";

const WORDS = ["hrrnk", "ploop", "ploop", "ghhk-ghhk", "mmmmmmm", "skrrt", "WHUMP", "BRRAP", "shff", "KAAH"];
const WORD_COLORS = ["#39ff14", "#ff3df5", "#ffe600", "#00e5ff", "#ff7a00"];
const WORD_START = 8.7, WORD_GAP = 0.58;
const TYPED = "hrrnk ploop ploop ghhk-ghhk mmmmmmm skrrt WHUMP";
const wordAt = (t) => clamp(Math.floor((t - WORD_START) / WORD_GAP), 0, WORDS.length - 1);

export const duration = 24;

export function warp(t) {
  if (t >= 3 && t < 8) return Math.floor(t * 12) / 12;
  if (t >= 11 && t < 11.5) return 11;
  return t;
}

export const captions = [
  { from: 0.2, to: 3.0, top: 300, cls: "label", html: "<span>INTRODUCING</span>" },
  { from: 3.3, to: 8, top: 210, cls: "big red", html: "STOP<br>TYPING.", anim: "slam shake" },
  { from: 8.1, to: 14.9, top: 190, cls: "big rainbow", html: "START<br>ROLLING.", anim: "slam wobble" },
  {
    from: WORD_START, to: 14.9, top: 1440, cls: "word", anim: "none",
    update: (el, t) => { el.textContent = WORDS[wordAt(t)]; el.style.color = WORD_COLORS[wordAt(t) % WORD_COLORS.length]; },
  },
  { from: 15.0, to: 17.45, top: 230, cls: "think", html: "LARGE ROLL MODEL™<br>IS THINKING…", anim: "pop wobble" },
  { from: 15.6, to: 19, top: 1390, cls: "term", html: '<div>&gt; <span class="typed"></span>█</div>', type: { at: 16.0, text: TYPED } },
  { from: 17.5, to: 19, top: 640, cls: "score", html: "VIBE ROLL SCORE<b>12/100</b>", anim: "slam" },
  { from: 17.8, to: 19, top: 1120, cls: "stamp", html: "<span>SKILL ISSUE</span>", anim: "slam", rot: -12 },
  { from: 19.3, to: 22, top: 150, cls: "big mid gold", html: "SEMANTIC<br>TRANSPILER™", anim: "slam" },
  { from: 19.8, to: 22, top: 1235, cls: "say", html: "for rollers with a skill diff" },
  { from: 20.3, to: 22, top: 1400, cls: "price", html: "$49/mo*<small>*billed every two weeks</small>", anim: "pop bounce" },
  {
    from: 22, to: 999, top: 900, cls: "end",
    html: '<div class="logo">RollToPrompt™</div><div class="cta">★ STAR IT ON GITHUB ★<br>or it\'s a skill issue</div><div class="url">github.com/SoswearDeveloper/rolltoprompt</div>',
  },
];

const CAM = cameraPath([
  [0, [0, 0, 16], [0, 0, 0]],
  [7.6, [0, 0, 16], [0, 0, 0]],
  [8.4, [0, 6.5, 11.5], [0, 0.8, 0]],
  [14.6, [0, 6.5, 11.5], [0, 0.8, 0]],
  [15.4, [0, 1.2, 12], [0, 1.2, 0]],
  [18.8, [0, 1.2, 12], [0, 1.2, 0]],
  [19.4, [0, 0, 15], [0, 0, 0]],
  [99, [0, 0, 15], [0, 0, 0]],
], [[5, 0.5], [17.5, 0.6], [17.8, 0.4], [19.2, 0.3]]);

export function build({ scene, camera, bg, font, lights }) {
  const rand = rng(42);

  const title = new THREE.Group();
  const rainbowFaces = new THREE.MeshNormalMaterial({ flatShading: true });
  ["ROLL", "TO", "PROMPT"].forEach((w, i) => {
    const m = new THREE.Mesh(text3d(font, w, 1.25, 0.7), rainbowFaces);
    m.position.y = 1.9 - i * 1.75;
    title.add(m);
  });
  const tm = textSprite("™", "#ffffff", 0.9);
  tm.position.set(3.4, -1.0, 0.6);
  title.add(tm);
  const flare = glowSprite("rgba(255,240,150,0.9)");
  scene.add(title, flare);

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
  const no = new THREE.Group();
  no.add(new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.36, 6, 20), toon(0xff1a1a)));
  const bar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.6, 0.5), toon(0xff1a1a));
  bar.rotation.z = Math.PI / 4;
  no.add(bar);
  scene.add(keyboard, no);

  const room = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.BoxGeometry(12, 0.3, 9), toon(0xb07a45));
  floor.position.y = -0.15;
  room.add(floor);
  for (let i = 0; i < 15; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 9), toon(0x6e4524));
    plank.position.set(-5.6 + i * 0.8, 0.005, 0);
    room.add(plank);
  }
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.05, 20), toon(0xd94f4f));
  rug.scale.z = 0.75;
  rug.position.y = 0.03;
  room.add(rug);
  const rollers = [
    rig({ shirt: 0xff4d4d, sleeves: 0xff4d4d, pants: 0x2b4a8b, hair: 0x2a1a0a }),
    rig({ shirt: 0x22c55e, sleeves: 0xf1c27d, pants: 0x333333, hair: 0xe0b040, skin: 0xc98b5a }),
  ];
  rollers.forEach((r) => room.add(r.base));
  scene.add(room);
  const rollerAt = (i, t) => {
    const x = (i ? -1 : 1) * Math.sin((t - 8) * 1.15 + i * 0.6) * 2.3;
    return new THREE.Vector3(x, 0.55 + Math.abs(Math.sin(t * 3 + i)) * 0.15, i ? -1.8 : 0.6);
  };

  const words = WORDS.map((w, k) => {
    const s = textSprite(w, WORD_COLORS[k % WORD_COLORS.length], 0.95);
    const ts = WORD_START + k * WORD_GAP;
    s.userData.ts = ts;
    s.userData.start = rollerAt(k % 2, ts).add(new THREE.Vector3(0, 1.4, 0));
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
  const brainLabel = textSprite("LARGE ROLL MODEL™", "#ffffff", 0.6);
  scene.add(brain, brainLabel);

  const coin = proCoin(font, rand);
  scene.add(...coin.parts);

  return (t) => {
    bg.gold.value = seg(t, 18.9, 19.4);
    bg.dark.value = seg(t, 14.8, 15.3) * (1 - seg(t, 18.9, 19.3)) * 0.85;
    lights.disco.position.set(Math.cos(t * 2) * 6, 4, Math.sin(t * 2) * 6 + 4);
    lights.disco.color.setHSL((t * 0.3) % 1, 1, 0.5);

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
      const dt = Math.max(0, t - 5);
      keyboard.position.set(0, lerp(-12, -0.5, backOut(seg(t, 3, 3.6))) - dt * dt * 3, 0);
      keyboard.rotation.set(0.95 + dt * 2.5, Math.sin(t * 2) * 0.3, Math.sin(t * 3) * 0.08);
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

    room.visible = t >= 7.7 && t < 15.7;
    if (room.visible) {
      room.position.y = lerp(-9, 0, backOut(seg(t, 7.7, 8.4)));
      const suck = inOut(seg(t, 15.0, 15.6));
      rollers.forEach((r, i) => {
        r.reset();
        const pos = rollerAt(i, t).lerp(new THREE.Vector3(0, 1.2, 0), suck);
        r.base.position.copy(pos);
        r.base.scale.setScalar(1 - suck);
        r.lay.rotation.x = Math.PI / 2;
        r.spin.rotation.y = -pos.x / 0.5 + Math.sin(t * 2 + i) * 0.3;
        pose(r.p, {
          la: [Math.sin(t * 9 + i) * 1.2, 0.4 + Math.cos(t * 7) * 0.6],
          ra: [Math.cos(t * 8 + i) * 1.2, 0.4 + Math.sin(t * 6) * 0.6],
          ll: [Math.sin(t * 8 + i * 2) * 0.9, 0.2],
          rl: [-Math.sin(t * 8 + i * 2) * 0.9, 0.2],
        });
        googly(r.p, t, i * 2);
      });
    }

    for (const [idx, s] of words.entries()) {
      const { ts } = s.userData;
      s.visible = t >= ts && t < 16.6;
      if (!s.visible) continue;
      const fly = inOut(seg(t, 15 + idx * 0.07, 15.9 + idx * 0.07));
      s.position.copy(floatPos(s, Math.min(t, 15))).lerp(brain.position, fly);
      s.material.rotation = Math.sin(t * 4 + idx) * 0.3 + fly * 6;
      size(s, backOut(seg(t, ts, ts + 0.25)) * (1 - fly));
    }

    brain.visible = brainLabel.visible = t >= 14.9 && t < 19.2;
    if (brain.visible) {
      const pos = brainGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = brainBase[3 * i], y = brainBase[3 * i + 1], z = brainBase[3 * i + 2];
        const r = 1 + 0.13 * Math.sin(3 * x + t * 4) * Math.sin(3 * y + t * 3) * Math.sin(3 * z + t * 5);
        pos.setXYZ(i, x * r, y * r, z * r);
      }
      pos.needsUpdate = true;
      brainGeo.computeVertexNormals();
      brain.scale.setScalar(backOut(seg(t, 14.9, 15.4)) * (1 + 0.4 * after(t, 17.5, 7)) * (1 - seg(t, 18.9, 19.2)));
      brain.rotation.set(t * 0.7, t * 1.1, 0);
      brainLabel.position.set(Math.cos(t * 2.2) * 2.9, 1.2 + Math.sin(t * 2.2) * 2.6, 2.5);
    }

    const outro = inOut(seg(t, 22, 22.7));
    coin.frame(t, 18.9, lerp(-10, 0.6, backOut(seg(t, 18.9, 19.6))) + outro * 3.8, lerp(1, 0.75, outro));

    CAM(camera, t);
  };
}
