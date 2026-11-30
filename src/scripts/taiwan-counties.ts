import counties from "../../public/data/taiwan-counties.json" with { type: "json" };

export const taiwanRegions = ["北部", "中部", "南部", "東部", "離島"] as const;

export type TaiwanRegion = (typeof taiwanRegions)[number];

export interface TaiwanCounty {
  name: string;
  chineseName: string;
  code: string;
  capital: string;
  aliases: string[];
  region: TaiwanRegion;
}

function isTaiwanRegion(value: string): value is TaiwanRegion {
  return taiwanRegions.some((region) => region === value);
}

export function countySlug(name: string): string {
  return name.toLowerCase().replaceAll(" ", "-");
}

export const taiwanCounties: TaiwanCounty[] = counties.map((county) => {
  if (!isTaiwanRegion(county.region)) {
    throw new Error(`Unknown region for ${county.name}: ${county.region}`);
  }

  return {
    name: county.name,
    chineseName: county.chineseName,
    code: county.code,
    capital: county.capital,
    aliases: county.aliases,
    region: county.region,
  };
});

if (taiwanCounties.length !== 22) {
  throw new Error(`Expected 22 counties/cities, found ${taiwanCounties.length}.`);
}

const codes = new Set(taiwanCounties.map((c) => c.code));
if (codes.size !== 22) {
  throw new Error("County codes must be unique.");
}
