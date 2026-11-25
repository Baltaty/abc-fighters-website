"use client";

import { useRef, useState } from "react";
import { useEditor, useEditorState, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Field } from "./Fields";
import { uploadImage } from "./upload-image";

type Props = { name: string; label: string; defaultValue?: string | null; blobEnabled: boolean; hint?: string };

export function RichTextEditor({ name, label, defaultValue, blobEnabled, hint }: Props) {
  const [html, setHtml] = useState(defaultValue ?? "");
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Image,
    ],
    content: defaultValue ?? "",
    editorProps: { attributes: { class: "rte-content", "aria-label": label } },
    onUpdate: ({ editor }) => setHtml(editor.isEmpty ? "" : editor.getHTML()),
  });

  return (
    <Field name={name} label={label} hint={hint}>
      {() => (
        <div className="rte">
          <input type="hidden" name={name} value={html} />
          {editor && <Toolbar editor={editor} blobEnabled={blobEnabled} />}
          <EditorContent editor={editor} />
        </div>
      )}
    </Field>
  );
}

function Toolbar({ editor, blobEnabled }: { editor: Editor; blobEnabled: boolean }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      href: (e.getAttributes("link").href as string | undefined) ?? "",
    }),
  });
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkValue, setLinkValue] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const btn = (label: string, active: boolean, onClick: () => void, title = label) => (
    <button type="button" className={`rte-btn${active ? " is-active" : ""}`} aria-pressed={active} title={title} onMouseDown={(e) => e.preventDefault()} onClick={onClick}>
      {label}
    </button>
  );

  function applyLink() {
    const href = linkValue.trim();
    const chain = editor.chain().focus().extendMarkRange("link");
    if (href) chain.setLink({ href }).run();
    else chain.unsetLink().run();
    setLinkOpen(false);
  }

  async function insertImage(file: File) {
    setUploading(true);
    setUploadError("");
    try {
      const src = await uploadImage(file, blobEnabled);
      editor.chain().focus().setImage({ src, alt: "" }).run();
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Échec de l'envoi");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="rte-toolbar" role="toolbar" aria-label="Mise en forme">
      {btn("Titre", state.h2, () => editor.chain().focus().toggleHeading({ level: 2 }).run(), "Titre de section")}
      {btn("Sous-titre", state.h3, () => editor.chain().focus().toggleHeading({ level: 3 }).run())}
      <span className="rte-sep" />
      {btn("G", state.bold, () => editor.chain().focus().toggleBold().run(), "Gras")}
      {btn("I", state.italic, () => editor.chain().focus().toggleItalic().run(), "Italique")}
      {btn("S", state.underline, () => editor.chain().focus().toggleUnderline().run(), "Souligné")}
      <span className="rte-sep" />
      {btn("• Liste", state.bullet, () => editor.chain().focus().toggleBulletList().run(), "Liste à puces")}
      {btn("1. Liste", state.ordered, () => editor.chain().focus().toggleOrderedList().run(), "Liste numérotée")}
      {btn("Citation", state.quote, () => editor.chain().focus().toggleBlockquote().run())}
      <span className="rte-sep" />
      {btn("Lien", state.link, () => { setLinkValue(state.href); setLinkOpen((o) => !o); })}
      <button type="button" className="rte-btn" disabled={uploading} onClick={() => fileRef.current?.click()}>
        {uploading ? "Envoi…" : "Image"}
      </button>
      <input ref={fileRef} type="file" accept="image/*" className="visually-hidden" tabIndex={-1} onChange={(e) => e.target.files?.[0] && insertImage(e.target.files[0])} />
      {uploadError && <p className="field-error rte-error">{uploadError}</p>}
      {linkOpen && (
        <div className="rte-link">
          <input
            type="url" placeholder="https://…" value={linkValue} autoFocus aria-label="Adresse du lien"
            onChange={(e) => setLinkValue(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyLink(); } if (e.key === "Escape") setLinkOpen(false); }}
          />
          <button type="button" className="btn btn-small" onClick={applyLink}>{linkValue.trim() ? "Appliquer" : "Retirer le lien"}</button>
        </div>
      )}
    </div>
  );
}
