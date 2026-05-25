#!/usr/bin/env node
import { Command } from "commander";
import chalk from "chalk";
import { runFetch } from "./commands/fetch.js";
import { runScrape } from "./commands/scrape.js";
import type { OutputFormat } from "./utils/output.js";

const program = new Command();

program
  .name("crawlx")
  .description(chalk.bold("CrawlX") + " — Fast, stealthy CLI web scraper with JS rendering")
  .version("1.0.0");

program
  .command("fetch <url>")
  .description("Fetch and extract data from a single URL")
  .option("--js", "Use headless browser (renders JavaScript)", false)
  .option("--dump <type>", "Output type: html | text | links", "html")
  .option("--selector <css>", "CSS selector to extract text from")
  .option("--attribute <attr>", "Extract attribute value instead of text")
  .option("--eval <script>", "JavaScript expression to evaluate in page context")
  .option("--wait-until <event>", "Wait for: load | domcontentloaded | networkidle", "load")
  .option("--format <fmt>", "Output format: json | csv | markdown", "json")
  .option("--output <file>", "Save output to file instead of stdout")
  .option("--quiet", "Suppress progress output", false)
  .action(async (url: string, opts) => {
    await runFetch(url, {
      js: opts.js,
      dump: opts.dump,
      selector: opts.selector,
      attribute: opts.attribute,
      eval: opts.eval,
      waitUntil: opts.waitUntil,
      format: opts.format as OutputFormat,
      output: opts.output,
      quiet: opts.quiet,
    });
  });

program
  .command("scrape <urls...>")
  .description("Scrape multiple URLs in parallel")
  .option("--js", "Use headless browser (renders JavaScript)", false)
  .option("--concurrency <n>", "Number of parallel workers", "5")
  .option("--selector <css>", "CSS selector to extract from each page")
  .option("--attribute <attr>", "Extract attribute value instead of text")
  .option("--eval <script>", "JavaScript expression to evaluate on each page")
  .option("--format <fmt>", "Output format: json | csv | markdown", "json")
  .option("--output <file>", "Save output to file")
  .option("--quiet", "Suppress progress output", false)
  .action(async (urls: string[], opts) => {
    await runScrape(urls, {
      js: opts.js,
      concurrency: parseInt(opts.concurrency, 10),
      selector: opts.selector,
      attribute: opts.attribute,
      eval: opts.eval,
      format: opts.format as OutputFormat,
      output: opts.output,
      quiet: opts.quiet,
    });
  });

program.parse(process.argv);
