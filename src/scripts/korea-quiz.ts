import type { KoreaRegion } from "./korea-regions";
import { startMapQuiz } from "./map-quiz";

export { accuracyPercent, formatDuration, normalizeAnswer } from "./map-quiz";

export function startKoreaQuiz(regions: readonly KoreaRegion[]): void {
  startMapQuiz(regions, {
    mapSelector: ".korea-map",
    shapeSelector: ".korea-shape",
    regionLabel: "行政區",
    capitalLabel: "行政中心",
    missHint:
      "還沒點到。請繼續在地圖上尋找這個特別市、廣域市或道，點錯越多，正確率越低。",
    finishMessage: (total, time, correct, wrong, accuracy) =>
      `你完成了韓國全部 ${total} 個一級行政區，用時 ${time}，答對 ${correct} 次、答錯 ${wrong} 次，正確率 ${accuracy}%。`,
  });
}
