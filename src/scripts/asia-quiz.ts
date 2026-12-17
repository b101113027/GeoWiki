import type { AsiaCountry } from "./asia-countries";
import { startMapQuiz } from "./map-quiz";

export { accuracyPercent, formatDuration, normalizeAnswer } from "./map-quiz";

export function startAsiaQuiz(countries: readonly AsiaCountry[]): void {
  startMapQuiz(countries, {
    mapSelector: ".asia-map",
    shapeSelector: ".asia-shape",
    regionLabel: "國家／地區",
    capitalLabel: "首都／行政中心",
    missHint:
      "還沒點到。請繼續在亞洲地圖上尋找這個國家或地區（西亞迷你國家可使用左下角放大框），點錯越多，正確率越低。",
    finishMessage: (total, time, correct, wrong, accuracy) =>
      `你完成了亞洲全部 ${total} 個國家與地區，用時 ${time}，答對 ${correct} 次、答錯 ${wrong} 次，正確率 ${accuracy}%。`,
  });
}
