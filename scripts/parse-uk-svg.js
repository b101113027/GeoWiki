import fs from 'node:fs';

const ukMetadata = {
  'GB-SCT': { chineseName: '蘇格蘭', name: 'Scotland', capital: '愛丁堡', region: '蘇格蘭', aliases: ['Scotland', '蘇格蘭'] },
  'GB-WLS': { chineseName: '威爾斯', name: 'Wales', capital: '卡地夫', region: '威爾斯', aliases: ['Wales', '威爾斯'] },
  'GB-NIR': { chineseName: '北愛爾蘭', name: 'Northern Ireland', capital: '貝爾法斯特', region: '北愛爾蘭', aliases: ['Northern Ireland', '北愛爾蘭'] },
  'GB-NB': { chineseName: '諾森伯蘭郡', name: 'Northumberland', capital: '莫珀斯', region: '東北英格蘭', aliases: ['Northumberland', '諾森伯蘭'] },
  'GB-DH': { chineseName: '達勒姆郡', name: 'Durham', capital: '達勒姆', region: '東北英格蘭', aliases: ['Durham', 'County Durham', '達勒姆'] },
  'GB-CU': { chineseName: '坎布里亞郡', name: 'Cumbria', capital: '卡萊爾', region: '西北英格蘭', aliases: ['Cumbria', '坎布里亞'] },
  'GB-LA': { chineseName: '蘭開夏郡', name: 'Lancashire', capital: '普雷斯頓', region: '西北英格蘭', aliases: ['Lancashire', '蘭開夏'] },
  'GB-CH': { chineseName: '柴郡', name: 'Cheshire', capital: '切斯特', region: '西北英格蘭', aliases: ['Cheshire', '柴郡'] },
  'GB-YK': { chineseName: '約克郡', name: 'Yorkshire', capital: '約克', region: '約克郡與亨伯', aliases: ['Yorkshire', '約克郡'] },
  'GB-DB': { chineseName: '德比郡', name: 'Derbyshire', capital: '馬特洛克', region: '東密德蘭', aliases: ['Derbyshire', '德比郡'] },
  'GB-NT': { chineseName: '諾丁漢郡', name: 'Nottinghamshire', capital: '西布里奇福德', region: '東密德蘭', aliases: ['Nottinghamshire', '諾丁漢'] },
  'GB-LI': { chineseName: '林肯郡', name: 'Lincolnshire', capital: '林肯', region: '東密德蘭', aliases: ['Lincolnshire', '林肯郡'] },
  'GB-LE': { chineseName: '萊斯特郡', name: 'Leicestershire', capital: '萊斯特', region: '東密德蘭', aliases: ['Leicestershire', '萊斯特'] },
  'GB-RT': { chineseName: '拉特蘭郡', name: 'Rutland', capital: '奧克姆', region: '東密德蘭', aliases: ['Rutland', '拉特蘭'] },
  'GB-NA': { chineseName: '北安普敦郡', name: 'Northamptonshire', capital: '北安普敦', region: '東密德蘭', aliases: ['Northamptonshire', '北安普敦'] },
  'GB-ST': { chineseName: '斯塔福德郡', name: 'Staffordshire', capital: '斯塔福德', region: '西密德蘭', aliases: ['Staffordshire', '斯塔福德'] },
  'GB-SP': { chineseName: '什羅普郡', name: 'Shropshire', capital: '什魯斯伯里', region: '西密德蘭', aliases: ['Shropshire', '什羅普'] },
  'GB-HD': { chineseName: '赫里福德郡', name: 'Herefordshire', capital: '赫里福德', region: '西密德蘭', aliases: ['Herefordshire', '赫里福德'] },
  'GB-WO': { chineseName: '伍斯特郡', name: 'Worcestershire', capital: '伍斯特', region: '西密德蘭', aliases: ['Worcestershire', '伍斯特'] },
  'GB-WR': { chineseName: '華威郡', name: 'Warwickshire', capital: '華威', region: '西密德蘭', aliases: ['Warwickshire', '華威郡'] },
  'GB-NF': { chineseName: '諾福克郡', name: 'Norfolk', capital: '諾里奇', region: '東英格蘭', aliases: ['Norfolk', '諾福克'] },
  'GB-SF': { chineseName: '薩福克郡', name: 'Suffolk', capital: '伊普斯威奇', region: '東英格蘭', aliases: ['Suffolk', '薩福克'] },
  'GB-CM': { chineseName: '劍橋郡', name: 'Cambridgeshire', capital: '劍橋', region: '東英格蘭', aliases: ['Cambridgeshire', '劍橋郡'] },
  'GB-BD': { chineseName: '貝德福德郡', name: 'Bedfordshire', capital: '貝德福德', region: '東英格蘭', aliases: ['Bedfordshire', '貝德福德'] },
  'GB-HT': { chineseName: '赫特福德郡', name: 'Hertfordshire', capital: '赫特福德', region: '東英格蘭', aliases: ['Hertfordshire', '赫特福德'] },
  'GB-EX': { chineseName: '艾塞克斯郡', name: 'Essex', capital: '切爾姆斯福德', region: '東英格蘭', aliases: ['Essex', '艾塞克斯'] },
  'GB-GL': { chineseName: '大倫敦', name: 'Greater London', capital: '倫敦', region: '倫敦', aliases: ['Greater London', 'London', '大倫敦', '倫敦'] },
  'GB-KE': { chineseName: '肯特郡', name: 'Kent', capital: '梅德斯通', region: '東南英格蘭', aliases: ['Kent', '肯特郡'] },
  'GB-SX': { chineseName: '薩塞克斯郡', name: 'Sussex', capital: '奇切斯特 / 劉易斯', region: '東南英格蘭', aliases: ['Sussex', '薩塞克斯'] },
  'GB-SR': { chineseName: '薩里郡', name: 'Surrey', capital: '吉爾福德', region: '東南英格蘭', aliases: ['Surrey', '薩里郡'] },
  'GB-HA': { chineseName: '漢普郡', name: 'Hampshire', capital: '溫徹斯特', region: '東南英格蘭', aliases: ['Hampshire', '漢普郡'] },
  'GB-BK': { chineseName: '伯克郡', name: 'Berkshire', capital: '雷丁', region: '東南英格蘭', aliases: ['Berkshire', '伯克郡'] },
  'GB-OX': { chineseName: '牛津郡', name: 'Oxfordshire', capital: '牛津', region: '東南英格蘭', aliases: ['Oxfordshire', '牛津郡'] },
  'GB-BU': { chineseName: '白金漢郡', name: 'Buckinghamshire', capital: '艾爾斯伯里', region: '東南英格蘭', aliases: ['Buckinghamshire', '白金漢'] },
  'GB-GC': { chineseName: '格洛斯特郡', name: 'Gloucestershire', capital: '格洛斯特', region: '西南英格蘭', aliases: ['Gloucestershire', '格洛斯特'] },
  'GB-WL': { chineseName: '威爾特郡', name: 'Wiltshire', capital: '特羅布里奇', region: '西南英格蘭', aliases: ['Wiltshire', '威爾特'] },
  'GB-DS': { chineseName: '多塞特郡', name: 'Dorset', capital: '多徹斯特', region: '西南英格蘭', aliases: ['Dorset', '多塞特'] },
  'GB-SM': { chineseName: '薩默塞特郡', name: 'Somerset', capital: '湯頓', region: '西南英格蘭', aliases: ['Somerset', '薩默塞特'] },
  'GB-DV': { chineseName: '德文郡', name: 'Devon', capital: '埃克塞特', region: '西南英格蘭', aliases: ['Devon', '德文郡'] },
  'GB-CO': { chineseName: '康瓦爾郡', name: 'Cornwall', capital: '特魯羅', region: '西南英格蘭', aliases: ['Cornwall', '康瓦爾'] },
};

const svg = fs.readFileSync('public/images/maps/blank_uk.svg', 'utf8');
const viewBoxMatch = svg.match(/viewBox="([^"]+)"/);
const viewBox = viewBoxMatch ? viewBoxMatch[1] : '174.31 -2 611.37 964';

const pathRegex = /<path\s+id="([^"]+)"[^>]*\bd="([^"]+)"[^>]*\/>/g;
let m;
const ukPaths = [];
let irelandD = '';

while ((m = pathRegex.exec(svg)) !== null) {
  const id = m[1];
  const d = m[2].trim();

  if (id === 'IE') {
    irelandD = d;
    continue;
  }

  const meta = ukMetadata[id];
  if (!meta) {
    throw new Error(`Unknown ID in blank_uk.svg: ${id}`);
  }

  ukPaths.push({
    code: id,
    ...meta,
    d,
  });
}

if (ukPaths.length !== 40) {
  throw new Error(`Expected 40 UK areas, found ${ukPaths.length}`);
}

const jsonOut = ukPaths.map(({ d, ...rest }) => rest);
fs.writeFileSync('public/data/uk-regions.json', JSON.stringify(jsonOut, null, 2) + '\n');
console.log(`Saved public/data/uk-regions.json (${jsonOut.length} regions)`);

const astroContent = `---
// United Kingdom Map outlines adapted from amCharts SVG Maps (CC BY 4.0).
// https://www.amcharts.com/svg-maps/
// Includes Scotland, Wales, Northern Ireland, Greater London, and 36 traditional English counties (40 regions).
---

<svg
  class="uk-map"
  viewBox="${viewBox}"
  role="group"
  aria-label="英國構成國與郡區地圖"
>
  ${irelandD ? `<path
    id="uk-context-ireland"
    class="uk-context-land"
    d="${irelandD}"
    aria-hidden="true"
  />` : ''}
  <g class="uk-map-regions">
${ukPaths
  .map(
    (item) => `    <path
      id="uk-${item.code.toLowerCase()}"
      class="state-shape uk-shape"
      data-code="${item.code}"
      d="${item.d}"
      role="button"
      tabindex="0"
      aria-label="選擇這個區域"
    ></path>`
  )
  .join('\n')}
  </g>
</svg>
`;

fs.writeFileSync('src/components/UkMap.astro', astroContent);
console.log('Saved src/components/UkMap.astro (40 regions)');
