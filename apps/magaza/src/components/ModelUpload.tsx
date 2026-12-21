"use client";
import { useActionState, useEffect, useMemo, useRef, useState, startTransition } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { ThreeMFLoader } from "three/examples/jsm/loaders/3MFLoader.js";
import { estimatePrice, type Material, type MeshStats } from "@baski/core/estimate";
import { formatTL } from "@baski/core/money";
import { submitModel, type QuoteState } from "@/actions/quote";
import { ContactFields } from "./ContactFields";

const MAX = 50 * 1024 * 1024;
const f1 = (n: number, d = 1) => n.toLocaleString("tr-TR", { maximumFractionDigits: d });

function positionsOf(obj: THREE.Object3D): Float32Array {
  const parts: Float32Array[] = [];
  obj.updateMatrixWorld(true);
  obj.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    let g = mesh.geometry as THREE.BufferGeometry;
    g = g.index ? g.toNonIndexed() : g.clone();
    g.applyMatrix4(mesh.matrixWorld);
    parts.push(g.attributes.position!.array as Float32Array);
  });
  const out = new Float32Array(parts.reduce((a, p) => a + p.length, 0));
  let off = 0;
  for (const p of parts) { out.set(p, off); off += p.length; }
  return out;
}

export function ModelUpload() {
  const [state, action, pending] = useActionState<QuoteState, FormData>(submitModel, {});
  const viewer = useRef<HTMLDivElement>(null);
  const three = useRef<{ scene: THREE.Scene; camera: THREE.PerspectiveCamera; controls: OrbitControls; mesh?: THREE.Object3D } | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [stats, setStats] = useState<MeshStats | null>(null);
  const [msg, setMsg] = useState("");
  const [material, setMaterial] = useState<Material>("PLA");
  const [infill, setInfill] = useState(0.25);
  const [unit, setUnit] = useState(1);
  const [qty, setQty] = useState(1);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = viewer.current!;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, el.clientWidth / el.clientHeight, 0.1, 10000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb8b0a4, 1.2));
    const light = new THREE.DirectionalLight(0xffffff, 1.2); light.position.set(1, 2, 1.5); scene.add(light);
    const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true;
    camera.position.set(80, 60, 100);
    three.current = { scene, camera, controls };
    let raf = 0;
    const loop = () => { controls.update(); renderer.render(scene, camera); raf = requestAnimationFrame(loop); };
    loop();
    const ro = new ResizeObserver(() => { camera.aspect = el.clientWidth / el.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(el.clientWidth, el.clientHeight); });
    ro.observe(el);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); el.removeChild(renderer.domElement); };
  }, []);

  const load = async (f: File) => {
    setStats(null);
    if (f.size > MAX) { setMsg("Dosya 50 MB'tan büyük."); return; }
    const isStl = /\.stl$/i.test(f.name), is3mf = /\.3mf$/i.test(f.name);
    if (!isStl && !is3mf) { setMsg("Yalnızca STL ve 3MF dosyaları kabul edilir."); return; }
    setMsg("Dosya okunuyor…");
    try {
      const buf = await f.arrayBuffer();
      const obj: THREE.Object3D = isStl
        ? new THREE.Mesh(new STLLoader().parse(buf), new THREE.MeshStandardMaterial({ color: 0xe8590c, roughness: 0.55 }))
        : new ThreeMFLoader().parse(buf);
      const t = three.current!;
      if (t.mesh) t.scene.remove(t.mesh);
      const box = new THREE.Box3().setFromObject(obj);
      const center = box.getCenter(new THREE.Vector3());
      obj.position.sub(center);
      const wrap = new THREE.Group(); wrap.add(obj); wrap.rotation.x = -Math.PI / 2;
      t.scene.add(wrap); t.mesh = wrap;
      const r = box.getSize(new THREE.Vector3()).length() || 1;
      t.camera.position.set(r * 0.9, r * 0.7, r); t.camera.near = r / 100; t.camera.far = r * 50; t.camera.updateProjectionMatrix(); t.controls.target.set(0, 0, 0);
      const positions = positionsOf(obj);
      const worker = new Worker(new URL("./mesh.worker.ts", import.meta.url), { type: "module" });
      worker.onmessage = (e: MessageEvent<{ ok: boolean; stats?: MeshStats; error?: string }>) => {
        worker.terminate();
        if (e.data.ok && e.data.stats) { setStats(e.data.stats); setFile(f); setMsg(`${f.name} yüklendi.`); }
        else setMsg(e.data.error ?? "Model hesaplanamadı.");
      };
      worker.postMessage(positions, [positions.buffer]);
    } catch {
      setMsg("Dosya okunamadı; geçerli bir STL ya da 3MF olduğundan emin ol.");
    }
  };

  const est = useMemo(() => (stats ? estimatePrice({ stats, unitToMm: unit, material, infill, quantity: qty }) : null), [stats, unit, material, infill, qty]);

  return (
    <div className="two" style={{ marginTop: 18 }}>
      <div>
        <div id="viewer" ref={viewer} aria-label="3B önizleme" />
        <div className={`drop ${over ? "over" : ""}`} role="button" tabIndex={0} style={{ marginTop: 14 }}
          onClick={() => input.current?.click()}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.current?.click(); } }}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) void load(f); }}>
          <strong>STL ya da 3MF dosyanı bırak veya seç</strong><div className="hint">En fazla 50 MB. Dosya önce bilgisayarında okunur.</div>
          <input ref={input} type="file" accept=".stl,.3mf" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void load(f); }} />
        </div>
        <p className="hint" role="status">{msg}</p>
      </div>
      <form className="card" noValidate onSubmit={(e) => {
        e.preventDefault();
        if (!file || !stats) return;
        const fd = new FormData(e.currentTarget);
        fd.set("model", file);
        fd.set("clientStats", JSON.stringify({ ...stats, estimate: est }));
        startTransition(() => action(fd));
      }}>
        <h3>Seçimler</h3>
        <div className="row2">
          <div className="field"><label htmlFor="material">Malzeme</label><select id="material" name="material" value={material} onChange={(e) => setMaterial(e.target.value as Material)}><option>PLA</option><option>PETG</option><option>ASA</option><option>TPU</option></select></div>
          <div className="field"><label htmlFor="infill">Doluluk</label><select id="infill" name="infill" value={infill} onChange={(e) => setInfill(Number(e.target.value))}><option value={0.15}>Hafif (%15)</option><option value={0.25}>Standart (%25)</option><option value={0.5}>Dayanıklı (%50)</option></select></div>
        </div>
        <div className="row2">
          <div className="field"><label htmlFor="unitToMm">Dosya birimi</label><select id="unitToMm" name="unitToMm" value={unit} onChange={(e) => setUnit(Number(e.target.value))}><option value={1}>mm</option><option value={10}>cm</option><option value={25.4}>inç</option></select></div>
          <div className="field"><label htmlFor="quantity">Adet</label><input id="quantity" name="quantity" type="number" min={1} max={50} value={qty} onChange={(e) => setQty(Math.max(1, Math.min(50, Number(e.target.value) || 1)))} /></div>
        </div>
        {!est ? <p className="hint">Bir dosya yüklediğinde tahmin burada görünecek.</p> : (
          <>
            <div className="hint">Tahmini fiyat (KDV dahil, {qty} adet)</div>
            <div className="est">{formatTL(est.priceMinKurus)} – {formatTL(est.priceMaxKurus)}</div>
            <div className="kv" style={{ margin: "14px 0" }}>
              <span>Ölçü</span><span>{est.bboxMm.map((x) => f1(x)).join(" × ")} mm</span>
              <span>Hacim</span><span>{f1(est.volumeCm3)} cm³</span>
              <span>Tahmini malzeme</span><span>{f1(est.grams, 0)} g</span>
              <span>Tahmini süre</span><span>{f1(est.hoursMin)} – {f1(est.hoursMax)} saat</span>
            </div>
            {est.needsRepair && <div className="note">Model kapalı değil görünüyor; onarım gerekebilir.</div>}
            {est.exceedsBuildVolume && <div className="note">Parça yazıcının baskı alanını aşıyor; birkaç parçaya bölünerek basılması gerekir.</div>}
            <div className="field"><label htmlFor="note">Not <span className="hint">(isteğe bağlı)</span></label><textarea id="note" name="note" maxLength={1000} /></div>
            <ContactFields />
            {state.error && <p className="err" role="alert">{state.error}</p>}
            <button style={{ width: "100%" }} disabled={pending}>{pending ? "Gönderiliyor…" : "Kesin fiyat iste"}</button>
            <p className="hint" style={{ marginTop: 8 }}>Dosyan yalnızca bu sipariş için kullanılır, kimseyle paylaşılmaz.</p>
          </>
        )}
      </form>
    </div>
  );
}
