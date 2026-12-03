"use client";

import { useRef, useState } from "react";
import { uploadImage } from "./upload-image";
import { Icon } from "./Icon";
import { Field } from "./Fields";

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
};

const CENTER = "50% 50%";

export function ImageField({ name, label, defaultValue, hint, required, blobEnabled, aspect = "wide", video, focal }: Props) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [point, setPoint] = useState(focal?.defaultValue || CENTER);
  const [type, setType] = useState(video?.defaultType ?? "image");
  const [status, setStatus] = useState<"idle" | "uploading" | "error">("idle");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(file: File) {
    setStatus("uploading");
    setError("");
    try {
      setUrl(await uploadImage(file, blobEnabled));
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
            <button type="button" className="btn btn-outline btn-small" onClick={() => fileRef.current?.click()} disabled={status === "uploading"}>
              <Icon name={status === "uploading" ? "refresh" : "download"} />
              {status === "uploading" ? "Envoi en cours…" : url ? (video ? "Remplacer" : "Remplacer l'image") : video ? "Choisir une photo ou une vidéo" : "Choisir une image"}
            </button>
            {url && (
              <button type="button" className="btn btn-ghost btn-small" onClick={() => setUrl("")} disabled={status === "uploading"}>
                <Icon name="trash" />
                Retirer
              </button>
            )}
          </div>
          {status === "error" && <p className="field-error">{error}</p>}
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
