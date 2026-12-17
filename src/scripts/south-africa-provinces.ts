import provinces from "../../public/data/south-africa-provinces.json" with { type: "json" };

export const southAfricaRegionGroups = [
  "開普地區",
  "中部高原",
  "北部地區",
  "東部沿海",
] as const;

export type SouthAfricaRegionGroup = (typeof southAfricaRegionGroups)[number];

export interface SouthAfricaProvince {
  name: string;
  chineseName: string;
  code: string;
  capital: string;
  aliases: string[];
  region: SouthAfricaRegionGroup;
}

function isSouthAfricaRegionGroup(value: string): value is SouthAfricaRegionGroup {
  return southAfricaRegionGroups.some((region) => region === value);
}

export const southAfricaProvinces: SouthAfricaProvince[] = provinces.map((item) => {
  if (!isSouthAfricaRegionGroup(item.region)) {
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

if (southAfricaProvinces.length !== 9) {
  throw new Error(
    `Expected 9 South African provinces, found ${southAfricaProvinces.length}.`,
  );
}

const codes = new Set(southAfricaProvinces.map((p) => p.code));
if (codes.size !== 9) {
  throw new Error("South African province codes must be unique.");
}
