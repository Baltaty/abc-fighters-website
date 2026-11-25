import { moveAction } from "@/app/admin/actions";

export function MoveButtons({ kind, id, first, last }: { kind: "joueur" | "partenaire" | "produit"; id: number; first: boolean; last: boolean }) {
  return (
    <form action={moveAction} style={{ display: "inline-flex", gap: 4 }}>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      <button className="btn btn-icon" name="dir" value="up" disabled={first} aria-label="Monter" title="Monter">↑</button>
      <button className="btn btn-icon" name="dir" value="down" disabled={last} aria-label="Descendre" title="Descendre">↓</button>
    </form>
  );
}
