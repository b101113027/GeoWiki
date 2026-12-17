import { countryUrl, flagDisplay, loadWorldCountries, type WorldCountry } from "./world-countries";
import { getBadgesWithStatus, readProgress } from "./achievements";

function getDailySeedIndex(length: number): number {
  const now = new Date();
  const key = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  return key % Math.max(1, length);
}

export function initDashboardWidgets(): void {
  const triviaCountryEl = document.getElementById("daily-trivia-country");
  const triviaTextEl = document.getElementById("daily-trivia-text");
  const triviaLinkEl = document.getElementById("daily-trivia-link") as HTMLAnchorElement | null;
  const triviaNextBtn = document.getElementById("daily-trivia-next");
  const badgeGridEl = document.getElementById("dashboard-badges");
  const progressSummaryEl = document.getElementById("dashboard-progress-summary");

  let countries: WorldCountry[] = [];
  let currentIndex = 0;

  function renderTrivia(index: number) {
    if (!countries.length || !triviaCountryEl || !triviaTextEl || !triviaLinkEl) return;
    const item = countries[index % countries.length];
    triviaCountryEl.textContent = `${flagDisplay(item)} ${item.chineseName}（${item.name}） · ${item.continentZh}`;
    triviaTextEl.textContent = item.trivia;
    triviaLinkEl.href = countryUrl(item.slug);
  }

  function renderAchievements() {
    const progress = readProgress();
    const badges = getBadgesWithStatus();
    const unlockedCount = badges.filter((b) => b.unlocked).length;

    if (progressSummaryEl) {
      progressSummaryEl.textContent = `已探索 ${progress.exploredCountries.length} 國 · 完成 ${progress.quizzesCompleted} 場測驗 · 最高連勝 ${progress.bestStreak} 題 · 已解鎖 ${unlockedCount}/${badges.length} 枚徽章`;
    }

    if (badgeGridEl) {
      badgeGridEl.innerHTML = "";
      for (const badge of badges.slice(0, 6)) {
        const card = document.createElement("div");
        card.className = `badge-mini ${badge.unlocked ? "is-unlocked" : "is-locked"}`;
        card.title = badge.description;

        const code = document.createElement("span");
        code.className = "badge-mini-code";
        code.textContent = badge.symbol;

        const info = document.createElement("div");
        info.className = "badge-mini-info";

        const title = document.createElement("strong");
        title.textContent = badge.title;

        const desc = document.createElement("span");
        desc.textContent = badge.unlocked ? "已達成" : badge.description;

        info.append(title, desc);
        card.append(code, info);
        badgeGridEl.appendChild(card);
      }
    }
  }

  renderAchievements();
  window.addEventListener("geowiki:progress-updated", renderAchievements);

  if (triviaCountryEl && triviaTextEl && triviaLinkEl) {
    loadWorldCountries()
      .then((data) => {
        countries = data.filter((c) => Boolean(c.trivia));
        currentIndex = getDailySeedIndex(countries.length);
        renderTrivia(currentIndex);
      })
      .catch(() => {
        triviaCountryEl.textContent = "每日冷知識載入失敗";
        triviaTextEl.textContent = "請重新整理頁面以載入世界地理冷知識資料庫。";
      });

    triviaNextBtn?.addEventListener("click", () => {
      if (!countries.length) return;
      currentIndex = (currentIndex + 1 + Math.floor(Math.random() * 17)) % countries.length;
      renderTrivia(currentIndex);
    });
  }
}
