import { recordComparison } from "./achievements";
import {
  countryUrl,
  formatArea,
  formatDensity,
  formatExactNumber,
  formatLocalTime,
  formatPopulation,
  loadWorldCountries,
  type WorldCountry,
} from "./world-countries";

function ratioDescription(nameA: string, valA: number, nameB: string, valB: number): string {
  if (valA === valB) return "兩國數值相當";
  if (valA > valB) {
    const ratio = valA / Math.max(1, valB);
    return `${nameA}約為${nameB}的 ${ratio >= 10 ? Math.round(ratio).toLocaleString("zh-TW") : ratio.toFixed(1)} 倍`;
  }
  const ratio = valB / Math.max(1, valA);
  return `${nameB}約為${nameA}的 ${ratio >= 10 ? Math.round(ratio).toLocaleString("zh-TW") : ratio.toFixed(1)} 倍`;
}

export async function initCountryCompare(): Promise<void> {
  const selectA = document.getElementById("compare-select-a") as HTMLSelectElement | null;
  const selectB = document.getElementById("compare-select-b") as HTMLSelectElement | null;
  const swapBtn = document.getElementById("compare-swap-btn");
  const loadingEl = document.getElementById("compare-loading");
  const errorEl = document.getElementById("compare-error");
  const resultsWrap = document.getElementById("compare-results-wrap");
  const barsContainer = document.getElementById("compare-bars-grid");
  const tableEl = document.getElementById("compare-table-body");
  const thA = document.getElementById("compare-th-a");
  const thB = document.getElementById("compare-th-b");
  const presetBtns = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-compare-preset]"));

  if (!selectA || !selectB || !barsContainer || !tableEl) return;

  let countries: WorldCountry[] = [];
  try {
    countries = [...(await loadWorldCountries())].sort((x, y) =>
      x.chineseName.localeCompare(y.chineseName, "zh-Hant")
    );
  } catch {
    if (loadingEl) loadingEl.hidden = true;
    if (errorEl) errorEl.hidden = false;
    return;
  }

  const byCode = new Map<string, WorldCountry>();
  for (const c of countries) {
    byCode.set(c.code, c);
  }

  const populateSelect = (sel: HTMLSelectElement) => {
    sel.innerHTML = "";
    for (const c of countries) {
      const opt = document.createElement("option");
      opt.value = c.code;
      opt.textContent = `${c.chineseName}（${c.name} · ${c.continentZh}）`;
      sel.appendChild(opt);
    }
  };

  populateSelect(selectA);
  populateSelect(selectB);

  const params = new URLSearchParams(window.location.search);
  const initA = params.get("a")?.toUpperCase();
  const initB = params.get("b")?.toUpperCase();

  selectA.value = initA && byCode.has(initA) ? initA : "TW";
  selectB.value = initB && byCode.has(initB) ? initB : selectA.value === "JP" ? "US" : "JP";

  function renderComparison(track = true) {
    const a = byCode.get(selectA!.value);
    const b = byCode.get(selectB!.value);
    if (!a || !b) return;

    const url = new URL(window.location.href);
    url.searchParams.set("a", a.code);
    url.searchParams.set("b", b.code);
    window.history.replaceState({}, "", url.toString());

    if (thA) {
      thA.innerHTML = `<span class="fi fi-${a.code.toLowerCase()}" style="margin-right: 0.45rem;"></span>${a.chineseName}`;
    }
    if (thB) {
      thB.innerHTML = `<span class="fi fi-${b.code.toLowerCase()}" style="margin-right: 0.45rem;"></span>${b.chineseName}`;
    }

    const barSpecs = [
      {
        title: "國土面積比較",
        valA: a.areaKm2,
        valB: b.areaKm2,
        textA: formatArea(a.areaKm2),
        textB: formatArea(b.areaKm2),
      },
      {
        title: "人口總數比較",
        valA: a.population,
        valB: b.population,
        textA: `${formatPopulation(a.population)}人`,
        textB: `${formatPopulation(b.population)}人`,
      },
      {
        title: "人口密度比較",
        valA: a.populationDensity,
        valB: b.populationDensity,
        textA: formatDensity(a.populationDensity),
        textB: formatDensity(b.populationDensity),
      },
    ];

    barsContainer!.innerHTML = "";
    for (const spec of barSpecs) {
      const maxVal = Math.max(spec.valA, spec.valB, 1);
      const pctA = Math.max(3, (spec.valA / maxVal) * 100);
      const pctB = Math.max(3, (spec.valB / maxVal) * 100);

      const card = document.createElement("article");
      card.className = "compare-bar-card";
      card.innerHTML = `
        <h3>${spec.title}</h3>
        <div class="compare-bar-item">
          <div class="compare-bar-labels">
            <span>${a.chineseName}</span>
            <span>${spec.textA}</span>
          </div>
          <div class="compare-bar-track">
            <div class="compare-bar-fill" style="width: ${pctA.toFixed(1)}%;"></div>
          </div>
        </div>
        <div class="compare-bar-item">
          <div class="compare-bar-labels">
            <span>${b.chineseName}</span>
            <span>${spec.textB}</span>
          </div>
          <div class="compare-bar-track">
            <div class="compare-bar-fill is-b" style="width: ${pctB.toFixed(1)}%;"></div>
          </div>
        </div>
        <p class="compare-ratio-note">${ratioDescription(a.chineseName, spec.valA, b.chineseName, spec.valB)}</p>
      `;
      barsContainer!.appendChild(card);
    }

    const rows: Array<{ label: string; htmlA: string; htmlB: string }> = [
      {
        label: "英文國名與代碼",
        htmlA: `${a.name} (${a.code})`,
        htmlB: `${b.name} (${b.code})`,
      },
      {
        label: "首都",
        htmlA: a.capital,
        htmlB: b.capital,
      },
      {
        label: "所屬洲別與分區",
        htmlA: `${a.continentZh} · ${a.subregion}`,
        htmlB: `${b.continentZh} · ${b.subregion}`,
      },
      {
        label: "國土面積",
        htmlA: formatArea(a.areaKm2),
        htmlB: formatArea(b.areaKm2),
      },
      {
        label: "人口（2024 年）",
        htmlA: `${formatExactNumber(a.population)} 人`,
        htmlB: `${formatExactNumber(b.population)} 人`,
      },
      {
        label: "人口密度",
        htmlA: formatDensity(a.populationDensity),
        htmlB: formatDensity(b.populationDensity),
      },
      {
        label: "貨幣",
        htmlA: a.currency,
        htmlB: b.currency,
      },
      {
        label: "主要語言",
        htmlA: a.languages.join("、"),
        htmlB: b.languages.join("、"),
      },
      {
        label: "氣候類型與特徵",
        htmlA: `<strong>${a.climateZone}</strong>：${a.climateSummary}`,
        htmlB: `<strong>${b.climateZone}</strong>：${b.climateSummary}`,
      },
      {
        label: "標準時區與參考時間",
        htmlA: `${a.timezone}（${formatLocalTime(a.utcOffsetHours)}）`,
        htmlB: `${b.timezone}（${formatLocalTime(b.utcOffsetHours)}）`,
      },
      {
        label: "主要山脈與河流",
        htmlA: [...a.majorMountains.slice(0, 2), ...a.majorRivers.slice(0, 2)].join("、"),
        htmlB: [...b.majorMountains.slice(0, 2), ...b.majorRivers.slice(0, 2)].join("、"),
      },
      {
        label: "國家完整百科",
        htmlA: `<a href="${countryUrl(a.slug)}">前往${a.chineseName}百科 &rarr;</a>`,
        htmlB: `<a href="${countryUrl(b.slug)}">前往${b.chineseName}百科 &rarr;</a>`,
      },
    ];

    tableEl!.innerHTML = "";
    for (const r of rows) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<th>${r.label}</th><td>${r.htmlA}</td><td>${r.htmlB}</td>`;
      tableEl!.appendChild(tr);
    }

    if (track && a.code !== b.code) {
      recordComparison(a.code, b.code);
    }
  }

  selectA.addEventListener("change", () => renderComparison(true));
  selectB.addEventListener("change", () => renderComparison(true));

  swapBtn?.addEventListener("click", () => {
    const tmp = selectA.value;
    selectA.value = selectB.value;
    selectB.value = tmp;
    renderComparison(false);
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const [pa, pb] = (btn.dataset.comparePreset || "").split(",");
      if (pa && pb && byCode.has(pa) && byCode.has(pb)) {
        selectA.value = pa;
        selectB.value = pb;
        renderComparison(true);
      }
    });
  });

  if (loadingEl) loadingEl.hidden = true;
  if (resultsWrap) resultsWrap.hidden = false;
  renderComparison(true);
}
