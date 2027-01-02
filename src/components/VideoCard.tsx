import {GenreBadge, MusicServiceLinks, OpEdBadge, SongInfoModal, YTVideoInfoModal} from "@/components/";

import {buildYouTubeEmbedUrl, buildYouTubePlayerCommand} from "@/lib/youTube";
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
  const playerAreaRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  // iPhoneでは、タップ後に作ったプレーヤーの自動再生が止められやすい。
  // 表示範囲に入ったカードだけプレーヤーを先に読み込み、タップ時に再生を指示する。
  const [playerLoaded, setPlayerLoaded] = useState(false);
  const [playerSrc, setPlayerSrc] = useState<string | null>(null);
  const playingStartRef = useRef(playingStart);
  playingStartRef.current = playingStart;
  const previousPlayingStartRef = useRef<number | null>(null);

  const sendPlayerCommand = (
    func: "playVideo" | "pauseVideo" | "seekTo",
    args: Array<number | boolean> = [],
  ) => {
    iframeRef.current?.contentWindow?.postMessage(
      buildYouTubePlayerCommand(func, args),
      "https://www.youtube-nocookie.com",
    );
  };

  const loadPlayer = (start: number | null) => {
    if (!videoData || playerSrc) return;
    setPlayerSrc(buildYouTubeEmbedUrl(videoData.id, start ?? 0, {
      autoplay: start !== null,
      origin: window.location.origin,
    }));
    setPlayerLoaded(true);
  };

  const playFrom = (start: number) => {
    loadPlayer(start);
    // 先読み済みなら、タップの流れの中でそのまま再生を指示する
    if (playerLoaded) {
      sendPlayerCommand("seekTo", [start, true]);
      sendPlayerCommand("playVideo");
    }
    onPlay(start);
  };

  // 表示範囲に入ったカードだけプレーヤーを先読みする
  useEffect(() => {
    const area = playerAreaRef.current;
    if (!area || playerLoaded) return;
    if (typeof IntersectionObserver === "undefined") {
      loadPlayer(null);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadPlayer(null);
          observer.disconnect();
        }
      },
      {rootMargin: "300px"},
    );
    observer.observe(area);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playerLoaded]);

  // 別のカードで再生が始まったら、このカードのプレーヤーを止める
  useEffect(() => {
    if (previousPlayingStartRef.current !== null && playingStart === null) {
      sendPlayerCommand("pauseVideo");
    }
    previousPlayingStartRef.current = playingStart;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playingStart]);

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
        <div ref={playerAreaRef} className="relative aspect-video rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
          {playerLoaded && playerSrc && (
            <iframe
              ref={iframeRef}
              src={playerSrc}
              title={videoTitle}
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              tabIndex={playingStart !== null ? 0 : -1}
              onLoad={() => {
                // 先読みが間に合わなかった場合も、読み込み後に再生を指示する
                const start = playingStartRef.current;
                if (start !== null) {
                  sendPlayerCommand("seekTo", [start, true]);
                  sendPlayerCommand("playVideo");
                }
              }}
            />
          )}
          {playingStart === null && (
            <button
              type="button"
              onClick={() => playFrom(0)}
              className="absolute inset-0 block w-full group"
              title="サイト内で再生"
              aria-label={`${videoTitle}をサイト内で再生`}
            >
              {thumbnailUrl ? <Image
                src={thumbnailUrl}
                alt={videoTitle}
                width={320}
                height={180}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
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
        </div>
        {playingStart !== null && (
          <div className="flex justify-end mt-1">
            <a
              href={`https://www.youtube.com/watch?v=${videoData.id}${playingStart ? `&t=${playingStart}s` : ""}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-lg text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              YouTubeで開く
              <ExternalLink size={18}/>
            </a>
          </div>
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
                  onClick={() => playFrom(song.timestamp ?? 0)}
                  className="font-medium text-left text-gray-800 dark:text-gray-200 hover:underline hover:text-blue-500 dark:hover:text-blue-300 mr-1"
                  title="サイト内でこの曲から再生"
                >
                  {song.title}
                </button>
                <a
                  href={`https://www.youtube.com/watch?v=${song.videoId}${song.timestamp ? `&t=${song.timestamp}s` : ""}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mr-1 p-1.5 text-gray-400 dark:text-gray-500 hover:text-blue-500 dark:hover:text-blue-300 transition-colors"
                  title="YouTubeで開く"
                  aria-label={`${song.title}をYouTubeで開く`}
                >
                  <ExternalLink size={22}/>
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