import { describe, it, expect } from "vitest";
import sharp from "sharp";
import { normaliserLogo, LOGO_CANVAS } from "./logo";

// Image de test : un rectangle `logo` d'une couleur, éventuellement cerné, sur un fond donné.
async function image(o: { w: number; h: number; fond: string; logo: string; contour?: string }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${o.w}" height="${o.h}">
    <rect width="100%" height="100%" fill="${o.fond}"/>
    <rect x="${o.w * 0.2}" y="${o.h * 0.3}" width="${o.w * 0.6}" height="${o.h * 0.4}" fill="${o.logo}"
      ${o.contour ? `stroke="${o.contour}" stroke-width="${o.h * 0.05}"` : ""}/>
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function analyse(png: Buffer) {
  const meta = await sharp(png).metadata();
  const { info } = await sharp(png).trim().toBuffer({ resolveWithObject: true });
  const { data } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  let opaques = 0, nonBlancs = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] > 128) {
      opaques++;
      if (data[i] < 250 || data[i + 1] < 250 || data[i + 2] < 250) nonBlancs++;
    }
  }
  return { w: meta.width, h: meta.height, dessin: { w: info.width, h: info.height }, opaques, nonBlancs };
}

describe("normaliserLogo", () => {
  it("rend tout logo blanc, sur la toile standard, à une taille comparable", async () => {
    const large = await analyse((await normaliserLogo(await image({ w: 2000, h: 300, fond: "transparent", logo: "#ffcc00" }))).png);
    const petit = await analyse((await normaliserLogo(await image({ w: 200, h: 30, fond: "transparent", logo: "#ffcc00" }))).png);
    expect(large).toMatchObject({ w: LOGO_CANVAS.width, h: LOGO_CANVAS.height, nonBlancs: 0 });
    expect(large.opaques).toBeGreaterThan(0);
    // Même forme, taille d'origine très différente : même taille finale.
    expect(Math.abs(large.dessin.w - petit.dessin.w)).toBeLessThan(6);
    expect(large.dessin.w).toBeLessThanOrEqual(560);
  });

  it("fait disparaître le contour sombre d'un logo coloré", async () => {
    const cerne = await normaliserLogo(await image({ w: 1000, h: 400, fond: "transparent", logo: "#ffcc00", contour: "#000" }));
    expect(cerne.mode).toBe("clair");
    // Jaune intérieur seul : 580 × 140 (ratio 4,1). Avec le contour gardé : 620 × 180 (ratio 3,4).
    const a = await analyse(cerne.png);
    expect(a.dessin.w / a.dessin.h).toBeGreaterThan(3.9);
  });

  it("garde un logo noir (il passe en blanc au lieu de disparaître)", async () => {
    const r = await normaliserLogo(await image({ w: 800, h: 300, fond: "transparent", logo: "#111" }));
    expect(r.mode).toBe("sombre");
    expect((await analyse(r.png)).opaques).toBeGreaterThan(10000);
  });

  it("retire un fond blanc uni au lieu d'en faire un rectangle blanc", async () => {
    const r = await normaliserLogo(await image({ w: 800, h: 400, fond: "#ffffff", logo: "#0033aa" }));
    expect(r.fondRetire).toBe(true);
    const a = await analyse(r.png);
    // Le dessin garde la proportion du logo (3:1 après 0,6 × 0,4 d'une image 2:1), pas celle du fond.
    expect(a.dessin.w / a.dessin.h).toBeGreaterThan(2.5);
  });

  it("refuse une image vide", async () => {
    const vide = await sharp({ create: { width: 50, height: 50, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).png().toBuffer();
    await expect(normaliserLogo(vide)).rejects.toThrow(/vide/);
  });
});
