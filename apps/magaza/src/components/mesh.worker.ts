import { meshStats } from "@baski/core/estimate";

self.onmessage = (e: MessageEvent<Float32Array>) => {
  try {
    self.postMessage({ ok: true, stats: meshStats(e.data) });
  } catch (err) {
    self.postMessage({ ok: false, error: err instanceof Error ? err.message : "Hesaplanamadı" });
  }
};
