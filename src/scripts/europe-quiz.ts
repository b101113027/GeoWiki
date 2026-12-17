import type { EuropeCountry } from "./europe-countries";
import { startMapQuiz } from "./map-quiz";

export { accuracyPercent, formatDuration, normalizeAnswer } from "./map-quiz";

export function startEuropeQuiz(countries: readonly EuropeCountry[]): void {
  startMapQuiz(countries, {
    mapSelector: ".europe-map",
    shapeSelector: ".europe-shape",
    regionLabel: "國家",
    capitalLabel: "首都",
    missHint:
      "還沒點到。請繼續在歐洲地圖上尋找這個國家，點錯越多，正確率越低。",
    finishMessage: (total, time, correct, wrong, accuracy) =>
      `你完成了歐洲全部 ${total} 個國家的地圖測驗，用時 ${time}，答對 ${correct} 次、答錯 ${wrong} 次，正確率 ${accuracy}%。`,
  });
}
