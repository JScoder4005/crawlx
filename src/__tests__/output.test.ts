import { formatOutput, type ScrapeRecord } from "../utils/output.js";

const mockRecords: ScrapeRecord[] = [
  { url: "https://example.com", title: "Example Domain", status: 200, durationMs: 120, linkCount: 3, extracted: ["Link 1", "Link 2"] },
  { url: "https://broken.com", title: "", status: 0, durationMs: 0, linkCount: 0, error: "ECONNREFUSED" },
];

describe("formatOutput", () => {
  describe("json", () => {
    it("returns valid JSON",           () => expect(() => JSON.parse(formatOutput(mockRecords, "json"))).not.toThrow());
    it("contains all records",         () => expect(JSON.parse(formatOutput(mockRecords, "json"))).toHaveLength(2));
    it("preserves url field",          () => expect(JSON.parse(formatOutput(mockRecords, "json"))[0].url).toBe("https://example.com"));
    it("includes error for failures",  () => expect(JSON.parse(formatOutput(mockRecords, "json"))[1].error).toBe("ECONNREFUSED"));
    it("returns [] for empty input",   () => expect(JSON.parse(formatOutput([], "json"))).toEqual([]));
  });

  describe("csv", () => {
    it("returns non-empty string",     () => expect(formatOutput(mockRecords, "csv").length).toBeGreaterThan(0));
    it("returns empty for no records", () => expect(formatOutput([], "csv")).toBe(""));
    it("contains header row",          () => { const o = formatOutput(mockRecords, "csv"); expect(o).toContain("url"); expect(o).toContain("title"); });
    it("contains record data",         () => { const o = formatOutput(mockRecords, "csv"); expect(o).toContain("example.com"); });
  });

  describe("markdown", () => {
    it("starts with heading",          () => expect(formatOutput(mockRecords, "markdown")).toMatch(/^# CrawlX/));
    it("contains record titles",       () => expect(formatOutput(mockRecords, "markdown")).toContain("## Example Domain"));
    it("falls back to URL for empty title", () => expect(formatOutput(mockRecords, "markdown")).toContain("https://broken.com"));
    it("shows error for failed records",    () => expect(formatOutput(mockRecords, "markdown")).toContain("ECONNREFUSED"));
    it("includes timestamp",           () => expect(formatOutput(mockRecords, "markdown")).toContain("Generated:"));
  });
});
