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
    <section key={date} className="mb-8">
      <h3 className="text-2xl font-semibold border-b-2 pb-2">{date}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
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
          return (
            <section key={year} className="mb-10">
              <h2 className="border-b-4 pb-2">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setClosedYears((prev) => toggleClosedYear(prev, year))}
                  className="flex w-full items-center justify-between gap-2 text-left text-3xl font-bold"
                >
                  <span>{year}年</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-7 w-7 shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                  />
                </button>
              </h2>
              {open && (
                <div className="mt-6">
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
