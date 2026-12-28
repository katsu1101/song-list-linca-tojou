import { filterSongs } from "./constants";
import type { Song, YouTubeVideo } from "@/types";

const makeSong = (overrides: Partial<Song>): Song => ({
  date: "2026/12/01",
  title: "曲名",
  url: "https://www.youtube.com/watch?v=xxxxxxxxxxx",
  videoId: "xxxxxxxxxxx",
  timestamp: 0,
  source: 2,
  work: "",
  note: "",
  ...overrides,
});

const songs: Song[] = [
  makeSong({
    title: "青いベンチ",
    artist: "サスケ",
    videoId: "video-a",
    info: { title: "青いベンチ", genre: "J-POP", composer: "北清水雄太" },
  }),
  makeSong({
    title: "僕らは戸定建設員",
    artist: "戸定梨香",
    date: "2026/11/15",
    videoId: "video-b",
    info: { title: "僕らは戸定建設員", genre: "オリジナル" },
  }),
  makeSong({
    title: "残酷な天使のテーゼ",
    artist: "高橋洋子",
    videoId: "video-c",
    info: {
      title: "残酷な天使のテーゼ",
      genre: "アニソン",
      work: "新世紀エヴァンゲリオン",
      opEd: "OP",
    },
  }),
];

const videos: Record<string, YouTubeVideo> = {
  "video-a": {
    id: "video-a",
    snippet: { title: "【歌枠】冬の歌特集" },
  } as YouTubeVideo,
};

const titles = (result: Song[]) => result.map((song) => song.title);

describe("filterSongs: 通常検索（部分一致）", () => {
  test("曲名の一部で当たる", () => {
    expect(titles(filterSongs(songs, videos, "ベンチ"))).toEqual(["青いベンチ"]);
  });

  test("アーティスト名で当たる", () => {
    expect(titles(filterSongs(songs, videos, "高橋"))).toEqual([
      "残酷な天使のテーゼ",
    ]);
  });

  test("作品名で当たる", () => {
    expect(titles(filterSongs(songs, videos, "エヴァンゲリオン"))).toEqual([
      "残酷な天使のテーゼ",
    ]);
  });

  test("作曲者名で当たる", () => {
    expect(titles(filterSongs(songs, videos, "北清水"))).toEqual(["青いベンチ"]);
  });

  test("日付で当たる", () => {
    expect(titles(filterSongs(songs, videos, "2026/11"))).toEqual([
      "僕らは戸定建設員",
    ]);
  });

  test("動画タイトルで当たる", () => {
    expect(titles(filterSongs(songs, videos, "冬の歌"))).toEqual(["青いベンチ"]);
  });

  test("動画情報がない曲でもエラーにならない", () => {
    expect(() => filterSongs(songs, {}, "ベンチ")).not.toThrow();
  });

  test("当たらない検索語では空になる", () => {
    expect(filterSongs(songs, videos, "存在しない曲")).toEqual([]);
  });

  test("空の検索語では全曲が返る", () => {
    expect(filterSongs(songs, videos, "")).toHaveLength(3);
  });
});

describe("filterSongs: #検索（ジャンル・OP/EDの完全一致）", () => {
  test("ジャンル完全一致で当たる", () => {
    expect(titles(filterSongs(songs, videos, "#オリジナル"))).toEqual([
      "僕らは戸定建設員",
    ]);
  });

  test("OP/ED区分で当たる（大文字小文字は問わない）", () => {
    expect(titles(filterSongs(songs, videos, "#op"))).toEqual([
      "残酷な天使のテーゼ",
    ]);
  });

  test("部分一致では当たらない", () => {
    expect(filterSongs(songs, videos, "#オリジ")).toEqual([]);
  });

  test("曲名では当たらない", () => {
    expect(filterSongs(songs, videos, "#青いベンチ")).toEqual([]);
  });
});
