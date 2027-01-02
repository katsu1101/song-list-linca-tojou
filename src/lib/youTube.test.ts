import { buildYouTubeEmbedUrl, buildYouTubePlayerCommand, formatDuration } from "./youTube";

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
      "https://www.youtube-nocookie.com/embed/abcdefghijk?autoplay=1&rel=0&playsinline=1&enablejsapi=1"
    );
  });

  test("開始秒数を指定できる", () => {
    expect(buildYouTubeEmbedUrl("abcdefghijk", 90)).toBe(
      "https://www.youtube-nocookie.com/embed/abcdefghijk?autoplay=1&rel=0&playsinline=1&enablejsapi=1&start=90"
    );
  });

  test("開始秒数が0のときは付けない", () => {
    expect(buildYouTubeEmbedUrl("abcdefghijk", 0)).not.toContain("start=");
  });

  test("先読み用に自動再生なし・origin付きで組み立てられる", () => {
    expect(buildYouTubeEmbedUrl("abcdefghijk", 0, {
      autoplay: false,
      origin: "https://katsu1101.github.io",
    })).toBe(
      "https://www.youtube-nocookie.com/embed/abcdefghijk?autoplay=0&rel=0&playsinline=1&enablejsapi=1&origin=https%3A%2F%2Fkatsu1101.github.io"
    );
  });
});

describe("buildYouTubePlayerCommand", () => {
  test("再生コマンドを組み立てる", () => {
    expect(buildYouTubePlayerCommand("playVideo")).toBe(
      JSON.stringify({event: "command", func: "playVideo", args: []})
    );
  });

  test("開始位置への移動コマンドを組み立てる", () => {
    expect(buildYouTubePlayerCommand("seekTo", [90, true])).toBe(
      JSON.stringify({event: "command", func: "seekTo", args: [90, true]})
    );
  });
});
