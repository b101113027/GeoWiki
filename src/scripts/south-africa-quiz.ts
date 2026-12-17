import type { SouthAfricaProvince } from "./south-africa-provinces";
import { startMapQuiz } from "./map-quiz";

export { accuracyPercent, formatDuration, normalizeAnswer } from "./map-quiz";

export function startSouthAfricaQuiz(provinces: readonly SouthAfricaProvince[]): void {
  startMapQuiz(provinces, {
    mapSelector: ".south-africa-map",
    shapeSelector: ".south-africa-shape",
    regionLabel: "省分",
    capitalLabel: "省會",
    missHint:
      "還沒點到。請繼續在地圖上尋找這個南非省分，點錯越多，正確率越低。",
    finishMessage: (total, time, correct, wrong, accuracy) =>
      `你完成了南非全部 ${total} 個省分，用時 ${time}，答對 ${correct} 次、答錯 ${wrong} 次，正確率 ${accuracy}%。`,
  });
}
