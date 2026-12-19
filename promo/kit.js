import * as THREE from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";

export { THREE };
export const W = 1080, H = 1920;
export const STAND = 1.28;
const FONT_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/fonts/helvetiker_bold.typeface.json";

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const backOut = (x) => 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2;
export const cubicOut = (x) => 1 - (1 - x) ** 3;
export const inOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
export const after = (t, t0, rate) => (t >= t0 ? Math.exp(-(t - t0) * rate) : 0);

export function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export const toon = (color) => new THREE.MeshToonMaterial({ color });

export function textSprite(text, color, height) {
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
export const size = (s, k) => s.scale.set(s.userData.h * s.userData.aspect * k, s.userData.h * k, 1);

export function glowSprite(color) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.2, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthTest: false, transparent: true }));
  s.renderOrder = 20;
  return s;
}

export function text3d(font, word, s, depth) {
  const g = new TextGeometry(word, { font, size: s, depth, curveSegments: 2, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.05, bevelSegments: 1 });
  g.center();
  return g;
}

/** A low-poly person standing on its pelvis origin, facing +z. Feet are STAND below the origin. */
export function person({ skin = 0xf1c27d, shirt = 0xff4d4d, sleeves, pants = 0x2b4a8b, shoes = 0x222222, hair = 0x3b2414, bulk = 1, extras = [] } = {}) {
  const g = new THREE.Group();
  const add = (parent, mesh, x, y, z) => { mesh.position.set(x, y, z); parent.add(mesh); return mesh; };
  const torso = add(g, new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 0.75, 2, 7), toon(shirt)), 0, 0.6, 0);
  torso.scale.set(bulk, 1, bulk > 1 ? 1.1 : 1);
  const head = add(g, new THREE.Group(), 0, 1.6, 0);
  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 6), toon(skin)));
  if (!extras.includes("cap") && !extras.includes("beanie")) {
    add(head, new THREE.Mesh(new THREE.SphereGeometry(0.51, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2.4), toon(hair)), 0, 0, 0).rotation.x = -0.3;
  }
  const whites = [], pupils = [];
  for (const sx of [-0.18, 0.18]) {
    whites.push(add(head, new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })), sx, 0.06, 0.4));
    pupils.push(add(head, new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 4), new THREE.MeshBasicMaterial({ color: 0x000000 })), sx, 0.06, 0.56));
  }
  const mouth = add(head, new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: 0x1a0000 })), 0, -0.22, 0.44);
  mouth.scale.set(1.3, 1.9, 0.5);
  mouth.visible = false;
  const arms = [], legs = [];
  for (const side of [-1, 1]) {
    const arm = add(g, new THREE.Group(), side * (0.5 * bulk + 0.12), 1.05, 0);
    add(arm, new THREE.Mesh(new THREE.CapsuleGeometry(0.15 * bulk, 0.75, 2, 5), toon(sleeves ?? skin)), 0, -0.5, 0);
    arms.push(arm);
    const leg = add(g, new THREE.Group(), side * 0.24, 0.05, 0);
    add(leg, new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.9, 2, 5), toon(pants)), 0, -0.6, 0);
    add(leg, new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 0.45), toon(shoes)), 0, -1.2, 0.08);
    legs.push(leg);
  }

  if (extras.includes("tutu")) add(g, new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.5, 12, 1, true), new THREE.MeshToonMaterial({ color: 0xff8fd8, side: THREE.DoubleSide })), 0, 0.1, 0);
  if (extras.includes("bun")) add(head, new THREE.Mesh(new THREE.SphereGeometry(0.22, 7, 5), toon(hair)), 0, 0.42, -0.25);
  if (extras.includes("ponytail")) add(head, new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.55, 2, 5), toon(hair)), 0, 0.05, -0.55).rotation.x = 0.5;
  if (extras.includes("headband")) {
    add(head, new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.07, 4, 14), toon(0xe11d1d)), 0, 0.18, 0).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) add(head, new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.05), toon(0xe11d1d)), s * 0.12, -0.05, -0.5).rotation.z = s * 0.4;
  }
  if (extras.includes("shades")) {
    add(head, new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.18, 0.12), new THREE.MeshBasicMaterial({ color: 0x050505 })), 0, 0.08, 0.47);
    [...whites, ...pupils].forEach((m) => { m.visible = false; });
  }
  if (extras.includes("jaw")) add(head, new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.36, 0.5), toon(skin)), 0, -0.32, 0.14);
  if (extras.includes("cap")) {
    add(head, new THREE.Mesh(new THREE.SphereGeometry(0.53, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2.3), toon(0xe11d1d)), 0, 0.02, 0);
    add(head, new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.4), toon(0xe11d1d)), 0, 0.22, -0.55);
  }
  if (extras.includes("beanie")) {
    add(head, new THREE.Mesh(new THREE.SphereGeometry(0.53, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2.1), toon(0x15803d)), 0, 0.26, 0).scale.y = 1.15;
    [[0xe11d1d, 0.28], [0xfacc15, 0.39]].forEach(([c, y]) => {
      add(head, new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.06, 4, 14), toon(c)), 0, y, 0).rotation.x = Math.PI / 2;
    });
  }
  if (extras.includes("stoned")) {
    whites.forEach((w) => {
      w.material.color.set(0xff5a5a);
      const lid = add(head, new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), toon(skin)), w.position.x, w.position.y, w.position.z);
      lid.rotation.x = 0.3;
    });
  }
  if (extras.includes("collar")) add(g, new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.07, 4, 12), toon(0xffc72c)), 0, 1.2, 0).rotation.x = Math.PI / 2;
  if (extras.includes("stripes")) {
    arms.forEach((a, i) => add(a, new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.8, 0.06), toon(0xffc72c)), (i ? 1 : -1) * 0.15 * bulk, -0.5, 0));
    legs.forEach((l, i) => add(l, new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.0, 0.06), toon(0xffc72c)), (i ? 1 : -1) * 0.19, -0.6, 0));
  }

  g.userData = { arms, legs, pupils, whites, head, mouth };
  return g;
}

/** Limb angles as [forward, outward] radians for left/right arm and leg. */
export function pose(p, { la = [0, 0], ra = [0, 0], ll = [0, 0], rl = [0, 0] } = {}) {
  const set = (pivot, side, [fwd, out]) => { pivot.rotation.x = -fwd; pivot.rotation.z = side * out; };
  const { arms, legs } = p.userData;
  set(arms[0], -1, la);
  set(arms[1], 1, ra);
  set(legs[0], -1, ll);
  set(legs[1], 1, rl);
}

export function googly(p, t, phase = 0) {
  p.userData.pupils.forEach((pu, i) => {
    pu.position.x = (i ? 0.18 : -0.18) + Math.sin(t * 23 + i * 2 + phase) * 0.07;
    pu.position.y = 0.06 + Math.cos(t * 19 + i + phase) * 0.07;
  });
}

/** base (position, yaw) > lay (tilt the body) > spin (about the body's own axis) > person. */
export function rig(style) {
  const base = new THREE.Group(), lay = new THREE.Group(), spin = new THREE.Group();
  const p = person(style);
  spin.add(p);
  lay.add(spin);
  base.add(lay);
  return {
    base, lay, spin, p,
    reset() {
      base.position.set(0, STAND, 0);
      base.rotation.set(0, 0, 0);
      lay.rotation.set(0, 0, 0);
      spin.rotation.set(0, 0, 0);
    },
  };
}

export function proCoin(font, rand) {
  const coin = new THREE.Group();
  const gold = new THREE.MeshPhongMaterial({ color: 0xffc21a, specular: 0xffffff, shininess: 90, flatShading: true });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.45, 18), gold);
  disc.rotation.x = Math.PI / 2;
  coin.add(disc, new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.18, 5, 18), gold));
  const front = new THREE.Mesh(text3d(font, "PRO", 1.05, 0.2), toon(0xb3001b));
  front.position.z = 0.32;
  const back = front.clone();
  back.rotation.y = Math.PI;
  back.position.z = -0.32;
  coin.add(front, back);
  const rays = new THREE.Group();
  const rayGeo = new THREE.PlaneGeometry(1.1, 16).translate(0, 8, 0);
  const rayMat = new THREE.MeshBasicMaterial({ color: 0xfff3a0, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (let i = 0; i < 14; i++) {
    const ray = new THREE.Mesh(rayGeo, rayMat);
    ray.rotation.z = (i / 14) * Math.PI * 2;
    rays.add(ray);
  }
  rays.position.z = -3;
  const sparkles = Array.from({ length: 26 }, () => {
    const s = glowSprite("rgba(255,255,255,0.8)");
    s.position.set((rand() - 0.5) * 8, (rand() - 0.5) * 13, 1 + rand() * 2);
    s.userData.phase = rand() * 10;
    return s;
  });
  const parts = [coin, rays, ...sparkles];
  return {
    parts,
    frame(t, t0, y, scale = 1) {
      const on = t >= t0;
      parts.forEach((o) => { o.visible = on; });
      if (!on) return;
      coin.position.set(0, y, 0);
      coin.scale.setScalar(scale);
      coin.rotation.set(Math.sin(t * 2) * 0.2, (t - t0) * 6, Math.sin(t * 3) * 0.1);
      rays.position.y = y;
      rays.rotation.z = t * 0.8;
      rays.scale.setScalar(backOut(seg(t, t0, t0 + 0.7)));
      sparkles.forEach((s) => s.scale.setScalar(0.6 + 0.6 * Math.max(0, Math.sin(t * 6 + s.userData.phase))));
    },
  };
}

/** keys: [time, [camera x,y,z], [look x,y,z]]; shakes: [time, amplitude]. */
export function cameraPath(keys, shakes = []) {
  const look = new THREE.Vector3();
  return (camera, t, sway = 0) => {
    let i = 0;
    while (i < keys.length - 2 && keys[i + 1][0] <= t) i++;
    const [t0, p0, l0] = keys[i], [t1, p1, l1] = keys[i + 1];
    const k = inOut(seg(t, t0, t1));
    camera.position.set(lerp(p0[0], p1[0], k) + Math.sin(t * 0.35) * sway, lerp(p0[1], p1[1], k), lerp(p0[2], p1[2], k));
    look.set(lerp(l0[0], l1[0], k), lerp(l0[1], l1[1], k), lerp(l0[2], l1[2], k));
    const shake = shakes.reduce((s, [ts, amp]) => s + amp * after(t, ts, 6), 0);
    camera.position.x += Math.sin(t * 91) * shake;
    camera.position.y += Math.cos(t * 77) * shake;
    camera.lookAt(look);
    camera.rotateZ(Math.sin(t * 0.7) * 0.06);
  };
}

function mountCaptions(stage, list) {
  const items = list.map((c) => {
    const el = document.createElement("div");
    el.className = `cap ${c.cls ?? ""}`;
    el.style.top = `${c.top}px`;
    el.innerHTML = c.html ?? "";
    stage.appendChild(el);
    return { ...c, el, anims: (c.anim ?? "pop").split(" "), typed: el.querySelector(".typed") };
  });
  return (t) => {
    for (const c of items) {
      const local = t - c.from;
      if (t < c.from || t >= c.to) { c.el.style.opacity = 0; continue; }
      let s = 1, r = c.rot ?? 0, dx = 0, dy = 0, o = 1;
      if (c.anims.includes("pop")) s = backOut(clamp(local / 0.35));
      if (c.anims.includes("slam")) { s = 1 + 2.5 * (1 - cubicOut(clamp(local / 0.18))); o = clamp(local / 0.08); }
      if (c.anims.includes("fade")) o = clamp(local / 0.6);
      if (c.anims.includes("shake")) { dx = Math.sin(t * 97) * 9; dy = Math.cos(t * 83) * 9; }
      if (c.anims.includes("wobble")) r += Math.sin(local * 5) * 5;
      if (c.anims.includes("bounce")) dy -= Math.abs(Math.sin(local * 5)) * 50;
      o *= clamp((c.to - t) / 0.12);
      c.el.style.opacity = o;
      c.el.style.transform = `translate(${dx}px, ${dy}px) scale(${s}) rotate(${r}deg)`;
      if (c.type && c.typed) c.typed.textContent = c.type.text.slice(0, Math.floor(clamp((t - c.type.at) * (c.type.cps ?? 28), 0, c.type.text.length)));
      c.update?.(c.el, t);
    }
  };
}

export async function boot(video) {
  const params = new URLSearchParams(location.search);
  await Promise.all(["700 120px 'Comic Neue'", "100px Anton", ...(video.fonts ?? [])].map((f) => document.fonts.load(f)));
  const font = await new FontLoader().loadAsync(FONT_URL);
  if (video.css) document.head.append(Object.assign(document.createElement("style"), { textContent: video.css }));

  const stage = document.getElementById("stage");
  const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("gl"), antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.autoClear = false;
  const fit = () => {
    const s = Math.min(innerWidth / W, innerHeight / H);
    stage.style.transform = `translate(${(innerWidth - W * s) / 2}px, ${(innerHeight - H * s) / 2}px) scale(${s})`;
  };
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
  const ambient = new THREE.AmbientLight(0xffffff, 1.3);
  const sun = new THREE.DirectionalLight(0xffffff, 2.4);
  sun.position.set(4, 8, 6);
  const disco = new THREE.PointLight(0xff00ff, 60, 40);
  scene.add(ambient, sun, disco);

  const update = await video.build({ scene, camera, bg: bgMat.uniforms, font, lights: { ambient, sun, disco } });
  const overlays = mountCaptions(stage, video.captions);
  const warp = video.warp ?? ((t) => t);

  const renderAt = (tReal) => {
    const t = warp(tReal);
    bgMat.uniforms.t.value = t;
    update(t);
    renderer.clear();
    renderer.render(bgScene, bgCam);
    renderer.clearDepth();
    renderer.render(scene, camera);
    overlays(t);
  };
  window.DURATION = video.duration;
  window.renderAt = renderAt;
  window.ready = true;

  if (params.has("t")) {
    renderAt(Number(params.get("t")));
  } else if (!params.has("render")) {
    const t0 = performance.now();
    const loop = () => {
      renderAt(((performance.now() - t0) / 1000) % video.duration);
      requestAnimationFrame(loop);
    };
    loop();
  }
}
