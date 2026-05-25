import { chromium, type Browser, type Page } from "playwright";
import { STEALTH_SCRIPT } from "./stealth.js";

export interface BrowserOptions {
  headless?: boolean;
  timeout?: number;
  waitUntil?: "load" | "domcontentloaded" | "networkidle";
}

export interface FetchResult {
  url: string;
  status: number;
  html: string;
  title: string;
  links: string[];
  evalResult?: unknown;
  durationMs: number;
}

let browserInstance: Browser | null = null;

export async function getBrowser(): Promise<Browser> {
  if (!browserInstance) {
    browserInstance = await chromium.launch({ headless: true });
  }
  return browserInstance;
}

export async function closeBrowser(): Promise<void> {
  if (browserInstance) {
    await browserInstance.close();
    browserInstance = null;
  }
}

export async function fetchWithBrowser(
  url: string,
  options: BrowserOptions & { evalScript?: string } = {}
): Promise<FetchResult> {
  const { timeout = 30000, waitUntil = "load", evalScript } = options;
  const start = Date.now();

  const browser = await getBrowser();
  const context = await browser.newContext({
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36",
    extraHTTPHeaders: { "Accept-Language": "en-US,en;q=0.9" },
  });

  const page: Page = await context.newPage();
  await page.addInitScript(STEALTH_SCRIPT);
  await page.route("**/*.{png,jpg,jpeg,gif,webp,svg,woff,woff2,ttf,eot}", (route) =>
    route.abort()
  );

  let status = 0;
  page.on("response", (res) => {
    if (res.url() === url) status = res.status();
  });

  await page.goto(url, { waitUntil, timeout });

  const html = await page.content();
  const title = await page.title();
  const links = await page.$$eval("a[href]", (els) =>
    els
      .map((el) => (el as { href: string }).href)
      .filter((href) => href.startsWith("http"))
  );

  let evalResult: unknown;
  if (evalScript) {
    evalResult = await page.evaluate(evalScript);
  }

  await context.close();

  return { url, status, html, title, links, evalResult, durationMs: Date.now() - start };
}
