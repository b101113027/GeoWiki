import encyclopediaData from "../../public/data/encyclopedia.json" with { type: "json" };

export interface EncyclopediaItem {
  name: string;
  chineseName: string;
  slug: string;
  category: string;
  region: string;
  capital?: string;
  area?: string;
  population?: string;
  description: string;
}

export const encyclopediaItems: EncyclopediaItem[] = encyclopediaData.map((item) => ({
  name: item.name,
  chineseName: item.chineseName,
  slug: item.slug,
  category: item.category,
  region: item.region,
  capital: item.capital,
  area: item.area,
  population: item.population,
  description: item.description,
}));
