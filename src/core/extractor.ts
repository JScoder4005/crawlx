import axios from "axios";
import * as cheerio from "cheerio";
import { getStealthHeaders } from "./stealth.js";
import type { FetchResult } from "./browser.js";

export interface ExtractOptions {
  selector?: string;
  attribute?: string;
  evalScript?: string;
}

export async function fetchStatic(
  url: string,
  options: ExtractOptions = {}
): Promise<FetchResult> {
  const start = Date.now();

  const response = await axios.get(url, {
    headers: getStealthHeaders(url),
    timeout: 30000,
    responseType: "text",
  });

  const html: string = response.data;
  const $ = cheerio.load(html);

  const title = $("title").text().trim();
  const links = $("a[href]")
    .map((_, el) => $(el).attr("href") ?? "")
    .get()
    .filter((href) => href.startsWith("http"));

  return {
    url,
    status: response.status,
    html,
    title,
    links,
    durationMs: Date.now() - start,
  };
}

export function extractWithSelector(
  html: string,
  selector: string,
  attribute?: string
): string[] {
  const $ = cheerio.load(html);
  return $(selector)
    .map((_, el) => {
      if (attribute) return $(el).attr(attribute) ?? "";
      return $(el).text().trim();
    })
    .get()
    .filter(Boolean);
}
