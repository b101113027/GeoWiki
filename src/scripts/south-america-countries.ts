import countries from "../../public/data/south-america-countries.json" with { type: "json" };

export const southAmericaRegionGroups = [
  "安第斯與西北部",
  "圭亞那與東部",
  "南錐地區",
] as const;

export type SouthAmericaRegionGroup = (typeof southAmericaRegionGroups)[number];

export interface SouthAmericaCountry {
  name: string;
  chineseName: string;
  code: string;
  capital: string;
  aliases: string[];
  region: SouthAmericaRegionGroup;
}

function isRegionGroup(value: string): value is SouthAmericaRegionGroup {
  return southAmericaRegionGroups.some((region) => region === value);
}

export const southAmericaCountries: SouthAmericaCountry[] = countries.map((item) => {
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

if (southAmericaCountries.length !== 12) {
  throw new Error(`Expected 12 South American countries, found ${southAmericaCountries.length}.`);
}

if (new Set(southAmericaCountries.map((c) => c.code)).size !== 12) {
  throw new Error("South American country codes must be unique.");
}
