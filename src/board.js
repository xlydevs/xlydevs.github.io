// The board: one 3D circuit board that the camera travels while the page scrolls.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const root = document.body.dataset.root || '';
const es = document.documentElement.lang === 'es';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s) => document.querySelector(s);
const media = (id, ext) => `${root}assets/media/${id}.${ext}`;

/* ---------- Page behaviour that does not need 3D ---------- */
const dlg = $('#player'), dv = dlg.querySelector('video');
function openDemo(id, name) {
  dlg.querySelector('strong').textContent = name;
  dv.poster = media(id, 'webp'); dv.src = media(id, 'mp4');
  dlg.showModal();
  if (!calm) dv.play().catch(() => {});
}
document.querySelectorAll('[data-video]').forEach((b) => b.addEventListener('click', () => openDemo(b.dataset.video, b.dataset.name)));
dlg.addEventListener('close', () => { dv.pause(); dv.removeAttribute('src'); dv.load(); });
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

const pin = $('#pinout'), wires = [...pin.querySelectorAll('path')];
pin.addEventListener('pointerover', (e) => {
  const li = e.target.closest('li'); if (!li) return;
  const k = li.dataset.a != null ? 'a' : 'b', o = k === 'a' ? 'b' : 'a';
  const on = wires.filter((w) => w.dataset[k] === li.dataset[k]), far = new Set(on.map((w) => w.dataset[o]));
  wires.forEach((w) => w.classList.toggle('dim', !on.includes(w)));
  pin.querySelectorAll('li').forEach((x) => x.classList.toggle('dim', x.dataset[k] != null ? x !== li : !far.has(x.dataset[o])));
});
pin.addEventListener('pointerleave', () => pin.querySelectorAll('.dim').forEach((x) => x.classList.remove('dim')));

const paper = $('#profile');
const onPaper = () => { const r = paper.getBoundingClientRect(); document.body.classList.toggle('on-paper', r.top < 40 && r.bottom > 40); };
addEventListener('scroll', onPaper, { passive: true }); onPaper();

/* ---------- 3D ---------- */
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('#board'), antialias: true, powerPreference: 'high-performance' }); } catch { /* no WebGL */ }
if (renderer) document.fonts.load('700 40px Saira').catch(() => {}).then(start);
else document.body.classList.add('no3d');

function start() {
  const BG = 0x06281d;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.Fog(BG, 42, 100);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.36;
  const cam = new THREE.PerspectiveCamera(30, 1, 1, 900);
  const sun = new THREE.DirectionalLight(0xffe6bf, 3);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
  // Cool light from behind draws the edges; the screen in front lights its part of the board.
  const rim = new THREE.DirectionalLight(0x9fe0d0, 0.4);
  const spill = new THREE.PointLight(0xffffff, 0, 22, 1.6);
  scene.add(sun, sun.target, rim, rim.target, spill);

  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const std = (color, roughness = 0.6, metalness = 0, more = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...more });
  const M = {
    mask: std(0x07482f, 0.46), trace: std(0x12704b, 0.38), gold: std(0xf0b94f, 0.28, 1), tin: std(0xd5dadc, 0.3, 1),
    epoxy: std(0x0c0f10, 0.55), black: std(0x0b0d0d, 0.4), silk: std(0xf4f7f2, 0.8), steel: std(0xaeb6ba, 0.25, 1), core: std(0xb9a25c, 0.8),
  };
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, cast = true) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
  };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const at = (geo, x, y, z, ry = 0) => geo.rotateY(ry).translate(x, y, z);

  /* Board layout: two rows, joined by one bus that carries the signal. */
  const B = { x0: -15, x1: 83, z0: -15, z1: 40 };
  const P = { hero: [0, 0], talkable: [23, 0], openlive: [46, 0], toktop: [69, 0], '8th': [69, 25], stickers: [46, 25], flashpad: [23, 25], port: [0, 25] };
  const bw = B.x1 - B.x0, bd = B.z1 - B.z0, bx = (B.x0 + B.x1) / 2, bz = (B.z0 + B.z1) / 2;
  {
    const s = new THREE.Shape(), r = 3, w = bw / 2, h = bd / 2;
    s.moveTo(-w + r, -h).lineTo(w - r, -h).absarc(w - r, -h + r, r, -Math.PI / 2, 0).lineTo(w, h - r).absarc(w - r, h - r, r, 0, Math.PI / 2)
      .lineTo(-w + r, h).absarc(-w + r, h - r, r, Math.PI / 2, Math.PI).lineTo(-w, -h + r).absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5);
    for (const [hx, hz] of [[-w + 3, -h + 3], [w - 3, -h + 3], [w - 3, h - 3], [-w + 3, h - 3]]) {
      s.holes.push(new THREE.Path().absarc(hx, hz, 1.1, 0, Math.PI * 2, true));
      const ring = add(new THREE.RingGeometry(1.1, 1.9, 40).rotateX(-Math.PI / 2), M.gold, bx + hx, 0.02, bz - hz, scene, false); ring.receiveShadow = true;
    }
    const top = add(new THREE.ShapeGeometry(s, 24).rotateX(-Math.PI / 2), M.mask, bx, 0, bz, scene, false); top.name = 'mask';
    add(new THREE.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: false, curveSegments: 24 }).rotateX(-Math.PI / 2), M.core, bx, -0.82, bz);
  }

  /* Traces are flat ribbons with mitred corners; aLen lets the signal run along them. */
  function ribbon(pts, w, off = 0, y = 0.015) {
    const pos = [], len = [], idx = []; let L = 0;
    const dir = (a, b) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l]; };
    pts.forEach((p, i) => {
      const a = i ? dir(pts[i - 1], p) : dir(p, pts[1]), b = i < pts.length - 1 ? dir(p, pts[i + 1]) : a;
      if (i) L += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
      let nx = -(a[1] + b[1]), nz = a[0] + b[0]; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
      const k = 1 / Math.max(0.35, nx * -a[1] + nz * a[0]);
      for (const s of [-w / 2, w / 2]) { pos.push(p[0] + nx * k * (off + s), y, p[1] + nz * k * (off + s)); len.push(L); }
      if (i) { const q = i * 2; idx.push(q - 2, q - 1, q, q, q - 1, q + 1); }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    g.setAttribute('aLen', new THREE.Float32BufferAttribute(len, 1));
    g.setIndex(idx); g.userData.len = L; return g;
  }
  // One 45° dogleg between two points.
  const dog = (a, b, t = 0.5) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], m = Math.min(Math.abs(dx), Math.abs(dz)), sx = Math.sign(dx), sz = Math.sign(dz);
    if (Math.abs(dx) >= Math.abs(dz)) { const x = a[0] + (dx - sx * m) * t; return [a, [x, a[1]], [x + sx * m, b[1]], b]; }
    const z = a[1] + (dz - sz * m) * t; return [a, [a[0], z], [b[0], z + sz * m], b];
  };

  const bus = [[5, 3], [8, 3], [12, 7], [15, 7], [31, 7], [34, 10], [38, 10], [41, 7], [54, 7], [57, 10], [61, 10], [64, 7], [75, 7], [79, 11], [79, 29], [76, 32], [61, 32], [58, 35], [55, 35], [52, 32], [38, 32], [35, 35], [32, 35], [29, 32], [14, 32], [11, 29], [4, 29]];
  const cum = [0]; bus.forEach((p, i) => { if (i) cum.push(cum[i - 1] + Math.hypot(p[0] - bus[i - 1][0], p[1] - bus[i - 1][1])); });
  const lenAt = (x, z) => { let best = 1e9, L = 0; bus.forEach((p, i) => { if (!i) return; const a = bus[i - 1], s = cum[i] - cum[i - 1]; const t = Math.max(0, Math.min(1, ((x - a[0]) * (p[0] - a[0]) + (z - a[1]) * (p[1] - a[1])) / (s * s))); const d = Math.hypot(a[0] + (p[0] - a[0]) * t - x, a[1] + (p[1] - a[1]) * t - z); if (d < best) { best = d; L = cum[i - 1] + s * t; } }); return L; };
  const busTotal = cum[cum.length - 1];
  const sig = { uHead: { value: 0 }, uTime: { value: 0 } };
  const liveMat = std(0x1d8a60, 0.35);
  liveMat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, sig);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aLen; varying float vLen;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLen = aLen;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLen; uniform float uHead; uniform float uTime;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float lit = 1.0 - smoothstep(uHead - .4, uHead, vLen);
        float dash = smoothstep(.86, 1.0, sin(vLen * .55 - uTime * 4.0) * .5 + .5);
        float head = exp(-abs(uHead - vLen) * .55);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .27, .02), lit);
        totalEmissiveRadiance += vec3(1.0, .42, .03) * (lit * (.3 + dash * .6) + head * 1.5);`);
  };
  add(mergeGeometries([-1.1, -0.55, 0, 0.55, 1.1].map((o) => ribbon(bus, 0.26, o, 0.03))), liveMat, 0, 0, 0, scene, false);

  {
    const g = ribbon(bus, 7.5, 0, 0.05), side = []; for (let i = 0; i < bus.length; i++) side.push(-1, 1);
    g.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 1));
    add(g, new THREE.ShaderMaterial({ uniforms: sig, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float aLen, aSide; varying float vLen, vSide; void main(){ vLen = aLen; vSide = aSide; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying float vLen, vSide; uniform float uHead, uTime; void main(){
        float lit = 1.0 - smoothstep(uHead - 1.5, uHead + 1.0, vLen), e = pow(max(0.0, 1.0 - abs(vSide)), 2.2);
        float dash = smoothstep(.6, 1.0, sin(vLen * .55 - uTime * 4.0) * .5 + .5), head = exp(-abs(uHead - vLen) * .4) * step(.1, uHead);
        gl_FragColor = vec4(vec3(1.0, .5, .1) * e * (lit * (.2 + dash * .22) + head * .7), 1.0); }` }), 0, 0, 0, scene, false).receiveShadow = false;
  }
  // Ground stitching along the board's edge.
  const stitch = []; for (let x = B.x0 + 6; x <= B.x1 - 6; x += 1.5) stitch.push([x, B.z0 + 0.9, 0.03], [x, B.z1 - 0.9, 0.03]); for (let z = B.z0 + 6; z <= B.z1 - 6; z += 1.5) stitch.push([B.x0 + 0.9, z, 0.03], [B.x1 - 0.9, z, 0.03]);

  // Keep decoration away from modules and bus.
  const vias = [], traces = [];
  const busDist = (x, z) => { let d = 1e9; for (let i = 1; i < bus.length; i++) { const a = bus[i - 1], b = bus[i], s = cum[i] - cum[i - 1], t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / (s * s))); d = Math.min(d, Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - z)); } return d; };
  const zones = Object.entries(P).map(([k, [x, z]]) => (k === 'hero' ? [x - 7, x + 7, z - 7, z + 7] : [x - 8.6, x + 8.6, z - 5, z + 6]));
  const free = (x, z, m = 1) => x > B.x0 + 3 && x < B.x1 - 3 && z > B.z0 + 2.5 && z < B.z1 - 2.5 && busDist(x, z) > 1.7 + m && !zones.some((q) => x > q[0] - m && x < q[1] + m && z > q[2] - m && z < q[3] + m);

  // Fan-out of the main chip.
  for (let i = 0; i < 16; i++) {
    const o = -4.5 + i * 0.6, f = (i - 7.5) * 0.42;
    traces.push(ribbon(dog([o, -5.6], [o + f * 1.6, -9 - (i % 4) * 1.1], 0.35), 0.15)); vias.push([o + f * 1.6, -9 - (i % 4) * 1.1]);
    traces.push(ribbon(dog([-5.6, o], [-9.2 - (i % 4), o + f * 1.5], 0.35), 0.15)); vias.push([-9.2 - (i % 4), o + f * 1.5]);
    if (i < 12) { traces.push(ribbon(dog([o, 5.6], [o + f * 1.3 - 1, 9 + (i % 4) * 1.1], 0.35), 0.15)); vias.push([o + f * 1.3 - 1, 9 + (i % 4) * 1.1]); }
    if (i < 9) { traces.push(ribbon(dog([5.6, o], [9.4 + (i % 3), o + f * 1.5], 0.35), 0.15)); vias.push([9.4 + (i % 3), o + f * 1.5]); }
  }
  // Bundles between and behind the modules.
  for (let k = 0; k < 46; k++) {
    const row = k % 3, x = B.x0 + 8 + rnd() * (bw - 26), z = [-11.5 + rnd() * 5, 11.5 + rnd() * 7, 35.5 + rnd() * 1.5][row], n = 3 + Math.floor(rnd() * 4), lx = 7 + rnd() * 11, lz = (rnd() - 0.5) * 6;
    const pts = dog([x, z], [x + lx, z + lz], 0.2 + rnd() * 0.6);
    const probe = [0, 0.25, 0.5, 0.75, 1].map((t) => [x + lx * t, z + lz * t]).concat(pts);
    if (!probe.every(([a, b]) => free(a, b, 0.9))) continue;
    for (let i = 0; i < n; i++) { const o = (i - n / 2) * 0.42; traces.push(ribbon(pts, 0.14, o)); vias.push([pts[0][0], pts[0][1] + o], [pts[3][0], pts[3][1] + o]); }
  }
  // Every module hangs from the bus.
  for (const [k, [x, z]] of Object.entries(P)) if (k !== 'hero' && k !== 'port') for (let i = 0; i < 8; i++) { const px = x - 1.75 + i * 0.5; traces.push(ribbon([[px, z + 2.9], [px, z + 5.8]], 0.16)); }
  add(mergeGeometries(traces), M.trace, 0, 0, 0, scene, false);

  const inst = (geo, mat, list, cast = false) => {
    const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D();
    list.forEach(([x, z, y = 0, ry = 0], i) => { o.position.set(x, y, z); o.rotation.y = ry; o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m;
  };

  inst(new THREE.RingGeometry(0.12, 0.3, 18).rotateX(-Math.PI / 2), M.gold, stitch);

  /* Small parts */
  const R = [], C = [], T = [], E = [], X = [];
  for (let i = 0; i < 1500 && R.length + C.length + T.length + E.length < 230; i++) {
    const x = B.x0 + rnd() * bw, z = B.z0 + rnd() * bd, k = rnd(), big = k > 0.9;
    if (!free(x, z, big ? 1.6 : 0.7) || X.some((q) => Math.hypot(q[0] - x, q[1] - z) < (big || q[2] ? 2.7 : 1.45))) continue;
    X.push([x, z, big]); const ry = rnd() > 0.5 ? Math.PI / 2 : 0;
    (k < 0.42 ? R : k < 0.8 ? C : k < 0.9 ? T : E).push([x, z, 0, ry]);
  }
  const ends = (w, h, d, e) => mergeGeometries([at(box(e, h, d), -w / 2 + e / 2, h / 2, 0), at(box(e, h, d), w / 2 - e / 2, h / 2, 0)]);
  const padsG = (w, d, g) => mergeGeometries([at(box(w, 0.03, d), -g, 0.02, 0), at(box(w, 0.03, d), g, 0.02, 0)]);
  inst(at(box(0.72, 0.28, 0.6), 0, 0.17, 0), M.epoxy, R, true); inst(ends(1.1, 0.3, 0.6, 0.2), M.tin, R, true); inst(padsG(0.42, 0.72, 0.58), M.gold, R);
  inst(at(box(0.62, 0.5, 0.6), 0, 0.27, 0), std(0xb58a5a, 0.55), C, true); inst(ends(1.05, 0.52, 0.62, 0.24), M.tin, C, true); inst(padsG(0.42, 0.72, 0.56), M.gold, C);
  inst(at(box(1.5, 0.75, 0.95), 0, 0.4, 0), std(0xe0972c, 0.5), T, true); inst(at(box(0.2, 0.77, 0.97), -0.5, 0.4, 0), M.epoxy, T); inst(padsG(0.5, 0.7, 0.85), M.gold, T);
  inst(new THREE.CylinderGeometry(0.8, 0.8, 1.6, 28).translate(0, 1, 0), M.steel, E, true); inst(box(1.75, 0.24, 1.75).translate(0, 0.14, 0), M.black, E, true);
  inst(new THREE.CylinderGeometry(0.8, 0.8, 0.02, 28, 1, false, 0, 1.7).translate(0, 1.82, 0), M.black, E);

  const frameG = mergeGeometries([at(box(2, 0.01, 0.06), 0, 0.03, -0.62), at(box(2, 0.01, 0.06), 0, 0.03, 0.62), at(box(0.06, 0.01, 1.24), -1, 0.03, 0), at(box(0.06, 0.01, 1.24), 1, 0.03, 0)]);
  inst(frameG, std(0xb9d2c5, 0.8), [...R, ...C, ...T]);

  /* Printed text */
  function print(text, h, x, z, { color = '#f4f7f2', y = 0.045, weight = 650, align = 'center', parent = scene, op = 0.95 } = {}) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), px = 128;
    const font = `${weight} ${px * 0.8}px Saira, sans-serif`;
    if ('fontStretch' in g) g.fontStretch = 'semi-condensed';
    g.font = font; c.width = Math.min(4096, Math.ceil(g.measureText(text).width) + 16); c.height = px;
    if ('fontStretch' in g) g.fontStretch = 'semi-condensed';
    g.font = font; g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(text, 8, px / 2 + 4);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const W = (h * c.width) / px;
    const m = add(new THREE.PlaneGeometry(W, h).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.8, opacity: op, depthWrite: false }), x + (align === 'left' ? W / 2 : align === 'right' ? -W / 2 : 0), y, z, parent, false);
    return m;
  }
  const outline = (x, z, w, d) => { const t = 0.09; add(mergeGeometries([at(box(w, 0.01, t), 0, 0, -d / 2), at(box(w, 0.01, t), 0, 0, d / 2), at(box(t, 0.01, d), -w / 2, 0, 0), at(box(t, 0.01, d), w / 2, 0, 0)]), M.silk, x, 0.035, z, scene, false); };

  /* LEDs */
  const glowT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  function led(x, z, color, y = 0) {
    const mat = std(new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.35), 0.4, 0, { emissive: color, emissiveIntensity: 0 });
    add(box(1, 0.12, 0.62), M.gold, x, y + 0.07, z); add(box(0.62, 0.36, 0.56), mat, x, y + 0.22, z);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); s.scale.setScalar(3.6); s.position.set(x, y + 0.6, z); scene.add(s);
    return (v) => { mat.emissiveIntensity = v * 1.1; s.material.opacity = v * 0.75; };
  }

  /* U1: the main chip */
  {
    const g = new THREE.Group(); scene.add(g);
    add(new RoundedBoxGeometry(9.6, 1.1, 9.6, 3, 0.16), M.epoxy, 0, 0.95, 0, g);
    add(new THREE.CylinderGeometry(0.42, 0.42, 0.02, 32), std(0x0c0e0e, 0.9), -3.9, 1.51, -3.9, g, false);
    const pinG = mergeGeometries([at(box(0.3, 0.09, 0.62), 0, 0.78, 0.2), at(box(0.3, 0.74, 0.09), 0, 0.45, 0.5), at(box(0.3, 0.09, 0.6), 0, 0.1, 0.76)]);
    const list = [], pl = [];
    for (let s = 0; s < 4; s++) for (let i = 0; i < 16; i++) { const o = -4.5 + i * 0.6, a = (s * Math.PI) / 2, x = Math.cos(a) * o + Math.sin(a) * 4.75, z = -Math.sin(a) * o + Math.cos(a) * 4.75; list.push([x, z, 0, a]); pl.push([Math.cos(a) * o + Math.sin(a) * 5.6, -Math.sin(a) * o + Math.cos(a) * 5.6, 0.02, a]); }
    inst(pinG, M.tin, list, true); inst(box(0.36, 0.03, 0.95), M.gold, pl);
    const o = { y: 1.512, color: '#c9d2cf', op: 0.92, parent: g };
    print('xlydevs', 2.7, 0, -0.9, { ...o, weight: 700 }); print('Carlos García Santacruz', 0.82, 0, 1.15, o); print('Zaragoza, España', 0.62, 0, 2.15, { ...o, op: 0.7 });
    print('U1', 0.9, -5.8, -6.5);
  }

  /* Display modules */
  const power = {}, screens = {}, movers = [], hits = [];
  const tilt = 0.62;
  const shineT = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), q = g.createLinearGradient(256, 0, 90, 230); q.addColorStop(0, '#fff'); q.addColorStop(0.42, '#666'); q.addColorStop(0.425, '#000'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })();
  const tint = { talkable: 0xeaf2ff, openlive: 0x7a8cff, toktop: 0x6fa0ff, '8th': 0xffa24a, stickers: 0x8fb0ff, flashpad: 0xfffaf0 };
  function display(id, w, h, map, name) {
    const [x, z] = P[id], g = new THREE.Group(); g.position.set(x, 0.7, z + 1.3); g.rotation.x = -tilt; scene.add(g);
    const cy = h / 2 + 0.6;
    add(new RoundedBoxGeometry(w + 1.7, h + 1.8, 0.3, 2, 0.12), std(0x0f3d2c, 0.5), 0, cy, -0.25, g);
    add(new RoundedBoxGeometry(w + 0.6, h + 0.6, 0.42, 3, 0.14), M.black, 0, cy, 0.1, g);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const c = add(new THREE.CylinderGeometry(0.27, 0.27, 0.16, 20).rotateX(Math.PI / 2), M.gold, sx * (w / 2 + 0.55), cy + sy * (h / 2 + 0.6), 0, g); c.castShadow = false; }
    const mat = new THREE.MeshBasicMaterial({ map, toneMapped: false, color: 0x000000 });
    const s = add(new THREE.PlaneGeometry(w, h), mat, 0, cy, 0.325, g, false); s.receiveShadow = false; s.userData.id = id; hits.push(s);
    const shine = add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: shineT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.09 }), 0, cy, 0.335, g, false); shine.receiveShadow = false;
    // Two brass posts hold the tilted panel; a header joins it to the bus.
    const top = new THREE.Vector3(0, cy + h * 0.28, -0.4).applyAxisAngle(new THREE.Vector3(1, 0, 0), -tilt);
    for (const sx of [-1, 1]) add(new THREE.CylinderGeometry(0.22, 0.22, top.y + 0.7, 16), M.gold, x + sx * w * 0.36, (top.y + 0.7) / 2, z + 1.3 + top.z);
    add(box(4.6, 0.9, 0.85), M.black, x, 0.45, z + 2.1);
    const pins = []; for (let i = 0; i < 8; i++) pins.push([x - 1.75 + i * 0.5, z + 2.75, 0.08]); inst(box(0.2, 0.1, 0.75), M.tin, pins);
    print(name, 1.0, x - w / 2 - 0.6, z + 4.3, { align: 'left' });
    outline(x, z + 0.2, w + 3.4, 10.4);
    power[id] = (v) => mat.color.setScalar(v);
    g.userData.base = 0.7; movers.push([id, g]);
    return { mat, w, h };
  }
  const loader = new THREE.TextureLoader();
  const tex = (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; };
  function filmed(id, w, h, name) {
    const d = display(id, w, h, tex(loader.load(media(id, 'webp'), () => dirty = true)), name), v = document.createElement('video');
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none' }); v.setAttribute('playsinline', '');
    v.addEventListener('playing', () => { if (!d.film) { d.film = tex(new THREE.VideoTexture(v)); } d.mat.map = d.film; d.mat.needsUpdate = true; }, { once: true });
    v.src = media(id, 'mp4'); screens[id] = v;
    // Start where the demo is already showing something.
    v.addEventListener('loadedmetadata', () => { v.currentTime = { stickers: 9, '8th': 7, toktop: 5 }[id] || 0; }, { once: true });
  }

  /* U2 Talkable: button, microphone, level meter and a simulated dictation */
  const talk = { t: 0, on: false, held: false, n: 0, level: 0 };
  {
    const c = document.createElement('canvas'); c.width = 1200; c.height = 702; const g = c.getContext('2d'), t = tex(new THREE.CanvasTexture(c));
    const say = es ? ['Hola, Marta. He revisado el contrato y está todo bien.', '¿Podemos vernos el jueves a las diez para cerrarlo?', 'Llevo yo los planos impresos. Un saludo, Carlos.']
      : ['Hi Marta, I went through the contract and it all looks good.', 'Can we meet on Thursday at ten to close it?', 'I will bring the printed drawings. Best, Carlos.'];
    display('talkable', 11.4, 6.67, t, 'Talkable');
    const [x, z] = P.talkable;
    add(new THREE.CylinderGeometry(1.25, 1.35, 0.5, 40), M.black, x + 5.6, 0.25, z + 4.1);
    const key = add(new THREE.CylinderGeometry(1, 1, 0.55, 40), std(0xff5b4a, 0.42), x + 5.6, 0.75, z + 4.1); key.userData.id = 'talkable'; hits.push(key);
    add(new THREE.CylinderGeometry(0.75, 0.75, 0.7, 36), M.steel, x + 3.2, 0.35, z + 4.2); add(new THREE.CylinderGeometry(0.6, 0.6, 0.02, 36), M.black, x + 3.2, 0.71, z + 4.2);
    const lamp = led(x + 5.6, z + 6.2 - 0.05, 0xff5b4a);
    const wrap = (s, w) => { const o = []; let l = ''; for (const k of s.split(' ')) { if (g.measureText(l + k).width > w) { o.push(l); l = ''; } l += k + ' '; } return o.concat(l); };
    talk.draw = (dt, now) => {
      if (!talk.held) { talk.t += dt; if (!talk.on && talk.t > 1.3) { talk.on = true; talk.t = 0; if (talk.n >= 3) talk.n = 0; } else if (talk.on && talk.t > 3) { talk.on = false; talk.t = 0; talk.n++; } }
      else talk.t = Math.min(3, talk.t + dt);
      talk.level += ((talk.on ? 0.5 + 0.5 * Math.abs(Math.sin(now * 7) * Math.sin(now * 3.1)) : 0) - talk.level) * 0.25;
      key.position.y += ((talk.on ? 0.55 : 0.75) - key.position.y) * 0.3; lamp(talk.on ? 0.5 + talk.level * 0.5 : 0);
      const F = '-apple-system,"Segoe UI",Roboto,sans-serif';
      g.fillStyle = '#fbfbfa'; g.fillRect(0, 0, 1200, 702); g.fillStyle = '#eceeed'; g.fillRect(0, 0, 1200, 74);
      ['#ff5f57', '#febc2e', '#28c840'].forEach((k, i) => { g.fillStyle = k; g.beginPath(); g.arc(42 + i * 36, 37, 11, 0, 7); g.fill(); });
      g.fillStyle = '#4b5250'; g.font = `600 30px ${F}`; g.textAlign = 'center'; g.fillText(es ? 'Mensaje nuevo' : 'New message', 600, 48); g.textAlign = 'left';
      g.font = `400 45px ${F}`; g.fillStyle = '#17201c'; let y = 292, lx = 70, ly = y;
      for (let i = 0; i < Math.min(talk.n, 3); i++) for (const l of wrap(say[i], 1060)) { g.fillText(l, 70, y); lx = 70 + g.measureText(l).width; ly = y; y += 62; }
      if (now % 1 < 0.55) { g.fillStyle = '#0a84ff'; g.fillRect(lx + 2, ly - 38, 4, 48); }
      if (talk.on) {
        g.save(); g.shadowColor = 'rgba(0,0,0,.28)'; g.shadowBlur = 34; g.shadowOffsetY = 12; g.fillStyle = '#1f2123'; g.beginPath(); g.roundRect(300, 98, 830, 122, 44); g.fill(); g.restore();
        g.fillStyle = '#ff453a'; g.beginPath(); g.arc(356, 159, 15, 0, 7); g.fill();
        for (let i = 0; i < 7; i++) { const h = 10 + talk.level * 54 * Math.abs(Math.sin(now * 9 + i * 1.3)); g.fillRect(392 + i * 13, 159 - h / 2, 7, h); }
        const s = say[Math.min(talk.n, 2)], n = Math.floor(s.length * Math.min(1, talk.t / 2.6)); let live = s.slice(0, n);
        g.font = `400 33px ${F}`; g.fillStyle = '#f5f5f7'; while (g.measureText(live).width > 590) live = live.slice(live.indexOf(' ') + 1); g.fillText(live, 505, 170);
      }
      t.needsUpdate = true;
    };
    talk.press = () => { if (talk.held) return; talk.held = true; if (talk.n >= 3) talk.n = 0; talk.on = true; talk.t = 0; };
    talk.release = () => { if (!talk.held) return; talk.held = false; talk.on = false; if (talk.t > 0.35) talk.n++; talk.t = -1.2; };
    talk.n = 1; talk.draw(0, 0);
    const b = $('#hold');
    b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); talk.press(); b.classList.add('on'); });
    for (const e of ['pointerup', 'pointercancel', 'blur']) b.addEventListener(e, () => { talk.release(); b.classList.remove('on'); });
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); talk.press(); b.classList.add('on'); } });
    b.addEventListener('keyup', () => { talk.release(); b.classList.remove('on'); });
  }

  /* U3 openlive: one lamp per platform and a printed antenna */
  filmed('openlive', 11.4, 6.67, 'openlive');
  const lamps = [0xa970ff, 0x53fc18, 0xff4b3e].map((c, i) => { const x = P.openlive[0] + 2.3 + i * 1.9, z = P.openlive[1] + 4.0; print(['TW', 'KI', 'YT'][i], 0.6, x, z + 0.95); return led(x, z, c); });
  { const pts = [[37.2, -9]]; for (let i = 0; i < 7; i++) { const x = 37.2 + i * 1.3; pts.push([x, i % 2 ? -9 : -12], [x + 1.3, i % 2 ? -9 : -12]); } add(ribbon(pts, 0.34, 0, 0.035), M.gold, 0, 0, 0, scene, false); }

  /* U4 toktop: a year of days as an LED matrix */
  filmed('toktop', 11.4, 6.67, 'toktop');
  const heat = (() => {
    const W = 30, H = 5, m = new THREE.InstancedMesh(box(0.2, 0.12, 0.2), new THREE.MeshBasicMaterial({ toneMapped: false }), W * H), o = new THREE.Object3D(), [x, z] = P.toktop;
    add(box(9.4, 0.14, 1.9), M.black, x + 2.1, 0.08, z + 4.35);
    for (let i = 0; i < W * H; i++) { o.position.set(x - 2.4 + (i % W) * 0.31, 0.2, z + 3.72 + Math.floor(i / W) * 0.31); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    scene.add(m); const c = new THREE.Color(), off = new THREE.Color(0x121c33), on = new THREE.Color(0x86a8ff), v = [...Array(W * H)].map((_, i) => Math.min(1, rnd() * (0.3 + ((i % W) / W) * 0.9)));
    return (p, now) => { for (let i = 0; i < W * H; i++) m.setColorAt(i, c.copy(off).lerp(on, p * W * 1.1 > i % W ? v[i] * (0.8 + 0.2 * Math.sin(now * 2 + i)) : 0)); m.instanceColor.needsUpdate = true; };
  })(); heat(0, 0);

  /* U5 8th: a record on a motor */
  filmed('8th', 11.4, 6.65, '8th');
  const disc = new THREE.Group();
  {
    const [x, z] = P['8th']; disc.position.set(x + 4.9, 0.62, z + 4.0); scene.add(disc);
    add(new THREE.CylinderGeometry(0.5, 0.6, 0.55, 24), M.steel, x + 4.9, 0.28, z + 4.0);
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); const ring = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(256, 256, r, 0, 7); g.fill(); };
    ring(256, '#0b0b0c'); g.strokeStyle = '#2a2b2e'; for (let r = 120; r < 250; r += 5) { g.lineWidth = r % 25 ? 1 : 3; g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); }
    ring(104, '#fbfbfa'); ring(62, '#0b0b0c'); ring(26, '#fbfbfa'); g.fillStyle = '#ff3b30'; g.beginPath(); g.moveTo(256, 256); g.arc(256, 256, 104, 0.2, 0.75); g.arc(256, 256, 64, 0.75, 0.2, true); g.fill();
    add(new THREE.CylinderGeometry(1.75, 1.75, 0.1, 64), [M.black, std(0xffffff, 0.3, 0, { map: tex(new THREE.CanvasTexture(c)) }), M.black], 0, 0, 0, disc);
    add(new THREE.CylinderGeometry(0.1, 0.1, 0.35, 12), M.steel, 0, 0.12, 0, disc);
  }

  /* U6 stickers: a chat screen and the stickers it made, stuck on the board */
  filmed('stickers', 4.9, 8.3, 'wts-createstickers');
  {
    const [x, z] = P.stickers;
    const art = {
      mug: '<path d="M70 92h96v70a26 26 0 0 1-26 26H96a26 26 0 0 1-26-26z" fill="#fff" stroke="#173a5e" stroke-width="9"/><path d="M166 108h14a22 22 0 0 1 0 46h-14" fill="none" stroke="#173a5e" stroke-width="9"/><ellipse cx="118" cy="94" rx="47" ry="13" fill="#7a4a2b"/><path d="M98 66q-12-16 0-30M122 66q-12-16 0-30M146 66q-12-16 0-30" fill="none" stroke="#5db4e6" stroke-width="8" stroke-linecap="round"/>',
      plant: '<path d="M84 150h90l-12 58H96z" fill="#ef7f6b"/><rect x="76" y="136" width="106" height="22" rx="5" fill="#d9634f"/><path d="M128 138V78" stroke="#4f8f4a" stroke-width="8"/><ellipse cx="128" cy="58" rx="20" ry="32" fill="#8fd07f"/><ellipse cx="92" cy="92" rx="34" ry="17" transform="rotate(24 92 92)" fill="#74bd68"/><ellipse cx="164" cy="92" rx="34" ry="17" transform="rotate(-24 164 92)" fill="#74bd68"/>',
      sun: '<circle cx="128" cy="128" r="76" fill="#ffc93c"/><circle cx="102" cy="116" r="9" fill="#3a2a08"/><circle cx="154" cy="116" r="9" fill="#3a2a08"/><path d="M92 144q36 40 72 0" fill="none" stroke="#3a2a08" stroke-width="9" stroke-linecap="round"/>',
    };
    const stick = (k, sx, sz, s, ry) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 256 256"><defs><filter id="o" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="11"/><feGaussianBlur stdDeviation="1.5"/><feComponentTransfer><feFuncA type="linear" slope="4"/></feComponentTransfer><feFlood flood-color="#fff" result="w"/><feComposite in="w" in2="SourceAlpha" operator="over"/></filter></defs><g stroke="#fff" stroke-width="30" stroke-linejoin="round">${art[k].replace(/ stroke="[^"]*"/g, '').replace(/ stroke-width="[^"]*"/g, '').replace(/fill="none"/g, 'fill="#fff"')}</g>${art[k]}</svg>`;
      const m = add(new THREE.PlaneGeometry(s, s).rotateX(-Math.PI / 2), std(0xffffff, 0.35, 0, { transparent: true, alphaTest: 0.05, map: tex(loader.load('data:image/svg+xml,' + encodeURIComponent(svg), () => dirty = true)) }), x + sx, 0.075, z + sz, scene, false); m.rotation.y = ry;
    };
    stick('mug', 5.4, 2.9, 4.3, -0.22); stick('plant', -5.6, 1.6, 4.5, 0.25); stick('sun', 5.5, -1.6, 3.6, 0.3);
  }

  /* U7 Flashpad: a memory chip and a start-up timer */
  filmed('flashpad', 11.4, 6.6, 'Flashpad');
  const timer = (() => {
    const [x, z] = P.flashpad;
    const pin8 = []; for (let i = 0; i < 4; i++) pin8.push([x + 0.45 + i * 0.5, z + 3.35, 0.1], [x + 0.45 + i * 0.5, z + 5.0, 0.1]);
    add(box(2.3, 0.6, 1.3), M.epoxy, x + 1.2, 0.42, z + 4.18); inst(box(0.2, 0.1, 0.45), M.tin, pin8, true);
    const c = document.createElement('canvas'); c.width = 384; c.height = 150; const g = c.getContext('2d'), t = tex(new THREE.CanvasTexture(c));
    add(box(4, 0.8, 1.7), M.black, x + 5.0, 0.42, z + 4.1);
    const m = add(new THREE.PlaneGeometry(3.8, 1.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), x + 5.0, 0.83, z + 4.1, scene, false); m.receiveShadow = false;
    const seg = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
    const S = { a: [8, 0, 44, 10], g: [8, 50, 44, 10], d: [8, 100, 44, 10], f: [0, 8, 10, 44], b: [50, 8, 10, 44], e: [0, 58, 10, 44], c: [50, 58, 10, 44] };
    let last = -1;
    return (v) => { const n = Math.round(v * 100); if (n === last) return; last = n; g.fillStyle = '#170604'; g.fillRect(0, 0, 384, 150);
      String(n).padStart(3, '0').split('').forEach((d, i) => { for (const k in S) { const q = S[k]; g.fillStyle = seg[d].includes(k) ? '#ff6a4d' : '#35100b'; g.fillRect(38 + i * 94 + q[0] - q[1] * 0.08 + 6, 20 + q[1], q[2], q[3]); } });
      g.fillStyle = '#ff6a4d'; g.fillRect(104, 122, 11, 11); g.font = '600 46px Saira'; g.fillText('s', 326, 130); t.needsUpdate = true; };
  })(); timer(0);

  /* The free socket: where the last module goes */
  {
    const [x, z] = P.port; outline(x, z, 13, 9.5);
    const p = []; for (let i = 0; i < 12; i++) p.push([x - 4.4 + i * 0.8, z - 3.2], [x - 4.4 + i * 0.8, z + 3.2]);
    inst(box(0.5, 0.03, 1.3), M.gold, p); print(es ? 'Tu módulo' : 'Your module', 1.7, x, z - 0.5); print('xlydevs@gmail.com', 0.85, x, z + 1.1);
  }
  const portGlow = [led(P.port[0] - 5.4, P.port[1], 0xffb43a), led(P.port[0] + 5.4, P.port[1], 0xffb43a)];

  inst(new THREE.RingGeometry(0.11, 0.27, 18).rotateX(-Math.PI / 2), M.gold, vias.map(([x, z]) => [x, z, 0.03]));
  inst(new THREE.CircleGeometry(0.12, 14).rotateX(-Math.PI / 2), M.black, vias.map(([x, z]) => [x, z, 0.031]));
  print('xlydevs board, rev. 2026', 1.1, 66, 37.6);

  /* ---------- Camera ---------- */
  // Each stop: point to look at, size to fit, direction, and where its trace ends.
  const mod = (k, w, h, dx, el) => ({ at: [P[k][0], 2.6, P[k][1] + 1.6], w, h, dir: [dx, el, 1], len: lenAt(P[k][0], P[k][1] + 7) });
  const stops = {
    hero: { at: [0.4, 0.4, 0.4], w: 19, h: 17, dir: [-0.42, 0.95, 0.9], len: 0 },
    talkable: mod('talkable', 15.5, 12, 0.24, 0.8), openlive: mod('openlive', 15.5, 12, -0.22, 0.84), toktop: mod('toktop', 15.5, 12, 0.2, 0.78),
    '8th': mod('8th', 15.5, 12, -0.24, 0.82), stickers: mod('stickers', 16, 13, 0.2, 0.8), flashpad: mod('flashpad', 15.5, 12, -0.2, 0.82),
    end: { at: [37, 0, 13], w: 108, h: 60, dir: [-0.3, 1.05, 0.8], len: busTotal + 6 },
  };
  const ids = Object.keys(stops), secs = ids.map((k) => document.querySelector(`[data-stop="${k}"]`));
  let W = 0, H = 0, wide = true, marks = [], dpr = Math.min(devicePixelRatio, innerWidth < 860 ? 1.6 : 2), dirty = true;
  function size() {
    const w = innerWidth, h = $('#board').clientHeight; if (w === W && Math.abs(h - H) < 2 && !dirty) return;
    W = w; H = h; wide = w > 860 && w > innerHeight; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); cam.aspect = W / H; dirty = true; measure();
  }
  function measure() {
    marks = secs.map((s) => { const r = s.getBoundingClientRect(), top = r.top + scrollY; return wide ? [top + (r.height - innerHeight) * 0.12, top + r.height - innerHeight] : [top - innerHeight * 0.12, top + r.height - innerHeight * 0.75]; });
  }
  const ease = (t) => t * t * t * (t * (6 * t - 15) + 10);
  // Scroll position as a number between stops: 2 = third stop, 2.5 = halfway to the fourth.
  function where() {
    const y = scrollY; let i = 0; while (i < marks.length - 1 && y > marks[i][1]) i++;
    if (y >= marks[i][0] || i === 0) return i;
    const a = marks[i - 1][1], b = marks[i][0]; return i - 1 + ease(Math.max(0, Math.min(1, (y - a) / Math.max(1, b - a))));
  }
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), dir = new THREE.Vector3(), look = new THREE.Vector3();
  function pose(k, outAt, outDir) {
    const s = stops[k], end = k === 'end';
    // Free area of the screen for the picture: right part on wide screens, top part on narrow ones.
    const fx = wide ? 0.55 : 0.98, fy = wide ? (end ? 0.95 : 0.84) : 0.46;
    const tan = Math.tan((cam.fov * Math.PI) / 360) * 2;
    const d = Math.max(s.h / (tan * fy), s.w / (tan * cam.aspect * fx)) * (end ? 1.02 : 1.08);
    outAt.set(...s.at); outDir.set(...s.dir).normalize().multiplyScalar(d);
  }
  let pos = 0, px = 0, py = 0, mx = 0, my = 0, clock = performance.now(), slow = 0, bootT = 0, cur = '', born = 0;
  const panels = secs.map((x) => x.querySelector('.panel')), rail = [...document.querySelectorAll('[data-rail]')];
  addEventListener('pointermove', (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
  addEventListener('resize', size); new ResizeObserver(() => { measure(); }).observe(document.body);
  size(); pos = where();

  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  const pick = (e) => { mouse.set((e.clientX / W) * 2 - 1, -(e.clientY / H) * 2 + 1); ray.setFromCamera(mouse, cam); return ray.intersectObjects(hits, false)[0]?.object.userData.id; };
  const cv = $('#board');
  cv.addEventListener('pointermove', (e) => { const id = pick(e); cv.style.cursor = id && id === cur ? 'pointer' : ''; });
  cv.addEventListener('pointerdown', (e) => { if (cur === 'talkable' && pick(e) === 'talkable') talk.press(); });
  addEventListener('pointerup', () => { if (!$('#hold').classList.contains('on')) talk.release(); });
  cv.addEventListener('click', (e) => { const id = pick(e); if (id && id === cur && screens[id]) $(`[data-video="${id}"]`).click(); });

  function setCurrent(k) {
    if (k === cur) return; cur = k;
    for (const id in screens) { if (id === k && !calm) screens[id].play().catch(() => {}); else screens[id].pause(); }
    const next = screens[ids[ids.indexOf(k) + 1]]; if (next && !calm) next.preload = 'auto';
    bootT = 0;
    rail.forEach((x) => { const on = x.dataset.rail === k; x.classList.toggle('now', on); if (on) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); });
  }

  // A hop: the camera rises, crosses the board in a straight line and lands on the chosen module.
  const baseLook = new THREE.Vector3(), baseDir = new THREE.Vector3();
  let hop = null;
  function startHop(to, scroll) {
    pose(ids[to], v1, dir);
    const gap = v1.distanceTo(baseLook);
    hop = { to, scroll, t: 0, time: 1.25 + gap / 90, lift: Math.min(1.3, 0.35 + gap / 60), pos, len: sig.uHead.value, look: baseLook.clone(), dir: baseDir.clone(), panel: Math.round(pos) };
  }
  const landing = (i) => (i === 0 ? 0 : wide ? marks[i][0] + 2 : secs[i].getBoundingClientRect().top + scrollY);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a || calm || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const i = secs.findIndex((x) => x.id === a.getAttribute('href').slice(1));
    const sheet = paper.getBoundingClientRect(), covered = sheet.top < innerHeight && sheet.bottom > 0;
    // Neighbours are already a short, smooth trip.
    if (i < 0 || (!hop && !covered && Math.abs(i - pos) < 1.5)) return;
    e.preventDefault(); history.pushState(null, '', a.getAttribute('href'));
    // The camera rests while the profile hides it, so bring it up to date before leaving.
    if (covered && !hop) { pos = Math.round(where()); pose(ids[pos], baseLook, baseDir); }
    startHop(i, true);
    if (covered) { hop.scroll = false; scrollTo({ top: landing(i), behavior: 'instant' }); }
    secs[i].tabIndex = -1; secs[i].focus({ preventScroll: true });
  });

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - clock) / 1000), raw = now - clock; clock = now;
    const r = paper.getBoundingClientRect();
    if (document.hidden || dlg.open || (r.top <= 0 && r.bottom >= innerHeight)) return;
    if (raw > 26 && raw < 200 && ++slow > 90 && dpr > 1) { dpr = Math.max(1, dpr - 0.35); slow = 0; dirty = true; size(); } else if (raw < 20 && slow > 0) slow -= 0.5;

    const goal = where();
    if (calm) pos = goal;
    else if (!hop) { if (Math.abs(goal - pos) > 2.5) startHop(Math.round(goal), false); else pos += (goal - pos) * (1 - Math.exp(-dt * 7)); }
    let hopK = 0;
    if (hop) {
      hop.t = Math.min(1, hop.t + dt / hop.time); hopK = ease(hop.t); pos = hop.pos + (hop.to - hop.pos) * hopK;
      if (hop.scroll && hop.t > 0.16) { hop.scroll = false; scrollTo({ top: landing(hop.to), behavior: 'instant' }); }
    }
    const i = Math.min(ids.length - 1, Math.floor(pos)), f = pos - i, a = ids[i], b = ids[Math.min(i + 1, ids.length - 1)];
    pose(a, v1, dir); const d1 = dir.clone(); pose(b, v2, dir);
    look.copy(v1).lerp(v2, f); dir.lerpVectors(d1, dir, f);
    const travel = Math.sin(Math.PI * f); if (b !== 'end') dir.multiplyScalar(1 + travel * 0.3);
    if (hop) {
      pose(ids[hop.to], v1, dir); look.copy(hop.look).lerp(v1, hopK); dir.lerpVectors(hop.dir, dir, hopK);
      const up = Math.sin(Math.PI * hopK); dir.multiplyScalar(1 + up * hop.lift); dir.y *= 1 + up * 0.25;
    }
    baseLook.copy(look); baseDir.copy(dir);
    born += dt; if (!calm && born < 2.6) { const k = 1 - Math.min(1, born / 2.6), e = k * k * k; dir.multiplyScalar(1 + e * 0.9); dir.applyAxisAngle(v2.set(0, 1, 0), e * 0.9); }
    panels.forEach((x, n) => { const o = !wide || calm ? 1 : hop ? (n === hop.panel && hop.scroll ? 1 - hop.t / 0.16 : n === hop.to && !hop.scroll ? Math.max(0, (hop.t - 0.72) / 0.28) : 0) : Math.max(0, Math.min(1, 1.75 - Math.abs(pos - n) * 3.4)); if (x.o !== o) { x.o = o; x.style.opacity = o; x.style.visibility = o || x.contains(document.activeElement) ? '' : 'hidden'; } });
    if (!calm) { px += (mx - px) * 0.05; py += (my - py) * 0.05; dir.applyAxisAngle(v2.set(0, 1, 0), -px * 0.07 + Math.sin(now / 4200) * 0.012); dir.y *= 1 - py * 0.05; }
    cam.position.copy(look).add(dir); cam.lookAt(look);
    const far = dir.length(); scene.fog.near = far * 1.25; scene.fog.far = far * 2.7 + 14;
    if (wide) cam.setViewOffset(W, H, -W * 0.225, 0, W, H); else cam.setViewOffset(W, H, 0, H * (0.5 - 0.28), W, H);
    sun.position.copy(look).add(v2.set(-15, 30, 9)); sun.target.position.copy(look); rim.position.copy(look).add(v2.set(14, 12, -26)); rim.target.position.copy(look);
    const wideShot = far > 80 ? 52 : 24; if (sun.shadow.camera.right !== wideShot) { Object.assign(sun.shadow.camera, { left: -wideShot, right: wideShot, top: wideShot, bottom: -wideShot, far: wideShot * 3.4 }); sun.shadow.camera.updateProjectionMatrix(); }
    if (wideShot > 24) sun.position.copy(look).add(v2.set(-32, 64, 19));

    if (!hop || hop.t > 0.5) setCurrent(ids[hop ? hop.to : Math.round(pos)]);
    if (tint[cur]) { const [sx, sz] = P[cur]; spill.position.set(sx, 6.5, sz + 4.6); spill.color.setHex(tint[cur]); spill.intensity = 24 * Math.max(0, 1 - Math.abs(pos - ids.indexOf(cur)) * 2.4); } else spill.intensity = 0;
    const T = calm ? 0 : now / 1000; sig.uTime.value = T;
    const L = hop ? hop.len + (stops[ids[hop.to]].len - hop.len) * hopK : stops[a].len + (stops[b].len - stops[a].len) * f; sig.uHead.value = L;
    bootT += dt;
    ids.forEach((k, n) => { if (power[k]) { const lit = calm ? (pos >= n - 0.4 ? 1 : 0.12) : Math.max(0.07, Math.min(1, (pos - (n - 0.42)) * 3.4)); power[k](lit); } });
    const near = (k, m = 0.6) => Math.max(0, 1 - Math.abs(pos - ids.indexOf(k)) / m), past = (k) => Math.max(0, Math.min(1, (pos - ids.indexOf(k) + 0.4) * 2.5));
    for (const [k, g] of movers) g.position.y = 0.7 + (calm ? 0 : Math.sin(T * 1.1) * 0.05 * near(k));
    if (near('talkable') && !calm) talk.draw(dt, T); else if (calm && talk.held !== talk.was) { talk.draw(0.1, 0); talk.was = talk.held; }
    if (calm && talk.held) talk.draw(dt, 0.2);
    lamps.forEach((l, n) => l(past('openlive') * (0.62 + 0.38 * Math.sin(T * 2.4 + n * 2))));
    if (near('toktop', 1)) heat(past('toktop'), T);
    disc.rotation.y -= calm ? 0 : dt * 3.4 * past('8th');
    if (cur === 'flashpad') timer(calm ? 0.4 : Math.min(0.4, (bootT % 5) * 0.4)); 
    portGlow.forEach((l) => l(past('end') * (0.6 + 0.4 * Math.sin(T * 3))));
    if (hop && hop.t >= 1) { pos = hop.to; hop = null; }
    renderer.render(scene, cam);
    document.body.classList.add('live');
  }
  requestAnimationFrame(frame);
}
