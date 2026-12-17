import { geoNaturalEarth1, geoPath, type GeoPermissibleObjects } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import worldAtlasRaw from "world-atlas/countries-110m.json";
import { readProgress, recordQuizCompletion } from "./achievements";
import {
  CONTINENT_LIST,
  countryUrl,
  loadWorldCountries,
  type WorldCountry,
} from "./world-countries";

type QuizMode = "world-map" | "flags" | "capitals" | "matching" | "continents" | "trivia";
type Difficulty = "easy" | "normal" | "hard";

interface ReviewItem {
  prompt: string;
  userAnswer: string;
  correctAnswer: string;
  explanation: string;
  countrySlug: string;
}

const EASY_CODES = new Set([
  "TW", "JP", "KR", "CN", "TH", "VN", "SG", "MY", "ID", "PH", "IN", "SA", "TR", "IL",
  "GB", "FR", "DE", "IT", "ES", "PT", "NL", "CH", "SE", "NO", "GR", "PL", "RU", "UA",
  "US", "CA", "MX", "BR", "AR", "CL", "PE", "CO", "EG", "ZA", "KE", "MA", "NG", "AU", "NZ",
]);

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function maskCountryNames(text: string, target: WorldCountry): string {
  let result = text;
  const cnTerms = new Set<string>([target.chineseName]);
  for (const alias of target.aliases || []) {
    if (/[\u4e00-\u9fff]/.test(alias) && alias.length >= 2) {
      cnTerms.add(alias);
    }
  }
  const sortedCn = [...cnTerms].sort((a, b) => b.length - a.length);
  for (const term of sortedCn) {
    result = result.replace(new RegExp(escapeRegExp(term), "g"), "該國");
  }

  const enTerms = new Set<string>([target.name]);
  for (const alias of target.aliases || []) {
    if (!/[\u4e00-\u9fff]/.test(alias) && alias.length > 2) {
      enTerms.add(alias);
    }
  }
  const sortedEn = [...enTerms].sort((a, b) => b.length - a.length);
  for (const term of sortedEn) {
    result = result.replace(new RegExp(`\\b${escapeRegExp(term)}\\b`, "gi"), "該國");
  }

  return result
    .replace(/該國與該國/g, "該國")
    .replace(/該國（該國）/g, "該國")
    .replace(/該國\(該國\)/g, "該國");
}

const MODE_LABELS: Record<QuizMode, { title: string; desc: string }> = {
  "world-map": {
    title: "世界國家地圖挑戰",
    desc: "在無標記 Natural Earth 世界地圖上找出指定國家的位置，支援滑鼠滾輪與雙指縮放，亦可點擊小島國圓點。",
  },
  flags: {
    title: "國旗辨識測驗",
    desc: "依據高清向量國旗的圖樣與配色，從四個國家選項中選出正確答案。",
  },
  capitals: {
    title: "世界首都測驗",
    desc: "考驗全球各國首都名稱記憶，高難度模式會使用同洲鄰國首都作為干擾選項。",
  },
  matching: {
    title: "國家與首都配對",
    desc: "每回合需將左側 5 個國家與右側打亂順序的 5 座首都逐一配對連線。",
  },
  continents: {
    title: "七大洲分類測驗",
    desc: "根據題目給予的國家與首都線索，迅速判斷該國所屬的大洲分區。",
  },
  trivia: {
    title: "世界地理冷知識測驗",
    desc: "透過隱藏國名的地理冷知識、世界地理紀錄與著名地標線索，推測對應的國家。",
  },
};

const DIFF_LABELS: Record<Difficulty, string> = {
  easy: "簡單（常見國家 · 含線索）",
  normal: "普通（全球精選 100 國）",
  hard: "困難（184 國全範圍 · 同洲干擾項）",
};

export async function initMultiQuiz(): Promise<void> {
  const loadingEl = document.getElementById("challenge-loading");
  const errorEl = document.getElementById("challenge-error");
  const arenaEl = document.getElementById("challenge-arena");

  const modeBtns = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-quiz-mode]"));
  const diffBtns = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-quiz-diff]"));
  const restartBtn = document.getElementById("challenge-restart-btn") as HTMLButtonElement | null;
  const readyCard = document.getElementById("challenge-ready-card");
  const readyTitle = document.getElementById("challenge-ready-title");
  const readyDesc = document.getElementById("challenge-ready-desc");
  const readyStartBtn = document.getElementById("challenge-ready-start-btn");
  const finishRestartBtn = document.getElementById("challenge-finish-restart");

  const statProgress = document.getElementById("stat-progress");
  const statAccuracy = document.getElementById("stat-accuracy");
  const statTime = document.getElementById("stat-time");
  const statStreak = document.getElementById("stat-streak");
  const statBestStreak = document.getElementById("stat-best-streak");

  const playCard = document.getElementById("challenge-play-card");
  const doneCard = document.getElementById("challenge-done-card");
  const questionKicker = document.getElementById("challenge-question-kicker");
  const questionPrompt = document.getElementById("challenge-question-prompt");
  const questionHint = document.getElementById("challenge-question-hint");
  const flagStage = document.getElementById("challenge-flag-stage");
  const mapStage = document.getElementById("challenge-map-stage");
  const optionsGrid = document.getElementById("challenge-options-grid");
  const matchingGrid = document.getElementById("challenge-matching-grid");
  const matchLeftCol = document.getElementById("challenge-match-left");
  const matchRightCol = document.getElementById("challenge-match-right");
  const feedbackEl = document.getElementById("challenge-feedback");
  const nextBtn = document.getElementById("challenge-next-btn") as HTMLButtonElement | null;

  const doneSummaryEl = document.getElementById("challenge-done-summary");
  const badgeUnlockEl = document.getElementById("challenge-badge-unlock");
  const reviewListEl = document.getElementById("challenge-review-list");
  const reviewEmptyEl = document.getElementById("challenge-review-empty");

  const mapSvg = document.getElementById("challenge-world-svg") as SVGSVGElement | null;
  const mapLandBg = document.getElementById("challenge-map-bg");
  const mapCountriesLayer = document.getElementById("challenge-map-countries");
  const mapMicroLayer = document.getElementById("challenge-map-micro");

  let countries: WorldCountry[] = [];
  try {
    countries = await loadWorldCountries();
  } catch {
    if (loadingEl) loadingEl.hidden = true;
    if (errorEl) errorEl.hidden = false;
    return;
  }

  if (loadingEl) loadingEl.hidden = true;
  if (arenaEl) arenaEl.hidden = false;

  const byCode = new Map<string, WorldCountry>();
  const byNumericId = new Map<string, WorldCountry>();
  for (const c of countries) {
    byCode.set(c.code, c);
    if (c.numericId) byNumericId.set(c.numericId, c);
  }

  const mapShapes = new Map<string, SVGElement>();
  let mapBuilt = false;

  function ensureWorldMapBuilt() {
    if (mapBuilt || !mapSvg || !mapLandBg || !mapCountriesLayer || !mapMicroLayer) return;
    mapBuilt = true;

    const topo = worldAtlasRaw as unknown as Topology<{ countries: GeometryCollection }>;
    const worldFeatures = feature(topo, topo.objects.countries);
    const inhabited = {
      ...worldFeatures,
      features: worldFeatures.features.filter((f) => String(f.id || "").padStart(3, "0") !== "010"),
    };

    const projection = geoNaturalEarth1().fitExtent(
      [
        [14, 14],
        [946, 486],
      ],
      inhabited as unknown as GeoPermissibleObjects
    );
    const pathGen = geoPath(projection);

    for (const feat of worldFeatures.features) {
      const padded = feat.id !== undefined ? String(feat.id).padStart(3, "0") : null;
      const country = padded ? byNumericId.get(padded) : undefined;
      const d = pathGen(feat as unknown as GeoPermissibleObjects);
      if (!d) continue;

      if (!country) {
        if (padded === "010") continue;
        const bg = document.createElementNS("http://www.w3.org/2000/svg", "path");
        bg.setAttribute("d", d);
        bg.setAttribute("fill", "var(--color-map-land)");
        bg.setAttribute("stroke", "var(--color-map-stroke)");
        bg.setAttribute("stroke-width", "0.5");
        bg.style.pointerEvents = "none";
        mapLandBg.appendChild(bg);
        continue;
      }

      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", d);
      path.setAttribute("class", "continent-shape");
      path.setAttribute("data-code", country.code);
      path.setAttribute("tabindex", "0");
      path.setAttribute("role", "button");
      path.setAttribute("aria-label", "未標記國家位置");
      mapCountriesLayer.appendChild(path);
      mapShapes.set(country.code, path);
    }

    for (const c of countries) {
      if (c.hasPolygon) continue;
      const pt = projection(c.coordinates);
      if (!pt) continue;
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", pt[0].toFixed(1));
      circle.setAttribute("cy", pt[1].toFixed(1));
      circle.setAttribute("r", "4.5");
      circle.setAttribute("class", "continent-shape");
      circle.setAttribute("data-code", c.code);
      circle.setAttribute("tabindex", "0");
      circle.setAttribute("role", "button");
      circle.setAttribute("aria-label", "未標記島國位置");
      mapMicroLayer.appendChild(circle);
      mapShapes.set(c.code, circle);
    }

    for (const [code, el] of mapShapes.entries()) {
      el.addEventListener("click", () => handleMapGuess(code, el));
      el.addEventListener("keydown", (e) => {
        if ((e as KeyboardEvent).key === "Enter" || (e as KeyboardEvent).key === " ") {
          e.preventDefault();
          handleMapGuess(code, el);
        }
      });
    }
  }

  let currentMode: QuizMode = "flags";
  let currentDifficulty: Difficulty = "normal";

  const params = new URLSearchParams(window.location.search);
  const urlMode = params.get("mode") as QuizMode | null;
  if (
    urlMode &&
    ["world-map", "flags", "capitals", "matching", "continents", "trivia"].includes(urlMode)
  ) {
    currentMode = urlMode;
  }

  let roundCountries: WorldCountry[] = [];
  let roundIndex = 0;
  let totalQuestions = 12;
  let correctCount = 0;
  let attemptCount = 0;
  let streak = 0;
  let bestRunStreak = 0;
  let elapsedSeconds = 0;
  let timerId = 0;
  let questionLocked = false;
  let reviewItems: ReviewItem[] = [];

  // Matching mode round state
  let matchPairsRemaining: WorldCountry[] = [];
  let selectedMatchLeft: string | null = null;
  let selectedMatchRight: string | null = null;

  function getPool(): WorldCountry[] {
    if (currentDifficulty === "easy") {
      return countries.filter((c) => EASY_CODES.has(c.code));
    }
    if (currentDifficulty === "normal") {
      const sorted = [...countries].sort((a, b) => b.population - a.population);
      return sorted.slice(0, 100);
    }
    return countries;
  }

  function questionCountForDifficulty(): number {
    if (currentMode === "matching") {
      return currentDifficulty === "easy" ? 3 : currentDifficulty === "normal" ? 4 : 5;
    }
    return currentDifficulty === "easy" ? 10 : currentDifficulty === "normal" ? 12 : 15;
  }

  function updateHeaderStats() {
    const progressState = readProgress();
    const acc = attemptCount > 0 ? Math.round((correctCount / attemptCount) * 100) : 100;
    if (statProgress) statProgress.textContent = `${Math.min(roundIndex + 1, totalQuestions)} / ${totalQuestions}`;
    if (statAccuracy) statAccuracy.textContent = `${acc}%`;
    if (statTime) statTime.textContent = formatTimer(elapsedSeconds);
    if (statStreak) statStreak.textContent = `${streak} 題`;
    if (statBestStreak) {
      statBestStreak.textContent = `${Math.max(bestRunStreak, progressState.bestStreak)} 題`;
    }
  }

  function setFeedback(msg: string, type: "neutral" | "correct" | "wrong" = "neutral") {
    if (!feedbackEl) return;
    feedbackEl.textContent = msg;
    feedbackEl.className = `quiz-feedback${type !== "neutral" ? ` is-${type}` : ""}`;
  }

  function pickDistractors(target: WorldCountry, count: number): WorldCountry[] {
    const pool = getPool().filter((c) => c.code !== target.code);
    const sameContinent = pool.filter((c) => c.continent === target.continent);
    const source =
      currentDifficulty === "hard" && sameContinent.length >= count
        ? sameContinent
        : pool;
    return shuffle(source).slice(0, count);
  }

  function handleAnswerResult(
    isCorrect: boolean,
    promptLabel: string,
    userLabel: string,
    correctLabel: string,
    explanation: string,
    country: WorldCountry
  ) {
    attemptCount += 1;
    if (isCorrect) {
      correctCount += 1;
      streak += 1;
      if (streak > bestRunStreak) bestRunStreak = streak;
      setFeedback(`答對了！${explanation}`, "correct");
    } else {
      streak = 0;
      setFeedback(`答錯了，正確答案為「${correctLabel}」。${explanation}`, "wrong");
      reviewItems.push({
        prompt: promptLabel,
        userAnswer: userLabel,
        correctAnswer: correctLabel,
        explanation,
        countrySlug: country.slug,
      });
    }
    updateHeaderStats();
  }

  function handleMapGuess(code: string, el: SVGElement) {
    if (currentMode !== "world-map" || questionLocked) return;
    const target = roundCountries[roundIndex];
    const clicked = byCode.get(code);
    if (!target || !clicked) return;

    if (code === target.code) {
      questionLocked = true;
      el.classList.add("is-complete");
      handleAnswerResult(
        true,
        `找出地圖位置：${target.chineseName}`,
        clicked.chineseName,
        target.chineseName,
        `${target.chineseName}位於${target.continentZh}（${target.subregion}），首都為${target.capital}。`,
        target
      );
      if (nextBtn) nextBtn.hidden = false;
    } else {
      el.classList.add("is-miss");
      window.setTimeout(() => el.classList.remove("is-miss"), 450);
      attemptCount += 1;
      streak = 0;
      setFeedback(`你點到的是「${clicked.chineseName}」，請再試一次找找「${target.chineseName}」！`, "wrong");
      if (
        !reviewItems.some((r) => r.countrySlug === target.slug && r.prompt.includes("找出"))
      ) {
        reviewItems.push({
          prompt: `世界地圖位置：${target.chineseName}（${target.name}）`,
          userAnswer: `誤點「${clicked.chineseName}」`,
          correctAnswer: `${target.chineseName}（${target.continentZh}）`,
          explanation: `首都：${target.capital} · 分區：${target.subregion}`,
          countrySlug: target.slug,
        });
      }
      updateHeaderStats();
    }
  }

  function renderChoiceOptions(
    items: Array<{ label: string; isCorrect: boolean }>,
    promptLabel: string,
    correctLabel: string,
    explanation: string,
    country: WorldCountry
  ) {
    if (!optionsGrid) return;
    optionsGrid.hidden = false;
    optionsGrid.innerHTML = "";

    const btns: HTMLButtonElement[] = [];
    for (const item of shuffle(items)) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "challenge-option-btn";
      btn.textContent = item.label;
      btn.addEventListener("click", () => {
        if (questionLocked) return;
        questionLocked = true;
        btns.forEach((b) => {
          b.disabled = true;
        });
        if (item.isCorrect) {
          btn.classList.add("is-correct");
        } else {
          btn.classList.add("is-wrong");
          const rightBtn = btns.find((b) => b.dataset.correct === "true");
          rightBtn?.classList.add("is-correct");
        }
        handleAnswerResult(
          item.isCorrect,
          promptLabel,
          item.label,
          correctLabel,
          explanation,
          country
        );
        if (nextBtn) nextBtn.hidden = false;
      });
      if (item.isCorrect) btn.dataset.correct = "true";
      btns.push(btn);
      optionsGrid.appendChild(btn);
    }
  }

  function renderMatchingRound() {
    if (!matchingGrid || !matchLeftCol || !matchRightCol || !questionPrompt || !questionKicker || !questionHint) {
      return;
    }
    matchingGrid.hidden = false;
    const pool = shuffle(getPool()).slice(0, 5);
    matchPairsRemaining = [...pool];
    selectedMatchLeft = null;
    selectedMatchRight = null;

    questionKicker.textContent = `國家與首都配對 · 第 ${roundIndex + 1} / ${totalQuestions} 回合`;
    questionPrompt.textContent = "請點擊左側「國家」，再點擊右側對應的「首都」完成 5 組配對";
    questionHint.textContent = "完成本回合全部 5 組配對後即可進入下一回合。";

    matchLeftCol.innerHTML = "";
    matchRightCol.innerHTML = "";

    const leftBtns = new Map<string, HTMLButtonElement>();
    const rightBtns = new Map<string, HTMLButtonElement>();

    const evaluatePair = () => {
      if (!selectedMatchLeft || !selectedMatchRight) return;
      const cLeft = byCode.get(selectedMatchLeft);
      const cRight = byCode.get(selectedMatchRight);
      const lBtn = leftBtns.get(selectedMatchLeft);
      const rBtn = rightBtns.get(selectedMatchRight);
      if (!cLeft || !cRight || !lBtn || !rBtn) return;

      const isMatch = selectedMatchLeft === selectedMatchRight;
      attemptCount += 1;

      if (isMatch) {
        correctCount += 1;
        streak += 1;
        if (streak > bestRunStreak) bestRunStreak = streak;
        lBtn.classList.remove("is-active");
        rBtn.classList.remove("is-active");
        lBtn.classList.add("is-matched");
        rBtn.classList.add("is-matched");
        lBtn.disabled = true;
        rBtn.disabled = true;
        matchPairsRemaining = matchPairsRemaining.filter((p) => p.code !== cLeft.code);
        setFeedback(`配對成功：${cLeft.chineseName} ↔ ${cLeft.capital}`, "correct");
        if (matchPairsRemaining.length === 0) {
          questionLocked = true;
          if (nextBtn) nextBtn.hidden = false;
        }
      } else {
        streak = 0;
        lBtn.classList.add("is-wrong");
        rBtn.classList.add("is-wrong");
        window.setTimeout(() => {
          lBtn.classList.remove("is-wrong", "is-active");
          rBtn.classList.remove("is-wrong", "is-active");
        }, 450);
        setFeedback(
          `配對錯誤：「${cLeft.chineseName}」的首都不是「${cRight.capital}」。`,
          "wrong"
        );
        reviewItems.push({
          prompt: `首都配對：${cLeft.chineseName}`,
          userAnswer: cRight.capital,
          correctAnswer: cLeft.capital,
          explanation: `${cLeft.chineseName}（${cLeft.name}）位於${cLeft.continentZh}，首都為 ${cLeft.capital}。`,
          countrySlug: cLeft.slug,
        });
      }

      selectedMatchLeft = null;
      selectedMatchRight = null;
      updateHeaderStats();
    };

    for (const c of pool) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "challenge-option-btn";
      btn.innerHTML = `<span class="fi fi-${c.code.toLowerCase()}" style="margin-right:0.5rem;"></span>${c.chineseName}`;
      btn.addEventListener("click", () => {
        leftBtns.forEach((b) => b.classList.remove("is-active"));
        selectedMatchLeft = c.code;
        btn.classList.add("is-active");
        evaluatePair();
      });
      leftBtns.set(c.code, btn);
      matchLeftCol.appendChild(btn);
    }

    for (const c of shuffle(pool)) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "challenge-option-btn";
      btn.textContent = c.capital;
      btn.addEventListener("click", () => {
        rightBtns.forEach((b) => b.classList.remove("is-active"));
        selectedMatchRight = c.code;
        btn.classList.add("is-active");
        evaluatePair();
      });
      rightBtns.set(c.code, btn);
      matchRightCol.appendChild(btn);
    }
  }

  function renderQuestion() {
    if (roundIndex >= totalQuestions) {
      finishQuiz();
      return;
    }

    questionLocked = false;
    if (nextBtn) nextBtn.hidden = true;
    if (flagStage) {
      flagStage.hidden = true;
      flagStage.innerHTML = "";
    }
    if (mapStage) mapStage.hidden = true;
    if (optionsGrid) {
      optionsGrid.hidden = true;
      optionsGrid.innerHTML = "";
    }
    if (matchingGrid) matchingGrid.hidden = true;
    setFeedback("請作答此題。", "neutral");
    updateHeaderStats();

    if (currentMode === "matching") {
      renderMatchingRound();
      return;
    }

    const target = roundCountries[roundIndex];
    if (!target || !questionKicker || !questionPrompt || !questionHint) return;

    if (currentMode === "world-map") {
      ensureWorldMapBuilt();
      if (mapStage) mapStage.hidden = false;
      mapShapes.forEach((el) => el.classList.remove("is-complete", "is-miss"));
      questionKicker.textContent = `世界國家地圖挑戰 · 第 ${roundIndex + 1} / ${totalQuestions} 題`;
      questionPrompt.textContent = `請在地圖上點出：${target.chineseName}（${target.name}）`;
      questionHint.textContent =
        currentDifficulty === "easy"
          ? `提示：位於${target.continentZh}（${target.subregion}），首都為 ${target.capital}。`
          : currentDifficulty === "normal"
          ? `提示：位於${target.continentZh}。`
          : "提示：可滾輪放大地圖並點擊島國圓點。";
      return;
    }

    if (currentMode === "flags") {
      if (flagStage) {
        flagStage.hidden = false;
        flagStage.innerHTML = `<span class="fi fi-${target.code.toLowerCase()} fi-quiz" role="img" aria-label="國旗題目"></span>`;
      }
      questionKicker.textContent = `國旗辨識測驗 · 第 ${roundIndex + 1} / ${totalQuestions} 題`;
      questionPrompt.textContent = "請問這面國旗代表哪一個國家？";
      questionHint.textContent =
        currentDifficulty === "easy" ? `線索：該國位於${target.continentZh}。` : "請從以下四個選項選出正確國家。";

      const distractors = pickDistractors(target, 3);
      renderChoiceOptions(
        [
          { label: `${target.chineseName}（${target.name}）`, isCorrect: true },
          ...distractors.map((d) => ({
            label: `${d.chineseName}（${d.name}）`,
            isCorrect: false,
          })),
        ],
        `國旗辨識：${target.chineseName}`,
        `${target.chineseName}（${target.name}）`,
        `${target.chineseName}位於${target.continentZh}，首都為 ${target.capital}。`,
        target
      );
      return;
    }

    if (currentMode === "capitals") {
      questionKicker.textContent = `世界首都測驗 · 第 ${roundIndex + 1} / ${totalQuestions} 題`;
      questionPrompt.textContent = `請問「${target.chineseName}（${target.name}）」的首都是哪一座城市？`;
      questionHint.textContent =
        currentDifficulty === "easy"
          ? `區域線索：${target.continentZh} · ${target.subregion}`
          : "選出正確的首都名稱。";

      const distractors = pickDistractors(target, 3);
      renderChoiceOptions(
        [
          { label: target.capital, isCorrect: true },
          ...distractors.map((d) => ({ label: d.capital, isCorrect: false })),
        ],
        `世界首都：${target.chineseName}`,
        target.capital,
        `${target.chineseName}位於${target.continentZh}，首都是 ${target.capital}。`,
        target
      );
      return;
    }

    if (currentMode === "continents") {
      questionKicker.textContent = `七大洲分類測驗 · 第 ${roundIndex + 1} / ${totalQuestions} 題`;
      questionPrompt.textContent = `請問「${target.chineseName}（${target.name}）」屬於哪一個大洲？`;
      questionHint.textContent = `參考線索：首都為 ${target.capital}。`;

      renderChoiceOptions(
        CONTINENT_LIST.map((cont) => ({
          label: `${cont.zh}（${cont.en}）`,
          isCorrect: cont.id === target.continent,
        })),
        `所屬洲別：${target.chineseName}`,
        `${target.continentZh}（${target.continentName}）`,
        `${target.chineseName}屬於${target.continentZh}（${target.subregion}）。`,
        target
      );
      return;
    }

    // Trivia mode (avoid leaking country name in question text)
    questionKicker.textContent = `世界地理冷知識測驗 · 第 ${roundIndex + 1} / ${totalQuestions} 題`;
    const distractors = pickDistractors(target, 3);
    const lm = target.landmarks[0];
    const canUseLandmark = Boolean(
      lm &&
        !lm.name.includes(target.chineseName) &&
        !lm.name.toLowerCase().includes(target.name.toLowerCase())
    );
    const hasGeoRecord = target.geoRecords && target.geoRecords.length > 0;
    const variant = roundIndex % 3;

    if (variant === 0 && canUseLandmark && lm) {
      const maskedName = maskCountryNames(lm.name, target);
      const maskedDesc = maskCountryNames(lm.desc, target);
      questionPrompt.textContent = `知名地標「${maskedName}」（${maskedDesc}）位於哪一個國家？`;
      questionHint.textContent = "依據地標線索選出正確國家。";
      renderChoiceOptions(
        [
          { label: `${target.chineseName}（${target.name}）`, isCorrect: true },
          ...distractors.map((d) => ({
            label: `${d.chineseName}（${d.name}）`,
            isCorrect: false,
          })),
        ],
        `地標冷知識：${maskedName}`,
        `${target.chineseName}（${target.name}）`,
        `${lm.name}位於${target.chineseName}，${target.trivia}`,
        target
      );
    } else if (variant === 1 && hasGeoRecord) {
      const maskedRecord = maskCountryNames(target.geoRecords[0], target);
      questionPrompt.textContent = `以下地理紀錄描述的是哪一個國家？「${maskedRecord}」`;
      questionHint.textContent = "選出符合此地理事實或紀錄的國家。";
      renderChoiceOptions(
        [
          { label: `${target.chineseName}（${target.name}）`, isCorrect: true },
          ...distractors.map((d) => ({
            label: `${d.chineseName}（${d.name}）`,
            isCorrect: false,
          })),
        ],
        `地理紀錄冷知識：${maskedRecord.slice(0, 30)}...`,
        `${target.chineseName}（${target.name}）`,
        `${target.chineseName}：${target.geoRecords[0]}`,
        target
      );
    } else {
      const maskedTrivia = maskCountryNames(target.trivia, target);
      questionPrompt.textContent = `以下地理冷知識描述的是哪一個國家？「${maskedTrivia}」`;
      questionHint.textContent = "選出與該地理特徵對應的國家。";
      renderChoiceOptions(
        [
          { label: `${target.chineseName}（${target.name}）`, isCorrect: true },
          ...distractors.map((d) => ({
            label: `${d.chineseName}（${d.name}）`,
            isCorrect: false,
          })),
        ],
        `地理冷知識題：${maskedTrivia.slice(0, 30)}...`,
        `${target.chineseName}（${target.name}）`,
        target.trivia,
        target
      );
    }
  }

  function finishQuiz() {
    window.clearInterval(timerId);
    if (playCard) playCard.hidden = true;
    if (doneCard) doneCard.hidden = false;

    const accuracy = attemptCount > 0 ? Math.round((correctCount / attemptCount) * 100) : 0;
    const unlocked = recordQuizCompletion({
      mode: currentMode,
      accuracy,
      bestStreak: bestRunStreak,
    });

    if (doneSummaryEl) {
      doneSummaryEl.textContent = `本次測驗共作答 ${attemptCount} 次、答對 ${correctCount} 次，正確率 ${accuracy}%，耗時 ${formatTimer(elapsedSeconds)}，本場最高連續答對 ${bestRunStreak} 題。`;
    }

    if (badgeUnlockEl) {
      if (unlocked.length > 0) {
        badgeUnlockEl.hidden = false;
        badgeUnlockEl.textContent = `新解鎖學習徽章：${unlocked.join("、")}！`;
      } else {
        badgeUnlockEl.hidden = true;
      }
    }

    if (reviewListEl && reviewEmptyEl) {
      reviewListEl.innerHTML = "";
      reviewEmptyEl.hidden = reviewItems.length > 0;
      for (const item of reviewItems) {
        const div = document.createElement("div");
        div.className = "challenge-review-item";
        div.innerHTML = `
          <p><strong>題目：</strong>${item.prompt}</p>
          <p><strong>你的作答：</strong>${item.userAnswer} · <strong>正確答案：</strong>${item.correctAnswer}</p>
          <p style="color: var(--color-muted); font-size: 0.9rem;">${item.explanation} <a href="${countryUrl(item.countrySlug)}">閱讀該國百科 &rarr;</a></p>
        `;
        reviewListEl.appendChild(div);
      }
    }

    updateHeaderStats();
  }

  function prepareLobby() {
    window.clearInterval(timerId);
    totalQuestions = questionCountForDifficulty();
    roundIndex = 0;
    correctCount = 0;
    attemptCount = 0;
    streak = 0;
    bestRunStreak = 0;
    elapsedSeconds = 0;

    if (readyCard) readyCard.hidden = false;
    if (playCard) playCard.hidden = true;
    if (doneCard) doneCard.hidden = true;

    const modeInfo = MODE_LABELS[currentMode];
    const diffLabel = DIFF_LABELS[currentDifficulty];
    const unitLabel = currentMode === "matching" ? `${totalQuestions} 回合（共 ${totalQuestions * 5} 組配對）` : `共 ${totalQuestions} 題`;

    if (readyTitle) {
      readyTitle.textContent = `${modeInfo.title} · ${diffLabel}`;
    }
    if (readyDesc) {
      readyDesc.textContent = `${modeInfo.desc} 本局測驗規模：${unitLabel}，點選「開始測驗」即刻開始計時。`;
    }
    if (restartBtn) {
      restartBtn.textContent = "開始測驗";
      restartBtn.className = "primary-btn";
    }

    const url = new URL(window.location.href);
    url.searchParams.set("mode", currentMode);
    window.history.replaceState({}, "", url.toString());

    const progressState = readProgress();
    if (statProgress) statProgress.textContent = `0 / ${totalQuestions}`;
    if (statAccuracy) statAccuracy.textContent = "100%";
    if (statTime) statTime.textContent = "0:00";
    if (statStreak) statStreak.textContent = "0 題";
    if (statBestStreak) statBestStreak.textContent = `${progressState.bestStreak} 題`;
  }

  function startQuiz() {
    window.clearInterval(timerId);
    if (readyCard) readyCard.hidden = true;
    if (playCard) playCard.hidden = false;
    if (doneCard) doneCard.hidden = true;
    if (restartBtn) {
      restartBtn.textContent = "重新開始本局";
      restartBtn.className = "secondary-btn";
    }

    const pool = getPool();
    totalQuestions = questionCountForDifficulty();
    roundCountries = shuffle(pool).slice(0, totalQuestions);
    roundIndex = 0;
    correctCount = 0;
    attemptCount = 0;
    streak = 0;
    bestRunStreak = 0;
    elapsedSeconds = 0;
    reviewItems = [];

    const url = new URL(window.location.href);
    url.searchParams.set("mode", currentMode);
    window.history.replaceState({}, "", url.toString());

    timerId = window.setInterval(() => {
      elapsedSeconds += 1;
      if (statTime) statTime.textContent = formatTimer(elapsedSeconds);
    }, 1000);

    renderQuestion();
  }

  modeBtns.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.quizMode === currentMode);
    btn.addEventListener("click", () => {
      currentMode = (btn.dataset.quizMode as QuizMode) || "flags";
      modeBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      prepareLobby();
    });
  });

  diffBtns.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.quizDiff === currentDifficulty);
    btn.addEventListener("click", () => {
      currentDifficulty = (btn.dataset.quizDiff as Difficulty) || "normal";
      diffBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      prepareLobby();
    });
  });

  nextBtn?.addEventListener("click", () => {
    roundIndex += 1;
    renderQuestion();
  });

  readyStartBtn?.addEventListener("click", startQuiz);
  restartBtn?.addEventListener("click", startQuiz);
  finishRestartBtn?.addEventListener("click", startQuiz);

  prepareLobby();
}
