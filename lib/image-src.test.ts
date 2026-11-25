import { describe, it, expect } from "vitest";
import { canOptimize } from "./image-src";

describe("canOptimize", () => {
  it("accepte les images du site et de Vercel Blob", () => {
    expect(canOptimize("/players/feminine/9.png")).toBe(true);
    expect(canOptimize("https://abc123.public.blob.vercel-storage.com/images/photo-x1.jpg")).toBe(true);
  });
  it("refuse les SVG, les domaines externes et les URL protocol-relative", () => {
    expect(canOptimize("/abc.svg")).toBe(false);
    expect(canOptimize("https://cdn.sanity.io/images/x.jpg")).toBe(false);
    expect(canOptimize("//evil.com/x.jpg")).toBe(false);
  });
});
