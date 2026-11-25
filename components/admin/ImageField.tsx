"use client";

import { useRef, useState } from "react";
import { uploadImage } from "./upload-image";
import { Field } from "./Fields";

type Props = {
  name: string;
  label: string;
  defaultValue?: string | null;
  hint?: string;
  required?: boolean;
  blobEnabled: boolean;
  aspect?: "wide" | "square" | "portrait";
};

export function ImageField({ name, label, defaultValue, hint, required, blobEnabled, aspect = "wide" }: Props) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [status, setStatus] = useState<"idle" | "uploading" | "error">("idle");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(file: File) {
    setStatus("uploading");
    setError("");
    try {
      setUrl(await uploadImage(file, blobEnabled));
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
          <div className={`image-preview image-preview-${aspect}`}>
            {url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={url} alt="" />
            ) : (
              <span className="image-empty">Aucune image</span>
            )}
          </div>
          <div className="image-actions">
            <input
              id={id} ref={fileRef} type="file" accept="image/*" className="visually-hidden"
              onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
            />
            <button type="button" className="btn" onClick={() => fileRef.current?.click()} disabled={status === "uploading"}>
              {status === "uploading" ? "Envoi en cours…" : url ? "Remplacer l'image" : "Choisir une image"}
            </button>
            {url && (
              <button type="button" className="btn btn-ghost" onClick={() => setUrl("")} disabled={status === "uploading"}>
                Retirer
              </button>
            )}
          </div>
          {status === "error" && <p className="field-error">{error}</p>}
        </div>
      )}
    </Field>
  );
}
