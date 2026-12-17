import countries from "../../public/data/africa-countries.json" with { type: "json" };

export const africaRegionGroups = [
  "北非",
  "西非",
  "中非",
  "東非",
  "南部非洲",
] as const;

export type AfricaRegionGroup = (typeof africaRegionGroups)[number];

export interface AfricaCountry {
  name: string;
  chineseName: string;
  code: string;
  capital: string;
  aliases: string[];
  region: AfricaRegionGroup;
}

function isRegionGroup(value: string): value is AfricaRegionGroup {
  return africaRegionGroups.some((region) => region === value);
}

export const africaCountries: AfricaCountry[] = countries.map((item) => {
  if (!isRegionGroup(item.region)) {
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

if (africaCountries.length !== 54) {
  throw new Error(`Expected 54 African countries, found ${africaCountries.length}.`);
}

if (new Set(africaCountries.map((c) => c.code)).size !== 54) {
  throw new Error("African country codes must be unique.");
}
