import {isSectionOpen, toggleSection} from "@/lib/accordionSections";

describe("accordionSections", () => {
  it("初期状態ではすべて開いている", () => {
    expect(isSectionOpen(new Set(), "2026年の歌ってみた・MV")).toBe(true);
  });

  it("見出しを閉じられる", () => {
    const closed = toggleSection(new Set(), "2026年の歌ってみた・MV");
    expect(isSectionOpen(closed, "2026年の歌ってみた・MV")).toBe(false);
  });

  it("閉じた見出しを開き直せる", () => {
    const closed = toggleSection(new Set(["2026年の歌ってみた・MV"]), "2026年の歌ってみた・MV");
    expect(isSectionOpen(closed, "2026年の歌ってみた・MV")).toBe(true);
  });

  it("他の見出しの開閉に影響しない", () => {
    const closed = toggleSection(new Set(), "2026年の歌ってみた・MV");
    expect(isSectionOpen(closed, "2025年の歌枠")).toBe(true);
  });
});
