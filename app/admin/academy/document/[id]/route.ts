import { getCurrentUser } from "@/lib/auth/session";
import { parseId } from "@/lib/admin/parse";
import { documentInscription } from "@/lib/espace/inscriptions";

// Pièces jointes des inscriptions : visibles uniquement par un administrateur connecté.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getCurrentUser())) return new Response("Non autorisé", { status: 401 });
  const id = parseId((await params).id);
  const doc = id ? await documentInscription(id) : null;
  if (!doc) return new Response("Introuvable", { status: 404 });
  return new Response(new Uint8Array(doc.contenu), {
    headers: {
      "Content-Type": doc.contentType,
      "Content-Disposition": `inline; filename="${doc.nomFichier.replace(/[^\w.\- ]/g, "_")}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
