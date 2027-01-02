import {GenreBadge, MusicServiceLinks, OpEdBadge, SongInfoModal, YTVideoInfoModal} from "@/components/";

import {buildYouTubeEmbedUrl}              from "@/lib/youTube";
import {Song, YouTubeVideo}                 from "@/types";
import {ExternalLink, Info, Play}           from "lucide-react";
import Image                                from "next/image";
import React, {useEffect, useRef, useState} from "react";


/**
 * 動画カード
 */
const VideoCard: React.FC<{
  videoData: YouTubeVideo;
  songs: Song[];
  handleGenreClick: (tag: string) => void;
  handleTextSearch: (q: string) => void;
  /** このカードが再生中なら開始秒数、そうでなければ null（再生中は1カードだけ） */
  playingStart: number | null;
  /** このカードで再生を始める */
  onPlay: (start: number) => void;
}> = ({videoData, songs, handleGenreClick, handleTextSearch, playingStart, onPlay}) => {

  const [openInfo, setOpenInfo] = useState<string | null>(null);
  const [openVideoInfo, setOpenVideoInfo] = useState(false);
  const infoRef = useRef<HTMLDivElement>(null);

  // クリック外で閉じる処理をSongInfoModalとVideoCardに集約
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (infoRef.current && !infoRef.current.contains(event.target as Node)) {
        setOpenInfo(null);
        setOpenVideoInfo(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!videoData) return null;

  // 動画が「歌ってみた」動画かどうかを判断 (source: 1 は歌ってみた動画)
  const isSingingVideo = songs.some(song => song.source === 1);

  const thumbnailUrl = videoData?.snippet?.thumbnails?.medium.url;
  const videoTitle = videoData?.snippet.title;

  return (
    <div
      ref={infoRef}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-4 flex flex-col md:flex-row gap-4"
    >
      <div className="w-full flex-shrink-0">
        {playingStart !== null ? (
          <div className="rounded-lg overflow-hidden">
            <iframe
              key={playingStart}
              src={buildYouTubeEmbedUrl(videoData.id, playingStart)}
              title={videoTitle}
              className="w-full aspect-video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
            <div className="flex justify-end mt-1">
              <a
                href={`https://www.youtube.com/watch?v=${videoData.id}${playingStart ? `&t=${playingStart}s` : ""}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                YouTubeで開く
                <ExternalLink size={14}/>
              </a>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onPlay(0)}
            className="relative block w-full rounded-lg overflow-hidden group"
            title="サイト内で再生"
            aria-label={`${videoTitle}をサイト内で再生`}
          >
            {thumbnailUrl ? <Image
              src={thumbnailUrl}
              alt={videoTitle}
              width={320}
              height={180}
              className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-105"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = `https://placehold.co/320x180/6b7280/ffffff?text=No+Image`;
              }}
              priority
            /> : <></>}
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex items-center justify-center w-14 h-14 rounded-full bg-black/60 text-white transition-transform duration-300 group-hover:scale-110">
                <Play size={28} fill="currentColor"/>
              </span>
            </span>
          </button>
        )}
        <div className="flex justify-between items-start mb-2">
          <a
            href={`https://www.youtube.com/watch?v=${videoData?.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-lg font-semibold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 line-clamp-2 transition-colors"
            title={videoTitle}
          >
            {videoTitle}
          </a>
          <button
            onClick={() => setOpenVideoInfo(true)}
            className="ml-2 p-1 text-gray-500 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-300 transition-colors"
            title="動画情報を表示"
          >
            <Info size={20}/>
          </button>
        </div>

        <ul className="space-y-2">
          {songs.map((song, index) => (
            <li
              key={song.timestamp || index}
              className={`text-base space-x-2 ${!isSingingVideo && index > 0 ? "border-t border-gray-200 dark:border-gray-700 pt-2" : ""}`}
            >
              <span className="flex items-center flex-wrap">
                {/* Info ボタン */}
                <button
                  className="mr-1 px-1 py-0.5 text-sm text-blue-600 dark:text-blue-400 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none transition-colors"
                  onClick={() => setOpenInfo(openInfo === song.title ? null : song.title)}
                  title="曲情報を表示"
                >
                  <Info size={18}/>
                </button>
                <button
                  type="button"
                  onClick={() => onPlay(song.timestamp ?? 0)}
                  className="font-medium text-left text-gray-800 dark:text-gray-200 hover:underline hover:text-blue-500 dark:hover:text-blue-300 mr-1"
                  title="サイト内でこの曲から再生"
                >
                  {song.title}
                </button>
                <a
                  href={`https://www.youtube.com/watch?v=${song.videoId}${song.timestamp ? `&t=${song.timestamp}s` : ""}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mr-2 text-gray-400 dark:text-gray-500 hover:text-blue-500 dark:hover:text-blue-300 transition-colors"
                  title="YouTubeで開く"
                  aria-label={`${song.title}をYouTubeで開く`}
                >
                  <ExternalLink size={14}/>
                </a>

                <GenreBadge genre={song.info?.genre} onClick={handleGenreClick}/>
                <OpEdBadge opEd={song.info?.opEd || ""} onClick={handleGenreClick}/>

                {/*{songCountBadge} /!* 歌数バッジをここに配置 *!/*/}

                <MusicServiceLinks
                  isSingingVideo={isSingingVideo}
                  songInfo={song.info}
                  videoID={videoData?.id}
                />
              </span>

              {/* 歌の詳細情報（モーダル風） */}
              {openInfo === song.title && (
                <SongInfoModal
                  song={song}
                  onClose={() => setOpenInfo(null)}
                  onTextSearch={handleTextSearch}
                />
              )}
            </li>
          ))}
        </ul>

        {/* 動画情報モーダル */}
        {openVideoInfo && (
          <YTVideoInfoModal
            video={videoData}
            onClose={() => setOpenVideoInfo(false)}
            onTextSearch={handleTextSearch}
          />
        )}
      </div>
    </div>
  );
};

export default VideoCard;