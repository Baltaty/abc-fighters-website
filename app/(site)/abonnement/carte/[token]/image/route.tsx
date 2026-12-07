import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import QRCode from "qrcode";
import { abonneParToken } from "@/lib/espace/abonnes";
import { passParId } from "@/lib/abonnements";
import { urlDuSite } from "@/lib/url";

// Carte de membre virtuelle (PNG), téléchargeable et présentable depuis le téléphone.
export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const a = await abonneParToken(token);
  if (!a || a.statut !== "actif") return new Response("Carte introuvable", { status: 404 });
  const pass = passParId(a.pass);
  const lien = `${await urlDuSite()}/abonnement/carte/${a.carteToken}`;
  const qr = await QRCode.toDataURL(lien, { margin: 1, width: 260, color: { dark: "#111111", light: "#ffffff" } });
  const logo = `data:image/svg+xml;base64,${(await readFile(path.join(process.cwd(), "public", "abc.svg"))).toString("base64")}`;
  const couleur = pass?.couleur ?? "#d90502";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#111", color: "#fff", fontFamily: "sans-serif" }}>
        <div style={{ width: 18, height: "100%", background: couleur, display: "flex" }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "46px 50px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} width={64} height={120} alt="" />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 26, letterSpacing: 4, opacity: 0.7 }}>ABIDJAN BASKETBALL CLUB</span>
              <span style={{ fontSize: 22, opacity: 0.5 }}>Saison {a.saison}</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 30, letterSpacing: 6, color: couleur, fontWeight: 700 }}>MEMBRE</span>
            <span style={{ fontSize: 76, fontWeight: 800, color: couleur, lineHeight: 1 }}>{(pass?.nom ?? a.pass).toUpperCase()}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 40, fontWeight: 700 }}>{`${a.prenom} ${a.nom}`}</span>
            <span style={{ fontSize: 28, opacity: 0.7, letterSpacing: 2 }}>{a.numero}</span>
          </div>
        </div>
        <div style={{ width: 330, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, background: "#1b1b1b" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} width={240} height={240} alt="" style={{ borderRadius: 12 }} />
          <span style={{ fontSize: 20, opacity: 0.6 }}>Scanner pour vérifier</span>
        </div>
      </div>
    ),
    {
      width: 1012,
      height: 638,
      headers: { "Cache-Control": "private, no-store", "Content-Disposition": `inline; filename="carte-abc-${a.numero}.png"` },
    },
  );
}
