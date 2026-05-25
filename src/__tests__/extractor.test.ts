import { extractWithSelector } from "../core/extractor.js";

const SAMPLE_HTML = `
<!DOCTYPE html>
<html>
  <head><title>Test Page</title></head>
  <body>
    <h1 class="title">Hello World</h1>
    <ul>
      <li class="item">Item One</li>
      <li class="item">Item Two</li>
      <li class="item">Item Three</li>
    </ul>
    <a href="https://example.com" class="link">Example</a>
    <a href="https://github.com" class="link">GitHub</a>
    <img src="/image.png" alt="Test image" />
    <p data-value="42">Paragraph</p>
  </body>
</html>
`;

describe("extractWithSelector", () => {
  it("extracts text from a single element", () => {
    expect(extractWithSelector(SAMPLE_HTML, "h1.title")).toEqual(["Hello World"]);
  });
  it("extracts text from multiple elements", () => {
    expect(extractWithSelector(SAMPLE_HTML, "li.item")).toEqual(["Item One", "Item Two", "Item Three"]);
  });
  it("extracts href attributes", () => {
    const result = extractWithSelector(SAMPLE_HTML, "a.link", "href");
    expect(result).toContain("https://example.com");
    expect(result).toContain("https://github.com");
  });
  it("extracts src attribute", () => {
    expect(extractWithSelector(SAMPLE_HTML, "img", "src")).toEqual(["/image.png"]);
  });
  it("extracts custom data attributes", () => {
    expect(extractWithSelector(SAMPLE_HTML, "p[data-value]", "data-value")).toEqual(["42"]);
  });
  it("returns empty array when nothing matches", () => {
    expect(extractWithSelector(SAMPLE_HTML, ".nonexistent")).toEqual([]);
  });
  it("returns empty array for empty HTML", () => {
    expect(extractWithSelector("", "h1")).toEqual([]);
  });
  it("trims whitespace", () => {
    expect(extractWithSelector("<div>  spaced  </div>", "div")).toEqual(["spaced"]);
  });
  it("filters empty strings", () => {
    const html = "<ul><li></li><li>Content</li><li>  </li></ul>";
    expect(extractWithSelector(html, "li")).toEqual(["Content"]);
  });
});
