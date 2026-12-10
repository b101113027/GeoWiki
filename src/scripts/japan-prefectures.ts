import prefectures from "../../public/data/japan-prefectures.json" with { type: "json" };

export const japanRegions = [
  "北海道",
  "東北",
  "關東",
  "中部",
  "近畿",
  "中國",
  "四國",
  "九州・沖繩",
] as const;

export type JapanRegion = (typeof japanRegions)[number];

export interface JapanPrefecture {
  name: string;
  chineseName: string;
  code: string;
  capital: string;
  aliases: string[];
  region: JapanRegion;
}

function isJapanRegion(value: string): value is JapanRegion {
  return japanRegions.some((region) => region === value);
}

export const japanPrefectures: JapanPrefecture[] = prefectures.map((pref) => {
  if (!isJapanRegion(pref.region)) {
    throw new Error(`Unknown region for ${pref.name}: ${pref.region}`);
  }

  return {
    name: pref.name,
    chineseName: pref.chineseName,
    code: pref.code,
    capital: pref.capital,
    aliases: pref.aliases,
    region: pref.region,
  };
});

if (japanPrefectures.length !== 47) {
  throw new Error(`Expected 47 prefectures, found ${japanPrefectures.length}.`);
}

const codes = new Set(japanPrefectures.map((p) => p.code));
if (codes.size !== 47) {
  throw new Error("Prefecture codes must be unique.");
}
