import { geoNaturalEarth1, geoPath, type GeoPermissibleObjects } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import worldAtlasRaw from "world-atlas/countries-110m.json";
import { recordCountryExplored } from "./achievements";
import { sitePath } from "./site-path";
import {
  countryUrl,
  formatArea,
  formatDensity,
  formatLocalTime,
  formatPopulation,
  loadWorldCountries,
  type WorldCountry,
} from "./world-countries";

type ExplorerLayer = "political" | "terrain" | "climate" | "population" | "timezone";

interface MajorLandform {
  name: string;
  type: string;
  coords: [number, number];
  note: string;
}

const MAJOR_LANDFORMS: MajorLandform[] = [
  { name: "喜馬拉雅山脈", type: "山脈", coords: [86.9, 28.0], note: "世界海拔最高山脈，聖母峰所在地" },
  { name: "青藏高原", type: "高原", coords: [88.0, 32.5], note: "平均海拔逾 4,500 公尺的世界屋脊" },
  { name: "安第斯山脈", type: "山脈", coords: [-69.8, -22.5], note: "世界最長的大陸山脈，縱貫南美西岸" },
  { name: "亞馬遜雨林流域", type: "盆地", coords: [-62.0, -3.5], note: "世界流域面積與流量最大水系" },
  { name: "撒哈拉沙漠", type: "沙漠", coords: [11.0, 23.0], note: "世界面積最大的熱帶沙漠" },
  { name: "阿爾卑斯山脈", type: "山脈", coords: [9.5, 46.5], note: "歐洲中南部最高主要山脈系統" },
  { name: "落磯山脈", type: "山脈", coords: [-112.0, 46.0], note: "北美洲西部主要山系與分水嶺" },
  { name: "東非大裂谷", type: "裂谷", coords: [36.0, -1.5], note: "板塊張裂形成的大規模火山與湖泊帶" },
];

const CONTINENT_COLORS: Record<WorldCountry["continent"], string> = {
  asia: "#3b73a8",
  europe: "#5b6ca8",
  africa: "#c48a3a",
  "north-america": "#3c8a7b",
  "south-america": "#65944a",
  oceania: "#89629b",
};

const CLIMATE_COLORS: Record<WorldCountry["climateZone"], string> = {
  熱帶: "#2d936c",
  乾旱: "#d49a3a",
  溫帶: "#4b83bd",
  大陸性: "#7d68b8",
  寒帶與高山: "#8ba7bf",
};

function densityColor(density: number): string {
  if (density >= 300) return "#1c4063";
  if (density >= 100) return "#2f6b9e";
  if (density >= 25) return "#6da3cf";
  return "#bdd7ec";
}

function timezoneColor(offset: number): string {
  if (offset <= -5) return "#4a7c9b";
  if (offset <= 0) return "#5d927b";
  if (offset <= 4) return "#c79a44";
  if (offset <= 8) return "#776bb0";
  return "#356699";
}

function terrainColor(country: WorldCountry): string {
  const txt = country.terrainSummary;
  if (txt.includes("沙漠") || txt.includes("乾旱")) return "#d3a65e";
  if (txt.includes("高原") || txt.includes("高山") || txt.includes("山脈")) return "#8b7355";
  if (txt.includes("雨林") || txt.includes("盆地") || txt.includes("平原")) return "#5f9361";
  if (txt.includes("島") || txt.includes("群島") || txt.includes("環礁")) return "#4d8da6";
  return "#6f8fa8";
}

function createSvgEl<K extends keyof SVGElementTagNameMap>(tag: K): SVGElementTagNameMap[K] {
  return document.createElementNS("http://www.w3.org/2000/svg", tag);
}

export async function initWorldExplorer(): Promise<void> {
  const svg = document.getElementById("world-explorer-svg") as SVGSVGElement | null;
  const tzLayer = document.getElementById("explorer-tz-layer");
  const bgLayer = document.getElementById("explorer-land-bg");
  const countriesLayer = document.getElementById("explorer-countries-layer");
  const microLayer = document.getElementById("explorer-micro-layer");
  const terrainPinsLayer = document.getElementById("explorer-terrain-pins");
  const loadingEl = document.getElementById("explorer-loading");
  const errorEl = document.getElementById("explorer-error");
  const tooltipEl = document.getElementById("explorer-tooltip");
  const tooltipTitleEl = document.getElementById("explorer-tooltip-title");
  const tooltipSubEl = document.getElementById("explorer-tooltip-sub");
  const legendEl = document.getElementById("explorer-legend");
  const captionEl = document.getElementById("explorer-layer-caption");

  const searchInput = document.getElementById("explorer-country-search") as HTMLInputElement | null;
  const searchResults = document.getElementById("explorer-search-results");

  const detailFlag = document.getElementById("explorer-detail-flag");
  const detailKicker = document.getElementById("explorer-detail-kicker");
  const detailTitle = document.getElementById("explorer-detail-title");
  const detailSummary = document.getElementById("explorer-detail-summary");
  const statCap = document.getElementById("explorer-stat-capital");
  const statArea = document.getElementById("explorer-stat-area");
  const statPop = document.getElementById("explorer-stat-pop");
  const statDensity = document.getElementById("explorer-stat-density");
  const statClimate = document.getElementById("explorer-stat-climate");
  const statTime = document.getElementById("explorer-stat-time");
  const statCurrency = document.getElementById("explorer-stat-currency");
  const statLang = document.getElementById("explorer-stat-lang");
  const linkWiki = document.getElementById("explorer-link-wiki") as HTMLAnchorElement | null;
  const linkCompare = document.getElementById("explorer-link-compare") as HTMLAnchorElement | null;

  const tzBoardEl = document.getElementById("explorer-tz-board");
  const landmarksGridEl = document.getElementById("explorer-landmarks-grid");
  const landmarkTabs = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-landmark-continent]"));

  if (!svg || !countriesLayer || !microLayer || !bgLayer || !tzLayer || !terrainPinsLayer) {
    return;
  }

  let countries: WorldCountry[] = [];
  try {
    countries = await loadWorldCountries();
  } catch {
    if (loadingEl) loadingEl.hidden = true;
    if (errorEl) errorEl.hidden = false;
    return;
  }

  const byNumericId = new Map<string, WorldCountry>();
  const byCode = new Map<string, WorldCountry>();
  for (const c of countries) {
    byCode.set(c.code, c);
    if (c.numericId) {
      byNumericId.set(c.numericId, c);
    }
  }

  const topo = worldAtlasRaw as unknown as Topology<{
    countries: GeometryCollection;
  }>;
  const worldFeatures = feature(topo, topo.objects.countries);

  // Exclude Antarctica from fitExtent bounding box so inhabited continents fill viewport nicely
  const inhabitedFeatures = {
    ...worldFeatures,
    features: worldFeatures.features.filter((f) => String(f.id || "").padStart(3, "0") !== "010"),
  };

  const projection = geoNaturalEarth1().fitExtent(
    [
      [14, 14],
      [946, 486],
    ],
    inhabitedFeatures as unknown as GeoPermissibleObjects
  );
  const pathGen = geoPath(projection);

  let currentLayer: ExplorerLayer = "political";
  let currentContinent = "all";
  let selectedCode = "TW";

  const params = new URLSearchParams(window.location.search);
  const qCountry = params.get("country")?.toUpperCase();
  if (qCountry && byCode.has(qCountry)) {
    selectedCode = qCountry;
  }

  const countryEls = new Map<string, SVGElement>();

  // 1. Render background timezone meridian bands
  for (let lon = -180; lon < 180; lon += 15) {
    const x1 = projection([lon, 0])?.[0] ?? 0;
    const x2 = projection([lon + 15, 0])?.[0] ?? 960;
    const rect = createSvgEl("rect");
    rect.setAttribute("x", x1.toFixed(1));
    rect.setAttribute("y", "0");
    rect.setAttribute("width", Math.max(1, x2 - x1).toFixed(1));
    rect.setAttribute("height", "500");
    rect.setAttribute("fill", Math.abs(lon / 15) % 2 === 0 ? "rgba(35,75,112,0.06)" : "transparent");
    rect.setAttribute("stroke", "rgba(35,75,112,0.14)");
    rect.setAttribute("stroke-width", "0.6");
    tzLayer.appendChild(rect);
  }
  tzLayer.style.display = "none";

  // 2. Render countries & neutral context lands
  for (const feat of worldFeatures.features) {
    const padded = feat.id !== undefined ? String(feat.id).padStart(3, "0") : null;
    const country = padded ? byNumericId.get(padded) : undefined;
    const d = pathGen(feat as unknown as GeoPermissibleObjects);
    if (!d) continue;

    if (!country) {
      if (padded === "010") continue; // skip Antarctica for cleaner interactive scale
      const bg = createSvgEl("path");
      bg.setAttribute("d", d);
      bg.setAttribute("fill", "var(--color-map-land)");
      bg.setAttribute("stroke", "var(--color-map-stroke)");
      bg.setAttribute("stroke-width", "0.5");
      bg.style.pointerEvents = "none";
      bgLayer.appendChild(bg);
      continue;
    }

    const el = createSvgEl("path");
    el.setAttribute("d", d);
    el.setAttribute("class", "world-explorer-country");
    el.setAttribute("data-code", country.code);
    el.setAttribute("tabindex", "0");
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", `${country.chineseName}（${country.name}）`);
    countriesLayer.appendChild(el);
    countryEls.set(country.code, el);
  }

  // 3. Render clickable island/microstate markers missing from 110m polygons
  for (const country of countries) {
    if (country.hasPolygon) continue;
    const pt = projection(country.coordinates);
    if (!pt) continue;
    const circle = createSvgEl("circle");
    circle.setAttribute("cx", pt[0].toFixed(1));
    circle.setAttribute("cy", pt[1].toFixed(1));
    circle.setAttribute("r", "4.5");
    circle.setAttribute("class", "world-explorer-micro");
    circle.setAttribute("data-code", country.code);
    circle.setAttribute("tabindex", "0");
    circle.setAttribute("role", "button");
    circle.setAttribute("aria-label", `${country.chineseName}（${country.name}）`);
    microLayer.appendChild(circle);
    countryEls.set(country.code, circle);
  }

  // 4. Render terrain landmark pins (visible in terrain layer)
  for (const lm of MAJOR_LANDFORMS) {
    const pt = projection(lm.coords);
    if (!pt) continue;
    const g = createSvgEl("g");
    g.style.cursor = "pointer";
    const marker = createSvgEl("circle");
    marker.setAttribute("cx", pt[0].toFixed(1));
    marker.setAttribute("cy", pt[1].toFixed(1));
    marker.setAttribute("r", "5.5");
    marker.setAttribute("fill", "#e8a94b");
    marker.setAttribute("stroke", "#1e293b");
    marker.setAttribute("stroke-width", "1.4");
    const label = createSvgEl("text");
    label.setAttribute("x", (pt[0] + 8).toFixed(1));
    label.setAttribute("y", (pt[1] + 4).toFixed(1));
    label.setAttribute("font-size", "10.5");
    label.setAttribute("font-weight", "700");
    label.setAttribute("fill", "#1e293b");
    label.setAttribute("paint-order", "stroke");
    label.setAttribute("stroke", "#ffffff");
    label.setAttribute("stroke-width", "3");
    label.textContent = lm.name;

    g.addEventListener("mouseenter", (e) => {
      showTooltip(e as MouseEvent, `${lm.name}（${lm.type}）`, lm.note);
    });
    g.addEventListener("mouseleave", hideTooltip);
    g.append(marker, label);
    terrainPinsLayer.appendChild(g);
  }
  terrainPinsLayer.style.display = "none";

  function getFillForCountry(c: WorldCountry): string {
    switch (currentLayer) {
      case "political":
        return CONTINENT_COLORS[c.continent];
      case "terrain":
        return terrainColor(c);
      case "climate":
        return CLIMATE_COLORS[c.climateZone];
      case "population":
        return densityColor(c.populationDensity);
      case "timezone":
        return timezoneColor(c.utcOffsetHours);
    }
  }

  function layerTooltipMetric(c: WorldCountry): string {
    switch (currentLayer) {
      case "political":
        return `${c.continentZh} · 首都 ${c.capital}`;
      case "terrain":
        return c.majorMountains[0] || c.subregion;
      case "climate":
        return `氣候帶：${c.climateZone}`;
      case "population":
        return `人口密度：${formatDensity(c.populationDensity)}`;
      case "timezone":
        return `${c.timezone} · 當地 ${formatLocalTime(c.utcOffsetHours)}`;
    }
  }

  function renderLegend() {
    if (!legendEl) return;
    const items: Array<{ color: string; label: string }> = [];
    let caption = "";

    if (currentLayer === "political") {
      caption = "目前圖層：政治地圖（依洲別著色）";
      items.push(
        { color: "#3b73a8", label: "亞洲" },
        { color: "#5b6ca8", label: "歐洲" },
        { color: "#c48a3a", label: "非洲" },
        { color: "#3c8a7b", label: "北美洲" },
        { color: "#65944a", label: "南美洲" },
        { color: "#89629b", label: "大洋洲" }
      );
    } else if (currentLayer === "terrain") {
      caption = "目前圖層：地形與主要山脈地圖（含世界大型地形地標標記）";
      items.push(
        { color: "#8b7355", label: "山地 / 高原為主" },
        { color: "#5f9361", label: "平原 / 流域為主" },
        { color: "#d3a65e", label: "乾燥 / 沙漠為主" },
        { color: "#4d8da6", label: "群島 / 海岸地形" }
      );
    } else if (currentLayer === "climate") {
      caption = "目前圖層：世界氣候分布圖";
      items.push(
        { color: "#2d936c", label: "熱帶氣候" },
        { color: "#d49a3a", label: "乾旱氣候" },
        { color: "#4b83bd", label: "溫帶氣候" },
        { color: "#7d68b8", label: "大陸性氣候" },
        { color: "#8ba7bf", label: "寒帶與高山氣候" }
      );
    } else if (currentLayer === "population") {
      caption = "目前圖層：世界人口密度分布（人 / km²）";
      items.push(
        { color: "#bdd7ec", label: "< 25（低密度）" },
        { color: "#6da3cf", label: "25–100（中密度）" },
        { color: "#2f6b9e", label: "100–300（高密度）" },
        { color: "#1c4063", label: "300+（極高密度）" }
      );
    } else {
      caption = "目前圖層：世界時區與當地即時時間（每 15° 經度為一時區參考帶）";
      items.push(
        { color: "#4a7c9b", label: "UTC-10 ~ UTC-5（美洲）" },
        { color: "#5d927b", label: "UTC-4 ~ UTC+0（大西洋/西歐）" },
        { color: "#c79a44", label: "UTC+1 ~ UTC+4（歐非中東）" },
        { color: "#776bb0", label: "UTC+5 ~ UTC+8（亞太中東區）" },
        { color: "#356699", label: "UTC+9 ~ UTC+13（東亞大洋洲）" }
      );
    }

    if (captionEl) captionEl.textContent = caption;
    legendEl.innerHTML = "";
    for (const item of items) {
      const span = document.createElement("span");
      span.className = "explorer-legend-item";
      const sw = document.createElement("span");
      sw.className = "explorer-legend-swatch";
      sw.style.background = item.color;
      span.append(sw, document.createTextNode(item.label));
      legendEl.appendChild(span);
    }
  }

  function applyMapStyling() {
    tzLayer!.style.display = currentLayer === "timezone" ? "block" : "none";
    terrainPinsLayer!.style.display = currentLayer === "terrain" ? "block" : "none";

    for (const c of countries) {
      const el = countryEls.get(c.code);
      if (!el) continue;
      el.setAttribute("fill", getFillForCountry(c));
      el.classList.toggle("is-selected", c.code === selectedCode);
      el.classList.toggle("is-dimmed", currentContinent !== "all" && c.continent !== currentContinent);
    }

    renderLegend();
  }

  function selectCountry(code: string, track = true) {
    const c = byCode.get(code);
    if (!c) return;
    selectedCode = code;
    applyMapStyling();

    if (detailFlag) {
      detailFlag.className = `fi fi-${c.code.toLowerCase()} fi-card`;
    }
    if (detailKicker) {
      detailKicker.textContent = `${c.continentZh} · ${c.subregion} · ${c.code}`;
    }
    if (detailTitle) {
      detailTitle.textContent = `${c.chineseName}（${c.name}）`;
    }
    if (detailSummary) {
      detailSummary.textContent = c.summary;
    }
    if (statCap) statCap.textContent = c.capital;
    if (statArea) statArea.textContent = formatArea(c.areaKm2);
    if (statPop) statPop.textContent = `${formatPopulation(c.population)}人`;
    if (statDensity) statDensity.textContent = formatDensity(c.populationDensity);
    if (statClimate) statClimate.textContent = c.climateZone;
    if (statTime) statTime.textContent = `${c.timezone} · ${formatLocalTime(c.utcOffsetHours)}`;
    if (statCurrency) statCurrency.textContent = c.currency;
    if (statLang) statLang.textContent = c.languages.slice(0, 2).join("、");
    if (linkWiki) linkWiki.href = countryUrl(c.slug);
    if (linkCompare) linkCompare.href = sitePath(`compare/?a=${c.code}`);

    if (track) {
      recordCountryExplored(c.code);
    }
  }

  function showTooltip(event: MouseEvent, title: string, sub: string) {
    if (!tooltipEl || !tooltipTitleEl || !tooltipSubEl) return;
    const panel = svg!.closest(".explorer-map-panel") as HTMLElement | null;
    if (!panel) return;
    const rect = panel.getBoundingClientRect();
    tooltipTitleEl.textContent = title;
    tooltipSubEl.textContent = sub;
    tooltipEl.hidden = false;
    const left = Math.min(rect.width - 210, Math.max(8, event.clientX - rect.left + 12));
    const top = Math.max(8, event.clientY - rect.top - 52);
    tooltipEl.style.transform = `translate(${left}px, ${top}px)`;
  }

  function hideTooltip() {
    if (tooltipEl) tooltipEl.hidden = true;
  }

  // Event listeners for country elements
  for (const c of countries) {
    const el = countryEls.get(c.code);
    if (!el) continue;

    el.addEventListener("mousemove", (e) => {
      showTooltip(e as MouseEvent, `${c.chineseName}（${c.name}）`, layerTooltipMetric(c));
    });
    el.addEventListener("mouseleave", hideTooltip);
    el.addEventListener("click", () => selectCountry(c.code, true));
    el.addEventListener("keydown", (e) => {
      const ke = e as KeyboardEvent;
      if (ke.key === "Enter" || ke.key === " ") {
        ke.preventDefault();
        selectCountry(c.code, true);
      }
    });
  }

  // Layer switching buttons
  const layerButtons = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-layer]"));
  layerButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentLayer = (btn.dataset.layer as ExplorerLayer) || "political";
      layerButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      applyMapStyling();
    });
  });

  // Continent filters
  const contButtons = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-explorer-continent]"));
  contButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentContinent = btn.dataset.explorerContinent || "all";
      contButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      applyMapStyling();
    });
  });

  // Country search dropdown inside Explorer
  if (searchInput && searchResults) {
    const renderDropdown = () => {
      const q = searchInput.value.trim().toLowerCase();
      if (!q) {
        searchResults.hidden = true;
        searchResults.innerHTML = "";
        return;
      }
      const hits = countries
        .filter(
          (c) =>
            c.chineseName.toLowerCase().includes(q) ||
            c.name.toLowerCase().includes(q) ||
            c.capital.toLowerCase().includes(q) ||
            c.code.toLowerCase() === q
        )
        .slice(0, 10);

      searchResults.innerHTML = "";
      if (hits.length === 0) {
        const empty = document.createElement("div");
        empty.className = "explorer-search-item";
        empty.textContent = "找不到符合的國家";
        searchResults.appendChild(empty);
      } else {
        for (const h of hits) {
          const item = document.createElement("button");
          item.type = "button";
          item.className = "explorer-search-item";
          item.innerHTML = `<span>${h.chineseName}（${h.name}）</span><small>${h.continentZh}</small>`;
          item.addEventListener("click", () => {
            selectCountry(h.code, true);
            searchInput.value = h.chineseName;
            searchResults.hidden = true;
          });
          searchResults.appendChild(item);
        }
      }
      searchResults.hidden = false;
    };

    searchInput.addEventListener("input", renderDropdown);
    document.addEventListener("click", (e) => {
      if (!searchResults.contains(e.target as Node) && e.target !== searchInput) {
        searchResults.hidden = true;
      }
    });
  }

  // World Timezone Clock Board
  function renderTimezoneBoard() {
    if (!tzBoardEl) return;
    const hubs = ["TW", "JP", "GB", "FR", "US", "BR", "EG", "ZA", "AU", "IN"];
    tzBoardEl.innerHTML = "";
    for (const code of hubs) {
      const c = byCode.get(code);
      if (!c) continue;
      const row = document.createElement("div");
      row.className = "tz-clock-row";
      row.innerHTML = `
        <span><span class="fi fi-${c.code.toLowerCase()}" style="margin-right: 0.45rem;"></span><strong>${c.chineseName}</strong> · ${c.capital}</span>
        <span>${c.timezone} · <strong>${formatLocalTime(c.utcOffsetHours)}</strong></span>
      `;
      tzBoardEl.appendChild(row);
    }
  }

  // Landmark Gallery
  function renderLandmarks(continentFilter: string) {
    if (!landmarksGridEl) return;
    const pool = countries
      .filter((c) => continentFilter === "all" || c.continent === continentFilter)
      .slice(0, 8);
    landmarksGridEl.innerHTML = "";
    for (const c of pool) {
      const lm = c.landmarks[0];
      if (!lm) continue;
      const card = document.createElement("a");
      card.className = "landmark-mini-card";
      card.href = countryUrl(c.slug);
      card.style.textDecoration = "none";
      card.style.color = "inherit";
      card.innerHTML = `
        <h4>${lm.name} <small style="color: var(--color-muted); font-weight: 500;">· ${c.chineseName}</small></h4>
        <p>${lm.desc}</p>
      `;
      landmarksGridEl.appendChild(card);
    }
  }

  landmarkTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cont = btn.dataset.landmarkContinent || "all";
      landmarkTabs.forEach((b) => b.classList.toggle("is-active", b === btn));
      renderLandmarks(cont);
    });
  });

  if (loadingEl) loadingEl.hidden = true;
  selectCountry(selectedCode, Boolean(qCountry));
  renderTimezoneBoard();
  renderLandmarks("all");

  window.setInterval(() => {
    renderTimezoneBoard();
    const sel = byCode.get(selectedCode);
    if (sel && statTime) {
      statTime.textContent = `${sel.timezone} · ${formatLocalTime(sel.utcOffsetHours)}`;
    }
  }, 30000);
}
