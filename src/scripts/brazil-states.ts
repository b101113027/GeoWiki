import states from "../../public/data/brazil-states.json" with { type: "json" };

export const brazilRegionGroups = [
  "北部",
  "東北部",
  "中西部",
  "東南部",
  "南部",
] as const;

export type BrazilRegionGroup = (typeof brazilRegionGroups)[number];

export interface BrazilState {
  name: string;
  chineseName: string;
  code: string;
  capital: string;
  aliases: string[];
  region: BrazilRegionGroup;
}

function isBrazilRegionGroup(value: string): value is BrazilRegionGroup {
  return brazilRegionGroups.some((region) => region === value);
}

export const brazilStates: BrazilState[] = states.map((item) => {
  if (!isBrazilRegionGroup(item.region)) {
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

if (brazilStates.length !== 27) {
  throw new Error(
    `Expected 27 Brazilian federative units, found ${brazilStates.length}.`,
  );
}

const codes = new Set(brazilStates.map((s) => s.code));
if (codes.size !== 27) {
  throw new Error("Brazilian federative unit codes must be unique.");
}
