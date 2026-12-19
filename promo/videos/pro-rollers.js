import {
  THREE, STAND, rng, seg, lerp, backOut, inOut,
  glowSprite, rig, pose, googly, proCoin, cameraPath,
} from "../kit.js";

const HAIKU = "Still on the cold floor,\na kangaroo dreams of flight —\neven the stars weep.";
const TERM = '<div>&gt; <span class="typed"></span>█</div>';
const FINALE = 21.6, OUTRO = 31.6;

export const duration = 35;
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

  { from: FINALE + 0.2, to: FINALE + 1.4, top: 230, cls: "soft", html: "and then…", anim: "fade" },
  { from: FINALE + 1.0, to: FINALE + 3.8, top: 170, cls: "big", html: "SHE<br>ROLLED.", anim: "slam" },
  { from: FINALE + 3.9, to: OUTRO, top: 1250, cls: "haiku", html: '<span class="typed"></span>', type: { at: FINALE + 4.0, text: HAIKU, cps: 17 }, anim: "fade" },
  { from: FINALE + 6.0, to: FINALE + 7.6, top: 170, cls: "tears", html: "THE CROWD<br>IS IN TEARS", anim: "pop wobble" },
  { from: FINALE + 7.6, to: OUTRO, top: 150, cls: "score small inf", html: "VIBE ROLL SCORE <b>∞/100</b>", anim: "slam" },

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
  [FINALE - 0.2, [0, 2.8, 10.5], [0, 1.5, 0]],
  [FINALE + 0.8, [0, 2.6, 9.4], [0, 1.6, -1.2]],
  [OUTRO - 0.1, [0, 2.6, 9.4], [0, 1.6, -1.2]],
  [OUTRO + 0.6, [0, 0, 15], [0, 0, 0]],
  [99, [0, 0, 15], [0, 0, 0]],
], [[2.6, 0.4], [15.6, 0.6], [FINALE, 0.3], [FINALE + 7.6, 0.5], [OUTRO + 0.1, 0.4]]);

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
  const poet = rig({ shirt: 0x00843d, sleeves: 0x00843d, pants: 0x00843d, shoes: 0xffffff, hair: 0x6b3a1e, extras: ["ponytail", "collar", "stripes"] });
  const acts = [
    [noob, 0, 2.7, noobAt],
    [dancer, 3.6, 9.6, dancerAt],
    [fighter, 9.6, 15.6, fighterAt],
    [chad, 15.6, FINALE, chadAt],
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
  const TEAR_DROPS = 5;
  const tears = crowd.flatMap((r, i) => [0, 1].flatMap((eye) => Array.from({ length: TEAR_DROPS }, (_, j) => {
    const s = glowSprite("rgba(90,170,255,0.95)");
    s.userData = { r, eye, phase: j / TEAR_DROPS + i * 0.17 };
    scene.add(s);
    return s;
  })));
  const eyeLocal = new THREE.Vector3();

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

    const crowdOn = t >= FINALE + 4.6 && t < OUTRO;
    bleachers.visible = finale;
    crowd.forEach((r, i) => {
      r.base.visible = crowdOn;
      if (!crowdOn) return;
      r.reset();
      r.base.position.set(r.home.x, r.home.y + STAND * 0.8 + Math.abs(Math.sin(t * 8 + i)) * 0.08, r.home.z);
      r.base.scale.setScalar(0.8 * backOut(seg(t, FINALE + 4.6 + i * 0.08, FINALE + 5.0 + i * 0.08)));
      r.lay.rotation.x = 0.12 + Math.sin(t * 8 + i) * 0.05;
      pose(r.p, { la: [2.5 + Math.sin(t * 6 + i) * 0.2, 0.35], ra: [2.5 + Math.cos(t * 6 + i) * 0.2, 0.35] });
      googly(r.p, t, i);
    });
    scene.updateMatrixWorld();
    for (const s of tears) {
      s.visible = crowdOn && t >= FINALE + 5.2;
      if (!s.visible) continue;
      const { r, eye, phase } = s.userData;
      const p = (t * 1.3 + phase) % 1;
      r.p.userData.head.localToWorld(eyeLocal.set(eye ? 0.18 : -0.18, 0.0, 0.5));
      s.position.set(eyeLocal.x + (eye ? 1 : -1) * 0.7 * p, eyeLocal.y + 0.35 * p - 1.3 * p * p, eyeLocal.z + 0.15);
      s.scale.setScalar(0.24 * (1 - p * 0.5));
    }

    coin.frame(t, OUTRO + 0.4, lerp(-10, 3.9, backOut(seg(t, OUTRO + 0.4, OUTRO + 1.2))), 0.75);
    CAM(camera, t, t > 3.5 && t < FINALE ? 1.2 : 0);
  };
}
