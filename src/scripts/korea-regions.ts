import regions from "../../public/data/korea-regions.json" with { type: "json" };

export const koreaRegionGroups = [
  "首都圈",
  "江原",
  "忠清",
  "全羅",
  "慶尚",
  "濟州",
] as const;

export type KoreaRegionGroup = (typeof koreaRegionGroups)[number];

export interface KoreaRegion {
  name: string;
  chineseName: string;
  code: string;
  capital: string;
  aliases: string[];
  region: KoreaRegionGroup;
}

function isKoreaRegionGroup(value: string): value is KoreaRegionGroup {
  return koreaRegionGroups.some((region) => region === value);
}

export const koreaRegions: KoreaRegion[] = regions.map((item) => {
  if (!isKoreaRegionGroup(item.region)) {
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

if (koreaRegions.length !== 17) {
  throw new Error(
    `Expected 17 South Korean administrative divisions, found ${koreaRegions.length}.`,
  );
}

const codes = new Set(koreaRegions.map((r) => r.code));
if (codes.size !== 17) {
  throw new Error("South Korean administrative division codes must be unique.");
}
