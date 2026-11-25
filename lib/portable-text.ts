import { toHTML } from "@portabletext/to-html";

type ImageRefResolver = (assetRef: string) => string | undefined;

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Convertit le texte riche Sanity (Portable Text) en HTML, pour la migration.
export function portableTextToHtml(blocks: unknown, resolveImage: ImageRefResolver = () => undefined): string {
  if (!Array.isArray(blocks) || blocks.length === 0) return "";
  return toHTML(blocks, {
    onMissingComponent: false,
    components: {
      types: {
        image: ({ value }: { value: { asset?: { _ref?: string }; alt?: string } }) => {
          const src = value.asset?._ref ? resolveImage(value.asset._ref) : undefined;
          return src ? `<img src="${escape(src)}" alt="${escape(value.alt ?? "")}" />` : "";
        },
      },
      hardBreak: () => "<br />",
    },
  });
}
