import chalk from "chalk";
import ora from "ora";
import { fetchStatic, extractWithSelector } from "../core/extractor.js";
import { fetchWithBrowser } from "../core/browser.js";
import { formatOutput, type OutputFormat } from "../utils/output.js";

export interface FetchOptions {
  js: boolean;
  dump: "html" | "text" | "links";
  selector?: string;
  attribute?: string;
  eval?: string;
  format: OutputFormat;
  output?: string;
  quiet: boolean;
  waitUntil?: "load" | "domcontentloaded" | "networkidle";
}

export async function runFetch(url: string, options: FetchOptions): Promise<void> {
  const spinner = options.quiet ? null : ora(`Fetching ${chalk.cyan(url)}`).start();

  try {
    const result = options.js
      ? await fetchWithBrowser(url, { waitUntil: options.waitUntil ?? "load", evalScript: options.eval })
      : await fetchStatic(url, { evalScript: options.eval });

    spinner?.succeed(`${chalk.green("✓")} ${url} ${chalk.gray(`[${result.status}] ${result.durationMs}ms`)}`);

    let extracted: string | string[] | undefined;

    if (options.selector) {
      extracted = extractWithSelector(result.html, options.selector, options.attribute);
    } else if (options.eval && result.evalResult !== undefined) {
      extracted = String(result.evalResult);
    }

    if (options.dump === "html" && !options.selector && !options.eval) {
      console.log(result.html);
      return;
    }

    if (options.dump === "text" && !options.selector) {
      console.log(result.html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim());
      return;
    }

    if (options.dump === "links" && !options.selector) {
      const output = formatOutput(
        [{ url, title: result.title, status: result.status, durationMs: result.durationMs, linkCount: result.links.length, extracted: result.links }],
        options.format
      );
      await writeOutput(output, options.output);
      return;
    }

    const record = {
      url,
      title: result.title,
      status: result.status,
      durationMs: result.durationMs,
      linkCount: result.links.length,
      extracted,
    };

    const output = formatOutput([record], options.format);
    await writeOutput(output, options.output);
  } catch (err) {
    spinner?.fail(`${chalk.red("✗")} Failed: ${(err as Error).message}`);
    process.exit(1);
  }
}

async function writeOutput(content: string, filePath?: string): Promise<void> {
  if (filePath) {
    const { writeFile } = await import("fs/promises");
    await writeFile(filePath, content, "utf-8");
    console.log(chalk.green(`✓ Saved to ${filePath}`));
  } else {
    console.log(content);
  }
}
