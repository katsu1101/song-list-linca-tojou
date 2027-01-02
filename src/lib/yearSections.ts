/**
 * 見出しの最初の4文字が年（数字4桁）なら、その年を返す。
 * 年でまとめられない見出しは null。
 */
export const yearOfHeading = (heading: string): string | null => {
  const firstFour = heading.slice(0, 4);
  return /^\d{4}$/.test(firstFour) ? firstFour : null;
};

export type YearGroup<T> = {
  /** 年（例: "2026"）。まとめられない場合は null */
  year: string | null;
  entries: [string, T][];
};

/**
 * 見出しと中身の並びを、最初の4文字（年）ごとにまとめる。
 * 同じ年が離れて現れても1つにまとめ、並び順は最初に現れた順を保つ。
 * 年でまとめられない見出しは、それ単独のグループにする。
 */
export const groupByYear = <T>(entries: [string, T][]): YearGroup<T>[] => {
  const groups: YearGroup<T>[] = [];
  const groupByYearName = new Map<string, YearGroup<T>>();

  entries.forEach((entry) => {
    const year = yearOfHeading(entry[0]);
    if (year === null) {
      groups.push({year: null, entries: [entry]});
      return;
    }
    const existing = groupByYearName.get(year);
    if (existing) {
      existing.entries.push(entry);
    } else {
      const group: YearGroup<T> = {year, entries: [entry]};
      groupByYearName.set(year, group);
      groups.push(group);
    }
  });

  return groups;
};

/** 閉じている年の集合を開閉する */
export const toggleClosedYear = (
  closedYears: ReadonlySet<string>,
  year: string,
): Set<string> => {
  const next = new Set(closedYears);
  if (next.has(year)) {
    next.delete(year);
  } else {
    next.add(year);
  }
  return next;
};

/** 検索中は閉じていても開いて結果を見せる */
export const isYearOpen = (
  closedYears: ReadonlySet<string>,
  year: string,
  isSearching: boolean,
): boolean => isSearching || !closedYears.has(year);
