import { Parser } from "json2csv";

export type OutputFormat = "json" | "csv" | "markdown";

export interface ScrapeRecord {
  url: string;
  title: string;
  status: number;
  durationMs: number;
  linkCount: number;
  extracted?: string | string[] | unknown;
  error?: string;
}

export function formatOutput(records: ScrapeRecord[], format: OutputFormat): string {
  switch (format) {
    case "json":     return JSON.stringify(records, null, 2);
    case "csv":      return toCSV(records);
    case "markdown": return toMarkdown(records);
    default:         return JSON.stringify(records, null, 2);
  }
}

function toCSV(records: ScrapeRecord[]): string {
  if (records.length === 0) return "";
  const fields = ["url", "title", "status", "durationMs", "linkCount", "extracted", "error"];
  const parser = new Parser({ fields });
  return parser.parse(records);
}

function toMarkdown(records: ScrapeRecord[]): string {
  const lines: string[] = [
    "# CrawlX Scrape Results",
    "",
    `> Generated: ${new Date().toISOString()}  `,
    `> Total URLs: ${records.length}`,
    "",
    "---",
    "",
  ];

  for (const r of records) {
    lines.push(`## ${r.title || r.url}`);
    lines.push("");
    lines.push(`| Field | Value |`);
    lines.push(`|---|---|`);
    lines.push(`| URL | ${r.url} |`);
    lines.push(`| Status | ${r.status || "—"} |`);
    lines.push(`| Duration | ${r.durationMs}ms |`);
    lines.push(`| Links found | ${r.linkCount} |`);
    if (r.extracted) {
      const val = Array.isArray(r.extracted) ? r.extracted.join(", ") : String(r.extracted);
      lines.push(`| Extracted | ${val} |`);
    }
    if (r.error) lines.push(`| ❌ Error | ${r.error} |`);
    lines.push("");
  }

  return lines.join("\n");
}
