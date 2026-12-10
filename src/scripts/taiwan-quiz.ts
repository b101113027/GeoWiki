import type { TaiwanCounty } from "./taiwan-counties";
import { startMapQuiz } from "./map-quiz";

export { accuracyPercent, formatDuration, normalizeAnswer } from "./map-quiz";

export function startTaiwanQuiz(counties: readonly TaiwanCounty[]): void {
  startMapQuiz(counties, {
    mapSelector: ".taiwan-map",
    shapeSelector: ".county-shape",
    regionLabel: "縣市",
    capitalLabel: "行政中心",
    missHint: "還沒點到。請繼續在地圖上尋找這個縣市，點錯越多，正確率越低。",
    finishMessage: (total, time, correct, wrong, accuracy) =>
      `你完成了全臺 ${total} 縣市，用時 ${time}，答對 ${correct} 次、答錯 ${wrong} 次，正確率 ${accuracy}%。`,
  });
}
