// The 3D shop in the opening. Bundled into ../scene.js with:
//   npm i three esbuild && npx esbuild src/scene.js --bundle --minify --format=esm --outfile=scene.js
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Color, CanvasTexture, SRGBColorSpace, PCFShadowMap, DoubleSide,
  MeshStandardMaterial, MeshBasicMaterial, HemisphereLight, DirectionalLight, PointLight, PlaneGeometry, BoxGeometry,
  CylinderGeometry, SphereGeometry, TorusGeometry, LatheGeometry, ExtrudeGeometry, Shape, Vector2, ConeGeometry
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const FONT = 'Archivo, system-ui, sans-serif';
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = t => t * t * (3 - 2 * t), back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

export function createScene(canvas, { still, onSky }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), camera = new PerspectiveCamera(28, 1, 1, 60), world = new Group();
  scene.add(world);

  const mat = (color, o = {}) => new MeshStandardMaterial({ color, roughness: .62, ...o });
  const add = (parent, geo, material, x = 0, y = 0, z = 0, shadow = true) => {
    const m = new Mesh(geo, material); m.position.set(x, y, z); m.castShadow = m.receiveShadow = shadow; parent.add(m); return m;
  };
  const box = (w, h, d, r = .08) => new RoundedBoxGeometry(w, h, d, 4, r);
  const board = (w, h) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
    return { c, g: c.getContext('2d'), t, w, h };
  };
  const fit = (g, text, max, size, weight = 800) => { do g.font = `${weight} ${size}px ${FONT}`; while (g.measureText(text).width > max && (size -= 2) > 16); return size };

  // light
  const hemi = new HemisphereLight('#ffffff', '#5876d8', 1.6), sun = new DirectionalLight('#fff1d6', 2.6);
  sun.position.set(-5, 9, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.normalBias = .04;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 7, bottom: -5, near: 1, far: 26 });
  scene.add(hemi, sun);

  // ground
  const main = mat('#c4351d'), accent = mat('#ffd25e'), white = mat('#ffffff'), cream = mat('#fff0d9'), dark = mat('#0f1424', { roughness: .4 });
  add(world, box(7.4, .5, 5.8, .24), mat('#4d78f0'), 0, -.25, 0);
  add(world, box(6.9, .1, 1.9, .05), mat('#86a4f7'), 0, .02, 1.75);

  // shop
  const shop = new Group(); shop.position.set(1.35, .05, -.85); world.add(shop);
  add(shop, box(3.9, 3, .2, .06), cream, 0, 1.5, -1.25);
  add(shop, box(.42, 3, 2.6, .06), cream, -1.74, 1.5, 0); add(shop, box(.42, 3, 2.6, .06), cream, 1.74, 1.5, 0);
  add(shop, box(4.2, .22, 3, .08), white, 0, 3.08, 0);
  add(shop, box(3.4, .12, 2.5, .04), mat('#b8763e'), 0, .06, 0);
  const lamp = new PointLight('#ffc46b', 14, 6); lamp.position.set(0, 2.2, .1); shop.add(lamp);
  add(shop, box(2.7, .85, .55, .08), main, 0, .5, .35);
  for (let r = 0; r < 2; r++) { add(shop, box(2.9, .08, .5, .03), mat('#b8763e'), 0, 1.35 + r * .6, -.95);
    for (let i = 0; i < 6; i++) add(shop, i % 2 ? new CylinderGeometry(.13, .13, .32, 20) : box(.3, .3, .26, .05), [main, white, accent][(i + r) % 3], -1.15 + i * .46, 1.56 + r * .6, -.92); }
  const awning = new Group(); awning.position.set(0, 2.42, 1.3); awning.rotation.x = .42; shop.add(awning);
  for (let i = 0; i < 8; i++) { const m = i % 2 ? white : main; add(awning, new BoxGeometry(.525, .07, 1.05), m, -1.84 + i * .525, 0, .45);
    const c = add(awning, new CylinderGeometry(.262, .262, .07, 24, 1, false, -Math.PI / 2, Math.PI), m, -1.84 + i * .525, -.02, .96); c.rotation.x = 0; }
  const sign = board(1024, 256), signFace = new MeshStandardMaterial({ map: sign.t, transparent: true, roughness: .7, emissive: '#fff', emissiveMap: sign.t, emissiveIntensity: 0 });
  add(shop, box(4.1, 1.06, .2, .1), accent, 0, 3.55, 1.32);
  add(shop, new PlaneGeometry(3.86, .9), signFace, 0, 3.55, 1.43, false);
  const ribs = [], RH = .17, TOP = 2.4;
  for (let i = 0; i < 15; i++) ribs.push(add(shop, box(3.08, RH - .015, .09, .035), mat(i % 2 ? '#dfe5f5' : '#cdd6ec', { metalness: .15, roughness: .45 }), 0, 0, 1.12));
  add(shop, box(3.2, .3, .3, .08), white, 0, 2.5, 1.12);
  const tag = board(512, 256), closed = new Group(); closed.position.set(0, 1.25, 1.2); shop.add(closed);
  add(closed, box(1.3, .62, .07, .06), white); add(closed, new PlaneGeometry(1.2, .6), new MeshBasicMaterial({ map: tag.t, transparent: true }), 0, 0, .045, false);

  // what the shop sells, giant, on the roof
  const roof = new Group(); roof.position.set(0, 4.1, -.2); shop.add(roof); const props = {};
  const prop = (k, f) => { const g = new Group(); f(g); roof.add(g); props[k] = g };
  prop('food', g => {
    add(g, new LatheGeometry([[0, 0], [.42, 0], [.5, .06], [.95, .5], [1.08, .82], [1, .82], [.86, .5], [0, .4]].map(p => new Vector2(...p)), 48), new MeshStandardMaterial({ color: '#fff', roughness: .3, side: DoubleSide }));
    const rice = add(g, new SphereGeometry(.98, 40, 20, 0, 7, 0, Math.PI / 2), mat('#f28a2e'), 0, .74, 0); rice.scale.y = .62;
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * .82; const s = add(g, new SphereGeometry(.055, 10, 8), i % 3 ? mat('#ffd25e') : mat('#3f9b46'), Math.cos(a) * r, .74 + .62 * Math.sqrt(.96 - r * r), Math.sin(a) * r); s.scale.set(1, .7, 1.4) }
    const leg = new Group(); leg.position.set(.1, 1.42, .15); leg.rotation.z = -.9; g.add(leg); const meat = add(leg, new SphereGeometry(.32, 24, 18), mat('#8a3d14', { roughness: .4 })); meat.scale.set(1, 1.3, 1);
    add(leg, new CylinderGeometry(.07, .07, .6, 14), white, 0, .6, 0); add(leg, new SphereGeometry(.1, 14, 10), white, -.06, .9, 0); add(leg, new SphereGeometry(.1, 14, 10), white, .07, .9, 0);
  });
  prop('fashion', g => {
    const wood = mat('#ffcf8f'); add(g, new CylinderGeometry(.72, .72, .16, 40), wood, 0, .1, 0); add(g, new CylinderGeometry(.72, .72, .16, 40), wood, 0, 1.5, 0); add(g, new CylinderGeometry(.42, .42, 1.3, 32), wood, 0, .8, 0);
    for (let i = 0; i < 11; i++) { const t = add(g, new TorusGeometry(.5, .065, 10, 40), mat(i % 2 ? '#ff8d3a' : '#ffa45c'), 0, .24 + i * .112, 0); t.rotation.x = Math.PI / 2 + .04 }
    const n = new Group(); n.position.set(.75, .85, .45); n.rotation.z = -.35; g.add(n); const steel = mat('#eef2ff', { metalness: .5, roughness: .25 });
    add(n, new CylinderGeometry(.045, .045, 1.5, 12), steel); add(n, new ConeGeometry(.045, .3, 12), steel, 0, -.9, 0).rotation.x = Math.PI; const e = add(n, new TorusGeometry(.09, .03, 10, 20), steel, 0, .82, 0); e.scale.y = 1.6;
  });
  prop('beauty', g => {
    const pink = mat('#d6336c', { roughness: .35 }), gold = mat('#ffcb57', { metalness: .45, roughness: .3 });
    add(g, new CylinderGeometry(.34, .34, .7, 32), dark, -.45, .36, 0); add(g, new CylinderGeometry(.28, .28, .34, 32), gold, -.45, .86, 0); add(g, new CylinderGeometry(.22, .22, .5, 32), pink, -.45, 1.2, 0); const tip = add(g, new SphereGeometry(.22, 28, 16), pink, -.45, 1.45, 0); tip.scale.y = 1.25;
    add(g, box(.82, 1, .5, .16), mat('#ffdbe6', { roughness: .25 }), .48, .5, 0); add(g, box(.5, .4, .06, .03), white, .48, .48, .25); add(g, new CylinderGeometry(.13, .13, .16, 24), gold, .48, 1.06, 0); add(g, new SphereGeometry(.22, 28, 20), gold, .48, 1.3, 0);
  });
  prop('repairs', g => {
    const steel = mat('#e8edfa', { metalness: .4, roughness: .3 }), s = new Shape(), n = [[.2, .62], [.2, .18], [-.2, .18], [-.2, .62]], a0 = Math.atan2(.52, .2), R = .56;
    s.absarc(0, 0, R, a0, -Math.PI / 2 + .36, true); s.lineTo(.17, -1.7); s.absarc(0, -1.7, .17, 0, Math.PI, true); s.lineTo(-.2, -.5); s.absarc(0, 0, R, -Math.PI / 2 - .36, -Math.PI - a0, true); s.lineTo(-.2, n[2][1]); s.lineTo(.2, n[1][1]); s.closePath();
    const w = add(g, new ExtrudeGeometry(s, { depth: .2, bevelSize: .05, bevelThickness: .05, bevelSegments: 4, curveSegments: 28 }), steel, .45, 1.55, 0); w.rotation.z = -.5;
    const nut = add(g, new CylinderGeometry(.42, .42, .28, 6), mat('#1d1700'), .75, .42, .35); nut.rotation.x = Math.PI / 2; const hole = add(g, new CylinderGeometry(.2, .2, .3, 24), accent, .75, .42, .355); hole.rotation.x = Math.PI / 2;
  });

  prop('tech', g => {
    const grey = mat('#dfe6f2', { metalness: .35, roughness: .35 });
    add(g, box(2, .1, 1.25, .05), grey, -.2, .3, .15); add(g, box(1.7, .02, .6, .01), dark, -.2, .36, 0);
    const lid = new Group(); lid.position.set(-.2, .34, -.45); lid.rotation.x = -.22; g.add(lid);
    add(lid, box(2, 1.36, .09, .05), grey, 0, .7, 0); add(lid, box(1.82, 1.18, .02, .01), mat('#0b2f3a'), 0, .7, .045);
    [[.95, .95, '#d6f74c'], [1.3, .75, '#ffffff'], [.7, .55, '#4fd1c5']].forEach(([w, y, c]) => add(lid, box(w, .1, .02, .01), mat(c, { emissive: c, emissiveIntensity: .5 }), (w - 1.5) / 2, y, .065, false));
    const h = new Group(); h.position.set(1.12, .86, .25); h.rotation.y = -.5; g.add(h);
    add(h, new TorusGeometry(.46, .07, 14, 40, Math.PI), accent, 0, 0, 0); for (const x of [-.46, .46]) { const c = add(h, new CylinderGeometry(.22, .22, .2, 28), dark, x, -.08, 0); c.rotation.z = Math.PI / 2 }
  });
  prop('property', g => {
    add(g, box(1.7, 1.05, 1.2, .05), white, -.15, .72, 0);
    const top = add(g, new ConeGeometry(1.42, .85, 4), mat('#c4512d'), -.15, 1.64, 0); top.rotation.y = Math.PI / 4; top.scale.z = .8;
    add(g, box(.36, .62, .06, .03), mat('#8a4b24'), -.15, .56, .6); for (const x of [-.68, .38]) add(g, box(.34, .34, .05, .03), mat('#ffd98a', { emissive: '#ffb84d', emissiveIntensity: .5 }), x, .82, .6);
    const k = new Group(); k.position.set(1.12, 1.05, .5); k.rotation.z = .35; g.add(k); const gold2 = mat('#ffc93d', { metalness: .45, roughness: .3 });
    add(k, new TorusGeometry(.22, .075, 14, 32), gold2, 0, .3, 0); add(k, box(.1, .85, .1, .03), gold2, 0, -.32, 0); add(k, box(.26, .09, .09, .02), gold2, .14, -.55, 0); add(k, box(.2, .09, .09, .02), gold2, .11, -.36, 0);
  });
  prop('school', g => {
    [['#e4572e', 1.9, 0], ['#ffe27a', 1.7, .12], ['#2a9d6f', 1.8, -.1]].forEach(([c, w, r], i) => { const b = new Group(); b.position.y = .4 + i * .3; b.rotation.y = r; g.add(b); add(b, box(w, .28, 1.2, .04), mat(c)); add(b, box(w - .1, .2, 1.18, .02), white, .08, 0, .04) });
    const cap = new Group(); cap.position.set(0, 1.3, 0); cap.rotation.set(.12, .5, .08); g.add(cap); const ink = mat('#16233f', { roughness: .5 });
    add(cap, new CylinderGeometry(.5, .46, .34, 32), ink, 0, .06, 0); add(cap, box(1.5, .08, 1.5, .03), ink, 0, .27, 0); add(cap, new SphereGeometry(.07, 14, 10), mat('#ffc93d'), 0, .33, 0);
    const cord = add(cap, new CylinderGeometry(.02, .02, .78, 8), mat('#ffc93d'), .37, .33, .1); cord.rotation.z = Math.PI / 2; add(cap, new CylinderGeometry(.03, .08, .4, 12), mat('#ffc93d'), .77, .1, .1);
  });
  prop('events', g => {
    const icing = mat('#fff3f8', { roughness: .4 });
    add(g, new CylinderGeometry(.85, .85, .5, 44), icing, -.25, .5, 0); add(g, new CylinderGeometry(.55, .55, .45, 40), main, -.25, .97, 0);
    for (let i = 0; i < 16; i++) add(g, new SphereGeometry(.1, 12, 10), main, -.25 + Math.cos(i * Math.PI / 8) * .83, .73, Math.sin(i * Math.PI / 8) * .83); for (let i = 0; i < 12; i++) add(g, new SphereGeometry(.08, 12, 10), icing, -.25 + Math.cos(i * Math.PI / 6) * .52, 1.2, Math.sin(i * Math.PI / 6) * .52);
    for (const x of [-.45, -.25, -.05]) { add(g, new CylinderGeometry(.035, .035, .34, 10), accent, x, 1.36, 0); const f = add(g, new SphereGeometry(.06, 12, 10), new MeshBasicMaterial({ color: '#ffb52e' }), x, 1.6, 0, false); f.scale.y = 1.6 }
    [['#ffe14d', .95, 1.75, .1], ['#4fc3ff', 1.35, 1.35, -.15], ['#ff7ab8', .75, 1.2, -.45]].forEach(([c, x, y, z]) => { const b = add(g, new SphereGeometry(.34, 28, 20), mat(c, { roughness: .25 }), x, y, z); b.scale.y = 1.15; add(g, new CylinderGeometry(.012, .012, y - .4, 6), white, x, y / 2 + .02, z) });
  });

  // phone, bigger than the shop
  const phone = new Group(); phone.position.set(-2.05, 2.72, 1.95); phone.rotation.y = .2; world.add(phone);
  add(phone, box(2.5, 5.1, .32, .15), dark); add(phone, box(.06, .7, .12, .03), dark, 1.27, .8, 0);
  const screen = board(560, 1176);
  add(phone, new PlaneGeometry(2.28, 4.79), new MeshBasicMaterial({ map: screen.t, transparent: true, toneMapped: false }), 0, 0, .168, false);
  const glow = new PointLight('#cfe0ff', 0, 7); glow.position.set(0, -.6, 1.6); phone.add(glow);

  // order cards and coins
  const cards = [0, 1].map(() => { const b = board(640, 208), m = new Mesh(new PlaneGeometry(2.7, .88), new MeshBasicMaterial({ map: b.t, transparent: true, toneMapped: false, depthTest: false })); m.renderOrder = 5; m.visible = false; world.add(m); return { ...b, m, at: -9 } });
  const naira = board(128, 128), gold = mat('#ffc93d', { metalness: .35, roughness: .35 });
  naira.g.fillStyle = '#ffc93d'; naira.g.fillRect(0, 0, 128, 128);
  const face = mat('#ffffff', { map: naira.t, metalness: .2, roughness: .4 }), coinGeo = new CylinderGeometry(.3, .3, .1, 36);
  const coins = Array.from({ length: 8 }, () => { const m = add(world, coinGeo, [gold, face, face], 0, 0, 0); m.visible = false; return { m, at: -9 } });
  const spot = i => [.35 + (i % 4) * .72 - (i > 3 ? 0 : 0), .13 + (i > 3 ? .1 : 0), 2.05];

  // sun and moon
  const sunBall = add(scene, new SphereGeometry(.55, 32, 24), new MeshBasicMaterial({ color: '#ffd84a' }), 0, 0, -4, false), moon = add(scene, new SphereGeometry(.46, 32, 24), new MeshBasicMaterial({ color: '#fff6d6' }), 0, 0, -4, false);
  const stars = Array.from({ length: 22 }, (_, i) => { const m = new Mesh(new SphereGeometry(.03 + (i % 3) * .012, 8, 6), new MeshBasicMaterial({ color: '#fff', transparent: true })); m.position.set(((i * .618) % 1 - .5) * 10, 3.2 + ((i * .755) % 1) * 4.6, -5); scene.add(m); return m });

  let data, night = 0, target = 0, bounce = -9, orders = 0, nextOrder = 0, time = 0, shownNight;
  const rounded = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill() };

  const drawScreen = () => {
    const { g, w, h, t } = screen, d = data; shownNight = target; g.clearRect(0, 0, w, h); g.save(); g.beginPath(); g.roundRect(0, 0, w, h, 54); g.clip();
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = d.c; g.fillRect(0, 0, w, 640);
    g.fillStyle = d.t; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.font = `700 28px ${FONT}`; g.fillText(target ? '11:42 pm' : '2:15 pm', 44, 58); g.textAlign = 'right'; g.fillText('Open', w - 44, 58); g.textAlign = 'left';
    const words = d.name.split(/\s+/), lines = ['']; g.font = `800 66px ${FONT}`;
    for (const word of words) { const l = lines[lines.length - 1]; if (l && g.measureText(l + ' ' + word).width > w - 88) lines.push(word); else lines[lines.length - 1] = l ? l + ' ' + word : word }
    let y = 160; for (const l of lines.slice(0, 3)) { fit(g, l, w - 88, 66); g.fillText(l, 44, y); y += 70 }
    fit(g, d.line, w - 88, 32, 500); g.fillText(d.line, 44, y - 14);
    g.fillStyle = d.a; rounded(g, 44, y + 30, w - 88, 606 - y - 30, 36);
    g.fillStyle = d.ta; g.font = `800 ${Math.min(150, 540 - y)}px ${FONT}`; g.textAlign = 'center'; fit(g, d.big, w - 150, Math.min(120, 500 - y)); g.textBaseline = 'middle'; g.fillText(d.big, w / 2, (y + 30 + 606) / 2 + 4); g.textBaseline = 'alphabetic';
    d.items.forEach(([n, p], i) => { const yy = 716 + i * 102; g.fillStyle = '#0f1424'; g.textAlign = 'left'; fit(g, n, 290, 33, 500); g.fillText(n, 44, yy); g.textAlign = 'right'; g.font = `800 34px ${FONT}`; g.fillText('₦' + p.toLocaleString('en-NG'), w - 44, yy); g.fillStyle = '#e1e5ef'; g.fillRect(44, yy + 34, w - 88, 3) });
    g.fillStyle = '#0f1424'; rounded(g, 44, 1022, w - 88, 104, 30); g.fillStyle = '#fff'; g.textAlign = 'center'; fit(g, d.order, w - 140, 38, 700); g.fillText(d.order, w / 2, 1087); g.restore(); t.needsUpdate = true;
  };
  const drawSign = () => { const { g, w, h, t } = sign; g.clearRect(0, 0, w, h); g.fillStyle = data.ta; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, data.name, w - 60, 132); g.fillText(data.name, w / 2, h / 2 + 8); t.needsUpdate = true };
  { const { g, t } = tag; g.fillStyle = '#c92f22'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 112px ${FONT}`; g.fillText('Closed', 256, 134); t.needsUpdate = true;
    const n = naira.g; n.translate(64, 64); n.rotate(Math.PI / 2); n.fillStyle = '#8a5a00'; n.textAlign = 'center'; n.textBaseline = 'middle'; n.font = `800 78px ${FONT}`; n.fillText('₦', 0, 5); naira.t.needsUpdate = true }

  const order = () => {
    const c = cards[orders % 2], [n, p] = data.items[orders % data.items.length], { g } = c; g.clearRect(0, 0, 640, 208); g.fillStyle = '#fff'; rounded(g, 4, 4, 632, 200, 52);
    g.fillStyle = '#d6f74c'; g.beginPath(); g.arc(96, 104, 52, 0, 7); g.fill(); g.fillStyle = '#0f1424'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 58px ${FONT}`; g.fillText('₦', 96, 108);
    g.textAlign = 'left'; g.font = `800 44px ${FONT}`; g.fillText(data.ping, 176, 74); fit(g, `${n}, ₦${p.toLocaleString('en-NG')}`, 430, 36, 500); g.fillText(`${n}, ₦${p.toLocaleString('en-NG')}`, 176, 136); c.t.needsUpdate = true;
    c.at = time; const i = orders % 8; if (i === 0) coins.forEach(k => k.at = -9); coins[i].at = time + .25; orders++;
  };

  const dayC = new Color('#1747d1'), nightC = new Color('#0b1540'), sky = new Color();
  let yaw = 0, pitch = 0, dragX = 0, vel = 0, px = 0, py = 0;
  const pose = dt => {
    night += clamp(target - night, -dt / 1.6, dt / 1.6); const n = smooth(night);
    onSky('#' + sky.copy(dayC).lerp(nightC, n).getHexString());
    hemi.intensity = lerp(1.7, .75, n); sun.intensity = lerp(2.7, .85, n); sun.color.set('#fff1d6').lerp(new Color('#9db4ff'), n); lamp.intensity = lerp(14, 0, n); glow.intensity = lerp(0, 16, n); accent.emissive.copy(accent.color); accent.emissiveIntensity = n * .5; signFace.emissiveIntensity = n * .6;
    const H = 2.38; ribs.forEach((r, i) => { r.position.y = Math.min(TOP, H - i * RH + (1 - n) * 2.55 - .02); r.visible = r.position.y < TOP });
    closed.scale.setScalar(Math.max(.001, back(clamp((night - .8) / .2)))); closed.rotation.z = Math.sin(time * 1.6) * .04;
    sunBall.position.set(3.4, lerp(6.6, -9, n), -4); sunBall.visible = n < .97; moon.position.set(lerp(6.5, 3.4, n), lerp(-2, 6.7, n), -4); moon.visible = n > .03; moon.scale.setScalar(n || .001);
    stars.forEach((s, i) => s.material.opacity = n * (.55 + .45 * Math.sin(time * 1.5 + i * 2)));
    const b = clamp((time - bounce) / .7), pop = b < 1 ? 1 + Math.sin(b * Math.PI * 3) * .07 * (1 - b) : 1; shop.scale.set(2 - pop, pop, 2 - pop); 
    roof.rotation.y = Math.sin(time * .7) * .45; roof.position.y = 3.72 + Math.abs(Math.sin(time * 1.1)) * .06; const grow = still ? 1 : back(clamp((time - bounce) / .6)); roof.scale.setScalar(Math.max(.001, grow) * 1.02);
    phone.position.y = 2.75 + Math.sin(time * 1.3) * .07; phone.rotation.z = Math.sin(time * .9) * .015;
    cards.forEach((c, i) => { const a = time - c.at, on = a >= 0 && a < 3.4; c.m.visible = on; if (!on) return; const p = back(clamp(a / .45)), q = 1 - smooth(clamp((a - 3) / .4)); c.m.scale.setScalar(Math.max(.001, p * q)); c.m.position.set(lerp(-1.6, -.75, p), lerp(3.6, i ? 1.75 : 2.55, p) + Math.sin(time * 2) * .03, 3); c.m.quaternion.copy(camera.quaternion).premultiply(world.quaternion.clone().invert()) });
    coins.forEach((c, i) => { const a = time - c.at; c.m.visible = c.at > -5 && a >= 0; if (!c.m.visible) return; const k = clamp(a / .95), [x, y, z] = spot(i); c.m.position.set(lerp(-1.2, x, k), lerp(2.6, y, k * k) + Math.sin(k * Math.PI) * 1.5, lerp(2.2, z, k)); c.m.rotation.set((1 - k) * 9, .3 * i * k, 0) });
    if (!drag.on) { dragX += vel * dt; vel *= .93; dragX *= 1 - dt * .5 }
    yaw = lerp(yaw, -.3 + px * .28, .07); pitch = lerp(pitch, .02 + py * .09, .07); world.rotation.set(pitch, yaw + dragX + (still ? 0 : Math.sin(time * .35) * .06), 0);
  };
  const frame = dt => { time += dt;
    if (!still && night > .98 && time > nextOrder) { order(); nextOrder = time + 2.6 } 
    pose(dt); renderer.render(scene, camera) };

  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; const d = Math.max(8.5, 8.7 / camera.aspect) / 2 / Math.tan(14 * Math.PI / 180); camera.position.set(0, 4.6, d); camera.lookAt(.1, 2.62, 0); camera.updateProjectionMatrix(); if (data && !running) frame(0) };

  // drag to turn, but let the page scroll vertically
  const drag = { on: false, x: 0 }; canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', e => { drag.on = true; drag.x = e.clientX; vel = 0; canvas.setPointerCapture(e.pointerId) });
  canvas.addEventListener('pointermove', e => { if (!drag.on) return; const d = (e.clientX - drag.x) * .008; drag.x = e.clientX; dragX = clamp(dragX + d, -1.1, 1.3); vel = clamp(d * 40, -4, 4); if (!running) frame(0) });
  for (const x of ['pointerup', 'pointercancel']) canvas.addEventListener(x, () => drag.on = false);

  let running = false, raf = 0, last = 0;
  let slow = 0, seen = 0;
  const loop = t => { raf = requestAnimationFrame(loop); if (seen++ > 10 && seen < 70 && t - last > 34 && ++slow === 25) { renderer.setPixelRatio(1); size() } // older phones: fewer pixels
    const dt = Math.min(.05, (t - last) / 1000); last = t; frame(dt) };
  return {
    look(x, y) { px = x; py = y },
    set(d) { const first = !data, swap = first || d.kind !== data.kind; data = d; main.color.set(d.c); accent.color.set(d.a); for (const k in props) props[k].visible = k === d.kind; drawScreen(); drawSign(); if (swap) { bounce = still ? -9 : time; orders = 0; coins.forEach(c => c.at = -9); cards.forEach(c => c.at = -9); nextOrder = time + .9 } if (first) size(); if (!running) frame(0) },
    night(on) { target = on ? 1 : 0; drawScreen(); nextOrder = 0; if (!on) cards.forEach(c => c.at = -9); if (still || !running) { night = target; if (on && still) { order(); coins[0].at = time - 2; cards[0].at = time - 1 } frame(0) } },
    run(on) { if (on === running) return; running = on; cancelAnimationFrame(raf); if (on) { last = performance.now(); raf = requestAnimationFrame(loop) } else if (data) { night = target; frame(0) } }, // never pause halfway through closing
    size
  };
}
