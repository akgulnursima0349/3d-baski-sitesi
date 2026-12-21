import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { buildPrinter } from "../src/components/hero/printerScene";

describe("giriş yazıcı modeli", () => {
  it("gerçek ölçülerle kurulur ve baskı katman katman ilerler", () => {
    const p = buildPrinter();
    const size = new THREE.Box3().setFromObject(p.group).getSize(new THREE.Vector3());
    // Gövde 392 mm geniş; yan makara ile genişlik artar, AMS ile yükseklik ~7,2 birim.
    expect(size.y).toBeGreaterThan(7);
    expect(size.y).toBeLessThan(7.6);
    expect(p.info.layers).toBe(56);

    const early = p.update(3);
    const late = p.update(18);
    expect(early.phase).toBe("print");
    expect(late.phase).toBe("print");
    expect(late.layer).toBeGreaterThan(early.layer);

    const done = p.showFinished();
    expect(done.phase).toBe("done");
    expect(done.pct).toBe(1);
    p.dispose();
  });

  it("döngü sonunda tabla başa döner ve yeniden basmaya başlar", () => {
    const p = buildPrinter();
    const again = p.update(p.info.cycle + 3);
    expect(again.phase).toBe("print");
    expect(again.layer).toBeLessThan(10);
    p.dispose();
  });
});
