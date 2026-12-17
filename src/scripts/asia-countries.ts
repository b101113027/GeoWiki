import countries from "../../public/data/asia-countries.json" with { type: "json" };

export const asiaRegionGroups = [
  "東亞",
  "東南亞",
  "南亞",
  "中亞",
  "西亞",
] as const;

export type AsiaRegionGroup = (typeof asiaRegionGroups)[number];

export interface AsiaCountry {
  name: string;
  chineseName: string;
  code: string;
  capital: string;
  aliases: string[];
  region: AsiaRegionGroup;
}

function isRegionGroup(value: string): value is AsiaRegionGroup {
  return asiaRegionGroups.some((region) => region === value);
}

export const asiaCountries: AsiaCountry[] = countries.map((item) => {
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

if (asiaCountries.length !== 49) {
  throw new Error(`Expected 49 Asian countries/territories, found ${asiaCountries.length}.`);
}

if (new Set(asiaCountries.map((c) => c.code)).size !== 49) {
  throw new Error("Asian country codes must be unique.");
}
