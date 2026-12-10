import regions from "../../public/data/uk-regions.json" with { type: "json" };

export const ukSubRegions = [
  "蘇格蘭",
  "威爾斯",
  "北愛爾蘭",
  "東北英格蘭",
  "西北英格蘭",
  "約克郡與亨伯",
  "東密德蘭",
  "西密德蘭",
  "東英格蘭",
  "倫敦",
  "東南英格蘭",
  "西南英格蘭",
] as const;

export type UkSubRegion = (typeof ukSubRegions)[number];

export interface UkRegionItem {
  name: string;
  chineseName: string;
  code: string;
  capital: string;
  aliases: string[];
  region: UkSubRegion;
}

function isUkSubRegion(value: string): value is UkSubRegion {
  return ukSubRegions.some((region) => region === value);
}

export const ukRegions: UkRegionItem[] = regions.map((item) => {
  if (!isUkSubRegion(item.region)) {
    throw new Error(`Unknown region for ${item.name}: ${item.region}`);
  }

  return {
    name: item.name,
    chineseName: item.chineseName,
    code: item.code,
    capital: item.capital,
    aliases: item.aliases,
    region: item.region,
  };
});

if (ukRegions.length !== 40) {
  throw new Error(`Expected 40 UK areas, found ${ukRegions.length}.`);
}

const codes = new Set(ukRegions.map((r) => r.code));
if (codes.size !== 40) {
  throw new Error("UK region codes must be unique.");
}
