import type { UkRegionItem } from "./uk-regions";
import { startMapQuiz } from "./map-quiz";

export function startUkQuiz(regions: readonly UkRegionItem[]): void {
  startMapQuiz(regions, {
    mapSelector: ".uk-map",
    shapeSelector: ".uk-shape",
    regionLabel: "所屬構成國／分區",
    capitalLabel: "郡治／行政中心",
    missHint: "還沒點到。請繼續在地圖上尋找這個英國郡區，點錯越多，正確率越低。",
    finishMessage: (total, time, correct, wrong, accuracy) =>
      `你完成了全英國 ${total} 個傳統郡與行政區，用時 ${time}，答對 ${correct} 次、答錯 ${wrong} 次，正確率 ${accuracy}%。`,
  });
}
