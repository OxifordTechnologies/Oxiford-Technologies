import { describe, expect, it } from "vitest";
import { escapeCsvCell, toCsv } from "./csv";

describe("CSV export safety", () => {
  it("neutralizes spreadsheet formula injection prefixes", () => {
    expect(escapeCsvCell("=SUM(A1:A2)")).toBe("'=SUM(A1:A2)");
    expect(escapeCsvCell("+1234")).toBe("'+1234");
    expect(escapeCsvCell("-cmd")).toBe("'-cmd");
    expect(escapeCsvCell("@alert")).toBe("'@alert");
  });

  it("quotes commas, quotes, and newlines per RFC 4180", () => {
    expect(escapeCsvCell('Hello, "World"')).toBe('"Hello, ""World"""');
    expect(toCsv(["Name", "Note"], [["Alice", "Line1\nLine2"]])).toBe('Name,Note\r\nAlice,"Line1\nLine2"');
  });
});
