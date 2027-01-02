import VideoCard            from "@/components/VideoCard";
import {Song, YouTubeVideo} from "@/types";
import {ClosedSections, isSectionOpen, toggleSection} from "@/lib/accordionSections";
import {PlayingVideo, playingStartOf, startPlaying} from "@/lib/playingVideo";
import {ChevronDown}        from "lucide-react";
import React, {useEffect, useState} from "react";

type Props = {
  filteredSongs: Song[];
  videos: Record<string, YouTubeVideo>;
  handleGenreClick: (genre: string) => void;
  handleTextSearch: (q: string) => void;
  /** 検索中かどうか。検索を始めたら閉じていた見出しも開く */
  isSearching?: boolean;
}

/**
 * 動画一覧のSessionを表示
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
  // 閉じている大見出し。初期状態はすべて開いている
  const [closedSections, setClosedSections] = useState<ClosedSections>(new Set());

  // 検索を始めたら、閉じていた見出しも開いて結果が見えるようにする
  useEffect(() => {
    if (isSearching) {
      setClosedSections(new Set());
    }
  }, [isSearching]);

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

  return (
    <div className="mt-24">
      {Object.entries(groupedSongs).length == 0
        ? <p className="text-center text-gray-500">検索結果がありません</p>
        : Object.entries(groupedSongs).map(([date, videosByDate], sectionIndex) => {
          const open = isSectionOpen(closedSections, date);
          const panelId = `session-section-${sectionIndex}`;
          return (
            <section key={date} className="mb-8">
              <h2 className="text-2xl font-semibold border-b-2">
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => setClosedSections((closed) => toggleSection(closed, date))}
                  className="flex w-full items-center justify-between gap-2 pb-2 text-left"
                >
                  <span>{date}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-6 w-6 flex-shrink-0 transition-transform duration-300 ${open ? "" : "-rotate-90"}`}
                  />
                </button>
              </h2>
              {open && (
                <div id={panelId} className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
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
              )}
            </section>
          );
        })
      }
    </div>
  )
}
