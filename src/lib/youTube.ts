/**
 * YouTube公式の埋め込みプレーヤー用URLを組み立てる。
 * 通常の埋め込み（www.youtube.com）を使い、
 * Premium会員なら広告なしで再生できるようにし、
 * 開始秒数が指定されていればその位置から再生する。
 */
export function buildYouTubeEmbedUrl(
  videoId: string,
  startSeconds?: number,
  options?: {autoplay?: boolean; origin?: string},
): string {
  const params = new URLSearchParams({
    autoplay: options?.autoplay === false ? "0" : "1",
    rel: "0",
    // iPhoneでも全画面へ切り替わらず、その場で再生できるようにする
    playsinline: "1",
    // 先読みしたプレーヤーへ、タップ時に再生・一時停止を指示できるようにする
    enablejsapi: "1",
  });
  if (options?.origin) {
    params.set("origin", options.origin);
  }
  if (startSeconds && startSeconds > 0) {
    params.set("start", String(Math.floor(startSeconds)));
  }
  return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`;
}

/** IFrame Player APIへ送るコマンド（postMessage用）を組み立てる */
export function buildYouTubePlayerCommand(
  func: "playVideo" | "pauseVideo" | "seekTo",
  args: Array<number | boolean> = [],
): string {
  return JSON.stringify({event: "command", func, args});
}

export function formatDuration(isoDuration: string): string {
  if (!isoDuration) return "";
  // ISO8601形式の "PT#H#M#S" を正規表現で抽出
  const regex = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/;
  const matches = isoDuration.match(regex);
  if (!matches) return isoDuration; // マッチしなかった場合はそのまま返す

  const hours = matches[1] ? parseInt(matches[1], 10) : 0;
  const minutes = matches[2] ? parseInt(matches[2], 10) : 0;
  const seconds = matches[3] ? parseInt(matches[3], 10) : 0;

  let result = "";
  if (hours > 0) result += `${hours}時間`;
  if (minutes > 0) result += `${minutes}分`;
  if (seconds > 0) result += `${seconds}秒`;

  return result || "0秒";
}