import countries from "../../public/data/north-america-countries.json" with { type: "json" };

export const northAmericaRegionGroups = [
  "北美北部",
  "中美洲",
  "加勒比海",
] as const;

export type NorthAmericaRegionGroup = (typeof northAmericaRegionGroups)[number];

export interface NorthAmericaCountry {
  name: string;
  chineseName: string;
  code: string;
  capital: string;
  aliases: string[];
  region: NorthAmericaRegionGroup;
}

function isRegionGroup(value: string): value is NorthAmericaRegionGroup {
  return northAmericaRegionGroups.some((region) => region === value);
}

export const northAmericaCountries: NorthAmericaCountry[] = countries.map((item) => {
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

if (northAmericaCountries.length !== 16) {
  throw new Error(`Expected 16 North American countries, found ${northAmericaCountries.length}.`);
}

if (new Set(northAmericaCountries.map((c) => c.code)).size !== 16) {
  throw new Error("North American country codes must be unique.");
}
