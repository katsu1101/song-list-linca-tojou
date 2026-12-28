import { formatDateYmd } from "./dateFormat";

describe("formatDateYmd", () => {
  test("ISO文字列を YYYY/MM/DD HH:mm 形式にする", () => {
    // ローカル時刻で組み立てた日付を使い、タイムゾーンに依存しないようにする
    const local = new Date(2026, 11, 28, 9, 5);
    expect(formatDateYmd(local.toISOString())).toBe("2026/12/28 09:05");
  });

  test("月・日・時・分は2桁にそろえる", () => {
    const local = new Date(2026, 0, 3, 0, 0);
    expect(formatDateYmd(local.toISOString())).toBe("2026/01/03 00:00");
  });
});
