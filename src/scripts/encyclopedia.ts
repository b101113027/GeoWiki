import encyclopediaData from "../../public/data/encyclopedia.json" with { type: "json" };

export interface EncyclopediaSubItem {
  title: string;
  description: string;
  path: string;
  linkLabel: string;
}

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
  subItems?: EncyclopediaSubItem[];
}

export interface EncyclopediaCategory {
  id: string;
  name: string;
  description: string;
}

export const encyclopediaCategories: EncyclopediaCategory[] = [
  {
    id: "countries-regions",
    name: "國家與地區",
    description: "以國家與行政地區為單元，探索各地的地理疆域、行政分區與人文特色。",
  },
  {
    id: "continents",
    name: "各大洲",
    description: "探索地球七大洲（亞洲、非洲、北美洲、南美洲、南極洲、歐洲、大洋洲）的地理範圍、山川地形與區域特色。",
  },
  {
    id: "geology-landforms",
    name: "地質與地形",
    description: "認識板塊運動、山脈隆起、平原、高原與侵蝕作用塑造的地表景觀。",
  },
  {
    id: "water-oceans",
    name: "水系與海洋",
    description: "探索全球五大洋、重要河流流域、湖泊系統與海峽分布特徵。",
  },
  {
    id: "climate-ecology",
    name: "氣候與生態",
    description: "了解大氣環流、季風與氣候帶分布，以及熱帶雨林等代表性生態系。",
  },
  {
    id: "earth-coordinates",
    name: "地球概論與座標",
    description: "補充收錄不屬於單一區域或自然系統的全球大洲劃分與經緯度基準概念。",
  },
];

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
  subItems: item.subItems,
}));
