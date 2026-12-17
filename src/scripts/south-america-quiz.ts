import type { SouthAmericaCountry } from "./south-america-countries";
import { startMapQuiz } from "./map-quiz";

export { accuracyPercent, formatDuration, normalizeAnswer } from "./map-quiz";

export function startSouthAmericaQuiz(countries: readonly SouthAmericaCountry[]): void {
  startMapQuiz(countries, {
    mapSelector: ".south-america-map",
    shapeSelector: ".south-america-shape",
    regionLabel: "國家",
    capitalLabel: "首都",
    missHint:
      "還沒點到。請繼續在南美洲地圖上尋找這個國家，點錯越多，正確率越低。",
    finishMessage: (total, time, correct, wrong, accuracy) =>
      `你完成了南美洲全部 ${total} 個主權國家，用時 ${time}，答對 ${correct} 次、答錯 ${wrong} 次，正確率 ${accuracy}%。`,
  });
}
