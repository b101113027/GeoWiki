import regions from "../../public/data/canada-regions.json" with { type: "json" };

export const canadaRegionGroups = [
  "西岸",
  "草原省分",
  "中部省分",
  "大西洋省分",
  "北部地區",
] as const;

export type CanadaRegionGroup = (typeof canadaRegionGroups)[number];

export interface CanadaRegion {
  name: string;
  chineseName: string;
  code: string;
  capital: string;
  aliases: string[];
  region: CanadaRegionGroup;
}

function isCanadaRegionGroup(value: string): value is CanadaRegionGroup {
  return canadaRegionGroups.some((region) => region === value);
}

export const canadaRegions: CanadaRegion[] = regions.map((item) => {
  if (!isCanadaRegionGroup(item.region)) {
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

if (canadaRegions.length !== 13) {
  throw new Error(
    `Expected 13 Canadian provinces and territories, found ${canadaRegions.length}.`,
  );
}

const codes = new Set(canadaRegions.map((r) => r.code));
if (codes.size !== 13) {
  throw new Error("Canadian province and territory codes must be unique.");
}
