import type { AustraliaState } from "./australia-states";
import { startMapQuiz } from "./map-quiz";

export { accuracyPercent, formatDuration, normalizeAnswer } from "./map-quiz";

export function startAustraliaQuiz(states: readonly AustraliaState[]): void {
  startMapQuiz(states, {
    mapSelector: ".australia-map",
    shapeSelector: ".au-shape",
    regionLabel: "州／領地",
    capitalLabel: "首府",
    missHint:
      "還沒點到。請繼續在地圖上尋找這個州或領地，點錯越多，正確率越低。",
    finishMessage: (total, time, correct, wrong, accuracy) =>
      `你完成了澳大利亞全部 ${total} 個州與領地，用時 ${time}，答對 ${correct} 次、答錯 ${wrong} 次，正確率 ${accuracy}%。`,
  });
}
