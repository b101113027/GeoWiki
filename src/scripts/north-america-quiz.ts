import type { NorthAmericaCountry } from "./north-america-countries";
import { startMapQuiz } from "./map-quiz";

export { accuracyPercent, formatDuration, normalizeAnswer } from "./map-quiz";

export function startNorthAmericaQuiz(countries: readonly NorthAmericaCountry[]): void {
  startMapQuiz(countries, {
    mapSelector: ".north-america-map",
    shapeSelector: ".north-america-shape",
    regionLabel: "國家",
    capitalLabel: "首都",
    missHint:
      "還沒點到。請繼續在北美洲地圖（含中美洲與加勒比海）上尋找這個國家，點錯越多，正確率越低。",
    finishMessage: (total, time, correct, wrong, accuracy) =>
      `你完成了北美洲 ${total} 個國家的地圖測驗，用時 ${time}，答對 ${correct} 次、答錯 ${wrong} 次，正確率 ${accuracy}%。`,
  });
}
