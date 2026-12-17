import { sitePath } from "./site-path";

export interface CountryLandmark {
  name: string;
  desc: string;
}

export interface WorldCountry {
  code: string;
  numericId: string | null;
  hasPolygon: boolean;
  slug: string;
  flag: string;
  name: string;
  chineseName: string;
  capital: string;
  aliases: string[];
  subregion: string;
  continent: "asia" | "europe" | "africa" | "north-america" | "south-america" | "oceania";
  continentName: string;
  continentZh: string;
  areaKm2: number;
  population: number;
  populationDensity: number;
  currency: string;
  languages: string[];
  coordinates: [number, number];
  timezone: string;
  utcOffsetHours: number;
  climateZone: "熱帶" | "乾旱" | "溫帶" | "大陸性" | "寒帶與高山";
  climateSummary: string;
  terrainSummary: string;
  majorRivers: string[];
  majorMountains: string[];
  majorCities: string[];
  populationDistribution: string;
  cultureNotes: string;
  religions: string[];
  summary: string;
  historyBrief: string;
  landmarks: CountryLandmark[];
  worldHeritage: string[];
  geoRecords: string[];
  trivia: string;
  encyclopediaSlug: string | null;
  quizPath: string | null;
  dataYear: string;
  source: string;
}

export interface ContinentMeta {
  id: WorldCountry["continent"];
  zh: string;
  en: string;
  quizPath: string;
}

export const CONTINENT_LIST: ContinentMeta[] = [
  { id: "asia", zh: "亞洲", en: "Asia", quizPath: "/quiz/asia/" },
  { id: "europe", zh: "歐洲", en: "Europe", quizPath: "/quiz/europe/" },
  { id: "africa", zh: "非洲", en: "Africa", quizPath: "/quiz/africa/" },
  { id: "north-america", zh: "北美洲", en: "North America", quizPath: "/quiz/north-america/" },
  { id: "south-america", zh: "南美洲", en: "South America", quizPath: "/quiz/south-america/" },
  { id: "oceania", zh: "大洋洲", en: "Oceania", quizPath: "/quiz/oceania/" },
];

let cachedPromise: Promise<WorldCountry[]> | null = null;

export async function loadWorldCountries(): Promise<WorldCountry[]> {
  if (cachedPromise) return cachedPromise;
  cachedPromise = (async () => {
    const res = await fetch(sitePath("data/world-countries.json"));
    if (!res.ok) {
      cachedPromise = null;
      throw new Error(`無法載入世界國家資料 (${res.status})`);
    }
    return (await res.json()) as WorldCountry[];
  })();
  return cachedPromise;
}

export function formatArea(km2: number): string {
  return `${km2.toLocaleString("zh-TW")} km²`;
}

export function formatPopulation(pop: number): string {
  if (pop >= 100_000_000) {
    return `${(pop / 100_000_000).toFixed(2)} 億`;
  }
  if (pop >= 10_000) {
    return `${Math.round(pop / 10_000).toLocaleString("zh-TW")} 萬`;
  }
  return pop.toLocaleString("zh-TW");
}

export function formatExactNumber(n: number): string {
  return n.toLocaleString("zh-TW");
}

export function formatDensity(density: number): string {
  return `${density.toLocaleString("zh-TW")} 人/km²`;
}

export function formatLocalTime(utcOffsetHours: number, now: Date = new Date()): string {
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000;
  const targetMs = utcMs + utcOffsetHours * 3_600_000;
  const target = new Date(targetMs);
  const hh = String(target.getHours()).padStart(2, "0");
  const mm = String(target.getMinutes()).padStart(2, "0");
  const month = target.getMonth() + 1;
  const day = target.getDate();
  return `${month}/${day} ${hh}:${mm}`;
}

export function countryUrl(slug: string): string {
  return sitePath(`countries/${slug}/`);
}

export function flagDisplay(country: Pick<WorldCountry, "code" | "flag">): string {
  return country.flag || country.code;
}
