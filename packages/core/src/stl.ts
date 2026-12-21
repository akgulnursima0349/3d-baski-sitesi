/** STL (ikili ya da ASCII) dosyasını düz üçgen konum dizisine çevirir. */
export function parseStl(data: ArrayBuffer | Uint8Array): Float32Array {
  const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.byteLength >= 84) {
    const count = view.getUint32(80, true);
    if (84 + count * 50 === bytes.byteLength) {
      const out = new Float32Array(count * 9);
      for (let i = 0; i < count; i++) {
        const base = 84 + i * 50 + 12; // normali atla
        for (let j = 0; j < 9; j++) out[i * 9 + j] = view.getFloat32(base + j * 4, true);
      }
      return out;
    }
  }
  const text = new TextDecoder().decode(bytes);
  if (!/^\s*solid/i.test(text)) throw new Error("Geçerli bir STL dosyası değil");
  const nums: number[] = [];
  const re = /vertex\s+(\S+)\s+(\S+)\s+(\S+)/gi;
  for (let m = re.exec(text); m; m = re.exec(text)) nums.push(Number(m[1]), Number(m[2]), Number(m[3]));
  if (!nums.length || nums.length % 9 !== 0 || nums.some((n) => !Number.isFinite(n))) throw new Error("STL üçgenleri okunamadı");
  return Float32Array.from(nums);
}

/** Test ve örnek için ikili STL üretir. */
export function toBinaryStl(positions: ArrayLike<number>): Uint8Array {
  const count = positions.length / 9;
  const buf = new ArrayBuffer(84 + count * 50);
  const v = new DataView(buf);
  v.setUint32(80, count, true);
  for (let i = 0; i < count; i++) for (let j = 0; j < 9; j++) v.setFloat32(84 + i * 50 + 12 + j * 4, positions[i * 9 + j]!, true);
  return new Uint8Array(buf);
}
