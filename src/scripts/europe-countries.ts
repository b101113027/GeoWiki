import countries from "../../public/data/europe-countries.json" with { type: "json" };

export const europeRegionGroups = [
  "北歐",
  "西歐",
  "南歐",
  "中歐與東歐",
] as const;

export type EuropeRegionGroup = (typeof europeRegionGroups)[number];

export interface EuropeCountry {
  name: string;
  chineseName: string;
  code: string;
  capital: string;
  aliases: string[];
  region: EuropeRegionGroup;
}

function isRegionGroup(value: string): value is EuropeRegionGroup {
  return europeRegionGroups.some((region) => region === value);
}

export const europeCountries: EuropeCountry[] = countries.map((item) => {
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

if (europeCountries.length !== 39) {
  throw new Error(`Expected 39 European countries, found ${europeCountries.length}.`);
}

if (new Set(europeCountries.map((c) => c.code)).size !== 39) {
  throw new Error("European country codes must be unique.");
}
