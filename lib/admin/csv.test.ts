import { describe, it, expect } from "vitest";
import { csv } from "./csv";

describe("csv", () => {
  it("échappe les séparateurs et neutralise les formules", () => {
    const out = csv(["Nom", "Note"], [["Koné; Awa", '=HYPERLINK("x")'], ["Yao", true], ["Ama", null]]);
    expect(out.startsWith("﻿")).toBe(true);
    expect(out).toContain('"Koné; Awa";"\'=HYPERLINK(""x"")"');
    expect(out).toContain("Yao;oui");
    expect(out.endsWith("Ama;")).toBe(true);
  });
});
