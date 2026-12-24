/** #654 — names.ts keyword tables: format intent (first match wins, case-insensitive) and source hints. */
import { describe, it, expect } from "vitest";
import { detectFormatIntent, detectSourceHints } from "../src/search/names.js";

describe("detectFormatIntent (#654)", () => {
  it("maps the first format keyword, case-insensitively", () => {
    expect(detectFormatIntent(["Ballarat", "Photographs", "newspaper"])).toBe("image");
    expect(detectFormatIntent(["menzies", "speech"])).toBe("text");
    expect(detectFormatIntent(["shipwreck"])).toBe("place");
  });
  it("returns undefined when no word is a format keyword", () => {
    expect(detectFormatIntent(["gold", "rush", "1851"])).toBeUndefined();
  });
});

describe("detectSourceHints (#654)", () => {
  it("returns every source whose keyword appears as a substring, in table order", () => {
    expect(detectSourceHints("Menzies newspaper coverage")).toEqual(["trove", "pm-transcripts"]);
    expect(detectSourceHints("VPRS 515 heritage listed shipwreck")).toEqual(["prov", "vhd", "wa-museum"]);
  });
  it("returns [] for a query with no hint", () => {
    expect(detectSourceHints("eureka stockade")).toEqual([]);
  });
});
