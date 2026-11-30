import fs from 'node:fs';

const svg = fs.readFileSync('public/images/maps/blank_taiwan.svg', 'utf8');
const countyGroup = svg.match(/<g id="county"[^>]*>([\s\S]*?)<\/g>/)[1];

// Regex to capture path id, d, and title
const pathRegex = /<path\s+id="([^"]+)"\s+d="([\s\S]*?)">\s*<title>([\s\S]*?)<\/title>\s*<\/path>/g;

const codeMapping = {
  '_63000': { code: 'TPE', name: 'Taipei', chineseName: '臺北市', region: '北部', capital: '信義區', aliases: ['台北', '台北市', '臺北', 'Taipei City', 'TPE'] },
  '_65000': { code: 'NTP', name: 'New Taipei', chineseName: '新北市', region: '北部', capital: '板橋區', aliases: ['新北', 'New Taipei City', 'NTP', 'NWT'] },
  '_68000': { code: 'TYU', name: 'Taoyuan', chineseName: '桃園市', region: '北部', capital: '桃園區', aliases: ['桃園', 'Taoyuan City', 'TYU', 'TAO'] },
  '_66000': { code: 'TXG', name: 'Taichung', chineseName: '臺中市', region: '中部', capital: '西屯區', aliases: ['台中', '台中市', '臺中', 'Taichung City', 'TXG'] },
  '_67000': { code: 'TNN', name: 'Tainan', chineseName: '臺南市', region: '南部', capital: '安平區', aliases: ['台南', '台南市', '臺南', 'Tainan City', 'TNN'] },
  '_64000': { code: 'KHH', name: 'Kaohsiung', chineseName: '高雄市', region: '南部', capital: '苓雅區', aliases: ['高雄', 'Kaohsiung City', 'KHH', 'KH'] },
  '_10017': { code: 'KEE', name: 'Keelung', chineseName: '基隆市', region: '北部', capital: '中正區', aliases: ['基隆', 'Keelung City', 'KEE', 'KEL'] },
  '_10018': { code: 'HSZ', name: 'Hsinchu City', chineseName: '新竹市', region: '北部', capital: '北區', aliases: ['新竹市', 'Hsinchu City', 'HSZ', 'HCC'] },
  '_10020': { code: 'CYI', name: 'Chiayi City', chineseName: '嘉義市', region: '南部', capital: '東區', aliases: ['嘉義市', 'Chiayi City', 'CYI'] },
  '_10002': { code: 'ILA', name: 'Yilan', chineseName: '宜蘭縣', region: '東部', capital: '宜蘭市', aliases: ['宜蘭', 'Yilan County', 'ILA', 'ILN'] },
  '_10004': { code: 'HSQ', name: 'Hsinchu County', chineseName: '新竹縣', region: '北部', capital: '竹北市', aliases: ['新竹縣', 'Hsinchu County', 'HSQ', 'HSC'] },
  '_10005': { code: 'MIA', name: 'Miaoli', chineseName: '苗栗縣', region: '中部', capital: '苗栗市', aliases: ['苗栗', 'Miaoli County', 'MIA', 'MAL'] },
  '_10007': { code: 'CHA', name: 'Changhua', chineseName: '彰化縣', region: '中部', capital: '彰化市', aliases: ['彰化', 'Changhua County', 'CHA', 'CHW'] },
  '_10008': { code: 'NAN', name: 'Nantou', chineseName: '南投縣', region: '中部', capital: '南投市', aliases: ['南投', 'Nantou County', 'NAN', 'NTO'] },
  '_10009': { code: 'YUN', name: 'Yunlin', chineseName: '雲林縣', region: '中部', capital: '斗六市', aliases: ['雲林', 'Yunlin County', 'YUN'] },
  '_10010': { code: 'CYQ', name: 'Chiayi County', chineseName: '嘉義縣', region: '南部', capital: '太保市', aliases: ['嘉義縣', 'Chiayi County', 'CYQ', 'CHY'] },
  '_10013': { code: 'PIF', name: 'Pingtung', chineseName: '屏東縣', region: '南部', capital: '屏東市', aliases: ['屏東', 'Pingtung County', 'PIF', 'PTH'] },
  '_10015': { code: 'HUA', name: 'Hualien', chineseName: '花蓮縣', region: '東部', capital: '花蓮市', aliases: ['花蓮', 'Hualien County', 'HUA', 'HUN'] },
  '_10014': { code: 'TTT', name: 'Taitung', chineseName: '臺東縣', region: '東部', capital: '臺東市', aliases: ['台東', '台東縣', '臺東', 'Taitung County', 'TTT'] },
  '_10016': { code: 'PEN', name: 'Penghu', chineseName: '澎湖縣', region: '離島', capital: '馬公市', aliases: ['澎湖', 'Penghu County', 'PEN'] },
  '_09020': { code: 'KIN', name: 'Kinmen', chineseName: '金門縣', region: '離島', capital: '金城鎮', aliases: ['金門', 'Kinmen County', 'KIN', 'KMN'] },
  '_09007': { code: 'LIE', name: 'Lienchiang', chineseName: '連江縣', region: '離島', capital: '南竿鄉', aliases: ['連江', '馬祖', 'Lienchiang County', 'Matsu', 'LIE', 'LNN'] }
};

let m;
const countiesData = [];
const countiesPaths = [];

while ((m = pathRegex.exec(countyGroup)) !== null) {
  const origId = m[1];
  const d = m[2].trim().replace(/\s+/g, ' ');
  const rawTitle = m[3].trim();
  const info = codeMapping[origId];

  if (!info) {
    console.error(`Unknown ID: ${origId}`);
    continue;
  }

  countiesData.push({
    name: info.name,
    chineseName: info.chineseName,
    code: info.code,
    capital: info.capital,
    aliases: info.aliases,
    region: info.region
  });

  countiesPaths.push({
    id: `county-${info.code.toLowerCase()}`,
    code: info.code,
    name: info.name,
    chineseName: info.chineseName,
    d
  });
}

console.log(`Parsed ${countiesData.length} counties.`);

// Sort data nicely by region or code
const regionOrder = { '北部': 1, '中部': 2, '南部': 3, '東部': 4, '離島': 5 };
countiesData.sort((a, b) => (regionOrder[a.region] || 9) - (regionOrder[b.region] || 9) || a.code.localeCompare(b.code));

fs.writeFileSync('public/data/taiwan-counties.json', JSON.stringify(countiesData, null, 2) + '\n');
console.log('Saved public/data/taiwan-counties.json');

// Generate TaiwanMap.astro
const astroContent = `---
// Taiwan Map outlines extracted from blank_taiwan.svg (Public Domain / CC0).
// Contains 22 administrative divisions (6 special municipalities, 3 cities, 13 counties).
---

<svg
  class="taiwan-map"
  viewBox="0 0 1440 2055"
  role="group"
  aria-label="臺灣二十二縣市地圖"
>
  <g class="taiwan-map-insets" fill="none" stroke="#b0bec5" stroke-width="4" stroke-dasharray="8 6">
    <!-- Inset border for Kinmen and Matsu -->
    <path d="M 100.5 760.9435 100.5 491.7643 349.2545 491.7643 349.2545 760.9435 100.5 760.9435 Z" />
    <path d="M 300.6267 424.653 300.6267 114.206 673.2419 114.206 673.2419 424.653 300.6267 424.653 Z" />
    <text x="115" y="525" fill="#77818B" font-size="28" font-family="Noto Sans TC, sans-serif">金門</text>
    <text x="315" y="150" fill="#77818B" font-size="28" font-family="Noto Sans TC, sans-serif">馬祖（連江）</text>
  </g>
  <g class="taiwan-map-counties">
${countiesPaths.map(c => `    <path
      id="${c.id}"
      class="state-shape county-shape"
      data-code="${c.code}"
      d="${c.d}"
      role="button"
      tabindex="0"
      aria-label="選擇${c.chineseName}"
    ></path>`).join('\n')}
  </g>
</svg>
`;

fs.writeFileSync('src/components/TaiwanMap.astro', astroContent);
console.log('Saved src/components/TaiwanMap.astro');
