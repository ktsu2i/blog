import { describe, expect, it } from "vitest";
import {
  cn,
  compareByDateDesc,
  formatDate,
  formatMonthsSince,
  toDateAttr,
} from "./utils";

describe("cn", () => {
  it("joins conditional classes and resolves Tailwind conflicts", () => {
    // oxlint-disable-next-line no-constant-binary-expression
    expect(cn("px-2", false && "hidden", ["py-1"], "px-4")).toBe("py-1 px-4");
  });
});

describe("compareByDateDesc", () => {
  it("sorts newest first", () => {
    const items = [
      { date: "2024-01-01" },
      { date: "2025-02-01" },
      { date: "2024-06-01" },
    ];

    expect(items.sort(compareByDateDesc).map((item) => item.date)).toEqual([
      "2025-02-01",
      "2024-06-01",
      "2024-01-01",
    ]);
  });
});

describe("formatDate", () => {
  it("formats per locale", () => {
    expect(formatDate("2024-06-01", "ja")).toBe("2024年6月1日");
    expect(formatDate("2024-06-01", "en")).toBe("Jun 1, 2024");
  });

  it("uses JST regardless of the runtime time zone", () => {
    expect(formatDate("2026-02-24T23:00:00.000Z", "ja")).toBe("2026年2月25日");
    expect(formatDate("2025-12-17T15:00:00.000Z", "en")).toBe("Dec 18, 2025");
  });
});

describe("toDateAttr", () => {
  it("returns the JST date as YYYY-MM-DD", () => {
    expect(toDateAttr("2024-06-01")).toBe("2024-06-01");
    expect(toDateAttr("2026-02-24T23:00:00.000Z")).toBe("2026-02-25");
  });
});

describe("formatMonthsSince", () => {
  it.each([
    ["2025-04-01", "1ヶ月", "1 month"],
    ["2026-02-10", "11ヶ月", "11 months"],
    ["2026-03-10", "1年", "1 year"],
    ["2026-12-26", "1年9ヶ月", "1 year 9 months"],
    ["2027-04-10", "2年1ヶ月", "2 years 1 month"],
  ])("counts both end months as of %s", (now, ja, en) => {
    expect(formatMonthsSince("2025-04", new Date(now), "ja")).toBe(ja);
    expect(formatMonthsSince("2025-04", new Date(now), "en")).toBe(en);
  });

  it("switches months at midnight JST", () => {
    const now = new Date("2025-04-30T15:00:00.000Z");
    expect(formatMonthsSince("2025-04", now, "ja")).toBe("2ヶ月");
  });
});
