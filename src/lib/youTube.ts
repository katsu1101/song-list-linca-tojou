/**
 * YouTube公式の埋め込みプレーヤー用URLを組み立てる。
 * プライバシー強化モード（youtube-nocookie.com）を使い、
 * 開始秒数が指定されていればその位置から再生する。
 */
export function buildYouTubeEmbedUrl(videoId: string, startSeconds?: number): string {
  const params = new URLSearchParams({autoplay: "1", rel: "0"});
  if (startSeconds && startSeconds > 0) {
    params.set("start", String(Math.floor(startSeconds)));
  }
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`;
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