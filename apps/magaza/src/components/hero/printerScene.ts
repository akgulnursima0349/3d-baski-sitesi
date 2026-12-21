/**
 * Atölyedeki iki nozullu yazıcının koddan üretilmiş, stilize 3B modeli ve baskı animasyonu.
 * Ölçüler gerçek makineye göre (1 birim = 100 mm): 392 x 478 x 406 mm gövde, üstte 4 makaralı AMS.
 * Dışarıdan görsel ya da model dosyası kullanılmaz.
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export interface PrintProgress { layer: number; total: number; pct: number; phase: Phase }
type Phase = "start" | "print" | "done" | "reset";
export interface HeroOptions { reducedMotion?: boolean; onProgress?: (p: PrintProgress) => void }
interface Layer { mesh: THREE.Mesh; r: number; rot: number }

const W = 3.92, H = 4.78, D = 4.06;
const STILE = 0.2, BAND = 0.66, RAIL = 0.14, T = 0.07, FRONT = 0.06;
const GANTRY_Y = 3.98;
const TIP_DROP = 0.63;
const TIP_Y = GANTRY_Y - TIP_DROP;
const LAYERS = 56, LAYER_H = 0.025, BAND_LAYERS = 14;
const LAYER_TIME = 0.42, START_TIME = 0.9, HOLD_TIME = 3.2, FADE_TIME = 0.7, RESET_TIME = 1.6;
const PRINT_TIME = LAYERS * LAYER_TIME;
const CYCLE = START_TIME + PRINT_TIME + HOLD_TIME + FADE_TIME + RESET_TIME;
const BED_Z = -0.08;
const PALETTES: readonly (readonly [string, string])[] = [
  ["#ee6a1c", "#f2efe7"],
  ["#1d9c86", "#f2efe7"],
  ["#2f6fdb", "#f6c544"]
];

export function buildPrinter() {
  const group = new THREE.Group();
  group.name = "printer";

  const M = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.2, ...o });
  const mat = {
    body: M("#2c3035", { roughness: 0.58, metalness: 0.45 }),
    bodyDark: M("#1c1f23", { roughness: 0.7, metalness: 0.3 }),
    inner: M("#3a3f45", { roughness: 0.85, metalness: 0.15 }),
    floor: M("#24272b", { roughness: 0.9, metalness: 0.1 }),
    glass: M("#c9d6de", { roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.14, depthWrite: false }),
    glassTop: M("#aebbc4", { roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.2, depthWrite: false }),
    frit: M("#101215", { roughness: 0.3, metalness: 0.1, transparent: true, opacity: 0.92 }),
    smoke: M("#1b1f24", { roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.42, depthWrite: false }),
    steel: M("#a7aeb5", { roughness: 0.28, metalness: 0.9 }),
    alu: M("#b9bec4", { roughness: 0.38, metalness: 0.85 }),
    headBody: M("#34383d", { roughness: 0.55, metalness: 0.35 }),
    headCover: M("#d5d8dc", { roughness: 0.42, metalness: 0.25 }),
    sock: M("#202224", { roughness: 0.9, metalness: 0 }),
    brass: M("#c7a058", { roughness: 0.3, metalness: 0.95 }),
    caution: M("#f29a2e", { roughness: 0.5, metalness: 0 }),
    plate: M("#b79a66", { roughness: 0.78, metalness: 0.45 }),
    heatbed: M("#2a2d31", { roughness: 0.6, metalness: 0.4 }),
    led: new THREE.MeshBasicMaterial({ color: "#fff8ea", toneMapped: false }),
    ledDot: new THREE.MeshBasicMaterial({ color: "#7ee0b0", toneMapped: false }),
    tube: M("#eef1f3", { roughness: 0.35, metalness: 0, transparent: true, opacity: 0.85 }),
    hot: new THREE.MeshBasicMaterial({ color: "#ffb347", toneMapped: false }),
    spoolFlange: M("#30343a", { roughness: 0.3, metalness: 0.1, transparent: true, opacity: 0.88 }),
    hub: M("#1f2226", { roughness: 0.6, metalness: 0.2 })
  };

  const add = (geo: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0, parent: THREE.Object3D = group) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

  // Dikey kenarları yuvarlatılmış kutu (alt yüzü y=0'da, x/z'de ortalı).
  const roundRect = (w: number, d: number, r: number) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -d / 2);
    s.lineTo(w / 2 - r, -d / 2);
    s.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
    s.lineTo(w / 2, d / 2 - r);
    s.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
    s.lineTo(-w / 2 + r, d / 2);
    s.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
    s.lineTo(-w / 2, -d / 2 + r);
    s.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
    return s;
  };
  const rbox = (w: number, h: number, d: number, r: number, bevel = 0) => {
    const g = new THREE.ExtrudeGeometry(roundRect(w - bevel * 2, d - bevel * 2, Math.max(0.001, r - bevel)), {
      depth: h - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 6
    });
    g.rotateX(-Math.PI / 2);
    g.translate(0, bevel, 0);
    return g;
  };
  // Önden bakan yuvarlak köşeli plaka (x/y'de ortalı, z kalınlık).
  const rplate = (w: number, h: number, d: number, r: number) => {
    const s = roundRect(w, h, r);
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 6 });
    g.translate(0, 0, -d / 2);
    return g;
  };

  /* ---------- gövde ---------- */
  const R = 0.16;
  const shell = new THREE.Shape();
  // y ekseni dünyada -z: negatif y ön taraf.
  const fz = -D / 2;
  shell.moveTo(-W / 2 + STILE, fz);
  shell.lineTo(-W / 2 + R, fz);
  shell.quadraticCurveTo(-W / 2, fz, -W / 2, fz + R);
  shell.lineTo(-W / 2, D / 2 - R);
  shell.quadraticCurveTo(-W / 2, D / 2, -W / 2 + R, D / 2);
  shell.lineTo(W / 2 - R, D / 2);
  shell.quadraticCurveTo(W / 2, D / 2, W / 2, D / 2 - R);
  shell.lineTo(W / 2, fz + R);
  shell.quadraticCurveTo(W / 2, fz, W / 2 - R, fz);
  shell.lineTo(W / 2 - STILE, fz);
  shell.lineTo(W / 2 - STILE, fz + FRONT);
  shell.lineTo(W / 2 - T, fz + FRONT);
  shell.lineTo(W / 2 - T, D / 2 - T);
  shell.lineTo(-W / 2 + T, D / 2 - T);
  shell.lineTo(-W / 2 + T, fz + FRONT);
  shell.lineTo(-W / 2 + STILE, fz + FRONT);
  shell.closePath();
  const shellGeo = new THREE.ExtrudeGeometry(shell, { depth: H, bevelEnabled: false, curveSegments: 8 });
  shellGeo.rotateX(-Math.PI / 2);
  add(shellGeo, mat.body);

  // Ön üst şerit (ekran burada), alt ray ve iç taban.
  add(box(W - STILE * 2 + 0.002, BAND, FRONT), mat.body, 0, H - BAND / 2, D / 2 - FRONT / 2);
  add(box(W - STILE * 2 + 0.002, RAIL, FRONT), mat.body, 0, RAIL / 2, D / 2 - FRONT / 2);
  const baseH = 0.56;
  add(box(W - T * 2, baseH, D - T * 2 - FRONT), mat.bodyDark, 0, baseH / 2, -FRONT / 2 + 0.001);
  add(box(W - T * 2, 0.02, D - T * 2 - FRONT), mat.floor, 0, baseH + 0.01, -FRONT / 2);
  // Üst çerçeve ve cam kapak.
  const rimOuter = roundRect(W, D, R);
  const rimHole = new THREE.Path();
  const ih = 0.22;
  rimHole.moveTo(-W / 2 + ih, -D / 2 + ih);
  rimHole.lineTo(-W / 2 + ih, D / 2 - ih);
  rimHole.lineTo(W / 2 - ih, D / 2 - ih);
  rimHole.lineTo(W / 2 - ih, -D / 2 + ih);
  rimHole.closePath();
  rimOuter.holes.push(rimHole);
  const rimGeo = new THREE.ExtrudeGeometry(rimOuter, { depth: 0.05, bevelEnabled: false, curveSegments: 8 });
  rimGeo.rotateX(-Math.PI / 2);
  add(rimGeo, mat.body, 0, H, 0);
  add(box(W - ih * 2 + 0.02, 0.02, D - ih * 2 + 0.02), mat.glassTop, 0, H + 0.03, 0).castShadow = false;

  // Ön cam kapak, kenar baskısı ve tutamak.
  const doorW = W - STILE * 2 + 0.03, doorH = H - BAND - RAIL + 0.02;
  const doorY = RAIL + doorH / 2 - 0.01, doorZ = D / 2 + 0.012;
  const door = add(box(doorW, doorH, 0.022), mat.glass, 0, doorY, doorZ);
  door.castShadow = false;
  door.renderOrder = 2;
  const fw = 0.07;
  add(box(doorW, fw, 0.004), mat.frit, 0, doorY + doorH / 2 - fw / 2, doorZ + 0.013);
  add(box(doorW, fw, 0.004), mat.frit, 0, doorY - doorH / 2 + fw / 2, doorZ + 0.013);
  add(box(fw, doorH, 0.004), mat.frit, -doorW / 2 + fw / 2, doorY, doorZ + 0.013);
  add(box(fw, doorH, 0.004), mat.frit, doorW / 2 - fw / 2, doorY, doorZ + 0.013);
  add(rplate(0.07, 1.05, 0.05, 0.03), mat.bodyDark, doorW / 2 - 0.16, doorY + 0.1, doorZ + 0.04);
  // Menteşe pimleri.
  add(box(0.05, 0.14, 0.04), mat.bodyDark, -doorW / 2 + 0.05, doorY + doorH / 2 - 0.35, doorZ + 0.03);
  add(box(0.05, 0.14, 0.04), mat.bodyDark, -doorW / 2 + 0.05, doorY - doorH / 2 + 0.35, doorZ + 0.03);

  // Yan havalandırma yarıkları.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      add(box(0.006, 0.035, 1.5), mat.bodyDark, side * (W / 2 + 0.002), 0.62 + i * 0.085, -0.55);
    }
  }
  // Ayaklar.
  for (const [x, z] of [[-1.6, 1.6], [1.6, 1.6], [-1.6, -1.6], [1.6, -1.6]]) {
    add(new THREE.CylinderGeometry(0.13, 0.15, 0.06, 16), mat.bodyDark, x, -0.03, z);
  }

  /* ---------- dokunmatik ekran ---------- */
  const screenGroup = new THREE.Group();
  screenGroup.position.set(-W / 2 + 0.98, H - 0.34, D / 2 + 0.035);
  screenGroup.rotation.x = -0.16;
  group.add(screenGroup);
  add(rplate(1.2, 0.72, 0.08, 0.07), mat.bodyDark, 0, 0, 0, screenGroup);
  let screenCanvas: HTMLCanvasElement | null = null, screenTex: THREE.CanvasTexture | null = null;
  const screenMat = new THREE.MeshBasicMaterial({ color: "#0e1418", toneMapped: false });
  if (typeof document !== "undefined") {
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d");
    if (ctx) {
      c.width = 512; c.height = 288;
      screenCanvas = c;
      screenTex = new THREE.CanvasTexture(c);
      screenTex.colorSpace = THREE.SRGBColorSpace;
      screenMat.map = screenTex;
      screenMat.color.set("#ffffff");
    }
  }
  add(new THREE.PlaneGeometry(1.08, 0.61), screenMat, 0, 0, 0.042, screenGroup).castShadow = false;
  // Sağ üstte durum ışığı.
  add(new THREE.CylinderGeometry(0.025, 0.025, 0.01, 12).rotateX(Math.PI / 2), mat.ledDot, W / 2 - 0.45, H - 0.33, D / 2 + 0.006);

  /* ---------- iç hazne ---------- */
  // Hazne aydınlatması.
  add(box(W - 0.5, 0.03, 0.05), mat.led, 0, H - BAND - 0.08, D / 2 - 0.16).castShadow = false;
  // Z milleri.
  for (const x of [-1.42, 1.42]) {
    add(new THREE.CylinderGeometry(0.04, 0.04, 3.55, 12), mat.steel, x, baseH + 1.78, -1.6);
    add(new THREE.CylinderGeometry(0.025, 0.025, 3.55, 10), mat.steel, x * 0.55, baseH + 1.78, -1.72);
  }
  // Hareket sistemi: iki Y rayı.
  for (const x of [-1.66, 1.66]) {
    add(box(0.08, 0.1, D - 0.6), mat.alu, x, GANTRY_Y, -0.1);
  }

  // Tabla grubu (yalnız y ekseninde hareket eder).
  const bed = new THREE.Group();
  group.add(bed);
  add(box(2.78, 0.08, 2.78), mat.heatbed, 0, -0.06, BED_Z, bed);
  const plate = add(box(2.62, 0.02, 2.62), mat.plate, 0, -0.01, BED_Z, bed);
  plate.receiveShadow = true;
  add(box(3.0, 0.12, 0.26), mat.heatbed, 0, -0.1, -1.55, bed);
  for (const x of [-1.42, 1.42]) add(new THREE.CylinderGeometry(0.1, 0.1, 0.16, 16), mat.alu, x, -0.1, -1.6, bed);

  // X kirişi ve kafa.
  const beam = new THREE.Group();
  beam.position.y = GANTRY_Y;
  group.add(beam);
  add(box(3.2, 0.09, 0.12), mat.alu, 0, 0, 0, beam);
  for (const x of [-1.66, 1.66]) add(box(0.2, 0.16, 0.26), mat.headBody, x, 0, 0, beam);

  const head = new THREE.Group();
  beam.add(head);
  add(rbox(0.52, 0.6, 0.42, 0.06), mat.headBody, 0, -0.38, 0.04, head);
  const cover = add(rplate(0.48, 0.44, 0.05, 0.06), mat.headCover, 0, -0.1, 0.27, head);
  cover.name = "cover";
  add(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 32).rotateX(Math.PI / 2), mat.alu, 0, -0.08, 0.3, head);
  add(new THREE.CylinderGeometry(0.085, 0.085, 0.024, 32).rotateX(Math.PI / 2), mat.headBody, 0, -0.08, 0.305, head);
  add(box(0.14, 0.18, 0.2), mat.headBody, 0.33, -0.2, 0.06, head);
  add(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 16).rotateX(Math.PI / 2), mat.bodyDark, 0.33, -0.2, 0.17, head);

  const hotends: THREE.Group[] = [];
  for (const x of [-0.1, 0.1]) {
    const he = new THREE.Group();
    he.position.set(x, 0, 0.08);
    head.add(he);
    for (let k = 0; k < 4; k++) add(box(0.14, 0.014, 0.15), mat.alu, 0, -0.4 - k * 0.026, 0, he);
    add(rbox(0.15, 0.1, 0.16, 0.03), mat.sock, 0, -0.56, 0, he);
    add(box(0.07, 0.014, 0.004), mat.caution, 0, -0.5, 0.082, he);
    const nz = add(new THREE.ConeGeometry(0.032, 0.07, 16).rotateX(Math.PI), mat.brass, 0, -0.595, 0, he);
    nz.castShadow = false;
    hotends.push(he);
  }
  const bead = add(new THREE.SphereGeometry(0.022, 12, 10), mat.hot, 0, -TIP_DROP, 0.08, head);
  bead.castShadow = false;

  /* ---------- arka modüller ve yan makara ---------- */
  add(rbox(1.5, 0.95, 0.24, 0.06), mat.bodyDark, 0, 1.1, -D / 2 - 0.12);
  add(rbox(0.5, 0.42, 0.22, 0.05), mat.bodyDark, 1.05, 3.55, -D / 2 - 0.11);
  add(rbox(0.36, 0.3, 0.2, 0.05), mat.bodyDark, -0.95, 3.7, -D / 2 - 0.1);

  const spool = (color: string, r = 0.98, w = 0.62) => {
    const g = new THREE.Group();
    const fil = M(color, { roughness: 0.5, metalness: 0.05 });
    for (const s of [-1, 1]) add(new THREE.CylinderGeometry(r, r, 0.03, 48), mat.spoolFlange, 0, s * (w / 2), 0, g).castShadow = false;
    add(new THREE.CylinderGeometry(r * 0.84, r * 0.84, w - 0.04, 48), fil, 0, 0, 0, g);
    add(new THREE.CylinderGeometry(r * 0.3, r * 0.3, w + 0.02, 24), mat.hub, 0, 0, 0, g);
    g.rotation.z = Math.PI / 2;
    return g;
  };
  const sideSpool = spool("#d9d6cf");
  sideSpool.position.set(W / 2 + 0.36, 2.95, -0.65);
  group.add(sideSpool);
  add(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 12).rotateZ(Math.PI / 2), mat.bodyDark, W / 2 + 0.17, 2.95, -0.65);

  /* ---------- üstte AMS ---------- */
  const ams = new THREE.Group();
  ams.position.set(0, H + 0.05, -0.2);
  group.add(ams);
  const amsW = 3.72, amsD = 2.86;
  add(rbox(amsW, 0.48, amsD, 0.14), mat.body, 0, 0, 0, ams);
  add(box(amsW - 0.5, 0.06, 0.02), mat.bodyDark, 0, 0.3, amsD / 2 + 0.001, ams);
  const spoolColors = ["#ee6a1c", "#f2efe7", "#1d9c86", "#3b4047"];
  const amsSpools: THREE.Group[] = [];
  spoolColors.forEach((c, i) => {
    const s = spool(c, 0.9, 0.62);
    s.position.set(-1.29 + i * 0.86, 1.32, -0.05);
    ams.add(s);
    amsSpools.push(s);
    add(new THREE.CylinderGeometry(0.03, 0.03, 0.01, 12).rotateX(Math.PI / 2), mat.ledDot, -1.29 + i * 0.86, 0.3, amsD / 2 + 0.012, ams);
  });
  const lid = add(rbox(amsW, 1.86, amsD, 0.14), mat.smoke, 0, 0.48, 0, ams);
  lid.castShadow = false;
  lid.renderOrder = 3;
  add(rbox(amsW + 0.01, 0.07, amsD + 0.01, 0.15), mat.bodyDark, 0, 2.3, 0, ams);

  // AMS'ten arkaya PTFE borular.
  for (let i = 0; i < 4; i++) {
    const x = -0.45 + i * 0.3;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, H + 0.5, -0.2 - amsD / 2 + 0.05),
      new THREE.Vector3(x * 1.2, H + 0.35, -D / 2 - 0.35),
      new THREE.Vector3(0.6 + i * 0.12, 3.9, -D / 2 - 0.18)
    ]);
    add(new THREE.TubeGeometry(curve, 24, 0.022, 6, false), mat.tube).castShadow = false;
  }

  /* ---------- baskı: iki renkli bükümlü altıgen saksı ---------- */
  const [firstA, firstB] = PALETTES[0]!;
  const printMats = [M(firstA, { roughness: 0.55, metalness: 0.02 }), M(firstB, { roughness: 0.55, metalness: 0.02 })] as const;
  const profile = (h: number) => 0.34 + 0.16 * Math.sin(Math.PI * Math.min(h * 1.08, 1)) + 0.07 * h;
  const twist = (h: number) => h * 1.15;
  const hexShape = (r: number) => {
    const s = new THREE.Shape();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (k === 0) s.moveTo(px, py); else s.lineTo(px, py);
    }
    s.closePath();
    return s;
  };
  const layers: Layer[] = [];
  const printGroup = new THREE.Group();
  printGroup.position.set(0, 0, BED_Z);
  bed.add(printGroup);
  for (let i = 0; i < LAYERS; i++) {
    const h = i / (LAYERS - 1);
    const r = profile(h);
    const s = hexShape(r);
    if (i >= 3) {
      const hole = new THREE.Path();
      const ri = r - 0.075;
      for (let k = 5; k >= 0; k--) {
        const a = (k / 6) * Math.PI * 2;
        if (k === 5) hole.moveTo(Math.cos(a) * ri, Math.sin(a) * ri); else hole.lineTo(Math.cos(a) * ri, Math.sin(a) * ri);
      }
      hole.closePath();
      s.holes.push(hole);
    }
    const g = new THREE.ExtrudeGeometry(s, {
      depth: LAYER_H * 0.7, bevelEnabled: true, bevelThickness: LAYER_H * 0.15, bevelSize: 0.011, bevelOffset: -0.011, bevelSegments: 2, curveSegments: 1
    });
    g.rotateX(-Math.PI / 2);
    const m = add(g, printMats[Math.floor(i / BAND_LAYERS) % 2]!, 0, i * LAYER_H + LAYER_H * 0.15, 0, printGroup);
    m.rotation.y = twist(h);
    m.visible = false;
    layers.push({ mesh: m, r, rot: twist(h) });
  }

  /* ---------- canlı PTFE: kafadan arkaya ---------- */
  let headTube: THREE.Mesh | null = null;
  const tubeCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]);
  const rebuildHeadTube = () => {
    const hp = new THREE.Vector3(head.position.x - 0.1, GANTRY_Y + 0.02, beam.position.z + 0.02);
    const [p0, p1, p2] = tubeCurve.points as [THREE.Vector3, THREE.Vector3, THREE.Vector3];
    p0.copy(hp);
    p1.set(hp.x * 0.5, H - 0.25, (hp.z - D / 2) * 0.5);
    p2.set(0.2, H - 0.3, -D / 2 + 0.12);
    const g = new THREE.TubeGeometry(tubeCurve, 20, 0.022, 6, false);
    if (headTube) { headTube.geometry.dispose(); headTube.geometry = g; }
    else { headTube = add(g, mat.tube); headTube.castShadow = false; }
  };

  /* ---------- ekran çizimi ---------- */
  let lastScreenKey = "";
  const drawScreen = (layer: number, pct: number, phase: Phase, colors: readonly string[]) => {
    if (!screenCanvas) return;
    const key = `${layer}|${phase}|${colors[0]}`;
    if (key === lastScreenKey) return;
    lastScreenKey = key;
    const c = screenCanvas.getContext("2d");
    if (!c) return;
    c.fillStyle = "#0d1317"; c.fillRect(0, 0, 512, 288);
    c.fillStyle = "#17212a"; c.fillRect(0, 0, 512, 40);
    c.fillStyle = "#cfe3ee"; c.font = "600 20px sans-serif"; c.fillText("Baskı", 18, 27);
    c.fillStyle = "#7ee0b0"; c.beginPath(); c.arc(492, 20, 6, 0, Math.PI * 2); c.fill();
    // ilerleme halkası
    c.lineWidth = 14; c.strokeStyle = "#22303a";
    c.beginPath(); c.arc(120, 162, 74, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = "#4ade80";
    c.beginPath(); c.arc(120, 162, 74, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct); c.stroke();
    c.fillStyle = "#ffffff"; c.font = "700 42px sans-serif"; c.textAlign = "center";
    c.fillText(`%${Math.round(pct * 100)}`, 120, 178);
    c.textAlign = "left";
    c.fillStyle = "#9fb3c2"; c.font = "500 20px sans-serif";
    c.fillText("Katman", 236, 108);
    c.fillStyle = "#ffffff"; c.font = "700 30px sans-serif";
    c.fillText(`${layer} / ${LAYERS}`, 236, 142);
    c.fillStyle = "#9fb3c2"; c.font = "500 20px sans-serif";
    c.fillText(phase === "done" ? "Tamamlandı" : "Nozul sıcaklığı", 236, 190);
    c.fillStyle = "#ffffff"; c.font = "700 26px sans-serif";
    c.fillText(phase === "done" ? "Saksı hazır" : "220 °C", 236, 222);
    colors.forEach((col, i) => { c.fillStyle = col; c.fillRect(420 + i * 34, 196, 26, 26); });
    if (screenTex) screenTex.needsUpdate = true;
  };

  /* ---------- zaman çizelgesi ---------- */
  const state: { layer: number; pct: number; phase: Phase; cycle: number } = { layer: 0, pct: 0, phase: "start", cycle: 0 };
  const ease = (x: number) => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  const startXZ: [number, number] = [-0.2, -0.95];
  const parkXZ: [number, number] = [-1.1, -1.25];
  let tubeTick = 0;
  let lastCycle = -1;

  const setHead = (x: number, z: number) => {
    beam.position.z = z;
    head.position.x = x;
  };
  const [he0, he1] = hotends as [THREE.Group, THREE.Group];
  const setNozzle = (active: number, k = 1) => {
    he0.position.y = active === 0 ? -0.04 * k : -0.04 * (1 - k);
    he1.position.y = active === 1 ? -0.04 * k : -0.04 * (1 - k);
    bead.position.x = active === 0 ? -0.1 : 0.1;
    bead.position.y = -TIP_DROP;
  };
  const bedTop = (printedH: number) => TIP_Y - printedH;
  const perimeter = (L: Layer, u: number): [number, number] => {
    // altıgen çevre üzerinde u (0..1) konumu, tablaya göre
    const seg = u * 6;
    const k = Math.floor(seg) % 6, f = seg - Math.floor(seg);
    const a0 = (k / 6) * Math.PI * 2, a1 = ((k + 1) / 6) * Math.PI * 2;
    const x0 = Math.cos(a0) * L.r, y0 = Math.sin(a0) * L.r, x1 = Math.cos(a1) * L.r, y1 = Math.sin(a1) * L.r;
    const lx = x0 + (x1 - x0) * f, ly = y0 + (y1 - y0) * f;
    // Şekil xy düzleminde; rotateX(-90) sonrası (x, -y) olur, sonra y ekseni etrafında rot kadar döner.
    const px = lx, pz = -ly;
    const c = Math.cos(L.rot), s = Math.sin(L.rot);
    return [px * c + pz * s, -px * s + pz * c + BED_Z];
  };

  const L = (i: number) => layers[i]!;
  function update(time: number) {
    const cycleIndex = Math.floor(time / CYCLE);
    let t = time - cycleIndex * CYCLE;
    if (cycleIndex !== lastCycle) {
      lastCycle = cycleIndex;
      const pal = PALETTES[cycleIndex % PALETTES.length]!;
      printMats[0].color.set(pal[0]);
      printMats[1].color.set(pal[1]);
      state.cycle = cycleIndex;
    }
    const pal = PALETTES[cycleIndex % PALETTES.length]!;
    let visible = 0, bedY = bedTop(0), hx = startXZ[0], hz = startXZ[1], active = 0, nk = 1, beadOn = false, opacity = 1;

    if (t < START_TIME) {
      const k = ease(t / START_TIME);
      const first = perimeter(L(0), 0);
      hx = parkXZ[0] + (first[0] - parkXZ[0]) * k;
      hz = parkXZ[1] + (first[1] - parkXZ[1]) * k;
      state.phase = "start";
    } else if ((t -= START_TIME) < PRINT_TIME) {
      const li = Math.min(LAYERS - 1, Math.floor(t / LAYER_TIME));
      const u = (t - li * LAYER_TIME) / LAYER_TIME;
      visible = li;
      const band = Math.floor(li / BAND_LAYERS) % 2;
      active = band;
      const inBand = li % BAND_LAYERS;
      nk = inBand === 0 && li > 0 ? Math.min(1, u * 3) : 1;
      const p = perimeter(L(li), u);
      hx = p[0]; hz = p[1];
      // tabla katman değişiminde hafifçe iner
      const drop = Math.min(1, u * 6);
      bedY = bedTop((li - 1 + drop) * LAYER_H + LAYER_H);
      beadOn = nk >= 1;
      state.phase = "print";
      state.layer = li + 1;
      state.pct = (li + u) / LAYERS;
    } else if ((t -= PRINT_TIME) < HOLD_TIME) {
      visible = LAYERS;
      bedY = bedTop(LAYERS * LAYER_H);
      const k = ease(Math.min(1, t / 1.0));
      const last = perimeter(L(LAYERS - 1), 1);
      hx = last[0] + (parkXZ[0] - last[0]) * k;
      hz = last[1] + (parkXZ[1] - last[1]) * k;
      active = Math.floor((LAYERS - 1) / BAND_LAYERS) % 2;
      state.phase = "done"; state.layer = LAYERS; state.pct = 1;
    } else if ((t -= HOLD_TIME) < FADE_TIME) {
      visible = LAYERS;
      opacity = 1 - t / FADE_TIME;
      bedY = bedTop(LAYERS * LAYER_H);
      hx = parkXZ[0]; hz = parkXZ[1];
      active = 1;
      state.phase = "done"; state.layer = LAYERS; state.pct = 1;
    } else {
      t -= FADE_TIME;
      const k = ease(Math.min(1, t / RESET_TIME));
      visible = 0;
      bedY = bedTop(LAYERS * LAYER_H) + LAYERS * LAYER_H * k;
      hx = parkXZ[0]; hz = parkXZ[1];
      active = 0;
      state.phase = "reset"; state.layer = 0; state.pct = 0;
    }

    layers.forEach((l, i) => { l.mesh.visible = i < visible; });
    for (const m of printMats) {
      m.transparent = opacity < 1;
      m.opacity = opacity;
    }
    bed.position.y = bedY;
    setHead(hx, hz);
    setNozzle(active, nk);
    bead.visible = beadOn;
    if (beadOn) {
      const pulse = 0.75 + 0.25 * Math.sin(time * 40);
      bead.scale.setScalar(pulse);
    }
    if ((tubeTick++ & 1) === 0) rebuildHeadTube();
    drawScreen(state.layer, state.pct, state.phase, pal);
    return { ...state };
  }

  // Bitmiş hali (hareket istemeyenler ve ilk kare için).
  function showFinished() {
    return update(START_TIME + PRINT_TIME + 1.4);
  }

  rebuildHeadTube();
  return {
    group, update, showFinished, state,
    info: { width: W, height: H, depth: D, layers: LAYERS, cycle: CYCLE, totalHeight: H + 0.05 + 2.37 },
    dispose() {
      group.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      Object.values(mat).forEach((m) => m.dispose());
      printMats.forEach((m) => m.dispose());
      screenMat.dispose();
      if (screenTex) screenTex.dispose();
    }
  };
}

export function createPrinterHero(canvas: HTMLCanvasElement, opts: HeroOptions = {}) {
  const reduced = !!opts.reducedMotion;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const coarse = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envTex = pmrem.fromScene(room, 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();
  room.dispose();

  const printer = buildPrinter();
  printer.group.position.y = 0.06;
  scene.add(printer.group);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d2c8, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(-5, 11, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(coarse ? 512 : 1024, coarse ? 512 : 1024);
  key.shadow.camera.left = -6; key.shadow.camera.right = 6;
  key.shadow.camera.top = 9; key.shadow.camera.bottom = -3;
  key.shadow.camera.near = 1; key.shadow.camera.far = 30;
  key.shadow.bias = -0.0005;
  key.shadow.radius = 4;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xfff0e0, 0.9);
  rim.position.set(7, 6, -6);
  scene.add(rim);
  const chamber = new THREE.PointLight(0xfff4e2, 6, 5.5, 2);
  chamber.position.set(0, 3.6, 1.0);
  scene.add(chamber);

  // Zemin gölgesi.
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
    if (typeof document !== "undefined") {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    if (g) {
      const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      grd.addColorStop(0, "rgba(40,30,20,0.55)");
      grd.addColorStop(0.55, "rgba(40,30,20,0.18)");
      grd.addColorStop(1, "rgba(40,30,20,0)");
      g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
      const tex = new THREE.CanvasTexture(c);
      const contact = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.0), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
      contact.rotation.x = -Math.PI / 2;
      contact.position.y = 0.005;
      scene.add(contact);
    }
  }

  const camera = new THREE.PerspectiveCamera(26, 1, 0.5, 80);
  const target = new THREE.Vector3(0.2, 3.55, 0);
  const dir = new THREE.Vector3(-0.62, 0.34, 1).normalize();
  let controls: OrbitControls | null = null;
  let fitted = false;
  const fit = () => {
    const w = canvas.clientWidth || 600, h = canvas.clientHeight || 600;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Modelin yüksekliği ve genişliği sığacak uzaklık.
    const needH = 8.6, needW = 7.2;
    const vf = (camera.fov * Math.PI) / 180;
    const distH = needH / 2 / Math.tan(vf / 2);
    const hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
    const distW = needW / 2 / Math.tan(hf / 2);
    const dist = Math.max(distH, distW) + 2.2;
    if (!controls || !fitted) camera.position.copy(target).addScaledVector(dir, dist);
    else camera.position.sub(target).setLength(dist).add(target);
    camera.updateProjectionMatrix();
    fitted = true;
  };
  fit();
  camera.lookAt(target);

  if (!reduced && window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
    controls = new OrbitControls(camera, canvas);
    controls.target.copy(target);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.6;
    const base = Math.atan2(dir.x, dir.z);
    controls.minAzimuthAngle = base - 1.1;
    controls.maxAzimuthAngle = base + 1.1;
    controls.minPolarAngle = 0.85;
    controls.maxPolarAngle = 1.5;
    controls.update();
  }

  let raf = 0, running = false, visible = true, elapsed = 0, last = performance.now();
  const report = (s: { layer: number; pct: number; phase: Phase }) => { if (opts.onProgress) opts.onProgress({ layer: s.layer, total: LAYERS, pct: s.pct, phase: s.phase }); };

  const frame = (now: number) => {
    raf = 0;
    if (!running) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    elapsed += dt;
    const s = printer.update(elapsed);
    printer.group.rotation.y = 0.12 * Math.sin(elapsed * 0.18);
    if (controls) controls.update();
    renderer.render(scene, camera);
    report(s);
    raf = requestAnimationFrame(frame);
  };
  const play = () => {
    if (reduced || running || !visible || document.hidden) return;
    running = true; last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const pause = () => { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
  const renderStill = () => { renderer.render(scene, camera); };

  if (reduced) {
    report(printer.showFinished());
    renderStill();
  } else {
    // İlk karede saksı yarıya kadar basılmış görünsün.
    elapsed = START_TIME + PRINT_TIME * 0.42;
    report(printer.update(elapsed));
    renderStill();
  }

  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => { fit(); if (!running) renderStill(); }) : null;
  if (ro) ro.observe(canvas);
  const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver((es) => {
    visible = es[0]?.isIntersecting ?? true;
    if (visible) play(); else pause();
  }) : null;
  if (io) io.observe(canvas);
  const onVis = () => { if (document.hidden) pause(); else play(); };
  document.addEventListener("visibilitychange", onVis);
  if (controls) controls.addEventListener("change", () => { if (!running) renderStill(); });
  play();

  return {
    dispose() {
      pause();
      if (ro) ro.disconnect();
      if (io) io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      if (controls) controls.dispose();
      printer.dispose();
      envTex.dispose();
      renderer.dispose();
    }
  };
}
