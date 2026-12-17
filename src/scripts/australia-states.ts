import states from "../../public/data/australia-states.json" with { type: "json" };

export const australiaRegions = [
  "西部",
  "北部",
  "中南部",
  "東北部",
  "東南部",
  "南部島嶼",
] as const;

export type AustraliaRegion = (typeof australiaRegions)[number];

export interface AustraliaState {
  name: string;
  chineseName: string;
  code: string;
  capital: string;
  aliases: string[];
  region: AustraliaRegion;
}

function isAustraliaRegion(value: string): value is AustraliaRegion {
  return australiaRegions.some((region) => region === value);
}

export const australiaStates: AustraliaState[] = states.map((state) => {
  if (!isAustraliaRegion(state.region)) {
    throw new Error(`Unknown region for ${state.name}: ${state.region}`);
  }

  return {
    name: state.name,
    chineseName: state.chineseName,
    code: state.code,
    capital: state.capital,
    aliases: state.aliases,
    region: state.region,
  };
});

if (australiaStates.length !== 8) {
  throw new Error(
    `Expected 8 Australian states and territories, found ${australiaStates.length}.`,
  );
}

const codes = new Set(australiaStates.map((s) => s.code));
if (codes.size !== 8) {
  throw new Error("Australian state/territory codes must be unique.");
}
