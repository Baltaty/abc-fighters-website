"use client";

import { useRef, useState } from "react";
import { uploadImage } from "./upload-image";
import { Icon } from "./Icon";
import { Field } from "./Fields";
import { preparerLogoAction } from "@/app/admin/actions";

type Props = {
  name: string;
  label: string;
  defaultValue?: string | null;
  hint?: string;
  required?: boolean;
  blobEnabled: boolean;
  aspect?: "wide" | "square" | "portrait";
  // Accepte aussi les vidéos : le type choisi est envoyé dans le champ caché `typeName`.
  video?: { typeName: string; defaultType: "image" | "video" };
  // Point de cadrage : un clic sur l'image choisit la zone gardée visible quand le site la rogne.
  focal?: { name: string; defaultValue?: string | null; previews: { label: string; ratio: string }[] };
  // Logo partenaire : mis en blanc, recadré et mis à la taille standard après l'envoi ; aperçu à côté des autres logos.
  logo?: { autres: string[] };
};

const CENTER = "50% 50%";

export function ImageField({ name, label, defaultValue, hint, required, blobEnabled, aspect = "wide", video, focal, logo }: Props) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [point, setPoint] = useState(focal?.defaultValue || CENTER);
  const [type, setType] = useState(video?.defaultType ?? "image");
  const [status, setStatus] = useState<"idle" | "uploading" | "processing" | "error">("idle");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(file: File) {
    setStatus("uploading");
    setError("");
    setNote("");
    try {
      const brut = await uploadImage(file, blobEnabled);
      if (logo) {
        await preparer(brut);
        return;
      }
      setUrl(brut);
      setPoint(CENTER);
      setType(file.type.startsWith("video/") ? "video" : "image");
      setStatus("idle");
    } catch (e) {
      setStatus("error");
      setError(e instanceof Error ? e.message : "Échec de l'envoi");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function preparer(source: string) {
    setStatus("processing");
    setError("");
    const r = await preparerLogoAction(source);
    if ("error" in r) {
      setUrl(source);
      setStatus("error");
      setError(`${r.error} Le logo est gardé tel quel : vérifiez l'aperçu.`);
      return;
    }
    setUrl(r.url);
    setStatus("idle");
    setNote(
      [
        "Logo mis au format du site : en blanc, recadré, à la taille des autres logos.",
        r.fondRetire && "Le fond uni de l'image a été retiré.",
        r.mode === "sombre" && "Le logo étant surtout sombre, ce sont ses parties sombres qui passent en blanc.",
      ].filter(Boolean).join(" "),
    );
  }

  const busy = status === "uploading" || status === "processing";

  return (
    <Field name={name} label={label} hint={hint} required={required}>
      {(id) => (
        <div className="image-field">
          <input type="hidden" name={name} value={url} />
          {video && <input type="hidden" name={video.typeName} value={type} />}
          <div className={`image-preview image-preview-${aspect}`}>
            {url && type === "video" ? (
              <video src={url} muted loop autoPlay playsInline />
            ) : url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={url} alt="" />
            ) : (
              <span className="image-empty"><Icon name="download" />{video ? "Aucun média" : "Aucune image"}</span>
            )}
          </div>
          <div className="image-actions">
            <input
              id={id} ref={fileRef} type="file" accept={video ? "image/*,video/mp4,video/webm" : "image/*"} className="visually-hidden"
              onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
            />
            <button type="button" className="btn btn-outline btn-small" onClick={() => fileRef.current?.click()} disabled={busy}>
              <Icon name={busy ? "refresh" : "download"} />
              {status === "uploading" ? "Envoi en cours…" : status === "processing" ? "Mise au format…" : url ? (video ? "Remplacer" : "Remplacer l'image") : video ? "Choisir une photo ou une vidéo" : "Choisir une image"}
            </button>
            {url && (
              <button type="button" className="btn btn-ghost btn-small" onClick={() => { setUrl(""); setNote(""); }} disabled={busy}>
                <Icon name="trash" />
                Retirer
              </button>
            )}
            {logo && url && !busy && !estAuFormat(url) && (
              <button type="button" className="btn btn-ghost btn-small" onClick={() => preparer(url)}>
                <Icon name="refresh" />
                Mettre au format du site
              </button>
            )}
          </div>
          {status === "error" && <p className="field-error">{error}</p>}
          {note && <p className="field-hint">{note}</p>}
          {logo && url && <LogoPreview url={url} autres={logo.autres} />}
          {focal && <input type="hidden" name={focal.name} value={url ? point : ""} />}
          {focal && url && type === "image" && (
            <FocalPicker url={url} point={point} onChange={setPoint} previews={focal.previews} />
          )}
        </div>
      )}
    </Field>
  );
}

function FocalPicker({ url, point, onChange, previews }: {
  url: string; point: string; onChange: (p: string) => void; previews: { label: string; ratio: string }[];
}) {
  const [x, y] = point.split(" ");
  function pick(e: React.MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const px = Math.round(((e.clientX - r.left) / r.width) * 100);
    const py = Math.round(((e.clientY - r.top) / r.height) * 100);
    onChange(`${Math.max(0, Math.min(100, px))}% ${Math.max(0, Math.min(100, py))}%`);
  }
  return (
    <div className="focal">
      <p className="focal-title">Cadrage</p>
      <p className="field-hint">Cliquez sur la partie à garder visible (un visage, par exemple). Les aperçus montrent ce qu&apos;affiche le site.</p>
      <div className="focal-image" onClick={pick} role="button" aria-label="Choisir le point de cadrage" tabIndex={-1}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt="" draggable={false} />
        <span className="focal-dot" style={{ left: x, top: y }} aria-hidden="true" />
      </div>
      <div className="focal-previews">
        {previews.map((p) => (
          <figure key={p.label}>
            <div style={{ aspectRatio: p.ratio }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" style={{ objectPosition: point }} />
            </div>
            <figcaption>{p.label}</figcaption>
          </figure>
        ))}
      </div>
      {point !== CENTER && (
        <button type="button" className="btn btn-ghost btn-small" onClick={() => onChange(CENTER)}>
          <Icon name="refresh" />Recentrer
        </button>
      )}
    </div>
  );
}

// Logos déjà au format : ceux produits par la mise au format, et les fichiers d'origine préparés à la main.
function estAuFormat(url: string) {
  return /\/logos\/logo-|\/uploads\/logo-|^\/partners-abc\//.test(url);
}

function LogoPreview({ url, autres }: { url: string; autres: string[] }) {
  const voisins = autres.filter((u) => u !== url).slice(0, 3);
  return (
    <div className="logo-preview">
      <p className="focal-title">Aperçu sur le site</p>
      <p className="field-hint">À côté des autres partenaires : le logo doit être blanc et de taille comparable.</p>
      <div className="logo-preview-ticker">
        {[...voisins.slice(0, 1), url, ...voisins.slice(1)].map((u, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} src={u} alt="" className={u === url ? "is-current" : undefined} />
        ))}
      </div>
      <div className="logo-preview-tiles">
        {[url, ...voisins.slice(0, 2)].map((u, i) => (
          <div key={i} className={u === url ? "is-current" : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u} alt="" />
          </div>
        ))}
      </div>
    </div>
  );
}
