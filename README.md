# 🕷 CrawlX

> Fast, stealthy CLI web scraper with JavaScript rendering, parallel scraping, and multi-format output.

[![Tests](https://img.shields.io/badge/tests-31%20passing-brightgreen)](#)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](#)
[![License](https://img.shields.io/badge/license-MIT-green)](#)
[![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](#)

---

## What is CrawlX?

CrawlX is a command-line web scraping tool built with TypeScript. It handles both **static HTML** pages (via Axios + Cheerio) and **JavaScript-rendered** pages (via Playwright headless browser). Ships with stealth headers, parallel scraping, and three output formats: JSON, CSV, and Markdown.

Inspired by [obscura](https://github.com/h4ckf0r0day/obscura) — a Rust-based headless browser for AI agents.

---

## Features

- **`fetch`** — Scrape a single URL, dump HTML/text/links or extract via CSS selectors
- **`scrape`** — Scrape multiple URLs in parallel with configurable concurrency
- **Stealth** — Randomized User-Agent rotation, realistic browser headers, `navigator.webdriver` patching
- **JS rendering** — Full JavaScript execution via Playwright (React, Vue, SPAs)
- **Output formats** — JSON, CSV, Markdown
- **CSS selector extraction** — Pull specific elements with `--selector`
- **JS eval** — Run JavaScript in page context with `--eval`
- **File output** — Save results to disk with `--output`

---

## Requirements

- Node.js 18+
- npm 9+

---

## Setup

```bash
git clone https://github.com/JScoder4005/crawlx.git
cd crawlx
npm install
npm run build

# Only needed for --js flag (headless browser)
npx playwright install chromium
```

---

## Usage

### fetch — Single URL

```bash
# Dump raw HTML
node dist/cli.js fetch https://example.com --dump html

# Extract with CSS selector
node dist/cli.js fetch https://news.ycombinator.com --selector ".titleline > a"

# Extract attribute
node dist/cli.js fetch https://example.com --selector "img" --attribute src

# JS-rendered page (React/Vue/SPA)
node dist/cli.js fetch https://example.com --js --selector "h1"

# Wait for network idle
node dist/cli.js fetch https://example.com --js --wait-until networkidle

# Save to markdown file
node dist/cli.js fetch https://example.com --format markdown --output result.md
```

### scrape — Multiple URLs in parallel

```bash
# Scrape 3 URLs
node dist/cli.js scrape https://site1.com https://site2.com https://site3.com

# With CSS selector + CSV output
node dist/cli.js scrape https://s1.com https://s2.com --selector "h1" --format csv --output out.csv

# Control concurrency
node dist/cli.js scrape https://s1.com https://s2.com --concurrency 10

# JS rendering + markdown report
node dist/cli.js scrape https://s1.com https://s2.com --js --format markdown --output report.md
```

---

## CLI Reference

### `fetch <url>`

| Flag | Default | Description |
|---|---|---|
| `--js` | `false` | Use headless browser |
| `--dump <type>` | `html` | `html` \| `text` \| `links` |
| `--selector <css>` | — | CSS selector to extract |
| `--attribute <attr>` | — | Attribute instead of text |
| `--eval <script>` | — | JS expression in page |
| `--wait-until <event>` | `load` | `load` \| `domcontentloaded` \| `networkidle` |
| `--format <fmt>` | `json` | `json` \| `csv` \| `markdown` |
| `--output <file>` | — | Save to file |
| `--quiet` | `false` | Suppress progress |

### `scrape <urls...>`

| Flag | Default | Description |
|---|---|---|
| `--js` | `false` | Use headless browser |
| `--concurrency <n>` | `5` | Parallel workers |
| `--selector <css>` | — | CSS selector per page |
| `--attribute <attr>` | — | Attribute to extract |
| `--eval <script>` | — | JS expression per page |
| `--format <fmt>` | `json` | `json` \| `csv` \| `markdown` |
| `--output <file>` | — | Save to file |
| `--quiet` | `false` | Suppress progress |

---

## How It Works

```
crawlx fetch <url>
        │
        ├── Static mode (default)
        │     axios.get(url)          ← HTTP + stealth headers
        │     cheerio.load(html)      ← Parse HTML
        │     $(selector).text()      ← Extract data
        │
        └── JS mode (--js)
              playwright.launch()     ← Headless Chromium
              addInitScript(stealth)  ← Patch webdriver fingerprint
              page.goto(url)          ← Full JS execution
              page.$$eval(selector)   ← Extract from live DOM
```

---

## Project Structure

```
crawlx/
├── src/
│   ├── cli.ts                  ← CLI entry point
│   ├── commands/
│   │   ├── fetch.ts            ← Single URL logic
│   │   └── scrape.ts           ← Parallel scrape logic
│   ├── core/
│   │   ├── browser.ts          ← Playwright headless browser
│   │   ├── extractor.ts        ← Axios + Cheerio static fetch
│   │   └── stealth.ts          ← Headers, UA rotation, stealth script
│   ├── utils/
│   │   └── output.ts           ← JSON / CSV / Markdown formatters
│   └── __tests__/
│       ├── stealth.test.ts
│       ├── extractor.test.ts
│       └── output.test.ts
├── package.json
├── tsconfig.json
└── README.md
```

---

## Development

```bash
npm test             # run all tests
npm run build        # compile TypeScript
```

---

## Tech Stack

| Tool | Purpose |
|---|---|
| TypeScript 5.3 | Language |
| Commander.js | CLI framework |
| Axios | HTTP client |
| Cheerio | HTML parser |
| Playwright | Headless browser |
| p-limit | Concurrency control |
| json2csv | CSV output |
| Chalk + Ora | Terminal UI |
| Jest + ts-jest | Testing |

---

## Roadmap

- [ ] Proxy support
- [ ] Cookie/session persistence
- [ ] Rate limiting with delay
- [ ] Sitemap crawl mode
- [ ] Docker image
- [ ] npm publish

---

## License

MIT © [Uday Kumar M](https://github.com/JScoder4005)
