import type { CanadaRegion } from "./canada-regions";
import { startMapQuiz } from "./map-quiz";

export { accuracyPercent, formatDuration, normalizeAnswer } from "./map-quiz";

export function startCanadaQuiz(regions: readonly CanadaRegion[]): void {
  startMapQuiz(regions, {
    mapSelector: ".canada-map",
    shapeSelector: ".canada-shape",
    regionLabel: "省／地區",
    capitalLabel: "首府",
    missHint:
      "還沒點到。請繼續在地圖上尋找這個省或地區（愛德華王子島在右下角也有放大框），點錯越多，正確率越低。",
    finishMessage: (total, time, correct, wrong, accuracy) =>
      `你完成了加拿大全部 ${total} 個省與地區，用時 ${time}，答對 ${correct} 次、答錯 ${wrong} 次，正確率 ${accuracy}%。`,
  });
}
