/** サイト内で再生中の動画。再生中のカードは1つだけに保つ */
export type PlayingVideo = {
  /** カードを特定するキー（日付と動画IDの組み合わせ） */
  cardKey: string;
  /** 再生開始秒数 */
  start: number;
};

/**
 * 再生を始めるカードを切り替える。
 * 別のカードで再生を始めたら、前のカードは再生中ではなくなる。
 */
export const startPlaying = (cardKey: string, start: number): PlayingVideo => ({cardKey, start});

/** 指定したカードが再生中なら開始秒数を、そうでなければ null を返す */
export const playingStartOf = (playing: PlayingVideo | null, cardKey: string): number | null =>
  playing !== null && playing.cardKey === cardKey ? playing.start : null;
