"use client";

import { useFormStatus } from "react-dom";
import { Icon } from "./Icon";

function Inner({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-danger" disabled={pending}>
      <Icon name="trash" />
      {pending ? "Suppression…" : label}
    </button>
  );
}

export function DeleteButton({
  action, id, label = "Supprimer", confirmMessage,
}: { action: (fd: FormData) => Promise<void>; id: number; label?: string; confirmMessage: string }) {
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(confirmMessage)) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <Inner label={label} />
    </form>
  );
}
