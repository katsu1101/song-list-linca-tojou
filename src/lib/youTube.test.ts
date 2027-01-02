import { buildYouTubeEmbedUrl, formatDuration } from "./youTube";

describe("formatDuration", () => {
  test("時・分・秒を日本語表記にする", () => {
    expect(formatDuration("PT1H2M3S")).toBe("1時間2分3秒");
  });

  test("分と秒だけのとき", () => {
    expect(formatDuration("PT3M45S")).toBe("3分45秒");
  });

  test("秒だけのとき", () => {
    expect(formatDuration("PT30S")).toBe("30秒");
  });

  test("0秒のとき", () => {
    expect(formatDuration("PT0S")).toBe("0秒");
  });

  test("空文字は空文字のまま", () => {
    expect(formatDuration("")).toBe("");
  });
});

describe("buildYouTubeEmbedUrl", () => {
  test("プライバシー強化モードの埋め込みURLになる", () => {
    expect(buildYouTubeEmbedUrl("abcdefghijk")).toBe(
      "https://www.youtube-nocookie.com/embed/abcdefghijk?autoplay=1&rel=0"
    );
  });

  test("開始秒数を指定できる", () => {
    expect(buildYouTubeEmbedUrl("abcdefghijk", 90)).toBe(
      "https://www.youtube-nocookie.com/embed/abcdefghijk?autoplay=1&rel=0&start=90"
    );
  });

  test("開始秒数が0のときは付けない", () => {
    expect(buildYouTubeEmbedUrl("abcdefghijk", 0)).not.toContain("start=");
  });
});
