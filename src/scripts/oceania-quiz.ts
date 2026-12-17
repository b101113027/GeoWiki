import type { OceaniaCountry } from "./oceania-countries";
import { startMapQuiz } from "./map-quiz";

export { accuracyPercent, formatDuration, normalizeAnswer } from "./map-quiz";

export function startOceaniaQuiz(countries: readonly OceaniaCountry[]): void {
  startMapQuiz(countries, {
    mapSelector: ".oceania-map",
    shapeSelector: ".oceania-shape",
    regionLabel: "國家",
    capitalLabel: "首都／行政中心",
    missHint:
      "還沒點到。請繼續在大洋洲地圖上尋找這個國家（太平洋各島國已加上圓點標記方便點選），點錯越多，正確率越低。",
    finishMessage: (total, time, correct, wrong, accuracy) =>
      `你完成了大洋洲全部 ${total} 個主權國家，用時 ${time}，答對 ${correct} 次、答錯 ${wrong} 次，正確率 ${accuracy}%。`,
  });
}
