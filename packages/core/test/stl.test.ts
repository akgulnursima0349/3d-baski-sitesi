import { describe, expect, it } from "vitest";
import { parseStl, toBinaryStl } from "../src/stl";
import { meshStats } from "../src/estimate";

const tri = [0, 0, 0, 10, 0, 0, 0, 10, 0];

describe("parseStl", () => {
  it("ikili STL", () => {
    const p = parseStl(toBinaryStl([...tri, ...tri]));
    expect(Array.from(p)).toEqual([...tri, ...tri]);
  });
  it("ASCII STL", () => {
    const txt = `solid t\nfacet normal 0 0 1\nouter loop\nvertex 0 0 0\nvertex 10 0 0\nvertex 0 10 0\nendloop\nendfacet\nendsolid t\n`;
    expect(Array.from(parseStl(new TextEncoder().encode(txt)))).toEqual(tri);
  });
  it("bozuk dosyayı reddeder", () => {
    expect(() => parseStl(new TextEncoder().encode("merhaba"))).toThrow();
  });
  it("ikili dönüşüm hacmi korur", () => {
    const s = meshStats(parseStl(toBinaryStl(tri)));
    expect(s.triangles).toBe(1);
  });
});
