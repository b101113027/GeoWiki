import type { JapanPrefecture } from "./japan-prefectures";
import { startMapQuiz } from "./map-quiz";

export function startJapanQuiz(prefectures: readonly JapanPrefecture[]): void {
  startMapQuiz(prefectures, {
    mapSelector: ".japan-map",
    shapeSelector: ".prefecture-shape",
    regionLabel: "都道府縣",
    capitalLabel: "都道府縣廳所在地",
    missHint: "還沒點到。請繼續在地圖上尋找這個都道府縣，點錯越多，正確率越低。",
    finishMessage: (total, time, correct, wrong, accuracy) =>
      `你完成了全日本 ${total} 個都道府縣，用時 ${time}，答對 ${correct} 次、答錯 ${wrong} 次，正確率 ${accuracy}%。`,
  });
}
