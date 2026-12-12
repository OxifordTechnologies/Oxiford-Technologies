import { describe, expect, it } from "vitest";
import { formatDate, isAllowedImage, parseBlocks, projectStatusLabel } from "./content";

describe("projectStatusLabel", () => {
  it("maps database values to visitor labels", () => {
    expect(projectStatusLabel("concept")).toBe("Concept Project");
    expect(projectStatusLabel("demo")).toBe("Product Demo");
    expect(projectStatusLabel("live")).toBe("Live Product");
    expect(projectStatusLabel("client_work")).toBe("Client Project");
  });
  it("falls back to the honest label for unknown values", () => {
    expect(projectStatusLabel("anything-else")).toBe("Concept Project");
  });
});

describe("isAllowedImage", () => {
  it("allows local files and this project's Supabase storage only", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://abc.supabase.co";
    expect(isAllowedImage("/logo/oxiford-mark.png")).toBe(true);
    expect(isAllowedImage("https://abc.supabase.co/storage/v1/object/public/site-media/a.png")).toBe(true);
    expect(isAllowedImage("https://evil.example.com/a.png")).toBe(false);
    expect(isAllowedImage(null)).toBe(false);
  });
});

describe("parseBlocks", () => {
  it("parses headings, lists and paragraphs, and keeps HTML as plain text", () => {
    expect(parseBlocks("## T\nA\nB\n\n- x\n- y\n\n<b>hi</b>")).toEqual([
      { type: "h2", text: "T" }, { type: "p", text: "A B" }, { type: "ul", items: ["x", "y"] }, { type: "p", text: "<b>hi</b>" },
    ]);
  });
});

describe("formatDate", () => {
  it("formats in en-GB", () => expect(formatDate("2026-12-07T10:00:00Z")).toBe("7 December 2026"));
});
