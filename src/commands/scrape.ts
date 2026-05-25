import chalk from "chalk";
import ora from "ora";
import pLimit from "p-limit";
import { fetchStatic, extractWithSelector } from "../core/extractor.js";
import { fetchWithBrowser, closeBrowser } from "../core/browser.js";
import { formatOutput, type OutputFormat, type ScrapeRecord } from "../utils/output.js";

export interface ScrapeOptions {
  js: boolean;
  concurrency: number;
  selector?: string;
  attribute?: string;
  eval?: string;
  format: OutputFormat;
  output?: string;
  quiet: boolean;
}

export async function runScrape(urls: string[], options: ScrapeOptions): Promise<void> {
  const limit = pLimit(options.concurrency);
  const results: ScrapeRecord[] = [];

  if (!options.quiet) {
    console.log(
      chalk.bold("\n🕷  CrawlX") +
        chalk.gray(` — scraping ${urls.length} URLs with concurrency ${options.concurrency}\n`)
    );
  }

  const spinner = options.quiet ? null : ora("Starting workers...").start();
  let done = 0;

  const tasks = urls.map((url) =>
    limit(async () => {
      try {
        const result = options.js
          ? await fetchWithBrowser(url, { evalScript: options.eval })
          : await fetchStatic(url, { evalScript: options.eval });

        let extracted: string | string[] | undefined;
        if (options.selector) {
          extracted = extractWithSelector(result.html, options.selector, options.attribute);
        } else if (options.eval && result.evalResult !== undefined) {
          extracted = String(result.evalResult);
        }

        done++;
        if (spinner) {
          spinner.text = `[${done}/${urls.length}] ${chalk.cyan(url)} ${chalk.gray(result.durationMs + "ms")}`;
        }

        results.push({
          url,
          title: result.title,
          status: result.status,
          durationMs: result.durationMs,
          linkCount: result.links.length,
          extracted,
        });
      } catch (err) {
        done++;
        if (spinner) spinner.text = `[${done}/${urls.length}] ${chalk.red("✗")} ${url}`;
        results.push({ url, title: "", status: 0, durationMs: 0, linkCount: 0, error: (err as Error).message });
      }
    })
  );

  await Promise.all(tasks);
  if (options.js) await closeBrowser();

  const successful = results.filter((r) => !r.error).length;
  const failed = results.filter((r) => r.error).length;

  spinner?.succeed(
    `Done — ${chalk.green(successful + " succeeded")}, ${failed > 0 ? chalk.red(failed + " failed") : chalk.gray("0 failed")}`
  );

  const output = formatOutput(results, options.format);

  if (options.output) {
    const { writeFile } = await import("fs/promises");
    await writeFile(options.output, output, "utf-8");
    console.log(chalk.green("\n✓ Saved to " + options.output));
  } else {
    console.log("\n" + output);
  }
}
