import { describe, expect, it } from "vitest";
import { recommendPack, type Answers } from "@/lib/diagnostic";

const base: Answers = { postes: "1-10", objectif: "continuite", indicateurs: false, gouvernance: false, support: "aucun" };

describe("recommendPack", () => {
  it("continuité seule → Essential", () => expect(recommendPack(base)).toBe("essential"));
  it("suivi d'indicateurs → Performance", () => expect(recommendPack({ ...base, indicateurs: true })).toBe("performance"));
  it("gouvernance et comité de pilotage → Strategic", () => expect(recommendPack({ ...base, indicateurs: true, gouvernance: true })).toBe("strategic"));
});
