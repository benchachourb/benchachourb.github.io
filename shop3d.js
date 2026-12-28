// The shop of the hero, as a small model you can look around and buy from. It takes the place of the flat drawing once that has played,
// starting from the same front view, and is loaded after the page. The flat shop stays wherever this one cannot run well.
import { gsap } from './assets/gsap.js';
import { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Vector2, Vector3, Raycaster, HemisphereLight, DirectionalLight, PointLight, MeshStandardMaterial, MeshBasicMaterial, ShadowMaterial, BoxGeometry, CylinderGeometry, ConeGeometry, SphereGeometry, CapsuleGeometry, PlaneGeometry, ExtrudeGeometry, Shape, Texture, CanvasTexture, SRGBColorSpace, RoundedBoxGeometry } from './assets/three.js';

const WIDE = 8.8, LOW = -1.3, HIGH = 6.15, ANGLE = 0.44, RAISED = 0.2; // what the camera must hold, and where it settles
const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

let renderer, canvas, camera, model, seen = false, sun, sky, lamp;
const scene = new Scene(), ray = new Raycaster(), pointer = new Vector2();
const view = { turn: 0, raise: 0, x: 0, y: 0 }; // the resting angle, and what the visitor adds to it

/** Returns false when the device has no real graphics card for it. */
function prepare() {
  canvas = document.createElement('canvas');
  canvas.className = 'model';
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, failIfMajorPerformanceCaveat: true });
  if (!context) return false;
  renderer = new WebGLRenderer({ canvas, context });
  renderer.shadowMap.enabled = true;
  renderer.setClearColor(0, 0);
  camera = new PerspectiveCamera(26, 1, 1, 60);
  sky = new HemisphereLight('#ffffff', '#cfd8c8', 1.7);
  sun = new DirectionalLight('#fff4e0', 2.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -5.5, right: 5.5, top: 6.5, bottom: -4, near: 1, far: 24 });
  lamp = new PointLight('#ffca7a', 0, 9);
  scene.add(sky, sun, lamp);
  listen();
  return true;
}

const matte = (color, more) => new MeshStandardMaterial({ color, roughness: 0.85, ...more });
function put(parent, geometry, material, [x, y, z] = [0, 0, 0]) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
const box = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, r);

/** One strip of cloth, hung from its back edge: a slope, then a scalloped fall. */
function strip(width, material) {
  const cloth = new Group(), slope = new Group(), length = 1.35, r = width / 2;
  slope.rotation.x = 0.5;
  put(slope, new BoxGeometry(width, 0.04, length), material, [0, 0, length / 2]);
  const edge = new Shape().moveTo(-r, 0.02).lineTo(-r, -0.14).absarc(0, -0.14, r, Math.PI, 0, false).lineTo(r, 0.02);
  put(cloth, new ExtrudeGeometry(edge, { depth: 0.04, bevelEnabled: false, curveSegments: 10 }), material, [0, -Math.sin(0.5) * length, Math.cos(0.5) * length - 0.03]);
  cloth.add(slope);
  return cloth;
}

function scales(gold) {
  const whole = new Group(), beam = new Group();
  put(whole, box(0.9, 0.14, 0.5), gold, [0, 0.07, 0]);
  put(whole, new CylinderGeometry(0.05, 0.07, 1.05, 16), gold, [0, 0.6, 0]);
  beam.position.y = 1.1;
  const bar = put(beam, new CapsuleGeometry(0.045, 1.6, 6, 12), gold);
  bar.rotation.z = Math.PI / 2;
  put(beam, new SphereGeometry(0.1, 16, 12), gold);
  const pans = [-0.8, 0.8].map((x) => {
    const pan = new Group();
    pan.position.x = x;
    for (const side of [-1, 1]) { const string = put(pan, new CylinderGeometry(0.012, 0.012, 0.6, 6), gold, [side * 0.13, -0.29, 0]); string.rotation.z = side * 0.45; }
    put(pan, new SphereGeometry(0.3, 24, 8, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), gold, [0, -0.46, 0]).material.side = 2;
    beam.add(pan);
    return pan;
  });
  whole.add(beam);
  return { whole, beam, pans };
}

const PRODUCTS = [
  function coffee(c) {
    const g = new Group();
    put(g, box(0.52, 0.78, 0.34, 0.07), c.coffee, [0, 0.39, 0]);
    put(g, box(0.4, 0.09, 0.2, 0.03), c.coffee, [0, 0.8, 0]);
    put(g, box(0.4, 0.34, 0.02, 0.008), c.gold, [0, 0.38, 0.172]);
    return g;
  },
  function milk(c) {
    const g = new Group();
    for (const [x, z, turn] of [[-0.22, 0, 0.15], [0.24, 0.05, -0.2]]) {
      const carton = new Group();
      put(carton, box(0.36, 0.58, 0.36, 0.03), c.paper, [0, 0.29, 0]);
      put(carton, box(0.375, 0.2, 0.375, 0.03), c.sky, [0, 0.24, 0]);
      put(carton, new ConeGeometry(0.25, 0.2, 4), c.sky, [0, 0.66, 0]).rotation.y = Math.PI / 4;
      put(carton, box(0.3, 0.1, 0.04, 0.01), c.paper, [0, 0.76, 0]);
      carton.position.set(x, 0, z); carton.rotation.y = turn;
      g.add(carton);
    }
    return g;
  },
  function bread(c) {
    const g = new Group();
    put(g, new CylinderGeometry(0.36, 0.28, 0.46, 24, 1), c.wood, [0, 0.23, 0]);
    for (const [x, z, lean] of [[-0.13, 0.03, 0.16], [0.02, -0.08, -0.03], [0.15, 0.06, -0.2]]) { const loaf = put(g, new CapsuleGeometry(0.1, 0.8, 8, 16), c.crust, [x, 0.66, z]); loaf.rotation.z = lean; }
    return g;
  },
];

/** The receipt, written like the flat one, with what the visitor has bought. */
function receipt(t, lang) {
  const paper = document.createElement('canvas'), pen = paper.getContext('2d'), rtl = lang === 'ar';
  Object.assign(paper, { width: 512, height: 600 });
  const lines = t.receipt.map(([name, price]) => { const [, label, n] = name.match(/^(.*?)(?: × (\d+))?$/), count = Number(n ?? 1); return { label, count, each: Number(price) / count }; });
  const texture = new CanvasTexture(paper);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  function write() {
    pen.fillStyle = '#fffdf8'; pen.fillRect(0, 0, 512, 600);
    pen.fillStyle = '#14211b'; pen.direction = rtl ? 'rtl' : 'ltr';
    const row = (a, b, y, weight) => { pen.font = `${weight} 45px Readex, sans-serif`; pen.textAlign = 'start'; pen.fillText(a, rtl ? 472 : 40, y); pen.textAlign = 'end'; pen.fillText(b, rtl ? 40 : 472, y); };
    lines.forEach((l, i) => row(l.count > 1 ? `${l.label} × ${l.count}` : l.label, String(l.each * l.count), 100 + i * 78, 500));
    pen.fillRect(40, 300, 432, 4);
    row(t.sum[0], t.sum[1].replace(/\d+/, lines.reduce((sum, l) => sum + l.each * l.count, 0)), 372, 600);
    let x = 40;
    [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2].forEach((w) => { pen.fillRect(x, 420, w * 8, 130); x += w * 8 + 8; });
    texture.needsUpdate = true;
  }
  write();
  const geometry = new PlaneGeometry(1.5, 1.76, 1, 16), at = geometry.attributes.position;
  for (let i = 0; i < at.count; i++) at.setZ(i, -0.16 * Math.max(0, (at.getY(i) + 0.88) / 1.76) ** 2); // curls back as it grows
  geometry.computeVertexNormals();
  return { geometry, material: new MeshBasicMaterial({ map: texture, side: 2, toneMapped: false }), add(i) { lines[i].count++; write(); } };
}

/** Everything that depends on the language and the theme. In Arabic the shop is laid out from the right. */
function build(t, lang, picture) {
  const side = lang === 'ar' ? -1 : 1, night = document.documentElement.dataset.theme === 'dark', root = new Group();
  const c = {
    wall: matte(night ? '#cfc8b4' : '#fbf4e4'), green: matte(token('--cloth')), paper: matte('#ffffff'), gold: matte('#ffc857', { roughness: 0.4, metalness: 0.15 }), wood: matte('#c89a63'),
    coffee: matte('#6b4128'), crust: matte('#dc9a4a'), sky: matte('#6fa8d6'), leaf: matte('#3f8f5f'), clay: matte('#d9805c'), stone: matte(night ? '#2a3a32' : '#ffffff'), glass: matte(night ? '#ffd58a' : '#bfe0ea', { emissive: night ? '#ffb84d' : '#000000', emissiveIntensity: 0.55, roughness: 0.2 }),
  };
  put(root, box(7.3, 0.28, 4.3, 0.12), c.stone, [0, -0.14, 0.45]);
  const ground = put(root, new PlaneGeometry(18, 14), new ShadowMaterial({ opacity: night ? 0.35 : 0.12 }), [0, -0.29, 0]);
  ground.rotation.x = -Math.PI / 2; ground.castShadow = false;
  put(root, box(6.5, 4.5, 1.7, 0.08), c.wall, [0, 2.25, -0.6]);
  put(root, box(6.75, 0.2, 1.95, 0.08), c.green, [0, 4.55, -0.6]);

  // The window shows the app itself.
  const map = new Texture(picture);
  map.colorSpace = SRGBColorSpace; map.anisotropy = renderer.capabilities.getMaxAnisotropy();
  picture.decode().then(() => { map.needsUpdate = true; }, () => {});
  put(root, box(4.66, 3, 0.12), c.green, [-0.75 * side, 1.98, 0.27]);
  const screen = put(root, new PlaneGeometry(4.42, 2.7625), new MeshBasicMaterial({ map, toneMapped: false }), [-0.75 * side, 1.98, 0.335]);
  screen.castShadow = false;
  put(root, box(1.15, 2.75, 0.12), c.green, [2.35 * side, 1.38, 0.27]);
  put(root, box(0.85, 1.5, 0.06, 0.03), c.glass, [2.35 * side, 1.85, 0.32]).castShadow = false;

  const strips = Array.from({ length: 13 }, (_, i) => {
    const cloth = strip(6.5 / 13, i % 2 ? c.paper : c.green);
    cloth.position.set((i - 6) * 0.5, 4.42, 0.24);
    cloth.userData = { act: 'cloth', i };
    root.add(cloth);
    return cloth;
  });
  const balance = scales(c.gold.clone());
  balance.whole.position.set(-0.75 * side, 4.65, -0.5);
  root.add(balance.whole);

  // The counter, the printer and its receipt.
  const till = new Group(), slip = receipt(t, lang);
  till.position.set(2.45 * side, 0, 1.55);
  put(till, box(1.95, 0.95, 0.8), c.wood, [0, 0.475, 0]);
  put(till, box(2.1, 0.1, 0.95, 0.04), c.paper, [0, 1, 0]);
  put(till, box(1.72, 0.32, 0.56, 0.08), c.green, [0, 1.2, 0]);
  const paper = put(till, slip.geometry, slip.material, [0, 2.2, 0.12]);
  root.add(till);

  const goods = PRODUCTS.map((make, i) => {
    const stand = new Group(), item = make(c);
    stand.position.set([-2.55, -1.35, -0.1][i] * side, 0, 1.6);
    put(stand, box(1, 0.34, 0.8, 0.04), c.wood, [0, 0.17, 0]);
    item.position.y = 0.34;
    item.userData = { act: 'sell', i };
    stand.add(item);
    root.add(stand);
    return { stand, item };
  });
  const plant = new Group();
  plant.position.set(-3.2 * side, 0, 0.75);
  put(plant, new CylinderGeometry(0.24, 0.18, 0.4, 20), c.clay, [0, 0.2, 0]);
  [[0, 0.75, 0, 0.32], [0.14, 1.05, 0.05, 0.24], [-0.12, 1.12, -0.06, 0.2]].forEach(([x, y, z, r]) => put(plant, new SphereGeometry(r, 18, 14), c.leaf, [x, y, z]));
  root.add(plant);

  sky.intensity = night ? 1.2 : 1.75; sun.intensity = night ? 1 : 2.1; sun.color.set(night ? '#a9c4ff' : '#fff4e0');
  sun.position.set(-4.5 * side, 8.5, 8);
  lamp.intensity = night ? 16 : 0; lamp.position.set(0.9 * side, 1.9, 3.4);
  screen.userData = { act: 'open' };
  return { root, side, strips, balance, till, paper, slip, goods, plant, tilt: { value: 0 }, targets: [screen, ...strips, ...goods.map((g) => g.item)] };
}

function discard(root) {
  root.traverse((node) => { node.geometry?.dispose(); node.material?.map?.dispose(); node.material?.dispose(); });
  root.removeFromParent();
}

/** The camera goes round the shop at the distance that fits the frame. */
function frame(time) {
  const half = Math.tan((camera.fov * Math.PI) / 360), away = Math.max((HIGH - LOW) / 2 / half, WIDE / 2 / (half * camera.aspect)) + 1.2;
  const turn = view.turn + view.x, raise = view.raise + view.y, middle = (HIGH + LOW) / 2;
  camera.position.set(Math.sin(turn) * Math.cos(raise) * away, middle + Math.sin(raise) * away, Math.cos(turn) * Math.cos(raise) * away);
  camera.lookAt(0, middle, 0);
  model.strips.forEach((cloth, i) => { cloth.rotation.x = Math.sin(time * 1.3 + i * 0.45) * 0.018 + (cloth.userData.push ?? 0); }); // a light breeze
  const { beam, pans } = model.balance;
  beam.rotation.z = Math.sin(time * 0.9) * 0.05 + model.tilt.value;
  for (const pan of pans) pan.rotation.z = -beam.rotation.z;
  renderer.render(scene, camera);
}

function under(event) {
  const area = canvas.getBoundingClientRect();
  pointer.set(((event.clientX - area.x) / area.width) * 2 - 1, 1 - ((event.clientY - area.y) / area.height) * 2);
  ray.setFromCamera(pointer, camera);
  let node = ray.intersectObjects(model.targets, true)[0]?.object;
  while (node && !node.userData.act) node = node.parent;
  return node;
}

function push(i) {
  [[0, 0.2], [1, 0.1], [-1, 0.1]].forEach(([step, amount]) => {
    const data = model.strips[i + step]?.userData;
    if (data) gsap.timeline().to(data, { push: -amount, duration: 0.15, ease: 'power2.out', overwrite: true }).to(data, { push: 0, duration: 1, ease: 'elastic.out(1, 0.35)' });
  });
}

/** A product hops to the counter, the scales tip, and the receipt is printed again with it. */
function sell(item) {
  const { till, paper, slip, tilt, side } = model, now = model, copy = item.clone(), { i } = item.userData;
  const from = item.getWorldPosition(new Vector3()), to = new Vector3(till.position.x - 0.35 * side, 1.35, till.position.z + 0.25), way = { p: 0 };
  scene.add(copy);
  gsap.fromTo(item.scale, { x: 0.6, y: 0.6, z: 0.6 }, { x: 1, y: 1, z: 1, duration: 0.5, delay: 0.15, ease: 'back.out(2)', overwrite: true });
  gsap.timeline()
    .to(way, { p: 1, duration: 0.65, ease: 'power1.inOut', onUpdate() { copy.position.lerpVectors(from, to, way.p); copy.position.y += Math.sin(way.p * Math.PI) * 1.3; copy.rotation.y = way.p * Math.PI * 2 * side; copy.scale.setScalar(1 - way.p ** 3 * 0.75); }, onComplete() { copy.removeFromParent(); if (now === model) slip.add(i); } })
    .to(tilt, { value: 0.22 * side, duration: 0.2, ease: 'power2.out' }, 0.55).to(tilt, { value: 0, duration: 1.4, ease: 'elastic.out(1, 0.3)' })
    .fromTo(paper.position, { y: 1.75 }, { y: 2.2, duration: 0.5, ease: 'steps(5)', overwrite: true }, 0.66);
}

function listen() {
  let start = null, over = null;
  const look = (x, y) => gsap.to(view, { x, y, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });
  addEventListener('pointermove', (event) => { if (seen && canvas && event.pointerType === 'mouse') look((event.clientX / innerWidth - 0.5) * -0.5, (event.clientY / innerHeight - 0.5) * 0.16); }, { passive: true });
  canvas.addEventListener('pointerdown', (event) => { start = { x: event.clientX, y: event.clientY, turn: view.x }; });
  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') { if (start) look(Math.max(-0.6, Math.min(0.6, start.turn - (event.clientX - start.x) * 0.006)), 0); return; }
    const node = under(event);
    canvas.style.cursor = node && node.userData.act !== 'cloth' ? 'pointer' : '';
    if (node === over) return;
    over = node;
    if (node?.userData.act === 'cloth') push(node.userData.i);
    if (node?.userData.act === 'sell') gsap.fromTo(node.position, { y: 0.34 }, { y: 0.5, duration: 0.18, ease: 'power2.out', yoyo: true, repeat: 1, overwrite: true });
  });
  canvas.addEventListener('pointercancel', () => { start = null; });
  canvas.addEventListener('click', (event) => {
    const moved = start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8, node = under(event);
    start = null;
    if (moved || !node) return;
    if (node.userData.act === 'sell') sell(node);
    if (node.userData.act === 'cloth') push(node.userData.i);
    if (node.userData.act === 'open') { canvas.style.viewTransitionName = 'shot'; location.href = canvas.parentElement.querySelector('.frame').href; }
  });
  addEventListener('pageshow', () => { if (canvas) canvas.style.viewTransitionName = ''; });
  canvas.addEventListener('webglcontextlost', leave);
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; }).observe(canvas);
}

// Slow devices get fewer pixels, then no shadows. Where it still crawls, the flat shop comes back.
let last = 0, slow = 0, eased = 0, crawl = 0;
function leave() {
  gsap.ticker.remove(tick);
  canvas?.parentElement?.classList.remove('deep');
  canvas?.remove();
  canvas = null;
}
function tick(time) {
  if (!seen || !canvas) { last = 0; return; }
  const took = last ? time - last : 0;
  last = time;
  slow = took > 0.03 ? slow + 1 : Math.max(0, slow - 1);
  if (slow > 40 && eased < 2) { slow = 0; if (eased++) sun.castShadow = false; else { renderer.setPixelRatio(1); fit(); } }
  if (eased === 2 && took > 0.1 && ++crawl > 30) { leave(); return; }
  frame(time);
}

function fit() {
  const figure = canvas?.parentElement;
  if (!figure) return;
  const width = figure.clientWidth, height = figure.querySelector('figcaption b').offsetTop - 4;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

let watcher;
/** Puts the model in the figure. The first time it opens from the front view; after a change of language or theme it is simply there. */
export async function show(figure, t, lang) {
  if (canvas === null || (!renderer && !prepare())) return; // null: the graphics card gave up
  const first = !model;
  if (first) renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  if (first) await document.fonts.load('600 45px Readex', t.receipt.flat().join('') + t.sum.join('')).catch(() => {});
  if (!figure.isConnected) return;
  const old = model;
  model = build(t, lang, figure.querySelector('.frame img'));
  scene.add(model.root);
  if (old) discard(old.root);
  figure.append(canvas);
  figure.classList.add('deep');
  watcher?.disconnect();
  watcher = new ResizeObserver(() => { fit(); frame(gsap.ticker.time); });
  watcher.observe(figure);
  view.turn = -ANGLE * model.side; view.raise = RAISED;
  if (first) {
    const { goods, till, plant, paper, balance } = model, props = [balance.whole, plant, ...goods.map((g) => g.stand), till];
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from(canvas, { opacity: 0, duration: 0.5 }, 0)
      .from(view, { turn: 0, raise: 0, duration: 1.8, ease: 'power3.inOut' }, 0.1)
      .from(props.map((prop) => prop.scale), { x: 0.001, y: 0.001, z: 0.001, duration: 0.6, ease: 'back.out(1.6)', stagger: 0.08 }, 0.5)
      .from(paper.position, { y: 0.5, duration: 1, ease: 'steps(9)' }, 1.4);
    gsap.ticker.add(tick);
  }
  fit();
  frame(gsap.ticker.time);
}
