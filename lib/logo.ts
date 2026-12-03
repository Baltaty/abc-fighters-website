import sharp from "sharp";

// Les logos partenaires s'affichent en blanc, à la même hauteur, sur la bande rouge et sur la page Partenaires.
// Chaque logo envoyé est donc ramené au format des logos d'origine : blanc sur transparent,
// sur une toile fixe, avec une surface visuelle comparable quelle que soit sa forme.
export const LOGO_CANVAS = { width: 600, height: 582 };
const TARGET_SIDE = 250; // √(largeur × hauteur) du dessin, comme les logos d'origine
const MAX_W = 560;
const MAX_H = 280;
const WORK_SIZE = 1600;

export type LogoMode = "clair" | "sombre";
export type LogoResult = { png: Buffer; mode: LogoMode; fondRetire: boolean };

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export async function normaliserLogo(input: Buffer): Promise<LogoResult> {
  const { data, info } = await sharp(input, { density: 300 })
    .rotate()
    .resize(WORK_SIZE, WORK_SIZE, { fit: "inside", withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const px = new Uint8ClampedArray(data.buffer, data.byteOffset, data.length);

  const fondRetire = retirerFondUni(px, w, h);

  // Clair ou sombre : on garde la partie du logo qui domine. Un logo coloré cerné de noir
  // garde ses couleurs (le contour disparaît) ; un logo noir, ou un écusson sombre à texte clair,
  // garde ses parties sombres (le texte clair devient ajouré).
  let poids = 0;
  let sombre = 0;
  for (let i = 0; i < px.length; i += 4) {
    const a = px[i + 3] / 255;
    if (a < 0.05) continue;
    poids += a;
    if (valeur(px, i) < 0.4) sombre += a;
  }
  const mode: LogoMode = poids > 0 && sombre / poids > 0.55 ? "sombre" : "clair";

  for (let i = 0; i < px.length; i += 4) {
    const v = valeur(px, i);
    const garde = mode === "clair" ? smoothstep(0.22, 0.45, v) : 1 - smoothstep(0.45, 0.7, v);
    px[i] = px[i + 1] = px[i + 2] = 255;
    px[i + 3] = Math.round(px[i + 3] * garde);
  }

  const box = cadre(px, w, h);
  if (!box) throw new Error("Le logo semble vide après traitement.");

  const ratio = box.w / box.h;
  let cw = TARGET_SIDE * Math.sqrt(ratio);
  let ch = TARGET_SIDE / Math.sqrt(ratio);
  const reduction = Math.min(1, MAX_W / cw, MAX_H / ch);
  cw = Math.max(1, Math.round(cw * reduction));
  ch = Math.max(1, Math.round(ch * reduction));

  const dessin = await sharp(Buffer.from(px.buffer, px.byteOffset, px.length), { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: box.x, top: box.y, width: box.w, height: box.h })
    .resize(cw, ch, { fit: "fill" })
    .png()
    .toBuffer();

  const png = await sharp({
    create: { ...LOGO_CANVAS, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 0 } },
  })
    .composite([{
      input: dessin,
      left: Math.round((LOGO_CANVAS.width - cw) / 2),
      top: Math.round((LOGO_CANVAS.height - ch) / 2),
    }])
    .png({ compressionLevel: 9 })
    .toBuffer();

  return { png, mode, fondRetire };
}

// Luminosité perçue simple : le canal le plus fort, pour qu'un rouge ou un jaune vif compte comme clair.
function valeur(px: Uint8ClampedArray, i: number) {
  return Math.max(px[i], px[i + 1], px[i + 2]) / 255;
}

// Fond opaque et uni (logo sur blanc, par exemple) : il deviendrait un rectangle blanc, on le rend transparent.
function retirerFondUni(px: Uint8ClampedArray, w: number, h: number): boolean {
  const bord: number[] = [];
  const pas = Math.max(1, Math.floor((w + h) / 400));
  for (let x = 0; x < w; x += pas) bord.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y += pas) bord.push(y * w, y * w + w - 1);

  let opaques = 0;
  let r = 0, g = 0, b = 0;
  for (const p of bord) {
    const i = p * 4;
    if (px[i + 3] > 240) {
      opaques++;
      r += px[i]; g += px[i + 1]; b += px[i + 2];
    }
  }
  if (opaques < bord.length * 0.9) return false;
  r /= opaques; g /= opaques; b /= opaques;

  let proches = 0;
  for (const p of bord) {
    const i = p * 4;
    if (Math.abs(px[i] - r) + Math.abs(px[i + 1] - g) + Math.abs(px[i + 2] - b) < 45) proches++;
  }
  if (proches < bord.length * 0.9) return false;

  for (let i = 0; i < px.length; i += 4) {
    const d = Math.abs(px[i] - r) + Math.abs(px[i + 1] - g) + Math.abs(px[i + 2] - b);
    px[i + 3] = Math.round(px[i + 3] * smoothstep(30, 90, d));
  }
  return true;
}

function cadre(px: Uint8ClampedArray, w: number, h: number) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (px[(y * w + x) * 4 + 3] > 12) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return null;
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
