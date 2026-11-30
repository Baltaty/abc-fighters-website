import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, VIDEO_TYPES, MAX_VIDEO_BYTES } from "@/lib/storage";

// Délivre un jeton d'envoi direct navigateur → Vercel Blob (évite la limite de 4,5 Mo des fonctions).
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as HandleUploadBody;
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!(await getCurrentUser())) throw new Error("Non autorisé");
        if (pathname.startsWith("images/")) {
          return { allowedContentTypes: IMAGE_TYPES, maximumSizeInBytes: MAX_IMAGE_BYTES, addRandomSuffix: true };
        }
        if (pathname.startsWith("videos/")) {
          return { allowedContentTypes: VIDEO_TYPES, maximumSizeInBytes: MAX_VIDEO_BYTES, addRandomSuffix: true };
        }
        throw new Error("Chemin invalide");
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
