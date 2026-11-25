import { describe, it, expect } from "vitest";
import { sanitizeRichText } from "./html";

describe("sanitizeRichText", () => {
  it("garde la mise en forme éditoriale", () => {
    const html = '<h2>Titre</h2><p><strong>gras</strong> <em>it</em> <a href="https://x.com">lien</a></p><ul><li>a</li></ul><img src="https://blob.example/x.jpg" alt="x">';
    expect(sanitizeRichText(html)).toBe(
      html
        .replace('<a href="https://x.com">', '<a href="https://x.com" target="_blank" rel="noopener noreferrer">')
        .replace('alt="x">', 'alt="x" />'),
    );
  });
  it("supprime les scripts et les gestionnaires d'événements", () => {
    const out = sanitizeRichText('<p onclick="alert(1)">ok</p><script>alert(1)</script>');
    expect(out).toBe("<p>ok</p>");
  });
  it("supprime les liens javascript:", () => {
    expect(sanitizeRichText('<a href="javascript:alert(1)">x</a>')).not.toContain("javascript");
  });
  it("garde les liens internes sans les ouvrir dans un nouvel onglet", () => {
    expect(sanitizeRichText('<a href="/contact">c</a>')).toBe('<a href="/contact">c</a>');
  });
});
