export interface GeoWikiProgress {
  exploredCountries: string[];
  comparedPairs: string[];
  quizzesCompleted: number;
  bestStreak: number;
  bestAccuracy: number;
  modesPlayed: string[];
  perfectQuizzes: number;
  unlockedAt: Record<string, string>;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  symbol: string;
  check: (p: GeoWikiProgress) => boolean;
}

const STORAGE_KEY = "geowiki-progress";

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: "first-step",
    title: "初探世界",
    description: "瀏覽或於互動地圖點選第 1 個國家",
    symbol: "01",
    check: (p) => p.exploredCountries.length >= 1,
  },
  {
    id: "globe-trotter-10",
    title: "十國旅人",
    description: "累積探索 10 個不同國家的地理資料",
    symbol: "10",
    check: (p) => p.exploredCountries.length >= 10,
  },
  {
    id: "cartographer-30",
    title: "製圖學會成員",
    description: "累積探索 30 個國家的百科或地圖檔案",
    symbol: "30",
    check: (p) => p.exploredCountries.length >= 30,
  },
  {
    id: "comparator",
    title: "地理分析師",
    description: "完成至少 1 組國家資料並排比較",
    symbol: "VS",
    check: (p) => p.comparedPairs.length >= 1,
  },
  {
    id: "quiz-challenger",
    title: "測驗挑戰者",
    description: "完成第 1 場地理互動測驗",
    symbol: "QZ",
    check: (p) => p.quizzesCompleted >= 1,
  },
  {
    id: "streak-5",
    title: "五連勝專家",
    description: "單場測驗達成連續答對 5 題以上",
    symbol: "5X",
    check: (p) => p.bestStreak >= 5,
  },
  {
    id: "sharpshooter-90",
    title: "精準導航員",
    description: "單場測驗正確率達到 90% 以上",
    symbol: "90%",
    check: (p) => p.bestAccuracy >= 90,
  },
  {
    id: "all-rounder",
    title: "全能百科大師",
    description: "體驗過 3 種以上不同類型測驗模式",
    symbol: "3M",
    check: (p) => p.modesPlayed.length >= 3,
  },
];

function emptyProgress(): GeoWikiProgress {
  return {
    exploredCountries: [],
    comparedPairs: [],
    quizzesCompleted: 0,
    bestStreak: 0,
    bestAccuracy: 0,
    modesPlayed: [],
    perfectQuizzes: 0,
    unlockedAt: {},
  };
}

export function readProgress(): GeoWikiProgress {
  if (typeof window === "undefined") return emptyProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw) as Partial<GeoWikiProgress>;
    return {
      exploredCountries: Array.isArray(parsed.exploredCountries) ? parsed.exploredCountries : [],
      comparedPairs: Array.isArray(parsed.comparedPairs) ? parsed.comparedPairs : [],
      quizzesCompleted: typeof parsed.quizzesCompleted === "number" ? parsed.quizzesCompleted : 0,
      bestStreak: typeof parsed.bestStreak === "number" ? parsed.bestStreak : 0,
      bestAccuracy: typeof parsed.bestAccuracy === "number" ? parsed.bestAccuracy : 0,
      modesPlayed: Array.isArray(parsed.modesPlayed) ? parsed.modesPlayed : [],
      perfectQuizzes: typeof parsed.perfectQuizzes === "number" ? parsed.perfectQuizzes : 0,
      unlockedAt: parsed.unlockedAt && typeof parsed.unlockedAt === "object" ? parsed.unlockedAt : {},
    };
  } catch {
    return emptyProgress();
  }
}

function saveProgress(progress: GeoWikiProgress): string[] {
  const newlyUnlocked: string[] = [];
  const today = new Date().toISOString().slice(0, 10);

  for (const badge of BADGE_DEFINITIONS) {
    if (!progress.unlockedAt[badge.id] && badge.check(progress)) {
      progress.unlockedAt[badge.id] = today;
      newlyUnlocked.push(badge.title);
    }
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    window.dispatchEvent(
      new CustomEvent("geowiki:progress-updated", {
        detail: { progress, newlyUnlocked },
      })
    );
  } catch {
    // ignore storage quota errors
  }

  return newlyUnlocked;
}

export function recordCountryExplored(code: string): string[] {
  if (!code || typeof window === "undefined") return [];
  const normalized = code.toUpperCase();
  const progress = readProgress();
  if (!progress.exploredCountries.includes(normalized)) {
    progress.exploredCountries.push(normalized);
  }
  return saveProgress(progress);
}

export function recordComparison(codeA: string, codeB: string): string[] {
  if (!codeA || !codeB || typeof window === "undefined") return [];
  const pair = [codeA.toUpperCase(), codeB.toUpperCase()].sort().join("-");
  const progress = readProgress();
  if (!progress.comparedPairs.includes(pair)) {
    progress.comparedPairs.push(pair);
  }
  return saveProgress(progress);
}

export function recordQuizCompletion(stats: {
  mode: string;
  accuracy: number;
  bestStreak: number;
}): string[] {
  if (typeof window === "undefined") return [];
  const progress = readProgress();
  progress.quizzesCompleted += 1;
  if (stats.accuracy > progress.bestAccuracy) {
    progress.bestAccuracy = stats.accuracy;
  }
  if (stats.bestStreak > progress.bestStreak) {
    progress.bestStreak = stats.bestStreak;
  }
  if (stats.accuracy === 100) {
    progress.perfectQuizzes += 1;
  }
  if (stats.mode && !progress.modesPlayed.includes(stats.mode)) {
    progress.modesPlayed.push(stats.mode);
  }
  return saveProgress(progress);
}

export function getBadgesWithStatus(): Array<
  BadgeDefinition & { unlocked: boolean; unlockedDate: string | null }
> {
  const progress = readProgress();
  return BADGE_DEFINITIONS.map((b) => ({
    ...b,
    unlocked: Boolean(progress.unlockedAt[b.id] || b.check(progress)),
    unlockedDate: progress.unlockedAt[b.id] || null,
  }));
}
