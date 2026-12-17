import type { BrazilState } from "./brazil-states";
import { startMapQuiz } from "./map-quiz";

export { accuracyPercent, formatDuration, normalizeAnswer } from "./map-quiz";

export function startBrazilQuiz(states: readonly BrazilState[]): void {
  startMapQuiz(states, {
    mapSelector: ".brazil-map",
    shapeSelector: ".brazil-shape",
    regionLabel: "州／聯邦特區",
    capitalLabel: "首府",
    missHint:
      "還沒點到。請繼續在地圖上尋找這個州或聯邦特區（聯邦特區在右下角也有放大框），點錯越多，正確率越低。",
    finishMessage: (total, time, correct, wrong, accuracy) =>
      `你完成了巴西全部 ${total} 個聯邦單位，用時 ${time}，答對 ${correct} 次、答錯 ${wrong} 次，正確率 ${accuracy}%。`,
  });
}
