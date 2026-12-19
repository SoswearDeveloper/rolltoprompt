import {
  THREE, STAND, rng, seg, lerp, clamp, backOut, inOut,
  toon, glowSprite, rig, pose, googly, proCoin, cameraPath,
} from "../kit.js";

const HAIKU = "Still on the cold floor,\na kangaroo dreams of flight —\neven the stars weep.";
const TERM = '<div>&gt; <span class="typed"></span>█</div>';
const STONER = 21.6, FINALE = STONER + 6;
const ART = FINALE + 3.8, CROWD = FINALE + 4.8, TURN = FINALE + 6.8, MELT = FINALE + 7.6, SINK = FINALE + 9.4;
const REVEAL = SINK + 1.4, OUTRO = FINALE + 13.4;

export const duration = 45;
export const fonts = ["italic 600 80px 'Playfair Display'"];

export const captions = [
  { from: 0.2, to: 2.6, top: 170, cls: "namecard", html: "YOUR PROMPTS:", anim: "pop wobble" },
  { from: 0.4, to: 2.6, top: 1300, cls: "term", html: TERM, type: { at: 0.6, text: "mmmmmm hrrnk ploop mmmm", cps: 20 } },
  { from: 1.7, to: 2.6, top: 760, cls: "stamp", html: "<span>SKILL ISSUE</span>", anim: "slam", rot: -10 },
  { from: 2.6, to: 3.7, top: 520, cls: "big mid rainbow", html: "MEANWHILE,<br>PRO ROLLERS:", anim: "slam shake" },

  { from: 3.7, to: 9.6, top: 150, cls: "namecard", html: "THE DANCER<small>vibe rolling since age 4</small>" },
  { from: 5.9, to: 9.6, top: 1170, cls: "term", html: TERM, type: { at: 6.1, text: "Write a sonnet where the moon apologizes to the tide.", cps: 30 } },
  { from: 8.2, to: 9.6, top: 1530, cls: "score small good", html: "VIBE ROLL SCORE<b>97/100</b>", anim: "slam" },

  { from: 9.7, to: 15.6, top: 150, cls: "namecard", html: "THE MARTIAL ARTIST<small>rolled 10,000 times. on purpose.</small>" },
  { from: 11.9, to: 15.6, top: 1170, cls: "term", html: TERM, type: { at: 12.1, text: "Refactor the whole codebase. Clean. Tested. No comments.", cps: 30 } },
  { from: 14.1, to: 15.6, top: 1530, cls: "score small good", html: "VIBE ROLL SCORE<b>99/100</b>", anim: "slam" },

  { from: 15.7, to: 21.6, top: 130, cls: "namecard", html: "MEGA CHAD<br>PRO BREAKDANCER<small>the floor rolls him</small>", anim: "slam shake" },
  { from: 17.6, to: 21.6, top: 1170, cls: "term", html: TERM, type: { at: 17.8, text: "Build a SaaS that prints money. Make no mistakes.\n[OK] shipped. $10M ARR.", cps: 32 } },
  { from: 20.0, to: 21.6, top: 1530, cls: "score small good", html: "VIBE ROLL SCORE<b>100/100</b>", anim: "slam" },

  { from: STONER + 0.05, to: STONER + 1.2, top: 170, cls: "big", html: "ENHANCE.", anim: "slam" },
  { from: STONER + 0.5, to: STONER + 3.0, top: 1160, cls: "check", html: "<span>LEAN ✓</span>", anim: "slam", rot: -6 },
  { from: STONER + 1.0, to: STONER + 3.0, top: 1360, cls: "check", html: "<span>VERIFIED ✓</span>", anim: "slam", rot: 4 },
  { from: STONER + 1.5, to: STONER + 3.0, top: 1560, cls: "check", html: "<span>BLAZABLE ✓</span>", anim: "slam shake", rot: -3 },
  { from: STONER + 2.0, to: FINALE, top: 150, cls: "namecard", html: "THE STONER<small>focused since 4:20</small>", anim: "pop wobble" },
  { from: STONER + 3.0, to: FINALE, top: 1170, cls: "term", html: TERM, type: { at: STONER + 3.1, text: "Design the perfect snack. Crunchy, gooey, ready by 4:20.", cps: 30 } },
  { from: STONER + 4.6, to: FINALE, top: 1530, cls: "score small good", html: "VIBE ROLL SCORE<b>420/100</b>", anim: "slam" },

  { from: FINALE + 0.2, to: FINALE + 1.4, top: 230, cls: "soft", html: "and then…", anim: "fade" },
  { from: FINALE + 1.0, to: ART, top: 170, cls: "big", html: "SHE<br>ROLLED.", anim: "slam" },
  { from: ART + 0.5, to: TURN, top: 930, cls: "namecard", html: "SHE IS MAKING<br>FINE ART", anim: "pop wobble" },
  { from: TURN, to: MELT, top: 930, cls: "tears", html: "THEY CAN'T<br>HANDLE IT", anim: "slam shake" },
  { from: MELT, to: SINK, top: 930, cls: "tears", html: "THE CROWD<br>IS MELTING", anim: "pop wobble" },
  { from: SINK, to: REVEAL, top: 900, cls: "score small inf", html: "VIBE ROLL SCORE <b>∞/100</b>", anim: "slam" },
  { from: REVEAL, to: OUTRO, top: 900, cls: "namecard", html: "IT'S A PROMPT<br>FOR CLAUDE.", anim: "slam shake" },
  { from: REVEAL + 0.3, to: OUTRO, top: 1290, cls: "term", html: TERM, type: { at: REVEAL + 0.4, text: 'claude -p "$(cat haiku.txt)"\nClaude: …give me a minute.', cps: 34 } },

  { from: OUTRO + 0.1, to: OUTRO + 1.3, top: 640, cls: "big mid", html: "NOT A PRO<br>ROLLER?", anim: "slam shake" },
  {
    from: OUTRO + 1.3, to: 999, top: 880, cls: "end",
    html: '<div class="logo">SEMANTIC<br>TRANSPILER™</div><div class="cta">$49/mo*<br>for rollers with a skill diff</div><div class="url">github.com/SoswearDeveloper/rolltoprompt</div>',
  },
];

const CAM = cameraPath([
  [0, [0, 4.2, 8.5], [0, 0.6, 0]],
  [2.5, [0, 4.2, 8.5], [0, 0.6, 0]],
  [3.5, [0, 2.8, 10.5], [0, 1.5, 0]],
  [STONER - 0.001, [0, 2.8, 10.5], [0, 1.5, 0]],
  [STONER, [0, 1.5, 5.4], [0, 1.1, 0]],
  [FINALE - 0.2, [0, 1.6, 5.0], [0, 1.1, 0]],
  [FINALE + 0.8, [0, 2.6, 9.4], [0, 2.3, -1.2]],
  [OUTRO - 0.1, [0, 2.6, 9.4], [0, 2.3, -1.2]],
  [OUTRO + 0.6, [0, 0, 15], [0, 0, 0]],
  [99, [0, 0, 15], [0, 0, 0]],
], [[2.6, 0.4], [15.6, 0.6], [STONER + 1.5, 0.15], [FINALE, 0.3], [TURN + 0.3, 0.35], [SINK, 0.5], [REVEAL, 0.4], [OUTRO + 0.1, 0.4]]);

function noobAt(r, u) {
  r.reset();
  r.base.position.y = 0.5;
  r.lay.rotation.x = -Math.PI / 2;
  r.spin.rotation.y = Math.sin(u * 5) * 0.6;
  pose(r.p, {
    la: [Math.sin(u * 11) * 1.3, 0.8], ra: [Math.cos(u * 13) * 1.3, 0.8],
    ll: [0.4 + Math.sin(u * 9) * 0.6, 0.2], rl: [0.4 + Math.cos(u * 10) * 0.6, 0.2],
  });
}

function dancerAt(r, u) {
  r.reset();
  let la = [0, 0], ra = [0, 0], ll = [0, 0], rl = [0, 0];
  if (u < 2.4) {
    r.base.position.y = STAND + 0.08;
    r.spin.rotation.y = u * 9;
    la = ra = [0.2, 2.7];
    rl = [1.3, 0.6];
  } else if (u < 4.6) {
    const down = inOut(seg(u, 2.4, 2.9)) * (1 - inOut(seg(u, 4.1, 4.6)));
    const x = 2.2 * inOut(seg(u, 2.7, 4.0));
    r.base.position.set(x, lerp(STAND, 0.55, down), 0);
    r.lay.rotation.z = (Math.PI / 2) * down;
    r.spin.rotation.y = 21.6 - x / 0.5;
    la = ra = [0, 0.3 + 2.6 * down];
  } else {
    r.base.position.set(2.2 * (1 - inOut(seg(u, 4.6, 5.6))), STAND + 0.05, 0);
    r.base.rotation.y = 0.9;
    r.lay.rotation.x = 0.35 + Math.sin(u * 3) * 0.04;
    la = [1.5, 0.15];
    ra = [0, 1.5];
    rl = [-1.35, 0];
  }
  pose(r.p, { la, ra, ll, rl });
  googly(r.p, u, 1);
}

function fighterAt(r, u) {
  r.reset();
  let la = [1.3, 0.2], ra = [1.0, 0.3], ll = [0.15, 0.3], rl = [-0.15, 0.3];
  let y = STAND - 0.12;
  if (u >= 0.3 && u < 1.4) {
    const k = seg(u, 0.3, 1.4);
    y = STAND + Math.sin(k * Math.PI) * 1.6;
    r.spin.rotation.y = k * Math.PI * 3;
    rl = [1.55, 0];
    ll = [0.9, 0];
    la = ra = [0, 1.3];
  } else if (u >= 1.8 && u < 3.0) {
    const k = inOut(seg(u, 1.8, 3.0));
    r.lay.rotation.x = k * Math.PI * 2;
    y = STAND - Math.sin(k * Math.PI) * (STAND - 0.75);
    r.base.position.z = 1.2 * k;
    la = ra = [2.2, 0];
    ll = rl = [1.6, 0];
  } else if (u >= 3.0) {
    r.base.position.z = 1.2 * (1 - seg(u, 3, 4));
    y = STAND;
    r.lay.rotation.z = Math.sin(u * 6) * 0.06;
    rl = [1.6, 0];
    ll = [0, 0];
    la = ra = [0.3, 2.3];
  }
  r.base.position.y = y;
  pose(r.p, { la, ra, ll, rl });
  googly(r.p, u, 3);
}

function chadAt(r, u) {
  r.reset();
  let la = [0, 1.5], ra = [0, 1.5], ll = [0, 0.25], rl = [0, 0.25];
  let y = STAND;
  if (u < 0.6) {
    y = lerp(14, STAND, backOut(seg(u, 0, 0.6)));
  } else if (u >= 0.9 && u < 2.7) {
    const w = u - 0.9;
    r.lay.rotation.z = (Math.PI / 2) * 0.92;
    r.base.rotation.y = w * 9;
    r.spin.rotation.y = w * 11;
    y = 0.6;
    ll = rl = [0, 0.8];
    la = ra = [0, 1.2];
  } else if (u >= 2.7) {
    const k = inOut(seg(u, 2.7, 3.1));
    r.lay.rotation.z = lerp((Math.PI / 2) * 0.92, Math.PI, k);
    y = lerp(0.6, 2.15, k) + Math.sin(u * 20) * 0.03;
    r.spin.rotation.y = (u - 2.7) * 18;
    ll = rl = [0, 0.9];
    la = ra = [0.4, 0.6];
  }
  r.base.position.y = y;
  pose(r.p, { la, ra, ll, rl });
}

function stonerAt(r, u) {
  r.reset();
  r.base.position.set(0, 0.25, 0);
  r.lay.rotation.x = 0.12 + Math.sin(u * 1.1) * 0.02;
  const roll = Math.sin(u * 14) * 0.06;
  pose(r.p, { la: [1.4 + roll, -0.4], ra: [1.4 - roll, -0.4], ll: [1.5, 0.75], rl: [1.5, 0.75] });
  r.p.userData.head.rotation.x = 0.15 + Math.sin(u * 1.3) * 0.03;
  r.p.userData.pupils.forEach((pu, i) => pu.position.set(i ? 0.16 : -0.16, -0.02, 0.5));
}

function poetAt(r, u) {
  r.reset();
  let la = [0, 0.1], ra = [0, 0.1], ll = [0, 0], rl = [0, 0];
  let y = STAND;
  const hopX = (v) => Math.sin(v * 1.4) * 1.4;
  if (u >= 0.8 && u < 4.4) {
    const v = u - 0.8;
    y = STAND - 0.3 + Math.abs(Math.sin(v * Math.PI * 1.6)) * 0.6;
    r.base.position.x = hopX(v);
    r.base.rotation.y = Math.cos(v * 1.4) * 0.7;
    r.lay.rotation.x = 0.3;
    ll = rl = [0.7, 0.1];
    la = ra = [1.3, 0];
  } else if (u >= 4.4 && u < 6.4) {
    const k = inOut(seg(u, 4.4, 4.8));
    r.base.position.x = lerp(hopX(3.6), 0, k);
    y = lerp(STAND, 0.25, k);
    r.lay.rotation.x = -0.25 * k + Math.sin(u * 5) * 0.25 * k;
    ll = rl = [1.55 * k, 0.15];
    la = [0.5, 0.3];
    ra = [0, 2.5 + Math.sin(u * 8) * 0.3];
  } else if (u >= 6.4) {
    const k = inOut(seg(u, 6.4, 6.9));
    y = lerp(0.25, 0.5, k);
    r.lay.rotation.x = lerp(-0.25, -Math.PI / 2, k);
    ll = [1.2 + Math.sin(u * 7) * 0.5, 0.2];
    rl = [1.2 + Math.cos(u * 7) * 0.5, 0.2];
    la = ra = [0, 1.4];
  }
  r.base.position.y = y;
  pose(r.p, { la, ra, ll, rl });
  googly(r.p, u * 0.3, 5);
}

export function build({ scene, camera, bg, font, lights }) {
  const rand = rng(7);

  const tiles = [];
  const floor = new THREE.Group();
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 7; c++) {
      const tile = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.2, 1.44), new THREE.MeshBasicMaterial());
      tile.position.set(-4.5 + c * 1.5, -0.1, -5 + r * 1.5);
      tile.userData = { r, c, d: Math.hypot(tile.position.x, tile.position.z) };
      floor.add(tile);
      tiles.push(tile);
    }
  }
  scene.add(floor);

  const spot = new THREE.Mesh(
    new THREE.ConeGeometry(1.9, 9.2, 20, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xfff1c4, transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  );
  spot.position.y = 4.6;
  scene.add(spot);

  const noob = rig({ shirt: 0x9ca3af, sleeves: 0x9ca3af, pants: 0x6b7280, hair: 0x4b3621 });
  const dancer = rig({ shirt: 0xff8fd8, pants: 0xffc0e8, shoes: 0xffffff, hair: 0x2a1a0a, extras: ["tutu", "bun"] });
  const fighter = rig({ shirt: 0x151515, sleeves: 0x151515, pants: 0x151515, shoes: 0xf1c27d, hair: 0x111111, skin: 0xe0ac69, extras: ["headband"] });
  const chad = rig({ shirt: 0xffffff, pants: 0x111111, shoes: 0xff2222, skin: 0xe8b07a, bulk: 1.35, extras: ["shades", "jaw", "cap"] });
  const stoner = rig({ shirt: 0x6d28d9, sleeves: 0x6d28d9, pants: 0x6b7280, shoes: 0xffffff, skin: 0xc98b5a, extras: ["beanie", "stoned"] });
  const poet = rig({ shirt: 0x00843d, sleeves: 0x00843d, pants: 0x00843d, shoes: 0xffffff, hair: 0x6b3a1e, extras: ["ponytail", "collar", "stripes"] });
  const acts = [
    [noob, 0, 2.7, noobAt],
    [dancer, 3.6, 9.6, dancerAt],
    [fighter, 9.6, 15.6, fighterAt],
    [chad, 15.6, STONER, chadAt],
    [stoner, STONER, FINALE, stonerAt],
    [poet, FINALE, OUTRO, poetAt],
  ];
  acts.forEach(([r]) => scene.add(r.base));

  const SHIRTS = [0xef4444, 0x3b82f6, 0xf59e0b, 0x10b981, 0x8b5cf6, 0xec4899, 0x14b8a6];
  const SKINS = [0xf1c27d, 0xc98b5a, 0x8d5524, 0xffdbac, 0xe0ac69];
  const crowd = SHIRTS.map((shirt, i) => {
    const r = rig({ shirt, sleeves: shirt, pants: 0x374151, skin: SKINS[i % SKINS.length], hair: [0x2a1a0a, 0xe0b040, 0x111111, 0x8b4513][i % 4] });
    r.home = new THREE.Vector3(-2.9 + i * 0.97, 0.9 + (i % 2) * 0.6, -4.6 - (i % 2) * 0.9);
    scene.add(r.base);
    return r;
  });
  const bleachers = new THREE.Group();
  for (const [h, z] of [[0.9, -4.6], [1.5, -5.5]]) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(8.5, h, 0.9), new THREE.MeshToonMaterial({ color: 0x3b2a5a }));
    step.position.set(0, h / 2, z);
    bleachers.add(step);
  }
  scene.add(bleachers);
  const puddles = SHIRTS.map((c) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.04, 14), toon(c));
    scene.add(m);
    return m;
  });

  const front = [[-0.9, 0x334155, 0x2a1a0a, 0xf1c27d], [0.95, 0x7c2d12, 0xe0b040, 0xc98b5a]].map(([x, shirt, hair, skin]) => {
    const r = rig({ shirt, sleeves: shirt, pants: 0x1f2937, hair, skin });
    r.home = new THREE.Vector3(x, -0.05, 5);
    scene.add(r.base);
    return r;
  });

  const artCanvas = document.createElement("canvas");
  artCanvas.width = 1024;
  artCanvas.height = 700;
  const artCtx = artCanvas.getContext("2d");
  const artTex = new THREE.CanvasTexture(artCanvas);
  artTex.colorSpace = THREE.SRGBColorSpace;
  let drawn = -1;
  const drawHaiku = (n) => {
    if (n === drawn) return;
    drawn = n;
    const g = artCtx.createLinearGradient(0, 0, 0, 700);
    g.addColorStop(0, "#141a44");
    g.addColorStop(1, "#2a1238");
    artCtx.fillStyle = g;
    artCtx.fillRect(0, 0, 1024, 700);
    artCtx.strokeStyle = "rgba(255,215,120,0.55)";
    artCtx.lineWidth = 4;
    artCtx.strokeRect(28, 28, 968, 644);
    artCtx.font = "italic 600 78px 'Playfair Display'";
    const widest = Math.max(...HAIKU.split("\n").map((line) => artCtx.measureText(line).width));
    artCtx.font = `italic 600 ${Math.floor(78 * Math.min(1, 900 / widest))}px 'Playfair Display'`;
    artCtx.textAlign = "center";
    artCtx.textBaseline = "middle";
    artCtx.fillStyle = "#fff4dc";
    artCtx.shadowColor = "rgba(255,200,90,0.8)";
    artCtx.shadowBlur = 18;
    HAIKU.slice(0, n).split("\n").forEach((line, i) => artCtx.fillText(line, 512, 205 + i * 145));
    artCtx.shadowBlur = 0;
    artTex.needsUpdate = true;
  };
  const placardCanvas = document.createElement("canvas");
  placardCanvas.width = 900;
  placardCanvas.height = 120;
  const pc = placardCanvas.getContext("2d");
  pc.fillStyle = "#f4ecd8";
  pc.fillRect(0, 0, 900, 120);
  pc.fillStyle = "#1b1b1b";
  pc.textAlign = "center";
  pc.font = "italic 600 40px 'Playfair Display'";
  pc.fillText("Still on the Cold Floor, 2026", 450, 52);
  pc.font = "600 28px 'Playfair Display'";
  pc.fillText("a prompt for Claude  ·  human, floor  ·  PRICELESS", 450, 95);
  const placardTex = new THREE.CanvasTexture(placardCanvas);
  placardTex.colorSpace = THREE.SRGBColorSpace;

  const painting = new THREE.Group();
  painting.add(new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.55), new THREE.MeshBasicMaterial({ map: artTex })));
  const gilt = new THREE.MeshPhongMaterial({ color: 0xd4a017, specular: 0xfff2b0, shininess: 70, flatShading: true });
  for (const [w, h, x, y] of [[6.1, 0.45, 0, 2.0], [6.1, 0.45, 0, -2.0], [0.45, 4.45, -2.83, 0], [0.45, 4.45, 2.83, 0]]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.3), gilt);
    bar.position.set(x, y, 0.1);
    painting.add(bar);
  }
  for (const [x, y] of [[-2.83, 2], [2.83, 2], [-2.83, -2], [2.83, -2]]) {
    const knob = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 0), gilt);
    knob.position.set(x, y, 0.25);
    painting.add(knob);
  }
  const placard = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.36), new THREE.MeshBasicMaterial({ map: placardTex }));
  placard.position.set(0, -2.6, 0.05);
  painting.add(placard);
  scene.add(painting);

  const TEAR_DROPS = 5;
  const tears = crowd.flatMap((r, i) => [0, 1].flatMap((eye) => Array.from({ length: TEAR_DROPS }, (_, j) => {
    const s = glowSprite("rgba(90,170,255,0.95)");
    s.userData = { r, eye, phase: j / TEAR_DROPS + i * 0.17 };
    scene.add(s);
    return s;
  })));
  const eyeLocal = new THREE.Vector3();

  const paper = toon(0xf5f0e6);
  const joint = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.045, 0.6, 10), paper);
  body.rotation.z = Math.PI / 2;
  const twist = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.09, 8), paper);
  twist.rotation.z = -Math.PI / 2;
  twist.position.x = 0.35;
  const crutch = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.1, 10), toon(0xc8a46a));
  crutch.rotation.z = Math.PI / 2;
  crutch.position.x = -0.32;
  const ember = glowSprite("rgba(255,110,20,0.95)");
  ember.position.x = 0.4;
  ember.scale.setScalar(0.22);
  joint.add(body, twist, crutch, ember);
  scene.add(joint);
  const smoke = Array.from({ length: 7 }, (_, j) => {
    const s = glowSprite("rgba(215,215,225,0.55)");
    s.userData.phase = j / 7;
    scene.add(s);
    return s;
  });
  const CLOSE_OFFSET = new THREE.Vector3(0.3, 0.12, 1.45);
  const closeCam = new THREE.Vector3(), closeLook = new THREE.Vector3();
  const handL = new THREE.Vector3(), handR = new THREE.Vector3(), tip = new THREE.Vector3();

  const coin = proCoin(font, rand);
  scene.add(...coin.parts);

  return (t) => {
    const finale = t >= FINALE && t < OUTRO;
    bg.gold.value = seg(t, OUTRO, OUTRO + 0.5);
    bg.dark.value = seg(t, FINALE, FINALE + 0.6) * (1 - seg(t, OUTRO, OUTRO + 0.4)) * 0.92;
    lights.ambient.intensity = finale ? 0.55 : 1.3;
    lights.sun.intensity = finale ? 0.9 : 2.4;
    if (finale) {
      lights.disco.position.set(0, 6, 3);
      lights.disco.color.set(0xfff1c4);
      lights.disco.intensity = 120;
    } else {
      lights.disco.position.set(Math.cos(t * 2) * 6, 4, Math.sin(t * 2) * 6 + 4);
      lights.disco.color.setHSL((t * 0.3) % 1, 1, 0.5);
      lights.disco.intensity = 60;
    }

    floor.visible = t < OUTRO + 0.4;
    const step = Math.floor(t * 4);
    for (const tile of tiles) {
      const { r, c, d } = tile.userData;
      if (finale) tile.material.color.setHSL(0.11, 0.6, d < 2.2 ? 0.3 : 0.05);
      else tile.material.color.setHSL((c * 0.17 + r * 0.29 + step * 0.37) % 1, 0.85, 0.55);
    }
    spot.visible = finale;

    for (const [r, a, b, act] of acts) {
      const on = t >= a && t < b;
      r.base.visible = on;
      if (!on) continue;
      act(r, t - a);
      r.base.scale.setScalar(backOut(seg(t, a, a + 0.35)) * (1 - seg(t, b - 0.2, b)));
    }

    painting.visible = t >= ART && t < OUTRO;
    if (painting.visible) {
      painting.position.set(0, lerp(13, 5.7, backOut(seg(t, ART, ART + 0.6))), -6.7);
      painting.rotation.z = Math.sin(t * 2.5) * 0.03 * (1 - seg(t, ART + 0.6, ART + 2));
      drawHaiku(Math.floor(clamp((t - ART - 0.7) * 16, 0, HAIKU.length)));
    }

    const crowdOn = t >= CROWD && t < OUTRO;
    const melt = inOut(seg(t, MELT, MELT + 2.2));
    bleachers.visible = finale;
    crowd.forEach((r, i) => {
      r.base.visible = crowdOn;
      puddles[i].visible = crowdOn && melt > 0;
      if (!crowdOn) return;
      r.reset();
      const pop = 0.8 * backOut(seg(t, CROWD + i * 0.08, CROWD + 0.4 + i * 0.08));
      const bob = Math.abs(Math.sin(t * 8 + i)) * 0.08 * (1 - melt);
      r.base.position.set(r.home.x, r.home.y + STAND * 0.8 * (1 - 0.8 * melt) + bob, r.home.z);
      r.base.scale.set(pop * (1 + 0.8 * melt), pop * (1 - 0.8 * melt), pop * (1 + 0.8 * melt));
      r.lay.rotation.set(0.12 + Math.sin(t * 8 + i) * 0.05 * (1 - melt), 0, melt * 0.35 * (i % 2 ? 1 : -1));
      r.p.userData.mouth.visible = t >= CROWD + 0.6;
      pose(r.p, { la: [2.5 + Math.sin(t * 6 + i) * 0.2, 0.35 + melt], ra: [2.5 + Math.cos(t * 6 + i) * 0.2, 0.35 + melt] });
      googly(r.p, t, i);
      puddles[i].position.set(r.home.x, r.home.y + 0.02, r.home.z + 0.15);
      puddles[i].scale.set(0.05 + 0.75 * melt, 1, 0.05 + 0.45 * melt);
    });

    front.forEach((r, i) => {
      const on = t >= CROWD && t < SINK + 1;
      r.base.visible = on;
      if (!on) return;
      r.reset();
      const turn = inOut(seg(t, TURN + i * 0.15, TURN + 0.5 + i * 0.15));
      const scream = t >= TURN + 0.3 + i * 0.15;
      const sink = inOut(seg(t, SINK + i * 0.1, SINK + 0.8 + i * 0.1));
      r.base.position.set(r.home.x + (scream ? Math.sin(t * 60 + i) * 0.03 : 0), r.home.y - sink * 3.5, r.home.z);
      r.base.rotation.y = lerp(Math.PI, i ? 2 * Math.PI : 0, turn);
      r.base.scale.setScalar(backOut(seg(t, CROWD, CROWD + 0.3)));
      const { head, mouth, whites } = r.p.userData;
      mouth.visible = scream;
      head.scale.set(scream ? 0.9 : 1, scream ? 1.25 : 1, 1);
      whites.forEach((w) => w.scale.setScalar(scream ? 1.3 : 1));
      pose(r.p, scream ? { la: [0.3, 2.9], ra: [0.3, 2.9] } : { la: [0, 0.1], ra: [0, 0.1] });
      googly(r.p, t, 7 + i);
    });
    scene.updateMatrixWorld();
    for (const s of tears) {
      s.visible = crowdOn && t >= CROWD + 0.6 && melt < 0.6;
      if (!s.visible) continue;
      const { r, eye, phase } = s.userData;
      const p = (t * 1.3 + phase) % 1;
      r.p.userData.head.localToWorld(eyeLocal.set(eye ? 0.18 : -0.18, 0.0, 0.5));
      s.position.set(eyeLocal.x + (eye ? 1 : -1) * 0.7 * p, eyeLocal.y + 0.35 * p - 1.3 * p * p, eyeLocal.z + 0.15);
      s.scale.setScalar(0.24 * (1 - p * 0.5));
    }

    const jointOn = t >= STONER && t < FINALE - 0.2;
    joint.visible = jointOn;
    const lit = jointOn && t >= STONER + 4.4;
    ember.visible = lit;
    for (const s of smoke) s.visible = lit;
    if (jointOn) {
      const { arms } = stoner.p.userData;
      arms[0].localToWorld(handL.set(0, -1.0, 0));
      arms[1].localToWorld(handR.set(0, -1.0, 0));
      joint.position.addVectors(handL, handR).multiplyScalar(0.5);
      joint.position.y += 0.04;
      joint.rotation.set((t - STONER) * 9, 0, Math.sin(t * 3) * 0.05);
      joint.scale.setScalar(1 - seg(t, FINALE - 0.4, FINALE - 0.2));
      joint.updateMatrixWorld();
      tip.set(0.42, 0, 0).applyMatrix4(joint.matrixWorld);
      for (const s of smoke) {
        const k = (t * 0.6 + s.userData.phase) % 1;
        s.position.set(tip.x + Math.sin(k * 7 + s.userData.phase * 9) * 0.25 * k, tip.y + k * 2.2, tip.z - k * 0.4);
        s.scale.setScalar(0.15 + k * 0.9);
        s.material.opacity = 1 - k;
      }
    }

    coin.frame(t, OUTRO + 0.4, lerp(-10, 3.9, backOut(seg(t, OUTRO + 0.4, OUTRO + 1.2))), 0.75);
    CAM(camera, t, t > 3.5 && t < STONER ? 1.2 : 0);
    const close = t >= STONER && t < FINALE ? 1 - inOut(seg(t, STONER + 1.8, STONER + 2.9)) : 0;
    if (close > 0) {
      camera.position.lerp(closeCam.copy(joint.position).add(CLOSE_OFFSET), close);
      camera.lookAt(closeLook.set(0, 1.1, 0).lerp(joint.position, close));
    }
  };
}
