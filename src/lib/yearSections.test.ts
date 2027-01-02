import {groupByYear, isYearOpen, toggleClosedYear, yearOfHeading} from "@/lib/yearSections";

describe("yearOfHeading", () => {
  it("最初の4文字が数字なら年を返す", () => {
    expect(yearOfHeading("2026年の歌ってみた・MV")).toBe("2026");
    expect(yearOfHeading("2025年12月31日")).toBe("2025");
  });

  it("年で始まらない見出しは null", () => {
    expect(yearOfHeading("歌ってみた")).toBeNull();
    expect(yearOfHeading("202年の歌")).toBeNull();
    expect(yearOfHeading("")).toBeNull();
  });
});

describe("groupByYear", () => {
  it("同じ年の見出しを1つの大項目にまとめる", () => {
    const groups = groupByYear([
      ["2026年の歌ってみた・MV", 1],
      ["2026年の配信", 2],
      ["2025年の配信", 3],
    ]);
    expect(groups).toEqual([
      {year: "2026", entries: [["2026年の歌ってみた・MV", 1], ["2026年の配信", 2]]},
      {year: "2025", entries: [["2025年の配信", 3]]},
    ]);
  });

  it("年でまとめられない見出しは単独で残し、並び順を保つ", () => {
    const groups = groupByYear([
      ["その他", 1],
      ["2026年の配信", 2],
    ]);
    expect(groups).toEqual([
      {year: null, entries: [["その他", 1]]},
      {year: "2026", entries: [["2026年の配信", 2]]},
    ]);
  });
});

describe("toggleClosedYear / isYearOpen", () => {
  it("開閉を切り替え、元の集合は変えない", () => {
    const closed = new Set<string>();
    const next = toggleClosedYear(closed, "2026");
    expect(next.has("2026")).toBe(true);
    expect(closed.has("2026")).toBe(false);
    expect(toggleClosedYear(next, "2026").has("2026")).toBe(false);
  });

  it("検索中は閉じていても開く", () => {
    const closed = new Set(["2026"]);
    expect(isYearOpen(closed, "2026", false)).toBe(false);
    expect(isYearOpen(closed, "2026", true)).toBe(true);
    expect(isYearOpen(closed, "2025", false)).toBe(true);
  });
});
