import { getGenreColors } from "./genreColors";
import type { Genre } from "@/types";

describe("getGenreColors", () => {
  test("登録済みジャンルは決まった色を返す", () => {
    expect(getGenreColors("オリジナル")).toEqual({
      background: "#FFD700",
      color: "#000000",
    });
  });

  test("未登録のジャンルは既定の灰色を返す", () => {
    // データ側にだけあるジャンル（例: 選挙ソング）でも壊れないこと
    expect(getGenreColors("選挙ソング" as Genre)).toEqual({
      background: "#CCCCCC",
      color: "#000000",
    });
  });

  test("ジャンルなしでも既定の灰色を返す", () => {
    expect(getGenreColors(undefined)).toEqual({
      background: "#CCCCCC",
      color: "#000000",
    });
  });
});
