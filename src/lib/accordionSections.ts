/**
 * 大見出しアコーディオンの開閉状態
 * 閉じている見出しだけを持つ。初期状態は空（すべて開いている）
 */
export type ClosedSections = ReadonlySet<string>;

/** 見出しの開閉を切り替えた新しい状態を返す */
export const toggleSection = (closed: ClosedSections, section: string): Set<string> => {
  const next = new Set(closed);
  if (next.has(section)) {
    next.delete(section);
  } else {
    next.add(section);
  }
  return next;
};

/** 見出しが開いているかどうか */
export const isSectionOpen = (closed: ClosedSections, section: string): boolean =>
  !closed.has(section);
