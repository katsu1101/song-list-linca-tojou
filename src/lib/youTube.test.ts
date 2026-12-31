import { formatDuration } from "./youTube";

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
