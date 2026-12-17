import countries from "../../public/data/oceania-countries.json" with { type: "json" };

export const oceaniaRegionGroups = [
  "澳紐大陸區",
  "美拉尼西亞",
  "密克羅尼西亞",
  "玻里尼西亞",
] as const;

export type OceaniaRegionGroup = (typeof oceaniaRegionGroups)[number];

export interface OceaniaCountry {
  name: string;
  chineseName: string;
  code: string;
  capital: string;
  aliases: string[];
  region: OceaniaRegionGroup;
}

function isRegionGroup(value: string): value is OceaniaRegionGroup {
  return oceaniaRegionGroups.some((region) => region === value);
}

export const oceaniaCountries: OceaniaCountry[] = countries.map((item) => {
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

if (oceaniaCountries.length !== 14) {
  throw new Error(`Expected 14 Oceania countries, found ${oceaniaCountries.length}.`);
}

if (new Set(oceaniaCountries.map((c) => c.code)).size !== 14) {
  throw new Error("Oceania country codes must be unique.");
}
