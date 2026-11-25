import { describe, it, expect } from "vitest";
import { portableTextToHtml } from "./portable-text";

const span = (text: string, marks: string[] = []) => ({ _type: "span", _key: Math.random().toString(), text, marks });

describe("portableTextToHtml", () => {
  it("convertit paragraphes, titres et marques", () => {
    const html = portableTextToHtml([
      { _type: "block", _key: "1", style: "h2", markDefs: [], children: [span("Responsable")] },
      { _type: "block", _key: "2", style: "normal", markDefs: [], children: [span("Site "), span("abc.com", ["strong"]), span(" ok", ["em"])] },
    ]);
    expect(html).toBe("<h2>Responsable</h2><p>Site <strong>abc.com</strong><em> ok</em></p>");
  });
  it("convertit les liens", () => {
    const html = portableTextToHtml([
      { _type: "block", _key: "1", style: "normal", markDefs: [{ _key: "l1", _type: "link", href: "https://fb.com/x" }], children: [span("#WeAreFighters", ["l1"])] },
    ]);
    expect(html).toContain('<a href="https://fb.com/x"');
    expect(html).toContain("#WeAreFighters</a>");
  });
  it("convertit les retours à la ligne en <br>", () => {
    const html = portableTextToHtml([{ _type: "block", _key: "1", style: "normal", markDefs: [], children: [span("a\n\nb")] }]);
    expect(html).toBe("<p>a<br /><br />b</p>");
  });
  it("remplace les images par l'URL fournie par le résolveur", () => {
    const html = portableTextToHtml(
      [{ _type: "image", _key: "i", asset: { _ref: "image-abc-10x10-jpg" } }],
      (ref) => `https://cdn.example/${ref}.jpg`,
    );
    expect(html).toBe('<img src="https://cdn.example/image-abc-10x10-jpg.jpg" alt="" />');
  });
  it("renvoie une chaîne vide pour un contenu vide", () => {
    expect(portableTextToHtml(undefined)).toBe("");
  });
});
