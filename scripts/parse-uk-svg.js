import fs from 'node:fs';

const englandMetadata = {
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

const countyMetadata = {
  // Northern Ireland (6)
  'GB-ANT': { chineseName: '安特里姆郡', name: 'Antrim', capital: '安特里姆', region: '北愛爾蘭', aliases: ['Antrim', 'County Antrim', '安特里姆'] },
  'GB-ARM': { chineseName: '阿馬郡', name: 'Armagh', capital: '阿馬', region: '北愛爾蘭', aliases: ['Armagh', 'County Armagh', '阿馬'] },
  'GB-DOW': { chineseName: '唐郡', name: 'Down', capital: '唐帕特里克', region: '北愛爾蘭', aliases: ['Down', 'County Down', '唐郡'] },
  'GB-FER': { chineseName: '弗馬納郡', name: 'Fermanagh', capital: '恩尼斯基林', region: '北愛爾蘭', aliases: ['Fermanagh', 'County Fermanagh', '弗馬納'] },
  'GB-LDY': { chineseName: '倫敦德里郡', name: 'Londonderry', capital: '倫敦德里（德里）', region: '北愛爾蘭', aliases: ['Londonderry', 'County Londonderry', 'Derry', 'County Derry', '倫敦德里', '德里郡'] },
  'GB-TYR': { chineseName: '蒂龍郡', name: 'Tyrone', capital: '奧馬', region: '北愛爾蘭', aliases: ['Tyrone', 'County Tyrone', '蒂龍'] },

  // Wales (13)
  'GB-AGY': { chineseName: '安格爾西郡', name: 'Anglesey', capital: '蘭蓋夫尼', region: '威爾斯', aliases: ['Anglesey', 'Ynys Môn', '安格爾西'] },
  'GB-BRE': { chineseName: '布雷克諾克郡', name: 'Brecknockshire', capital: '布雷肯', region: '威爾斯', aliases: ['Brecknockshire', 'Breconshire', '布雷克諾克'] },
  'GB-CAE': { chineseName: '卡那封郡', name: 'Caernarfonshire', capital: '卡那封', region: '威爾斯', aliases: ['Caernarfonshire', 'Carnarvonshire', '卡那封'] },
  'GB-CGN': { chineseName: '卡迪根郡', name: 'Cardiganshire', capital: '阿伯里斯特威斯', region: '威爾斯', aliases: ['Cardiganshire', 'Ceredigion', '卡迪根', '錫爾迪金'] },
  'GB-CMN': { chineseName: '卡馬森郡', name: 'Carmarthenshire', capital: '卡馬森', region: '威爾斯', aliases: ['Carmarthenshire', '卡馬森'] },
  'GB-DEN': { chineseName: '登比郡', name: 'Denbighshire', capital: '魯辛', region: '威爾斯', aliases: ['Denbighshire', '登比郡'] },
  'GB-FLN': { chineseName: '弗林特郡', name: 'Flintshire', capital: '莫爾德', region: '威爾斯', aliases: ['Flintshire', '弗林特'] },
  'GB-GLA': { chineseName: '格拉摩根郡', name: 'Glamorgan', capital: '卡地夫', region: '威爾斯', aliases: ['Glamorgan', 'Glamorganshire', '格拉摩根'] },
  'GB-MER': { chineseName: '梅里奧尼斯郡', name: 'Merionethshire', capital: '多爾蓋萊', region: '威爾斯', aliases: ['Merionethshire', 'Merioneth', '梅里奧尼斯'] },
  'GB-MON': { chineseName: '蒙茅斯郡', name: 'Monmouthshire', capital: '蒙茅斯', region: '威爾斯', aliases: ['Monmouthshire', '蒙茅斯'] },
  'GB-MGY': { chineseName: '蒙哥馬利郡', name: 'Montgomeryshire', capital: '蒙哥馬利', region: '威爾斯', aliases: ['Montgomeryshire', '蒙哥馬利'] },
  'GB-PEM': { chineseName: '彭布羅克郡', name: 'Pembrokeshire', capital: '哈弗福韋斯特', region: '威爾斯', aliases: ['Pembrokeshire', '彭布羅克'] },
  'GB-RAD': { chineseName: '拉德諾郡', name: 'Radnorshire', capital: '普雷斯廷', region: '威爾斯', aliases: ['Radnorshire', '拉德諾'] },

  // Scotland (33)
  'GB-ABD': { chineseName: '亞伯丁郡', name: 'Aberdeenshire', capital: '亞伯丁', region: '蘇格蘭', aliases: ['Aberdeenshire', '亞伯丁'] },
  'GB-ANS': { chineseName: '安格斯', name: 'Angus', capital: '福弗爾', region: '蘇格蘭', aliases: ['Angus', 'Forfarshire', '安格斯'] },
  'GB-ARL': { chineseName: '阿蓋爾郡', name: 'Argyllshire', capital: '因弗雷里', region: '蘇格蘭', aliases: ['Argyllshire', 'Argyll', '阿蓋爾'] },
  'GB-AYR': { chineseName: '艾爾郡', name: 'Ayrshire', capital: '艾爾', region: '蘇格蘭', aliases: ['Ayrshire', '艾爾郡'] },
  'GB-BAN': { chineseName: '班夫郡', name: 'Banffshire', capital: '班夫', region: '蘇格蘭', aliases: ['Banffshire', '班夫郡'] },
  'GB-BEW': { chineseName: '貝里克郡', name: 'Berwickshire', capital: '鄧斯', region: '蘇格蘭', aliases: ['Berwickshire', '貝里克'] },
  'GB-BUT': { chineseName: '比特郡', name: 'Buteshire', capital: '羅撒西', region: '蘇格蘭', aliases: ['Buteshire', 'Bute', '比特郡'] },
  'GB-CAI': { chineseName: '凱斯內斯郡', name: 'Caithness', capital: '威克', region: '蘇格蘭', aliases: ['Caithness', '凱斯內斯'] },
  'GB-CLK': { chineseName: '克拉克曼南郡', name: 'Clackmannanshire', capital: '阿洛厄', region: '蘇格蘭', aliases: ['Clackmannanshire', 'Clackmannan', '克拉克曼南'] },
  'GB-DFS': { chineseName: '鄧弗里斯郡', name: 'Dumfriesshire', capital: '鄧弗里斯', region: '蘇格蘭', aliases: ['Dumfriesshire', '鄧弗里斯'] },
  'GB-DNB': { chineseName: '鄧巴頓郡', name: 'Dunbartonshire', capital: '鄧巴頓', region: '蘇格蘭', aliases: ['Dunbartonshire', 'Dumbartonshire', '鄧巴頓'] },
  'GB-ELN': { chineseName: '東洛錫安', name: 'East Lothian', capital: '哈丁頓', region: '蘇格蘭', aliases: ['East Lothian', 'Haddingtonshire', '東洛錫安'] },
  'GB-FIF': { chineseName: '法夫', name: 'Fife', capital: '庫珀', region: '蘇格蘭', aliases: ['Fife', 'Fifeshire', '法夫'] },
  'GB-INV': { chineseName: '因弗內斯郡', name: 'Inverness-shire', capital: '因弗內斯', region: '蘇格蘭', aliases: ['Inverness-shire', 'Inverness', '因弗內斯'] },
  'GB-KCD': { chineseName: '金卡丁郡', name: 'Kincardineshire', capital: '斯通黑文', region: '蘇格蘭', aliases: ['Kincardineshire', 'The Mearns', '金卡丁'] },
  'GB-KRS': { chineseName: '金羅斯郡', name: 'Kinross-shire', capital: '金羅斯', region: '蘇格蘭', aliases: ['Kinross-shire', 'Kinross', '金羅斯'] },
  'GB-KCB': { chineseName: '柯庫布里郡', name: 'Kirkcudbrightshire', capital: '柯庫布里', region: '蘇格蘭', aliases: ['Kirkcudbrightshire', '柯庫布里'] },
  'GB-LKS': { chineseName: '拉納克郡', name: 'Lanarkshire', capital: '拉納克', region: '蘇格蘭', aliases: ['Lanarkshire', '拉納克'] },
  'GB-MLN': { chineseName: '中洛錫安', name: 'Midlothian', capital: '愛丁堡', region: '蘇格蘭', aliases: ['Midlothian', 'Edinburghshire', '中洛錫安'] },
  'GB-MOR': { chineseName: '馬里郡', name: 'Morayshire', capital: '埃爾金', region: '蘇格蘭', aliases: ['Morayshire', 'Moray', 'Elginshire', '馬里郡'] },
  'GB-NAI': { chineseName: '奈恩郡', name: 'Nairnshire', capital: '奈恩', region: '蘇格蘭', aliases: ['Nairnshire', 'Nairn', '奈恩郡'] },
  'GB-ORK': { chineseName: '奧克尼群島', name: 'Orkney', capital: '柯克沃爾', region: '蘇格蘭', aliases: ['Orkney', 'Orkney Islands', '奧克尼'] },
  'GB-PEE': { chineseName: '皮布爾斯郡', name: 'Peeblesshire', capital: '皮布爾斯', region: '蘇格蘭', aliases: ['Peeblesshire', 'Tweeddale', '皮布爾斯'] },
  'GB-PER': { chineseName: '珀斯郡', name: 'Perthshire', capital: '珀斯', region: '蘇格蘭', aliases: ['Perthshire', 'Perth', '珀斯郡'] },
  'GB-RFW': { chineseName: '倫弗魯郡', name: 'Renfrewshire', capital: '倫弗魯', region: '蘇格蘭', aliases: ['Renfrewshire', '倫弗魯'] },
  'GB-ROC': { chineseName: '羅斯-克羅默蒂郡', name: 'Ross and Cromarty', capital: '丁沃爾', region: '蘇格蘭', aliases: ['Ross and Cromarty', 'Ross-shire', '羅斯-克羅默蒂'] },
  'GB-ROX': { chineseName: '羅克斯堡郡', name: 'Roxburghshire', capital: '傑德堡', region: '蘇格蘭', aliases: ['Roxburghshire', '羅克斯堡'] },
  'GB-SEL': { chineseName: '塞爾扣克郡', name: 'Selkirkshire', capital: '塞爾扣克', region: '蘇格蘭', aliases: ['Selkirkshire', '塞爾扣克'] },
  'GB-ZET': { chineseName: '設得蘭群島', name: 'Shetland', capital: '勒威克', region: '蘇格蘭', aliases: ['Shetland', 'Shetland Islands', 'Zetland', '設得蘭'] },
  'GB-STI': { chineseName: '斯特靈郡', name: 'Stirlingshire', capital: '斯特靈', region: '蘇格蘭', aliases: ['Stirlingshire', 'Stirling', '斯特靈'] },
  'GB-SUT': { chineseName: '薩瑟蘭郡', name: 'Sutherland', capital: '多諾赫', region: '蘇格蘭', aliases: ['Sutherland', '薩瑟蘭'] },
  'GB-WLN': { chineseName: '西洛錫安', name: 'West Lothian', capital: '林利斯哥', region: '蘇格蘭', aliases: ['West Lothian', 'Linlithgowshire', '西洛錫安'] },
  'GB-WIG': { chineseName: '威格敦郡', name: 'Wigtownshire', capital: '威格敦', region: '蘇格蘭', aliases: ['Wigtownshire', '威格敦'] },
};

// --- Geometry helpers for exact polygon clipping ---
function parseSubpaths(d) {
  return d
    .split('Z')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((sub) => sub.replace(/^M/, '').split('L').map((p) => p.split(',').map(Number)));
}

function formatRings(rings) {
  return rings
    .map((ring) => {
      const pts = ring.map(([x, y]) => `${Number(x.toFixed(2))},${Number(y.toFixed(2))}`);
      return `M${pts[0]}L${pts.slice(1).join('L')}Z`;
    })
    .join('');
}

function signedArea(poly) {
  let a = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    a += x1 * y2 - x2 * y1;
  }
  return a / 2;
}

function ensurePositiveOrientation(poly) {
  return signedArea(poly) < 0 ? [...poly].reverse() : [...poly];
}

function pointInPoly(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect = (yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function segIntersect(a, b, c, d) {
  const rx = b[0] - a[0];
  const ry = b[1] - a[1];
  const sx = d[0] - c[0];
  const sy = d[1] - c[1];
  const denom = rx * sy - ry * sx;
  if (Math.abs(denom) < 1e-9) return null;
  const ux = c[0] - a[0];
  const uy = c[1] - a[1];
  const t = (ux * sy - uy * sx) / denom;
  const u = (ux * ry - uy * rx) / denom;
  if (t > 1e-7 && t < 1 - 1e-7 && u > 1e-7 && u < 1 - 1e-7) {
    return { t, u, x: a[0] + t * rx, y: a[1] + t * ry };
  }
  return null;
}

function intersectPolys(polyA_raw, polyB_raw) {
  const A = ensurePositiveOrientation(polyA_raw);
  const B = ensurePositiveOrientation(polyB_raw);
  const aSplits = A.map(() => []);
  const bSplits = B.map(() => []);

  for (let i = 0; i < A.length; i++) {
    const a1 = A[i];
    const a2 = A[(i + 1) % A.length];
    for (let j = 0; j < B.length; j++) {
      const b1 = B[j];
      const b2 = B[(j + 1) % B.length];
      const hit = segIntersect(a1, a2, b1, b2);
      if (hit) {
        const pt = { id: `I_${i}_${j}`, x: hit.x, y: hit.y, tA: hit.t, tB: hit.u };
        aSplits[i].push(pt);
        bSplits[j].push(pt);
      }
    }
  }

  const adj = new Map();
  const coords = new Map();
  function addEdge(uId, ux, uy, vId, vx, vy) {
    coords.set(uId, [ux, uy]);
    coords.set(vId, [vx, vy]);
    if (!adj.has(uId)) adj.set(uId, []);
    adj.get(uId).push(vId);
  }

  for (let i = 0; i < A.length; i++) {
    const a1 = A[i];
    const a2 = A[(i + 1) % A.length];
    const pts = [
      { id: `A_${i}`, x: a1[0], y: a1[1], t: 0 },
      ...aSplits[i].map((p) => ({ id: p.id, x: p.x, y: p.y, t: p.tA })),
      { id: `A_${(i + 1) % A.length}`, x: a2[0], y: a2[1], t: 1 },
    ].sort((p, q) => p.t - q.t);
    for (let k = 0; k < pts.length - 1; k++) {
      const mx = (pts[k].x + pts[k + 1].x) / 2;
      const my = (pts[k].y + pts[k + 1].y) / 2;
      if (pointInPoly(mx, my, B)) {
        addEdge(pts[k].id, pts[k].x, pts[k].y, pts[k + 1].id, pts[k + 1].x, pts[k + 1].y);
      }
    }
  }

  for (let j = 0; j < B.length; j++) {
    const b1 = B[j];
    const b2 = B[(j + 1) % B.length];
    const pts = [
      { id: `B_${j}`, x: b1[0], y: b1[1], t: 0 },
      ...bSplits[j].map((p) => ({ id: p.id, x: p.x, y: p.y, t: p.tB })),
      { id: `B_${(j + 1) % B.length}`, x: b2[0], y: b2[1], t: 1 },
    ].sort((p, q) => p.t - q.t);
    for (let k = 0; k < pts.length - 1; k++) {
      const mx = (pts[k].x + pts[k + 1].x) / 2;
      const my = (pts[k].y + pts[k + 1].y) / 2;
      if (pointInPoly(mx, my, A)) {
        addEdge(pts[k].id, pts[k].x, pts[k].y, pts[k + 1].id, pts[k + 1].x, pts[k + 1].y);
      }
    }
  }

  if (adj.size === 0) {
    if (pointInPoly(A[0][0], A[0][1], B)) return [A];
    if (pointInPoly(B[0][0], B[0][1], A)) return [B];
    return [];
  }

  const rings = [];
  const used = new Set();
  for (const [start] of adj) {
    for (const firstNext of adj.get(start)) {
      if (used.has(`${start}->${firstNext}`)) continue;
      const ring = [];
      let curr = start;
      let next = firstNext;
      let guard = 0;
      while (guard++ < 5000) {
        used.add(`${curr}->${next}`);
        ring.push(coords.get(curr));
        if (next === start) break;
        curr = next;
        const outs = adj.get(curr);
        if (!outs) throw new Error(`Dangling vertex ${curr}`);
        next = outs.find((v) => !used.has(`${curr}->${v}`));
        if (!next) throw new Error(`Broken cycle at ${curr}`);
      }
      if (Math.abs(signedArea(ring)) > 0.05) rings.push(ring);
    }
  }
  return rings;
}

function buildMeshPolygons(nodes, arcs, regions) {
  const counts = new Map();
  for (const name of Object.keys(arcs)) counts.set(name, { pos: 0, neg: 0 });
  const result = {};

  for (const [code, arcList] of Object.entries(regions)) {
    const poly = [];
    for (const ref of arcList) {
      const neg = ref.startsWith('-');
      const name = neg ? ref.slice(1) : ref;
      if (!arcs[name]) throw new Error(`Missing arc ${name} in ${code}`);
      if (neg) counts.get(name).neg++;
      else counts.get(name).pos++;
      const pts = arcs[name].map((p) => (typeof p === 'string' ? nodes[p] : p));
      if (pts.some((p) => !p)) throw new Error(`Missing node in arc ${name}`);
      const ordered = neg ? [...pts].reverse() : pts;
      if (poly.length > 0) {
        const prev = poly[poly.length - 1];
        const first = ordered[0];
        if (Math.hypot(prev[0] - first[0], prev[1] - first[1]) > 1e-6) {
          throw new Error(`Discontinuity in ${code} at ${ref}: ${prev} vs ${first}`);
        }
        poly.push(...ordered.slice(1));
      } else {
        poly.push(...ordered);
      }
    }
    const first = poly[0];
    const last = poly[poly.length - 1];
    if (Math.hypot(first[0] - last[0], first[1] - last[1]) > 1e-6) {
      throw new Error(`Unclosed loop in ${code}`);
    }
    poly.pop();
    result[code] = poly;
  }

  for (const [name, c] of counts) {
    if (c.pos + c.neg === 0) throw new Error(`Unused arc ${name}`);
    if (c.pos > 1 || c.neg > 1) throw new Error(`Arc ${name} overused: +${c.pos} -${c.neg}`);
  }
  return result;
}

function partitionPolygon(label, clipPolys, meshNodes, meshArcs, meshRegions) {
  const regions = buildMeshPolygons(meshNodes, meshArcs, meshRegions);
  let totalArea = 0;
  const origArea = clipPolys.reduce((s, p) => s + Math.abs(signedArea(p)), 0);
  const out = {};

  for (const [code, poly] of Object.entries(regions)) {
    const pieces = [];
    for (const clip of clipPolys) {
      pieces.push(...intersectPolys(poly, clip));
    }
    const area = pieces.reduce((s, p) => s + Math.abs(signedArea(p)), 0);
    totalArea += area;
    if (pieces.length === 0) throw new Error(`${label} ${code} has ZERO clipped area!`);
    out[code] = pieces;
  }

  const diff = Math.abs(totalArea - origArea);
  if (diff > 0.5) {
    throw new Error(`${label} area mismatch: ${totalArea.toFixed(2)} vs ${origArea.toFixed(2)}`);
  }
  return out;
}

// --- 1. Northern Ireland (6 counties) ---
function splitNorthernIreland(nirSubpaths) {
  const nodes = {
    N_NW: [280, 515],
    N_FoyleOut: [336, 515],
    N_BannOut: [365, 515],
    N_NE: [440, 515],
    N_BelfastOut: [440, 569],
    N_SE: [440, 645],
    N_CarlingOut: [393, 645],
    N_MonOut: [350, 616],
    N_SW: [280, 645],
    N_BelleekOut: [280, 578],
    N_DerryOut: [314, 563],
    L_NW: [371, 569],
    L_SW: [371, 588],
    L_SE: [385, 583],
    J_TyrFer: [352, 600],
  };
  const arcs = {
    o1: ['N_NW', 'N_FoyleOut'],
    o2: ['N_FoyleOut', 'N_BannOut'],
    o3: ['N_BannOut', 'N_NE'],
    o4: ['N_NE', 'N_BelfastOut'],
    o5: ['N_BelfastOut', 'N_SE'],
    o6: ['N_SE', 'N_CarlingOut'],
    o7: ['N_CarlingOut', [372, 645], 'N_MonOut'],
    o8: ['N_MonOut', [330, 645], 'N_SW'],
    o9: ['N_SW', 'N_BelleekOut'],
    o10: ['N_BelleekOut', 'N_DerryOut'],
    o11: ['N_DerryOut', 'N_NW'],
    ldy_ant: ['N_BannOut', [365, 535], [372, 552], 'L_NW'],
    ldy_tyr: ['N_DerryOut', [328, 559], [344, 557], [358, 560], 'L_NW'],
    tyr_ant: ['L_NW', [373, 579], 'L_SW'],
    tyr_arm: ['L_SW', [364, 594], 'J_TyrFer'],
    arm_mon: ['J_TyrFer', 'N_MonOut'],
    tyr_fer: ['N_BelleekOut', [308, 579], [326, 586], [340, 595], 'J_TyrFer'],
    ant_dow: ['L_SE', [398, 581], [405, 573], 'N_BelfastOut'],
    arm_dow: ['L_SE', [389, 598], [389, 616], 'N_CarlingOut'],
    lough_s: ['L_SW', 'L_SE'],
  };
  const regions = {
    'GB-LDY': ['o2', 'ldy_ant', '-ldy_tyr', 'o11', 'o1'],
    'GB-ANT': ['o3', 'o4', '-ant_dow', '-lough_s', '-tyr_ant', '-ldy_ant'],
    'GB-TYR': ['ldy_tyr', 'tyr_ant', 'tyr_arm', '-tyr_fer', 'o10'],
    'GB-FER': ['tyr_fer', 'arm_mon', 'o8', 'o9'],
    'GB-ARM': ['lough_s', 'arm_dow', 'o7', '-arm_mon', '-tyr_arm'],
    'GB-DOW': ['ant_dow', 'o5', 'o6', '-arm_dow'],
  };
  return partitionPolygon('NI', nirSubpaths, nodes, arcs, regions);
}

// --- 2. Wales (13 historic counties) ---
function splitWales(wlsSubpaths) {
  const nodes = {
    W_NW: [420, 670],
    W_MenaiNE: [494, 670],
    W_ConwyOut: [501, 670],
    W_FlintOut: [519, 670],
    W_NE: [580, 670],
    W_DeeOut: [580, 705],
    W_DenMgyOut: [580, 727],
    W_MgyRadOut: [580, 756],
    W_RadBreOut: [580, 790],
    W_BreMonOut: [580, 798],
    W_SE: [580, 860],
    W_GlaMonOut: [548, 860],
    W_CmnGlaOut: [486, 860],
    W_PemCmnOut: [470, 860],
    W_SW: [420, 860],
    W_PemCgnOut: [420, 786],
    W_MerCgnOut: [420, 758],
    W_CaeMerOut: [420, 742],
    W_MenaiSW: [420, 708],
    J_DyfiSea: [488, 752],
    J_CaeDenMer: [504, 709],
    J_DenFlint: [535, 707],
    J_DenMerMgy: [534, 724],
    J_CgnMgyRad: [507, 761],
    J_CgnRadBre: [508, 774],
    J_CgnCmnBre: [502, 784],
    J_PemCgnCmn: [476, 796],
    J_CmnBreGla: [512, 811],
    J_BreGlaMon: [541, 815],
  };
  const arcs = {
    o1: ['W_NW', 'W_MenaiNE'],
    o2: ['W_MenaiNE', 'W_ConwyOut'],
    o3: ['W_ConwyOut', 'W_FlintOut'],
    o4: ['W_FlintOut', 'W_NE'],
    o5: ['W_NE', 'W_DeeOut'],
    o6: ['W_DeeOut', 'W_DenMgyOut'],
    o7: ['W_DenMgyOut', 'W_MgyRadOut'],
    o8: ['W_MgyRadOut', 'W_RadBreOut'],
    o9: ['W_RadBreOut', 'W_BreMonOut'],
    o10: ['W_BreMonOut', 'W_SE'],
    o11: ['W_SE', 'W_GlaMonOut'],
    o12: ['W_GlaMonOut', 'W_CmnGlaOut'],
    o13: ['W_CmnGlaOut', 'W_PemCmnOut'],
    o14: ['W_PemCmnOut', 'W_SW'],
    o15: ['W_SW', 'W_PemCgnOut'],
    o16: ['W_PemCgnOut', 'W_MerCgnOut'],
    o17: ['W_MerCgnOut', 'W_CaeMerOut'],
    o18: ['W_CaeMerOut', 'W_MenaiSW'],
    o19: ['W_MenaiSW', 'W_NW'],
    agy_cae: ['W_MenaiNE', [492, 686], [488, 694], [483, 702], [475, 707], 'W_MenaiSW'],
    cae_den: ['W_ConwyOut', [502, 693], 'J_CaeDenMer'],
    den_fln: ['W_FlintOut', [523, 699], 'J_DenFlint'],
    fln_eng: ['J_DenFlint', [551, 705], 'W_DeeOut'],
    den_mgy_e: ['J_DenMerMgy', [539, 727], 'W_DenMgyOut'],
    cae_mer: ['W_CaeMerOut', [472, 739], [485, 724], 'J_CaeDenMer'],
    den_mer: ['J_CaeDenMer', [518, 716], 'J_DenMerMgy'],
    sea_dyfi: ['W_MerCgnOut', 'J_DyfiSea'],
    mer_mgy: ['J_DyfiSea', [505, 742], [520, 732], 'J_DenMerMgy'],
    cgn_mgy: ['J_DyfiSea', [496, 753], 'J_CgnMgyRad'],
    mgy_rad: ['J_CgnMgyRad', [525, 757], [545, 756], 'W_MgyRadOut'],
    cgn_rad: ['J_CgnMgyRad', 'J_CgnRadBre'],
    rad_bre: ['J_CgnRadBre', [522, 784], [543, 788], 'W_RadBreOut'],
    cgn_bre: ['J_CgnRadBre', 'J_CgnCmnBre'],
    cgn_cmn: ['J_PemCgnCmn', [492, 789], 'J_CgnCmnBre'],
    pem_cgn: ['W_PemCgnOut', [462, 788], 'J_PemCgnCmn'],
    pem_cmn: ['J_PemCgnCmn', [473, 811], 'W_PemCmnOut'],
    cmn_bre: ['J_CgnCmnBre', [511, 798], 'J_CmnBreGla'],
    cmn_gla: ['J_CmnBreGla', [498, 821], [486, 838], 'W_CmnGlaOut'],
    bre_gla: ['J_CmnBreGla', [527, 814], 'J_BreGlaMon'],
    bre_mon: ['J_BreGlaMon', [543, 804], [547, 797], 'W_BreMonOut'],
    gla_mon: ['J_BreGlaMon', [544, 828], [547, 842], 'W_GlaMonOut'],
  };
  const regions = {
    'GB-AGY': ['o1', 'agy_cae', 'o19'],
    'GB-CAE': ['o2', 'cae_den', '-cae_mer', 'o18', '-agy_cae'],
    'GB-FLN': ['o4', 'o5', '-fln_eng', '-den_fln'],
    'GB-DEN': ['o3', 'den_fln', 'fln_eng', 'o6', '-den_mgy_e', '-den_mer', '-cae_den'],
    'GB-MER': ['cae_mer', 'den_mer', '-mer_mgy', '-sea_dyfi', 'o17'],
    'GB-MGY': ['den_mgy_e', 'o7', '-mgy_rad', '-cgn_mgy', 'mer_mgy'],
    'GB-CGN': ['sea_dyfi', 'cgn_mgy', 'cgn_rad', 'cgn_bre', '-cgn_cmn', '-pem_cgn', 'o16'],
    'GB-RAD': ['mgy_rad', 'o8', '-rad_bre', '-cgn_rad'],
    'GB-PEM': ['pem_cgn', 'pem_cmn', 'o14', 'o15'],
    'GB-CMN': ['cgn_cmn', 'cmn_bre', 'cmn_gla', 'o13', '-pem_cmn'],
    'GB-BRE': ['rad_bre', 'o9', '-bre_mon', '-bre_gla', '-cmn_bre', '-cgn_bre'],
    'GB-GLA': ['bre_gla', 'gla_mon', 'o12', '-cmn_gla'],
    'GB-MON': ['bre_mon', 'o10', 'o11', '-gla_mon'],
  };
  return partitionPolygon('WLS', wlsSubpaths, nodes, arcs, regions);
}

// --- 3. Scotland (33 historic counties) ---
function splitScotland(sctSubpaths) {
  // Islands mapped directly from amCharts subpaths
  const zetPieces = [sctSubpaths[0], sctSubpaths[1]];
  const orkPieces = [sctSubpaths[2], sctSubpaths[3]];
  const butPieces = [sctSubpaths[17], sctSubpaths[18]];
  const invIslands = [sctSubpaths[6], sctSubpaths[7], sctSubpaths[8], sctSubpaths[9], sctSubpaths[10], sctSubpaths[11]];
  const arlIslands = [sctSubpaths[12], sctSubpaths[13], sctSubpaths[14], sctSubpaths[15], sctSubpaths[16]];

  // Lewis (Ross & Cromarty) vs Harris (Inverness-shire) on SCT[5]
  const sct5Split = partitionPolygon(
    'SCT5',
    [sctSubpaths[5]],
    { NW: [330, 220], NE: [400, 220], E: [400, 264], SE: [400, 315], SW: [330, 315], W: [330, 273] },
    {
      n1: ['NW', 'NE'],
      n2: ['NE', 'E'],
      n3: ['E', 'SE'],
      n4: ['SE', 'SW'],
      n5: ['SW', 'W'],
      n6: ['W', 'NW'],
      cut: ['W', [358, 269], 'E'],
    },
    {
      Lewis_ROC: ['n1', 'n2', '-cut', 'n6'],
      Harris_INV: ['cut', 'n3', 'n4', 'n5'],
    }
  );

  // Mainland SCT[4] -> 30 counties
  const nodes = {
    S_NW: [370, 200],
    S_CaiOutN: [508, 200],
    S_NE: [625, 200],
    S_CaiOutE: [625, 255],
    S_AbdOut: [625, 355],
    S_KcdOut: [625, 390],
    S_TayOut: [625, 421],
    S_ForthOut: [625, 453],
    S_ElnOut: [625, 463],
    S_BewOut: [625, 486],
    S_SE: [625, 590],
    S_RoxOut: [565, 590],
    S_DfsOut: [513, 590],
    S_KcbOut: [472, 590],
    S_SW: [370, 590],
    S_WigOut: [370, 538],
    S_AyrOut: [370, 529],
    S_ArlOut: [370, 384],
    S_InvOut: [370, 345],
    S_RocOut: [370, 278],

    J_MoraySea: [530, 286],
    J_NaiCoast: [498, 316],
    J_NaiMorCoast: [510, 310],
    J_MorBanCoast: [529, 304],
    J_BanAbdCoast: [568, 306],
    J_AnsKcdSea: [585, 392],
    J_PerAnsSea: [550, 417],
    J_ForthHead: [530.5, 457.5],
    J_ForthMid: [541, 457],
    J_ForthSea: [558, 449],
    J_ClydeSea: [449.5, 475],

    J_SutRoc: [460, 277],
    J_InvRoc: [472, 326],
    J_InvNai: [500, 333],
    J_InvMor: [511, 342],
    J_InvBan: [524, 355],
    J_InvAbd: [527, 366],
    J_InvPer: [478, 396],
    J_InvArlPer: [462, 408],
    J_PerAbdKcd: [556, 376],
    J_PerKcdAns: [560, 381],

    J_ArlDnbPer: [460, 434],
    J_DnbPerSti: [464, 444],
    J_PerClkSti: [517, 444],
    J_PerClkKrs: [523, 436],
    J_PerKrsFif: [536, 428],
    J_ClkKrsFif: [531, 443],
    J_StiClkSea: [527, 454],
    J_StiWlnSea: [530.5, 460.5],
    J_WlnMlnSea: [540, 462],
    J_MlnElnSea: [555, 455],

    J_DnbStiLks: [480, 468],
    J_DnbRfwLks: [475, 472],
    J_RfwAyrLks: [479, 487],
    J_StiLksWln: [507, 473],
    J_LksWlnMln: [517, 482],
    J_LksMlnPee: [525, 491],
    J_LksPeeDfs: [511, 514],
    J_LksAyrDfs: [494, 519],
    J_AyrDfsKcb: [486, 528],
    J_AyrKcbWig: [465, 539],

    J_MlnPeeSel: [547, 490],
    J_MlnBewSel: [558, 484],
    J_ElnBewLam: [565, 478],
    J_PeeSelDfs: [535, 513],
    J_SelDfsRox: [546, 514],
    J_BewSelRox: [570, 492],
  };

  const arcs = {
    o1: ['S_NW', 'S_CaiOutN'],
    o2: ['S_CaiOutN', 'S_NE'],
    o3: ['S_NE', 'S_CaiOutE'],
    o4: ['S_CaiOutE', 'S_AbdOut'],
    o5: ['S_AbdOut', 'S_KcdOut'],
    o6: ['S_KcdOut', 'S_TayOut'],
    o7: ['S_TayOut', 'S_ForthOut'],
    o8: ['S_ForthOut', 'S_ElnOut'],
    o9: ['S_ElnOut', 'S_BewOut'],
    o10: ['S_BewOut', 'S_SE'],
    o11: ['S_SE', 'S_RoxOut'],
    o12: ['S_RoxOut', 'S_DfsOut'],
    o13: ['S_DfsOut', 'S_KcbOut'],
    o14: ['S_KcbOut', 'S_SW'],
    o15: ['S_SW', 'S_WigOut'],
    o16: ['S_WigOut', 'S_AyrOut'],
    o17: ['S_AyrOut', 'S_ArlOut'],
    o19: ['S_ArlOut', 'S_InvOut'],
    o20: ['S_InvOut', 'S_RocOut'],
    o21: ['S_RocOut', 'S_NW'],

    cai_sut: ['S_CaiOutN', [514, 232], [526, 243], 'J_MoraySea'],
    cai_sea: ['J_MoraySea', [555, 252], 'S_CaiOutE'],
    sut_roc: ['S_RocOut', [412, 281], [435, 279], 'J_SutRoc'],
    sut_dor: ['J_SutRoc', [480, 287], [500, 291], 'J_MoraySea'],
    roc_inv: ['S_InvOut', [414, 349], [438, 344], [456, 334], 'J_InvRoc'],
    roc_bea: ['J_InvRoc', [487, 320], [502, 311], 'J_MoraySea'],

    inv_nai_sea: ['J_MoraySea', 'J_NaiCoast'],
    inv_nai_land: ['J_NaiCoast', [499, 325], 'J_InvNai'],
    nai_mor_sea: ['J_MoraySea', 'J_NaiMorCoast'],
    nai_mor_land: ['J_NaiMorCoast', [509, 326], 'J_InvMor'],
    inv_mor_land: ['J_InvNai', 'J_InvMor'],
    mor_ban_sea: ['J_MoraySea', 'J_MorBanCoast'],
    mor_ban_land: ['J_MorBanCoast', [526, 330], 'J_InvBan'],
    inv_mor_ban: ['J_InvMor', 'J_InvBan'],
    ban_abd_sea: ['J_MoraySea', 'J_BanAbdCoast'],
    ban_abd_land: ['J_BanAbdCoast', [563, 326], [548, 345], [534, 358], 'J_InvAbd'],
    inv_ban_abd: ['J_InvBan', 'J_InvAbd'],

    abd_kcd_sea: ['S_AbdOut', [592, 354], [573, 366], 'J_PerAbdKcd'],
    inv_per_abd: ['J_InvAbd', [504, 376], 'J_InvPer'],
    per_abd_land: ['J_InvAbd', [539, 372], 'J_PerAbdKcd'],
    kcd_ans_land: ['J_PerAbdKcd', 'J_PerKcdAns'],
    kcd_ans_sea: ['J_PerKcdAns', [572, 382], 'J_AnsKcdSea'],
    kcd_sea_out: ['J_AnsKcdSea', 'S_KcdOut'],
    per_ans_land: ['J_PerKcdAns', [546, 396], [546, 409], 'J_PerAnsSea'],
    tay_out: ['J_PerAnsSea', [565, 421], 'S_TayOut'],

    inv_arl: ['S_ArlOut', [395, 389], [412, 384], [428, 390], [436, 392], [446, 398], 'J_InvArlPer'],
    inv_per_w: ['J_InvArlPer', 'J_InvPer'],
    arl_per: ['J_InvArlPer', [461, 421], 'J_ArlDnbPer'],
    arl_ayr_sea: ['S_AyrOut', [438, 531], [446, 512], [449, 482], 'J_ClydeSea'],
    arl_dnb_land: ['J_ClydeSea', [450.5, 468], [452, 456], [456, 444], 'J_ArlDnbPer'],
    dnb_per: ['J_ArlDnbPer', 'J_DnbPerSti'],
    dnb_sti: ['J_DnbPerSti', [472, 456], 'J_DnbStiLks'],
    dnb_lks: ['J_DnbStiLks', 'J_DnbRfwLks'],
    dnb_rfw: ['J_DnbRfwLks', [464, 471], [454, 472], 'J_ClydeSea'],
    rfw_ayr: ['J_ClydeSea', [451, 479], [455, 483], [467, 486], 'J_RfwAyrLks'],
    rfw_lks: ['J_RfwAyrLks', [479, 479], 'J_DnbRfwLks'],

    per_fif: ['J_PerKrsFif', [544, 424], 'J_PerAnsSea'],
    per_krs: ['J_PerClkKrs', [527, 429], 'J_PerKrsFif'],
    per_clk: ['J_PerClkSti', [520, 439], 'J_PerClkKrs'],
    per_sti: ['J_DnbPerSti', [492, 441], 'J_PerClkSti'],
    clk_krs: ['J_PerClkKrs', 'J_ClkKrsFif'],
    krs_fif: ['J_PerKrsFif', [537, 437], 'J_ClkKrsFif'],
    clk_fif: ['J_ClkKrsFif', [533, 454], 'J_ForthHead'],
    sti_clk: ['J_PerClkSti', [522, 449], 'J_StiClkSea'],
    clk_forth: ['J_StiClkSea', 'J_ForthHead'],
    forth_h_m: ['J_ForthHead', 'J_ForthMid'],
    forth_m_s: ['J_ForthMid', [552, 452], 'J_ForthSea'],
    forth_out: ['J_ForthSea', 'S_ForthOut'],

    sti_wln: ['J_StiLksWln', [524, 467], [529, 462], 'J_StiWlnSea'],
    wln_sea_link: ['J_StiWlnSea', 'J_ForthHead'],
    wln_mln: ['J_LksWlnMln', [530, 471], 'J_WlnMlnSea'],
    mln_sea_link: ['J_WlnMlnSea', 'J_ForthMid'],
    mln_eln: ['J_MlnBewSel', [557, 472], 'J_MlnElnSea'],
    eln_sea_link: ['J_MlnElnSea', 'J_ForthSea'],

    sti_lks: ['J_DnbStiLks', [495, 471], 'J_StiLksWln'],
    lks_wln: ['J_StiLksWln', 'J_LksWlnMln'],
    lks_mln: ['J_LksWlnMln', 'J_LksMlnPee'],
    lks_pee: ['J_LksMlnPee', [520, 503], 'J_LksPeeDfs'],
    lks_dfs: ['J_LksPeeDfs', [503, 517], 'J_LksAyrDfs'],
    lks_ayr: ['J_RfwAyrLks', [487, 503], 'J_LksAyrDfs'],
    ayr_wig_sea: ['S_WigOut', [448, 535], 'J_AyrKcbWig'],
    ayr_kcb: ['J_AyrKcbWig', [476, 534], 'J_AyrDfsKcb'],
    ayr_dfs: ['J_AyrDfsKcb', 'J_LksAyrDfs'],
    wig_kcb: ['J_AyrKcbWig', [469, 554], [472, 570], 'S_KcbOut'],
    kcb_dfs: ['J_AyrDfsKcb', [500, 540], [509, 554], 'S_DfsOut'],
    pee_dfs: ['J_LksPeeDfs', [523, 514], 'J_PeeSelDfs'],
    pee_mln: ['J_LksMlnPee', [536, 491], 'J_MlnPeeSel'],
    pee_sel: ['J_MlnPeeSel', [542, 502], 'J_PeeSelDfs'],
    mln_bew: ['J_MlnBewSel', [563, 481], 'J_ElnBewLam'],
    mln_sel: ['J_MlnPeeSel', 'J_MlnBewSel'],
    eln_bew: ['J_ElnBewLam', [574, 461], 'S_ElnOut'],
    bew_sel: ['J_MlnBewSel', [564, 489], 'J_BewSelRox'],
    bew_rox: ['J_BewSelRox', [580, 487], [588, 486], 'S_BewOut'],
    sel_dfs: ['J_PeeSelDfs', 'J_SelDfsRox'],
    sel_rox: ['J_BewSelRox', [558, 502], 'J_SelDfsRox'],
    dfs_rox: ['J_SelDfsRox', [557, 521], [566, 526], 'S_RoxOut'],
  };

  const regions = {
    'GB-CAI': ['o2', 'o3', '-cai_sea', '-cai_sut'],
    'GB-SUT': ['o1', 'cai_sut', '-sut_dor', '-sut_roc', 'o21'],
    'GB-ROC': ['sut_roc', 'sut_dor', '-roc_bea', '-roc_inv', 'o20'],
    'GB-INV': ['roc_inv', 'roc_bea', 'inv_nai_sea', 'inv_nai_land', 'inv_mor_land', 'inv_mor_ban', 'inv_ban_abd', 'inv_per_abd', '-inv_per_w', '-inv_arl', 'o19'],
    'GB-NAI': ['-inv_nai_sea', 'nai_mor_sea', 'nai_mor_land', '-inv_mor_land', '-inv_nai_land'],
    'GB-MOR': ['-nai_mor_sea', 'mor_ban_sea', 'mor_ban_land', '-inv_mor_ban', '-nai_mor_land'],
    'GB-BAN': ['-mor_ban_sea', 'ban_abd_sea', 'ban_abd_land', '-inv_ban_abd', '-mor_ban_land'],
    'GB-ABD': ['cai_sea', 'o4', 'abd_kcd_sea', '-per_abd_land', '-ban_abd_land', '-ban_abd_sea'],
    'GB-KCD': ['-abd_kcd_sea', 'o5', '-kcd_sea_out', '-kcd_ans_sea', '-kcd_ans_land'],
    'GB-ANS': ['kcd_ans_sea', 'kcd_sea_out', 'o6', '-tay_out', '-per_ans_land'],
    'GB-PER': ['inv_per_w', '-inv_per_abd', 'per_abd_land', 'kcd_ans_land', 'per_ans_land', '-per_fif', '-per_krs', '-per_clk', '-per_sti', '-dnb_per', '-arl_per'],
    'GB-ARL': ['inv_arl', 'arl_per', '-arl_dnb_land', '-arl_ayr_sea', 'o17'],
    'GB-FIF': ['per_fif', 'tay_out', 'o7', '-forth_out', '-forth_m_s', '-forth_h_m', '-clk_fif', '-krs_fif'],
    'GB-KRS': ['per_krs', 'krs_fif', '-clk_krs'],
    'GB-CLK': ['per_clk', 'clk_krs', 'clk_fif', '-clk_forth', '-sti_clk'],
    'GB-STI': ['per_sti', 'sti_clk', 'clk_forth', '-wln_sea_link', '-sti_wln', '-sti_lks', '-dnb_sti'],
    'GB-DNB': ['arl_dnb_land', 'dnb_per', 'dnb_sti', 'dnb_lks', 'dnb_rfw'],
    'GB-RFW': ['-dnb_rfw', '-rfw_lks', '-rfw_ayr'],
    'GB-WLN': ['sti_wln', 'wln_sea_link', 'forth_h_m', '-mln_sea_link', '-wln_mln', '-lks_wln'],
    'GB-MLN': ['wln_mln', 'mln_sea_link', 'forth_m_s', '-eln_sea_link', '-mln_eln', '-mln_sel', '-pee_mln', '-lks_mln'],
    'GB-ELN': ['eln_sea_link', 'forth_out', 'o8', '-eln_bew', '-mln_bew', 'mln_eln'],
    'GB-LKS': ['sti_lks', 'lks_wln', 'lks_mln', 'lks_pee', 'lks_dfs', '-lks_ayr', 'rfw_lks', '-dnb_lks'],
    'GB-AYR': ['arl_ayr_sea', 'rfw_ayr', 'lks_ayr', '-ayr_dfs', '-ayr_kcb', '-ayr_wig_sea', 'o16'],
    'GB-PEE': ['-lks_pee', 'pee_mln', 'pee_sel', '-pee_dfs'],
    'GB-BEW': ['mln_bew', 'eln_bew', 'o9', '-bew_rox', '-bew_sel'],
    'GB-SEL': ['mln_sel', 'bew_sel', 'sel_rox', '-sel_dfs', '-pee_sel'],
    'GB-ROX': ['bew_rox', 'o10', 'o11', '-dfs_rox', '-sel_rox'],
    'GB-DFS': ['-lks_dfs', 'pee_dfs', 'sel_dfs', 'dfs_rox', 'o12', '-kcb_dfs', 'ayr_dfs'],
    'GB-KCB': ['ayr_kcb', 'kcb_dfs', 'o13', '-wig_kcb'],
    'GB-WIG': ['ayr_wig_sea', 'wig_kcb', 'o14', 'o15'],
  };

  const mainland = partitionPolygon('SCT4', [sctSubpaths[4]], nodes, arcs, regions);

  // Merge island subpaths cleanly
  mainland['GB-ZET'] = zetPieces;
  mainland['GB-ORK'] = orkPieces;
  mainland['GB-BUT'] = butPieces;
  mainland['GB-ROC'] = [...mainland['GB-ROC'], ...sct5Split.Lewis_ROC];
  mainland['GB-INV'] = [...mainland['GB-INV'], ...sct5Split.Harris_INV, ...invIslands];
  mainland['GB-ARL'] = [...mainland['GB-ARL'], ...arlIslands];

  return mainland;
}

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

  if (id === 'GB-NIR') {
    const split = splitNorthernIreland(parseSubpaths(d));
    for (const [code, rings] of Object.entries(split)) {
      ukPaths.push({ code, ...countyMetadata[code], d: formatRings(rings) });
    }
    continue;
  }

  if (id === 'GB-WLS') {
    const split = splitWales(parseSubpaths(d));
    for (const [code, rings] of Object.entries(split)) {
      ukPaths.push({ code, ...countyMetadata[code], d: formatRings(rings) });
    }
    continue;
  }

  if (id === 'GB-SCT') {
    const split = splitScotland(parseSubpaths(d));
    for (const [code, rings] of Object.entries(split)) {
      ukPaths.push({ code, ...countyMetadata[code], d: formatRings(rings) });
    }
    continue;
  }

  const meta = englandMetadata[id];
  if (!meta) {
    throw new Error(`Unknown ID in blank_uk.svg: ${id}`);
  }

  ukPaths.push({ code: id, ...meta, d });
}

if (ukPaths.length !== 89) {
  throw new Error(`Expected 89 UK counties/areas, found ${ukPaths.length}`);
}

const jsonOut = ukPaths.map(({ d, ...rest }) => rest);
fs.writeFileSync('public/data/uk-regions.json', JSON.stringify(jsonOut, null, 2) + '\n');
console.log(`Saved public/data/uk-regions.json (${jsonOut.length} counties/areas)`);

const astroContent = `---
// United Kingdom Map outlines adapted from amCharts SVG Maps (CC BY 4.0).
// https://www.amcharts.com/svg-maps/
// Includes 37 English counties/Greater London, 13 Welsh historic counties, 33 Scottish historic counties, and 6 Northern Irish counties (89 total).
---

<svg
  class="uk-map"
  viewBox="${viewBox}"
  role="group"
  aria-label="英國各郡區地圖"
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
      aria-label="選擇這個郡區"
    ></path>`
  )
  .join('\n')}
  </g>
</svg>
`;

fs.writeFileSync('src/components/UkMap.astro', astroContent);
console.log('Saved src/components/UkMap.astro (89 counties/areas)');
