import VideoCard            from "@/components/VideoCard";
import {Song, YouTubeVideo} from "@/types";
import {PlayingVideo, playingStartOf, startPlaying} from "@/lib/playingVideo";
import {groupByYear, isYearOpen, toggleClosedYear} from "@/lib/yearSections";
import {ChevronDown} from "lucide-react";
import React, {useState}     from "react";

type Props = {
  filteredSongs: Song[];
  videos: Record<string, YouTubeVideo>;
  handleGenreClick: (genre: string) => void;
  handleTextSearch: (q: string) => void;
  /** 検索中かどうか。検索中は年の大項目を開いて結果を見せる */
  isSearching?: boolean;
}

/**
 * 動画一覧のSessionを表示
 * 見出しの最初の4文字（年）でまとめた大項目をアコーディオンにする
 * @param filteredSongs 歌一覧の検索結果
 * @param videos 動画一覧
 * @param handleTextSearch テキスト検索用ハンドル
 * @param handleGenreClick タグ検索用ハンドル
 * @param isSearching 検索中かどうか
 * @constructor
 */
export const SessionVideos: React.FC<Props> = ({
  filteredSongs,
  videos, handleTextSearch, handleGenreClick, isSearching = false
}) => {
  // サイト内で再生中のカードは1つだけに保つ
  const [playing, setPlaying] = useState<PlayingVideo | null>(null);
  // 閉じている年の大項目。初期状態はすべて開いた状態
  const [closedYears, setClosedYears] = useState<ReadonlySet<string>>(new Set());

  // ✅ 日付ごとにグループ化（videoIdごと）
  const groupedSongs: Record<string, Record<string, Song[]>> = {};
  filteredSongs.forEach((song) => {
    if (!groupedSongs[song.date]) {
      groupedSongs[song.date] = {};
    }
    if (!groupedSongs[song.date][song.videoId]) {
      groupedSongs[song.date][song.videoId] = [];
    }
    groupedSongs[song.date][song.videoId].push(song);
  });

  const renderDateSection = (date: string, videosByDate: Record<string, Song[]>) => (
    <section key={date} className="mb-8 last:mb-0">
      <h3 className="flex items-center gap-2 text-xl font-semibold text-gray-800 dark:text-gray-100">
        <span aria-hidden="true" className="h-5 w-1 shrink-0 rounded-full bg-blue-400 dark:bg-blue-500" />
        {date}
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
        {Object.entries(videosByDate).map(([videoId, songs]) => {
          return (
            <VideoCard
              key={videoId} videoData={videos[videoId]} songs={songs}
              handleGenreClick={handleGenreClick}
              handleTextSearch={handleTextSearch}
              playingStart={playingStartOf(playing, `${date}:${videoId}`)}
              onPlay={(start) => setPlaying(startPlaying(`${date}:${videoId}`, start))}
            />
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="mt-24">
      {Object.entries(groupedSongs).length == 0
        ? <p className="text-center text-gray-500">検索結果がありません</p>
        : groupByYear(Object.entries(groupedSongs)).map((group) => {
          // 年でまとめられない見出しは、そのまま表示する
          if (group.year === null) {
            return group.entries.map(([date, videosByDate]) =>
              renderDateSection(date, videosByDate));
          }
          const year = group.year;
          const open = isYearOpen(closedYears, year, isSearching);
          const songCount = group.entries.reduce(
            (total, [, videosByDate]) =>
              total + Object.values(videosByDate).reduce((sum, songs) => sum + songs.length, 0),
            0,
          );
          return (
            <section key={year} className="mb-10">
              <h2>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setClosedYears((prev) => toggleClosedYear(prev, year))}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-white px-4 py-3 text-left shadow-sm transition-colors duration-200 hover:border-blue-200 hover:from-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 dark:border-gray-700 dark:from-gray-800 dark:to-gray-900 dark:hover:border-gray-600 dark:hover:from-gray-700"
                >
                  <span className="flex min-w-0 items-baseline gap-2">
                    <span className="text-3xl font-bold tracking-wide">{year}年</span>
                    <span className="shrink-0 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700 dark:bg-gray-700 dark:text-blue-300">
                      {songCount}曲
                    </span>
                  </span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/80 text-gray-600 shadow-sm dark:bg-gray-700 dark:text-gray-200">
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-5 w-5 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                    />
                  </span>
                </button>
              </h2>
              {open && (
                <div className="mt-5 px-1 sm:px-2">
                  {group.entries.map(([date, videosByDate]) =>
                    renderDateSection(date, videosByDate))}
                </div>
              )}
            </section>
          );
        })
      }
    </div>
  )
}
