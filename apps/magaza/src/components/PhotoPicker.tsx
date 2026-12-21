"use client";
import { useEffect, useRef, useState } from "react";

/** Fotoğraf seçme / bırakma alanı. Seçilen dosyaları üst bileşene verir, küçük önizleme gösterir. */
export function PhotoPicker({ files, onChange, max, hint }: { files: File[]; onChange: (f: File[]) => void; max: number; hint: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [urls, setUrls] = useState<string[]>([]);
  useEffect(() => {
    const u = files.map((f) => URL.createObjectURL(f));
    setUrls(u);
    return () => u.forEach((x) => URL.revokeObjectURL(x));
  }, [files]);
  const take = (list: FileList | null) => {
    if (!list) return;
    const imgs = [...list].filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    onChange([...files, ...imgs].slice(0, max));
  };
  return (
    <>
      <div className={`drop ${over ? "over" : ""}`} role="button" tabIndex={0} aria-label="Fotoğraf seç"
        onClick={() => input.current?.click()}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.current?.click(); } }}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}>
        <strong>Fotoğrafları buraya bırak ya da seç</strong>
        <div className="hint">{hint}</div>
        <input ref={input} type="file" accept="image/*,.heic,.heif" multiple hidden onChange={(e) => { take(e.target.files); e.target.value = ""; }} />
      </div>
      {files.length > 0 && (
        <div className="thumbs">
          {urls.map((u, i) => (
            <div key={u} style={{ position: "relative" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u} alt={files[i]?.name ?? ""} />
              <button type="button" className="sec" aria-label={`${files[i]?.name} kaldır`} onClick={() => onChange(files.filter((_, j) => j !== i))}
                style={{ position: "absolute", top: -8, right: -8, minHeight: 28, padding: "0 8px", borderRadius: 99 }}>×</button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
