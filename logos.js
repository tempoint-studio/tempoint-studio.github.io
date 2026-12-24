// Страница логотипов: галерея, карточка логотипа, палитры и реалистичные мокапы (mockup.js).

/* ================= ЛОГОТИПЫ =================
   Чтобы добавить логотип, добавьте запись в LOGOS. Два вида логотипов:
   * svg: файл из Фигмы (Copy as SVG). Серый #D9D9D9 становится основным цветом палитры,
     тёмный #2A2A2A акцентом, белая надпись основным цветом. Палитры: RESORT_PALETTES или свои.
   * tokens: SVG-шаблоны, где вместо цветов стоят метки {hand} {ring} {line} {text} {dot1} {dot2}.
     Варианты art: full (знак и надпись), emblem (только знак), line (надпись в одну строку).
     Метка мокапа lines: true даёт одноцветную версию только линиями (кожа, тиснение, блокноты).
   * layers: растровый логотип из PNG-масок (base + shape/head/mid/legs/word.png), цвета head mid body legs text.
   palette: какая палитра показывается на превью и открывается первой.
   Свободные места в галерее появятся сами: их всегда до SLOTS плиток. */

// палитры для svg-логотипов: dark = логотип на тёмном фоне, light = на светлом
const svgPalette = (name, ink, light, accent) => ({
  name, swatch: [ink, light],
  dark: { bg: ink, main: light, face: accent },
  light: { bg: light, main: ink, face: accent },
});
const RESORT_PALETTES = [
  svgPalette("Море", "#1E3A5F", "#F4ECDD", "#3F7CAC"),
  svgPalette("Терракота", "#8E3F2B", "#F3E3D3", "#D98A5F"),
  svgPalette("Тропики", "#21473C", "#EAF1E6", "#5E9C7F"),
  svgPalette("Ночь и золото", "#17171B", "#D9B26B", "#8C6A2E"),
  svgPalette("Закат", "#4A3566", "#F6E9F0", "#D07C8F"),
  svgPalette("Монохром", "#111111", "#FFFFFF", "#8A8A8A"),
];

// палитры SWIFT CASH: ring = кольцо и правая рука, hand = левая рука, line = тонкий контур, text = надпись.
// Подобраны по образцу финансовых брендов: спокойный тёмный фон и один яркий цвет, которому доверяют.
const SWIFT_PALETTES = [
  { name: "Авторская", swatch: ["#142615", "#E8DCC8"], note: "глубокий зелёный и бежевый",
    dark: { bg: "#142615", ring: "#E8DCC8", hand: "#6FA57A", line: "#6FA57A", text: "#E8DCC8" },
    light: { bg: "#ECF1E8", ring: "#1D4A28", hand: "#7FB08A", line: "#1D4A28", text: "#142615" } },
  { name: "Лес и лайм", swatch: ["#163300", "#9FE870"], note: "как у сервисов денежных переводов: свежо и быстро",
    dark: { bg: "#163300", ring: "#9FE870", hand: "#F1F7EA", line: "#9FE870", text: "#9FE870" },
    light: { bg: "#F1F7EA", ring: "#163300", hand: "#6FBF3F", line: "#163300", text: "#163300" } },
  { name: "Ночной банк", swatch: ["#0B1B33", "#3DDBB0"], note: "тёмно-синий читается как надёжность, мятный как скорость",
    dark: { bg: "#0B1B33", ring: "#EAF2FF", hand: "#3DDBB0", line: "#3DDBB0", text: "#EAF2FF" },
    light: { bg: "#EEF3FA", ring: "#0B1B33", hand: "#21B38C", line: "#0B1B33", text: "#0B1B33" } },
  { name: "Изумруд и золото", swatch: ["#0E2A22", "#D4AF61"], note: "частный банк: дорого и спокойно",
    dark: { bg: "#0E2A22", ring: "#D4AF61", hand: "#F3EBDD", line: "#D4AF61", text: "#D4AF61" },
    light: { bg: "#F6F1E7", ring: "#0E2A22", hand: "#B8913E", line: "#0E2A22", text: "#0E2A22" } },
  { name: "Графит и коралл", swatch: ["#18181B", "#FF6B4A"], note: "дружелюбный необанк, заметен на улице",
    dark: { bg: "#18181B", ring: "#F4F1EC", hand: "#FF6B4A", line: "#FF6B4A", text: "#F4F1EC" },
    light: { bg: "#F4F1EC", ring: "#18181B", hand: "#FF6B4A", line: "#18181B", text: "#18181B" } },
  { name: "Монохром", swatch: ["#111111", "#FFFFFF"], note: "для печати в один цвет и тиснения",
    dark: { bg: "#111111", ring: "#FFFFFF", hand: "#9A9A9A", line: "#FFFFFF", text: "#FFFFFF" },
    light: { bg: "#FFFFFF", ring: "#111111", hand: "#8A8A8A", line: "#111111", text: "#111111" } },
];

// палитры ROOSTER: head = голова и грива, mid = перекрытие на груди, body = тело и хвост, legs = лапы, text = надпись
const roosterPalette = (name, note, dark, light) => ({ name, note, swatch: [dark.bg, dark.body], dark, light });
const ROOSTER_PALETTES = [
  roosterPalette("Авторская", "исходные цвета логотипа",
    { bg: "#1A1A20", head: "#5A7BA3", mid: "#8A6F9A", body: "#C27384", legs: "#EE7A7E", text: "#F6EBE8" },
    { bg: "#F6EBE8", head: "#355070", mid: "#6D597A", body: "#B56576", legs: "#E56B6F", text: "#355070" }),
  roosterPalette("Синий и золото", "как мини-апп и карта гостя",
    { bg: "#0B1A33", head: "#E2B652", mid: "#B98F3C", body: "#F1E3C2", legs: "#E2B652", text: "#E2B652" },
    { bg: "#F4EEDF", head: "#0B1A33", mid: "#24406B", body: "#3D5F8F", legs: "#C2973E", text: "#0B1A33" }),
  roosterPalette("Неон", "ночной бар, вывеска и подсветка",
    { bg: "#120E1A", head: "#7B5CFF", mid: "#C04FD8", body: "#FF4F9A", legs: "#FF9F5A", text: "#F5EEFF" },
    { bg: "#F3EEFA", head: "#3B2A8F", mid: "#7A3A9E", body: "#D23C7E", legs: "#F08040", text: "#2A1E5C" }),
  roosterPalette("Тропики", "Нячанг: море, манго и закат",
    { bg: "#0F2A26", head: "#2F8F83", mid: "#7FAF7A", body: "#F2C14E", legs: "#F07C4A", text: "#F6EFD9" },
    { bg: "#F6EFD9", head: "#1E5E57", mid: "#4E8C6E", body: "#E0A93A", legs: "#E06A3A", text: "#1E5E57" }),
  roosterPalette("Уголь и медь", "дерево, медь и дым кальяна",
    { bg: "#17171B", head: "#B87333", mid: "#9A6136", body: "#D9A066", legs: "#E8C49A", text: "#E8C49A" },
    { bg: "#F3EDE4", head: "#6B3E1F", mid: "#8E5A2E", body: "#B87333", legs: "#D9A066", text: "#3A2414" }),
  roosterPalette("Монохром", "для печати в один цвет и тиснения",
    { bg: "#111111", head: "#FFFFFF", mid: "#CFCFCF", body: "#9A9A9A", legs: "#FFFFFF", text: "#FFFFFF" },
    { bg: "#FFFFFF", head: "#111111", mid: "#3A3A3A", body: "#6A6A6A", legs: "#111111", text: "#111111" }),
];

const LOGOS = [
  {
    id: "rooster",
    name: "ROOSTER",
    title: "Петух",
    kind: "Кальянный бар в Нячанге",
    layers: "img/logos/rooster/rooster_",
    palettes: ROOSTER_PALETTES,
    palette: 0,
    mockups: "bar",
    about: [
      "<b>Задача.</b> Знак для кальянного бара, который живёт не только на вывеске: на карте гостя в Telegram, в мини-аппе, на аватарке бота, на посуде и форме персонала.",
      "<b>Идея.</b> Петух в профиле, гордая стойка и пышный хвост. Силуэт узнаётся даже в размере значка, поэтому знак без внутренних деталей.",
      "<b>Цвет.</b> Тело собрано из полупрозрачных слоёв: голова, грудь, хвост и лапы разного цвета, а на перекрытии рождается новый оттенок. Это отсылка к дыму и мягкому вечернему свету бара.",
      "<b>Надпись.</b> Брусковый шрифт с гранями, как на старых вывесках. Он держит характер рядом с плавным петухом.",
    ],
  },
  {
    id: "swift-cash",
    name: "SWIFT CASH",
    title: "Рукопожатие",
    kind: "P2P-обмен, сделки лицом к лицу",
    tokens: {
      full: "img/logos/swift_cash_full.svg",
      emblem: "img/logos/swift_cash_emblem.svg",
      line: "img/logos/swift_cash_line.svg",
    },
    palettes: SWIFT_PALETTES,
    palette: 0,
    mockups: "finance",
    about: [
      "<b>Задача.</b> Сервис обмена денег между людьми, где сделка проходит лицом к лицу. Для клиента главное: безопасность, быстрый обмен и честное, понятное общение без посредников.",
      "<b>Идея.</b> В центре знака рукопожатие. Это и есть P2P-обмен, только вживую: два человека встречаются и договариваются напрямую. Руки разного цвета, потому что сходятся две разные стороны сделки.",
      "<b>Кольцо.</b> Круг вокруг рук означает защищённое пространство сделки, в котором обеим сторонам спокойно. Руки выходят за его край: обмен не заперт в сложных правилах и проходит быстро.",
      "<b>Цвет и шрифт.</b> Палитры собраны по образцу финансовых брендов: спокойный тёмный фон и один уверенный цвет. Широкий геометрический шрифт добавляет ощущение скорости и технологичности.",
    ],
  },
  {
    id: "nawada-a",
    hidden: true, // на доработке: слишком много деталей для мелкого размера
    name: "NAWADA",
    title: "Башня у моря",
    kind: "Отель на побережье",
    file: "img/logos/nawada_a.svg",
    palettes: RESORT_PALETTES,
    palette: 0,
    mockups: "resort",
    about: "Главный герой: сам отель. Башня показана в перспективе, тёмная грань даёт объём. Зонт и пальма выходят за рамку арки, и знак не выглядит запертым в рамке.",
  },
  {
    id: "nawada-b",
    name: "NAWADA",
    title: "Окно на пляж",
    kind: "Отель на побережье",
    file: "img/logos/nawada_b.svg",
    palettes: RESORT_PALETTES,
    palette: 1,
    mockups: "resort",
    about: "Арка работает как окно номера: через него видно солнце, пальму и лежак под зонтом. Спокойная симметричная композиция, много воздуха.",
  },
];
const SHOWN = LOGOS.filter(l => !l.hidden); // hidden: true убирает логотип с сайта, запись остаётся
const SLOTS = 4; // сколько плиток в галерее вместе с пустыми

/* ================= МОКАПЫ =================
   Поверхность: quad (4 угла в процентах фото: верх-лево, верх-право, низ-право, низ-лево)
   или rect {cx, cy, w, h, rot} (w, h в процентах ширины фото). ar: отношение ширины поверхности к высоте.
   place {u, v, w, h}: центр логотипа и его размер в долях поверхности.
   tone: ink (цвета для светлого фона) или light (для тёмного). art: full, emblem, line.
   finish: print (краска), ink-light (светлая краска), embroidery (вышивка), deboss (тиснение), foil (фольга).
   cyl/bow: изгиб цилиндра (кружка), cylV: изгиб поперёк (ручка), disp: складки ткани, grain: фактура. */
const MOCKUP_SETS = {
  resort: [
    { name: "Кружка", photo: "img/mockups/mug.jpg", crop: { x: 0, y: 10, w: 100, h: 83.3 },
      marks: [{ quad: [[29, 53], [68.5, 53], [67.5, 84], [29.5, 84]], ar: 1.33, cyl: 0.92, bow: 0.035,
                place: { u: 0.5, v: 0.48, w: 0.26, h: 0.7 }, tone: "ink", finish: "print", op: 0.95 }] },
    { name: "Крафт-пакет", photo: "img/mockups/kraft_bag.jpg", crop: { x: 0, y: 13, w: 100, h: 83.3 },
      marks: [{ quad: [[20, 36.5], [76.5, 38.5], [77.5, 80], [18.5, 75.5]], ar: 0.91,
                place: { u: 0.5, v: 0.46, w: 0.3, h: 0.6 }, tone: "ink", finish: "print", op: 0.92, disp: 0.4, grain: 0.9 }] },
    { name: "Вышивка на полотенце", photo: "img/mockups/towel.jpg", crop: { x: 0, y: 0, w: 80, h: 100 },
      marks: [{ rect: { cx: 21, cy: 46, w: 28, h: 30, rot: -19 }, ar: 0.93,
                place: { u: 0.5, v: 0.5, w: 0.5, h: 0.8 }, tone: "ink", finish: "embroidery", op: 0.92, disp: 1.4, grain: 0.9 }] },
    { name: "Футболка персонала", photo: "img/mockups/tshirt.jpg", crop: { x: 0, y: 10, w: 100, h: 83.3 },
      marks: [{ rect: { cx: 50.5, cy: 40, w: 22, h: 20, rot: 0 }, ar: 1.1,
                place: { u: 0.5, v: 0.5, w: 0.62, h: 0.95 }, tone: "ink", finish: "print", op: 0.9, disp: 0.3, grain: 0.7 }] },
    { name: "Визитки", photo: "img/mockups/cards.jpg", crop: { x: 0, y: 14, w: 100, h: 83.3 },
      marks: [{ quad: [[33, 55], [86, 55], [85.5, 79.5], [32.5, 79.5]], ar: 1.44,
                place: { u: 0.5, v: 0.5, w: 0.22, h: 0.62 }, tone: "ink", finish: "print", op: 0.95 },
              { quad: [[48.5, 23], [68, 37.5], [52.5, 47], [33.5, 33]], ar: 1.38,
                place: { u: 0.5, v: 0.5, w: 0.3, h: 0.62 }, tone: "light", finish: "ink-light", op: 0.95, gloss: 0.4 }] },
    { name: "Шопер", photo: "img/mockups/tote.jpg", crop: { x: 22, y: 0, w: 53.3, h: 100 },
      marks: [{ quad: [[31.5, 30.5], [69, 32], [69.5, 92], [31.5, 91.5]], ar: 0.92,
                place: { u: 0.5, v: 0.45, w: 0.32, h: 0.55 }, tone: "ink", finish: "print", op: 0.9, disp: 1, grain: 0.9 }] },
  ],
  finance: [
    { name: "Блокнот", photo: "img/mockups/notebook_pen.jpg", crop: { x: 0, y: 8, w: 100, h: 83.3 },
      marks: [{ quad: [[13, 18], [80.5, 18.5], [80.5, 82.5], [13, 82.5]], ar: 0.7,
                place: { u: 0.5, v: 0.42, w: 0.34, h: 0.5 }, art: "full", lines: true, tone: "ink", finish: "print", op: 0.92 }] },
    { name: "Ручка", photo: "img/mockups/notebook_pen.jpg", crop: { x: 60, y: 35, w: 40, h: 33.3 },
      marks: [{ rect: { cx: 88.6, cy: 51, w: 31.5, h: 3.3, rot: -90 }, ar: 9.5, cylV: 0.9,
                place: { u: 0.5, v: 0.5, w: 0.78, h: 0.6 }, art: "line", tone: "light", finish: "ink-light", op: 0.95, gloss: 1.2, grain: 0.2 }] },
    { name: "Ежедневник", photo: "img/mockups/book_hands.jpg", crop: { x: 20, y: 0, w: 53.3, h: 100 },
      marks: [{ quad: [[34, 14.5], [66.5, 19], [60.5, 92], [28, 83.5]], ar: 0.7,
                place: { u: 0.5, v: 0.42, w: 0.36, h: 0.5 }, art: "full", lines: true, tone: "ink", finish: "print", op: 0.9 }] },
    { name: "Кошелёк, тиснение", photo: "img/mockups/wallet.jpg", crop: { x: 20, y: 0, w: 53.3, h: 100 },
      marks: [{ quad: [[22, 47], [50, 25], [73, 34], [52, 77]], ar: 0.85,
                place: { u: 0.5, v: 0.5, w: 0.42, h: 0.6 }, art: "emblem", lines: true, tone: "ink", finish: "deboss", op: 1 }] },
    { name: "Портмоне, фольга", photo: "img/mockups/wallet_cards.jpg", crop: { x: 1, y: 0, w: 53.3, h: 100 },
      marks: [{ quad: [[2, 43], [24.5, 27], [40.5, 75], [18, 92]], ar: 0.7,
                place: { u: 0.5, v: 0.45, w: 0.46, h: 0.6 }, art: "emblem", lines: true, tone: "light", finish: "foil", op: 0.95 }] },
    { name: "Визитки", photo: "img/mockups/cards.jpg", crop: { x: 0, y: 14, w: 100, h: 83.3 },
      marks: [{ quad: [[33, 55], [86, 55], [85.5, 79.5], [32.5, 79.5]], ar: 1.44,
                place: { u: 0.5, v: 0.5, w: 0.2, h: 0.62 }, art: "full", tone: "ink", finish: "print", op: 0.95 },
              { quad: [[48.5, 23], [68, 37.5], [52.5, 47], [33.5, 33]], ar: 1.38,
                place: { u: 0.5, v: 0.5, w: 0.42, h: 0.62 }, art: "emblem", tone: "light", finish: "ink-light", op: 0.95, gloss: 0.4 }] },
  ],
};

// бар: классический набор без полотенца, плюс обложка меню (одноцветные линии, как на коже)
MOCKUP_SETS.bar = [
  ...MOCKUP_SETS.resort.filter((m) => m.photo !== "img/mockups/towel.jpg"),
  { ...MOCKUP_SETS.finance[0], name: "Обложка меню" },
];

/* ================= ЦВЕТ ЛОГОТИПА ================= */
const _url = {};
const svgSrc = {};

// svg: подставить цвета и задать размер, чтобы картинка была чёткой на холсте
async function svgURL(file, main, face) {
  const key = `${file}|${main}|${face}`;
  if (_url[key]) return _url[key];
  if (!svgSrc[file]) svgSrc[file] = fetch(file).then((r) => r.text());
  let s = await svgSrc[file];
  const vb = s.match(/viewBox="([\d.\s-]+)"/);
  const [, , vw, vh] = vb ? vb[1].trim().split(/\s+/).map(Number) : [0, 0, 100, 100];
  const scale = 900 / Math.max(vw, vh);
  s = s.replace(/#2A2A2A/gi, "__FACE__").replace(/#D9D9D9/gi, main).replace(/__FACE__/g, face)
       .replace(/fill="white"\/>/g, `fill="${main}"/>`)
       .replace(/<svg([^>]*?)\swidth="[\d.]+"\sheight="[\d.]+"/, `<svg$1 width="${Math.round(vw * scale)}" height="${Math.round(vh * scale)}"`);
  return (_url[key] = URL.createObjectURL(new Blob([s], { type: "image/svg+xml" })));
}

// шаблон с метками {hand} {ring} {line} {text} {dot1} {dot2}: подставить цвета палитры.
// lines: одноцветная версия только линиями (для кожи, тиснения и блокнотов).
async function tokenURL(file, c, lines) {
  const key = `${file}|${JSON.stringify(c)}|${lines || ""}`;
  if (_url[key]) return _url[key];
  if (!svgSrc[file]) svgSrc[file] = fetch(file).then((r) => r.text());
  let s = await svgSrc[file];
  let map = { hand: c.hand, ring: c.ring, line: c.line, text: c.text, dot1: c.ring, dot2: c.hand };
  if (lines) {
    // палец правой руки лежит поверх левой: контур левой руки под ним прячем маской
    const ring = s.match(/<path d="([^"]+)"[^>]*fill="\{ring\}" stroke=/);
    if (ring) {
      s = s.replace(/<path d="[^"]+"[^>]*fill="\{hand\}"[^>]*\/>/, (hand) =>
        `<mask id="under" maskUnits="userSpaceOnUse" x="0" y="0" width="93" height="128"><path d="M0 0H93V128H0Z" fill="#fff"/>` +
        `<path d="${ring[1]}" fill-rule="evenodd" fill="#000"/></mask><g mask="url(#under)">${hand}</g>`);
    }
    s = s.replace(/<path[^>]*data-sliver[^>]*\/>/g, "")
         .replace(/fill="\{(hand|ring)\}" stroke="\{\1\}" stroke-width="[\d.]+"/g, 'fill="none" stroke="{line}" stroke-width=".9"');
    map = { hand: lines, ring: lines, line: lines, text: lines, dot1: lines, dot2: lines };
  }
  s = s.replace(/\{(hand|ring|line|text|dot1|dot2)\}/g, (_, k) => map[k]);
  return (_url[key] = URL.createObjectURL(new Blob([s], { type: "image/svg+xml" })));
}

// растровый логотип из слоёв-масок (PNG с прозрачностью): каждый слой красится в свой цвет палитры.
// Сначала всё тело красится в body, сверху лапы, голова и перекрытие, затем всё обрезается по силуэту shape.
const maskImg = (src) => Mockup.loadImage(src); // кэширует сам
function tinted(img, color) {
  const c = document.createElement("canvas");
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  return c;
}
async function layerURL(base, c, art, mono) {
  const key = `${base}|${JSON.stringify(c)}|${art}|${mono || ""}`;
  if (_url[key]) return _url[key];
  const [shape, head, mid, legs, word] = await Promise.all(
    ["shape", "head", "mid", "legs", "word"].map((n) => maskImg(`${base}${n}.png`)));
  const col = mono ? { head: mono, mid: mono, body: mono, legs: mono, text: mono } : c;

  const bird = document.createElement("canvas");
  bird.width = shape.naturalWidth; bird.height = shape.naturalHeight;
  const b = bird.getContext("2d");
  b.fillStyle = col.body; b.fillRect(0, 0, bird.width, bird.height);
  for (const [m, k] of [[legs, "legs"], [head, "head"], [mid, "mid"]]) b.drawImage(tinted(m, col[k]), 0, 0);
  b.globalCompositeOperation = "destination-in";
  b.drawImage(shape, 0, 0);
  const text = tinted(word, col.text);

  let out = bird;
  if (art === "line") out = text;
  else if (art !== "emblem") { // full: петух над надписью
    const W = text.width, bw = W * 0.5, bh = bw * bird.height / bird.width, gap = W * 0.05;
    out = document.createElement("canvas");
    out.width = W; out.height = Math.round(bh + gap + text.height);
    const o = out.getContext("2d");
    // центр тяжести петуха (0.417 ширины, хвост лёгкий) ставим по центру надписи
    o.drawImage(bird, W / 2 - bw * 0.417, 0, bw, bh);
    o.drawImage(text, 0, bh + gap);
  }
  const blob = await new Promise((r) => out.toBlob(r, "image/png"));
  return (_url[key] = URL.createObjectURL(blob));
}

// адрес картинки логотипа: art (full/emblem/line), scheme: "dark" или "light" выбранной палитры,
// lines: true, чтобы получить одноцветную линейную версию (цвет: надпись этой схемы)
function logoURL(logo, paletteIndex, scheme, art = "full", lines = false) {
  const c = logo.palettes[paletteIndex][scheme];
  if (logo.tokens) return tokenURL(logo.tokens[art] || logo.tokens.full, c, lines ? c.text : null);
  if (logo.layers) return layerURL(logo.layers, c, art, lines ? c.text : null);
  return svgURL(logo.file, c.main, c.face);
}

/* ================= ГАЛЕРЕЯ ================= */
const grid = document.getElementById("logoGrid");
if (grid) {
  SHOWN.forEach((logo, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "logo-tile";
    const pal = logo.palettes[logo.palette];
    b.innerHTML = `<span class="logo-thumb" style="background:${pal.dark.bg}"><img alt=""></span>` +
                  `<span class="logo-meta"><b>${logo.name}</b><span>${logo.title}</span><i>${logo.kind}</i></span>`;
    b.setAttribute("aria-label", `${logo.name}, ${logo.title}: открыть`);
    logoURL(logo, logo.palette, "dark").then((u) => { b.querySelector("img").src = u; });
    b.addEventListener("click", () => openSheet(i));
    grid.append(b);
  });
  for (let k = SHOWN.length; k < SLOTS; k++) {
    const d = document.createElement("div");
    d.className = "logo-tile empty";
    d.innerHTML = `<span class="logo-thumb"><span>${String(k + 1).padStart(2, "0")}</span></span>` +
                  `<span class="logo-meta"><b>Скоро</b><span>в работе</span></span>`;
    grid.append(d);
  }
}

/* ================= КАРТОЧКА ЛОГОТИПА ================= */
const sheet = document.getElementById("logoSheet");
let current = 0;
let palette = 0;
let renderToken = 0;

function buildMockupFrames(logo) {
  const set = MOCKUP_SETS[logo.mockups];
  const box = sheet.querySelector(".mockups");
  if (box.dataset.built === logo.mockups) return set;
  box.innerHTML = set.map((m) =>
    `<figure class="mockup"><div class="mock-frame"><canvas width="960" height="1200"></canvas></div><figcaption>${m.name}</figcaption></figure>`).join("");
  box.dataset.built = logo.mockups;
  return set;
}

async function renderMockups(logo) {
  const token = ++renderToken;
  const set = buildMockupFrames(logo);
  const canvases = sheet.querySelectorAll(".mockups canvas");
  const pal = palette;
  for (let i = 0; i < set.length; i++) {
    if (token !== renderToken) return; // палитру или логотип уже сменили
    canvases[i].parentElement.classList.add("busy");
    await Mockup.renderMockup(canvases[i], set[i], async (mk) => {
      const scheme = mk.tone === "light" ? "dark" : "light";
      return Mockup.loadImage(await logoURL(logo, pal, scheme, mk.art, mk.lines));
    });
    canvases[i].parentElement.classList.remove("busy");
    await new Promise((r) => setTimeout(r, 0)); // дать странице отрисоваться
  }
}

function renderSheet() {
  const logo = SHOWN[current];
  const pal = logo.palettes[palette];
  sheet.querySelector(".sheet-kind").textContent = logo.kind;
  sheet.querySelector("#sheetTitle").textContent = `${logo.name} · ${logo.title}`;
  const about = sheet.querySelector(".sheet-about");
  const paras = Array.isArray(logo.about) ? logo.about : [logo.about];
  about.innerHTML = paras.map((t) => `<p>${t}</p>`).join("");
  sheet.querySelector(".prev-btn").disabled = current === 0;
  sheet.querySelector(".next-btn").disabled = current === SHOWN.length - 1;

  const dark = sheet.querySelector(".pv-dark"), light = sheet.querySelector(".pv-light");
  dark.style.background = pal.dark.bg; light.style.background = pal.light.bg;
  logoURL(logo, palette, "dark").then((u) => { dark.querySelector("img").src = u; });
  logoURL(logo, palette, "light").then((u) => { light.querySelector("img").src = u; });
  const row = sheet.querySelector(".sizes-row");
  row.style.background = pal.dark.bg;
  logoURL(logo, palette, "dark", "emblem").then((u) => { row.querySelectorAll("img").forEach((i) => { i.src = u; }); });

  const sw = sheet.querySelector(".swatches");
  sw.innerHTML = logo.palettes.map((p, i) =>
    `<button type="button" class="swatch" role="radio" aria-checked="${i === palette}" data-i="${i}" title="${p.note || p.name}">` +
    `<i style="background:linear-gradient(135deg,${p.swatch[0]} 50%,${p.swatch[1]} 50%)"></i><span>${p.name}</span></button>`).join("");
  sheet.querySelector(".palette-note").textContent = pal.note || "";

  renderMockups(logo);
}

function openSheet(i) {
  current = i;
  palette = SHOWN[i].palette;
  renderSheet();
  if (!sheet.open) sheet.showModal();
  sheet.querySelector(".sheet-body").scrollTop = 0;
}

if (sheet) {
  sheet.querySelector(".swatches").addEventListener("click", (e) => {
    const b = e.target.closest(".swatch");
    if (b && +b.dataset.i !== palette) { palette = +b.dataset.i; renderSheet(); }
  });
  sheet.querySelector(".close-btn").addEventListener("click", () => sheet.close());
  sheet.querySelector(".prev-btn").addEventListener("click", () => { if (current > 0) openSheet(current - 1); });
  sheet.querySelector(".next-btn").addEventListener("click", () => { if (current < SHOWN.length - 1) openSheet(current + 1); });
  sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); });
  sheet.addEventListener("close", () => { renderToken++; });
}
