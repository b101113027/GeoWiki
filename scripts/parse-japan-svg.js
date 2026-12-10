import fs from 'node:fs';

const prefectures = [
  { code: '01', name: 'Hokkaido', chineseName: '北海道', capital: '札幌市', region: '北海道', aliases: ['北海道', 'Hokkaido'] },
  { code: '02', name: 'Aomori', chineseName: '青森縣', capital: '青森市', region: '東北', aliases: ['青森', '青森県', 'Aomori'] },
  { code: '03', name: 'Iwate', chineseName: '岩手縣', capital: '盛岡市', region: '東北', aliases: ['岩手', '岩手県', 'Iwate'] },
  { code: '04', name: 'Miyagi', chineseName: '宮城縣', capital: '仙台市', region: '東北', aliases: ['宮城', '宮城県', 'Miyagi'] },
  { code: '05', name: 'Akita', chineseName: '秋田縣', capital: '秋田市', region: '東北', aliases: ['秋田', '秋田県', 'Akita'] },
  { code: '06', name: 'Yamagata', chineseName: '山形縣', capital: '山形市', region: '東北', aliases: ['山形', '山形県', 'Yamagata'] },
  { code: '07', name: 'Fukushima', chineseName: '福島縣', capital: '福島市', region: '東北', aliases: ['福島', '福島県', 'Fukushima'] },
  { code: '08', name: 'Ibaraki', chineseName: '茨城縣', capital: '水戶市', region: '關東', aliases: ['茨城', '茨城県', 'Ibaraki'] },
  { code: '09', name: 'Tochigi', chineseName: '栃木縣', capital: '宇都宮市', region: '關東', aliases: ['栃木', '栃木県', 'Tochigi'] },
  { code: '10', name: 'Gunma', chineseName: '群馬縣', capital: '前橋市', region: '關東', aliases: ['群馬', '群馬県', 'Gunma'] },
  { code: '11', name: 'Saitama', chineseName: '埼玉縣', capital: '埼玉市', region: '關東', aliases: ['埼玉', '埼玉県', 'Saitama'] },
  { code: '12', name: 'Chiba', chineseName: '千葉縣', capital: '千葉市', region: '關東', aliases: ['千葉', '千葉県', 'Chiba'] },
  { code: '13', name: 'Tokyo', chineseName: '東京都', capital: '新宿區', region: '關東', aliases: ['東京', 'Tokyo'] },
  { code: '14', name: 'Kanagawa', chineseName: '神奈川縣', capital: '橫濱市', region: '關東', aliases: ['神奈川', '神奈川県', 'Kanagawa'] },
  { code: '15', name: 'Niigata', chineseName: '新潟縣', capital: '新潟市', region: '中部', aliases: ['新潟', '新潟県', 'Niigata'] },
  { code: '16', name: 'Toyama', chineseName: '富山縣', capital: '富山市', region: '中部', aliases: ['富山', '富山県', 'Toyama'] },
  { code: '17', name: 'Ishikawa', chineseName: '石川縣', capital: '金澤市', region: '中部', aliases: ['石川', '石川県', 'Ishikawa'] },
  { code: '18', name: 'Fukui', chineseName: '福井縣', capital: '福井市', region: '中部', aliases: ['福井', '福井県', 'Fukui'] },
  { code: '19', name: 'Yamanashi', chineseName: '山梨縣', capital: '甲府市', region: '中部', aliases: ['山梨', '山梨県', 'Yamanashi'] },
  { code: '20', name: 'Nagano', chineseName: '長野縣', capital: '長野市', region: '中部', aliases: ['長野', '長野県', 'Nagano'] },
  { code: '21', name: 'Gifu', chineseName: '岐阜縣', capital: '岐阜市', region: '中部', aliases: ['岐阜', '岐阜県', 'Gifu'] },
  { code: '22', name: 'Shizuoka', chineseName: '靜岡縣', capital: '靜岡市', region: '中部', aliases: ['靜岡', '静岡', '静岡県', 'Shizuoka'] },
  { code: '23', name: 'Aichi', chineseName: '愛知縣', capital: '名古屋市', region: '中部', aliases: ['愛知', '愛知県', 'Aichi'] },
  { code: '24', name: 'Mie', chineseName: '三重縣', capital: '津市', region: '近畿', aliases: ['三重', '三重県', 'Mie'] },
  { code: '25', name: 'Shiga', chineseName: '滋賀縣', capital: '大津市', region: '近畿', aliases: ['滋賀', '滋賀県', 'Shiga'] },
  { code: '26', name: 'Kyoto', chineseName: '京都府', capital: '京都市', region: '近畿', aliases: ['京都', 'Kyoto'] },
  { code: '27', name: 'Osaka', chineseName: '大阪府', capital: '大阪市', region: '近畿', aliases: ['大阪', 'Osaka'] },
  { code: '28', name: 'Hyogo', chineseName: '兵庫縣', capital: '神戶市', region: '近畿', aliases: ['兵庫', '兵庫県', 'Hyogo'] },
  { code: '29', name: 'Nara', chineseName: '奈良縣', capital: '奈良市', region: '近畿', aliases: ['奈良', '奈良県', 'Nara'] },
  { code: '30', name: 'Wakayama', chineseName: '和歌山縣', capital: '和歌山市', region: '近畿', aliases: ['和歌山', '和歌山県', 'Wakayama'] },
  { code: '31', name: 'Tottori', chineseName: '鳥取縣', capital: '鳥取市', region: '中國', aliases: ['鳥取', '鳥取県', 'Tottori'] },
  { code: '32', name: 'Shimane', chineseName: '島根縣', capital: '松江市', region: '中國', aliases: ['島根', '島根県', 'Shimane'] },
  { code: '33', name: 'Okayama', chineseName: '岡山縣', capital: '岡山市', region: '中國', aliases: ['岡山', '岡山県', 'Okayama'] },
  { code: '34', name: 'Hiroshima', chineseName: '廣島縣', capital: '廣島市', region: '中國', aliases: ['廣島', '広島', '広島県', 'Hiroshima'] },
  { code: '35', name: 'Yamaguchi', chineseName: '山口縣', capital: '山口市', region: '中國', aliases: ['山口', '山口県', 'Yamaguchi'] },
  { code: '36', name: 'Tokushima', chineseName: '德島縣', capital: '德島市', region: '四國', aliases: ['德島', '徳島', '徳島県', 'Tokushima'] },
  { code: '37', name: 'Kagawa', chineseName: '香川縣', capital: '高松市', region: '四國', aliases: ['香川', '香川県', 'Kagawa'] },
  { code: '38', name: 'Ehime', chineseName: '愛媛縣', capital: '松山市', region: '四國', aliases: ['愛媛', '愛媛県', 'Ehime'] },
  { code: '39', name: 'Kochi', chineseName: '高知縣', capital: '高知市', region: '四國', aliases: ['高知', '高知県', 'Kochi'] },
  { code: '40', name: 'Fukuoka', chineseName: '福岡縣', capital: '福岡市', region: '九州・沖繩', aliases: ['福岡', '福岡県', 'Fukuoka'] },
  { code: '41', name: 'Saga', chineseName: '佐賀縣', capital: '佐賀市', region: '九州・沖繩', aliases: ['佐賀', '佐賀県', 'Saga'] },
  { code: '42', name: 'Nagasaki', chineseName: '長崎縣', capital: '長崎市', region: '九州・沖繩', aliases: ['長崎', '長崎県', 'Nagasaki'] },
  { code: '43', name: 'Kumamoto', chineseName: '熊本縣', capital: '熊本市', region: '九州・沖繩', aliases: ['熊本', '熊本県', 'Kumamoto'] },
  { code: '44', name: 'Oita', chineseName: '大分縣', capital: '大分市', region: '九州・沖繩', aliases: ['大分', '大分県', 'Oita'] },
  { code: '45', name: 'Miyazaki', chineseName: '宮崎縣', capital: '宮崎市', region: '九州・沖繩', aliases: ['宮崎', '宮崎県', 'Miyazaki'] },
  { code: '46', name: 'Kagoshima', chineseName: '鹿兒島縣', capital: '鹿兒島市', region: '九州・沖繩', aliases: ['鹿兒島', '鹿児島', '鹿児島県', 'Kagoshima'] },
  { code: '47', name: 'Okinawa', chineseName: '沖繩縣', capital: '那霸市', region: '九州・沖繩', aliases: ['沖繩', '沖縄', '沖縄県', 'Okinawa'] },
];

fs.writeFileSync('public/data/japan-prefectures.json', JSON.stringify(prefectures, null, 2) + '\n');
console.log(`Saved public/data/japan-prefectures.json (${prefectures.length} prefectures)`);

const svg = fs.readFileSync('public/images/maps/blank_japan.svg', 'utf8');

// Extract all prefecture <g ... data-code="...">...</g> blocks
const prefRegex = /<g\s+class="([^"]*prefecture[^"]*)"\s+data-code="(\d+)"([^>]*)>([\s\S]*?)<\/g>/g;
let match;
const prefElements = [];

while ((match = prefRegex.exec(svg)) !== null) {
  const rawCode = match[2];
  const paddedCode = rawCode.padStart(2, '0');
  const attrs = match[3];
  const transformMatch = attrs.match(/transform="([^"]+)"/);
  const transform = transformMatch ? transformMatch[1] : '';
  let inner = match[4];

  // Remove <title>...</title> to prevent mouseover spoiler tooltips
  inner = inner.replace(/<title>[\s\S]*?<\/title>\s*/g, '').trim();

  const pref = prefectures.find((p) => p.code === paddedCode);
  if (!pref) {
    throw new Error(`Missing metadata for prefecture code ${paddedCode}`);
  }

  prefElements.push({
    code: paddedCode,
    name: pref.name,
    chineseName: pref.chineseName,
    transform,
    inner,
  });
}

// Sort by numeric code 01..47 for clean ordering
prefElements.sort((a, b) => a.code.localeCompare(b.code));

if (prefElements.length !== 47) {
  throw new Error(`Expected 47 prefecture groups in SVG, found ${prefElements.length}`);
}

const astroContent = `---
// Japan Map outlines adapted from geolonia/japanese-prefectures (MIT License).
// Contains 47 prefectures (1 To, 1 Do, 2 Fu, 43 Ken) with Okinawa inset in the top-left.
---

<svg
  class="japan-map"
  viewBox="0 0 1000 1000"
  role="group"
  aria-label="日本四十七都道府縣地圖"
>
  <g transform="matrix(1.028807, 0, 0, 1.028807, -47.544239, -28.806583)">
    <g class="japan-map-insets" fill="none" stroke="#9aa8b6" stroke-width="3" stroke-dasharray="8 6">
      <line x1="320.227" y1="361.996" x2="582.351" y2="109.378" />
      <line x1="277.337" y1="380.162" x2="46.213" y2="380.162" />
      <text x="65" y="160" fill="#77818B" stroke="none" font-size="24" font-family="Noto Sans TC, sans-serif">沖繩</text>
    </g>
    <g class="japan-map-prefectures" transform="matrix(1, 0, 0, 1, 6, 18)">
${prefElements
  .map(
    (p) => `      <g
        id="pref-${p.code}"
        class="state-shape prefecture-shape"
        data-code="${p.code}"
        transform="${p.transform}"
        stroke-linejoin="round"
        fill-rule="nonzero"
        role="button"
        tabindex="0"
        aria-label="選擇這個區域"
      >
        ${p.inner}
      </g>`
  )
  .join('\n')}
    </g>
  </g>
</svg>
`;

fs.writeFileSync('src/components/JapanMap.astro', astroContent);
console.log('Saved src/components/JapanMap.astro (47 prefectures)');
