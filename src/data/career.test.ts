import { describe, expect, it } from "vitest";
import { getCareer } from "./career";

describe("getCareer", () => {
  it("provides entries for both locales with matching ids", () => {
    const ja = getCareer("ja");
    const en = getCareer("en");

    expect(ja.length).toBeGreaterThan(0);
    expect(en.map((e) => e.id)).toEqual(ja.map((e) => e.id));
  });

  it("merges the localized text into each entry", () => {
    const [ja] = getCareer("ja");
    const [en] = getCareer("en");

    expect(ja).not.toHaveProperty("localized");
    expect(en.tags).toEqual(ja.tags);
    expect(en.period).not.toBe(ja.period);
  });

  it("appends the elapsed time to the ongoing entry", () => {
    const now = new Date("2026-12-26");

    expect(getCareer("ja", now)[0].period).toBe("2025年4月 - 現在 (1年9ヶ月)");
    expect(getCareer("en", now)[0].period).toBe(
      "Apr 2025 - Present (1 year 9 months)",
    );
  });
});
