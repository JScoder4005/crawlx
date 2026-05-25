import { getRandomUserAgent, getStealthHeaders, STEALTH_SCRIPT } from "../core/stealth.js";

describe("stealth", () => {
  describe("getRandomUserAgent", () => {
    it("returns a non-empty string", () => {
      expect(typeof getRandomUserAgent()).toBe("string");
      expect(getRandomUserAgent().length).toBeGreaterThan(0);
    });
    it("contains Mozilla", () => {
      expect(getRandomUserAgent()).toMatch(/Mozilla/);
    });
    it("returns different agents across calls", () => {
      const agents = new Set(Array.from({ length: 20 }, () => getRandomUserAgent()));
      expect(agents.size).toBeGreaterThan(1);
    });
  });

  describe("getStealthHeaders", () => {
    const url = "https://example.com/path";
    it("returns required headers", () => {
      const h = getStealthHeaders(url);
      expect(h["User-Agent"]).toBeDefined();
      expect(h["Accept"]).toBeDefined();
      expect(h["Accept-Language"]).toBeDefined();
      expect(h["Referer"]).toBeDefined();
    });
    it("sets Referer to origin only", () => {
      expect(getStealthHeaders(url)["Referer"]).toBe("https://example.com");
    });
    it("includes DNT header", () => {
      expect(getStealthHeaders(url)["DNT"]).toBe("1");
    });
  });

  describe("STEALTH_SCRIPT", () => {
    it("is a non-empty string", () => {
      expect(typeof STEALTH_SCRIPT).toBe("string");
      expect(STEALTH_SCRIPT.trim().length).toBeGreaterThan(0);
    });
    it("patches navigator.webdriver", () => {
      expect(STEALTH_SCRIPT).toContain("webdriver");
    });
  });
});
