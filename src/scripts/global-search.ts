import { sitePath } from "./site-path";
import {
  countryUrl,
  flagDisplay,
  formatArea,
  formatPopulation,
  loadWorldCountries,
  type WorldCountry,
} from "./world-countries";

interface RawUsState {
  name: string;
  chineseName: string;
  code: string;
  capital: string;
  aliases?: string[];
  region: string;
}

interface RawEncyclopediaItem {
  name: string;
  chineseName: string;
  slug: string;
  category: string;
  region: string;
  capital?: string;
  description: string;
}

type SearchGroup = "all" | "country" | "state" | "encyclopedia" | "terrain";

interface SearchHit {
  group: Exclude<SearchGroup, "all">;
  badge: string;
  title: string;
  subtitle: string;
  snippet: string;
  href: string;
  searchText: string;
}

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

export async function initGlobalSearch(): Promise<void> {
  const form = document.getElementById("global-search-form") as HTMLFormElement | null;
  const input = document.getElementById("global-search-input") as HTMLInputElement | null;
  const statusEl = document.getElementById("global-search-status");
  const loadingEl = document.getElementById("global-search-loading");
  const errorEl = document.getElementById("global-search-error");
  const emptyEl = document.getElementById("global-search-empty");
  const emptyQueryEl = document.getElementById("global-search-empty-query");
  const resultsEl = document.getElementById("global-search-results");
  const tabBtns = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-search-tab]"));

  if (!input || !resultsEl) return;

  let allHits: SearchHit[] = [];
  let activeGroup: SearchGroup = "all";

  const params = new URLSearchParams(window.location.search);
  const initialQ = params.get("q") || "";
  input.value = initialQ;

  try {
    const [countries, usRes, encRes] = await Promise.all([
      loadWorldCountries(),
      fetch(sitePath("data/us-states.json")),
      fetch(sitePath("data/encyclopedia.json")),
    ]);

    if (!usRes.ok || !encRes.ok) {
      throw new Error("資料檔回應錯誤");
    }

    const usStates = (await usRes.json()) as RawUsState[];
    const encItems = (await encRes.json()) as RawEncyclopediaItem[];

    const countryHits: SearchHit[] = countries.map((c: WorldCountry) => ({
      group: "country",
      badge: `${flagDisplay(c)} 國家 · ${c.continentZh}`,
      title: `${c.chineseName}（${c.name}）`,
      subtitle: `首都：${c.capital} · 面積 ${formatArea(c.areaKm2)} · 人口 ${formatPopulation(c.population)}`,
      snippet: `${c.summary} 主要城市：${c.majorCities.slice(0, 4).join("、")}`,
      href: countryUrl(c.slug),
      searchText: [
        c.chineseName,
        c.name,
        c.code,
        c.capital,
        c.continentZh,
        c.continentName,
        c.subregion,
        c.currency,
        ...c.aliases,
        ...c.majorCities,
        ...c.languages,
      ]
        .join(" ")
        .toLowerCase(),
    }));

    const terrainHits: SearchHit[] = countries.map((c: WorldCountry) => ({
      group: "terrain",
      badge: `地形與地標 · ${c.chineseName}`,
      title: `${c.chineseName}自然地理與知名地標`,
      subtitle: [
        ...c.majorMountains.slice(0, 2),
        ...c.majorRivers.slice(0, 2),
        ...c.landmarks.map((l) => l.name),
      ]
        .filter(Boolean)
        .join(" · "),
      snippet: c.terrainSummary,
      href: countryUrl(c.slug),
      searchText: [
        c.chineseName,
        c.name,
        c.terrainSummary,
        c.climateSummary,
        c.climateZone,
        ...c.majorMountains,
        ...c.majorRivers,
        ...c.worldHeritage,
        ...c.landmarks.map((l) => `${l.name} ${l.desc}`),
      ]
        .join(" ")
        .toLowerCase(),
    }));

    const stateHits: SearchHit[] = usStates.map((s) => {
      const slug = s.name.toLowerCase().replace(/\s+/g, "-");
      return {
        group: "state",
        badge: `美國各州 · ${s.code}`,
        title: `${s.chineseName}（${s.name}）`,
        subtitle: `首府：${s.capital} · 地理分區：${s.region}`,
        snippet: `查看美國${s.chineseName}（${s.code}）的地理環境、代表地形與歷史文化介紹。`,
        href: sitePath(`states/${slug}/`),
        searchText: [s.chineseName, s.name, s.code, s.capital, s.region, ...(s.aliases || [])]
          .join(" ")
          .toLowerCase(),
      };
    });

    const encHits: SearchHit[] = encItems.map((e) => ({
      group: "encyclopedia",
      badge: `地理百科 · ${e.category}`,
      title: `${e.chineseName}（${e.name}）`,
      subtitle: `${e.region}${e.capital ? ` · 首府/首都：${e.capital}` : ""}`,
      snippet: e.description,
      href: sitePath(`encyclopedia/${e.slug}/`),
      searchText: [e.chineseName, e.name, e.category, e.region, e.capital || "", e.description]
        .join(" ")
        .toLowerCase(),
    }));

    allHits = [...countryHits, ...encHits, ...stateHits, ...terrainHits];
    if (loadingEl) loadingEl.hidden = true;
  } catch {
    if (loadingEl) loadingEl.hidden = true;
    if (errorEl) errorEl.hidden = false;
    return;
  }

  function renderResults() {
    const q = normalize(input!.value);
    const terms = q.split(/\s+/).filter(Boolean);

    const url = new URL(window.location.href);
    if (q) {
      url.searchParams.set("q", input!.value.trim());
    } else {
      url.searchParams.delete("q");
    }
    window.history.replaceState({}, "", url.toString());

    const pool = activeGroup === "all" ? allHits : allHits.filter((h) => h.group === activeGroup);

    const matched = terms.length === 0
      ? pool.slice(0, 24)
      : pool.filter((hit) => terms.every((term) => hit.searchText.includes(term)));

    if (statusEl) {
      if (terms.length === 0) {
        statusEl.textContent = `資料庫共收錄 ${allHits.length} 筆條目（含 184 國、50 州、百科文章與地形地標），以下顯示精選條目：`;
      } else {
        statusEl.textContent = `關鍵字「${input!.value.trim()}」共找到 ${matched.length} 筆相關結果`;
      }
    }

    if (emptyEl && emptyQueryEl) {
      emptyEl.hidden = matched.length > 0;
      emptyQueryEl.textContent = input!.value.trim();
    }

    resultsEl!.innerHTML = "";
    const capped = matched.slice(0, 60);
    for (const hit of capped) {
      const card = document.createElement("a");
      card.className = "search-result-card";
      card.href = hit.href;

      const badge = document.createElement("span");
      badge.className = "search-result-type";
      badge.textContent = hit.badge;

      const title = document.createElement("h3");
      title.textContent = hit.title;

      const sub = document.createElement("p");
      sub.className = "country-dir-meta";
      sub.textContent = hit.subtitle;

      const snip = document.createElement("p");
      snip.textContent = hit.snippet;

      card.append(badge, title, sub, snip);
      resultsEl!.appendChild(card);
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeGroup = (btn.dataset.searchTab as SearchGroup) || "all";
      tabBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      renderResults();
    });
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    renderResults();
  });

  input.addEventListener("input", renderResults);

  renderResults();
}
