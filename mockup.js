// Реалистичное наложение логотипа на фото (как смарт-объект в мокапах Photoshop, только в браузере).
//
// Что делается для каждой метки:
// 1. Перспектива: логотип натягивается на поверхность по её четырём углам на фото (гомография).
// 2. Изгиб: кружка и ручка это цилиндры, логотип огибает их (сжимается к краям, дуга сверху и снизу).
// 3. Складки: на ткани логотип сдвигается по рельефу фото (карта смещения).
// 4. Свет: тени, блики и фактура фото проходят сквозь краску, как у настоящей печати.
// 5. Отделка: печать тёмной краской, печать светлой краской, слепое тиснение, фольга, вышивка.
//
// Поверхность задаётся в процентах фото: quad: [[x,y] × 4] (верх-лево, верх-право, низ-право, низ-лево)
// или rect: {cx, cy, w, h, rot} (w и h в процентах ширины фото). ar: настоящее отношение ширины к высоте.
// place: {u, v, w}: центр логотипа и его ширина в долях поверхности. cyl: изгиб по ширине (0..1), bow: дуга.

const MOCK_W = 960, MOCK_H = 1200; // холст мокапа, 4:5

const _img = {};
function loadImage(src) {
  if (!_img[src]) {
    _img[src] = new Promise((ok, fail) => {
      const im = new Image();
      im.decoding = "async";
      im.onload = () => ok(im);
      im.onerror = fail;
      im.src = src;
    });
  }
  return _img[src];
}

// гомография: единичный квадрат -> четырёхугольник
function homography(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  let g = 0, h = 0;
  if (Math.abs(sx) > 1e-9 || Math.abs(sy) > 1e-9) {
    const den = dx1 * dy2 - dx2 * dy1;
    g = (sx * dy2 - dx2 * sy) / den;
    h = (dx1 * sy - sx * dy1) / den;
  }
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, c = x0;
  const d = y1 - y0 + g * y1, e = y3 - y0 + h * y3, f = y0;
  return (u, v) => {
    const w = g * u + h * v + 1;
    return [(a * u + b * v + c) / w, (d * u + e * v + f) / w];
  };
}

function rectQuad(r, pw) {
  // r: {cx, cy, w, h, rot} в процентах ширины фото (cx, cy в процентах ширины и высоты)
  const cx = r.cx, cy = r.cy;
  const a = (r.rot || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
  const hw = r.w / 2, hh = r.h / 2;
  return [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([x, y]) => {
    const X = x * ca - y * sa, Y = x * sa + y * ca;
    return [cx + X, cy + Y * pw.ratio]; // Y переводим из «процентов ширины» в проценты высоты
  });
}

// треугольник текстуры -> треугольник холста (аффинно)
function drawTri(ctx, img, s0, s1, s2, d0, d1, d2) {
  const [u0, v0] = s0, [u1, v1] = s1, [u2, v2] = s2;
  let [x0, y0] = d0, [x1, y1] = d1, [x2, y2] = d2;
  // чуть расширить треугольник, чтобы не было щелей между соседними
  const mx = (x0 + x1 + x2) / 3, my = (y0 + y1 + y2) / 3, k = 0.6;
  const grow = (x, y) => { const l = Math.hypot(x - mx, y - my) || 1; return [x + (x - mx) / l * k, y + (y - my) / l * k]; };
  const [X0, Y0] = grow(x0, y0), [X1, Y1] = grow(x1, y1), [X2, Y2] = grow(x2, y2);
  const den = u0 * (v2 - v1) - u1 * v2 + u2 * v1 + (u1 - u2) * v0;
  if (Math.abs(den) < 1e-9) return;
  const m11 = -(v0 * (x2 - x1) - v1 * x2 + v2 * x1 + (v1 - v2) * x0) / den;
  const m12 = (v1 * y2 + v0 * (y1 - y2) - v2 * y1 + (v2 - v1) * y0) / den;
  const m21 = (u0 * (x2 - x1) - u1 * x2 + u2 * x1 + (u1 - u2) * x0) / den;
  const m22 = -(u1 * y2 + u0 * (y1 - y2) - u2 * y1 + (u2 - u1) * y0) / den;
  const dx = (u0 * (v2 * x1 - v1 * x2) + v0 * (u1 * x2 - u2 * x1) + (u2 * v1 - u1 * v2) * x0) / den;
  const dy = (u0 * (v2 * y1 - v1 * y2) + v0 * (u1 * y2 - u2 * y1) + (u2 * v1 - u1 * v2) * y0) / den;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(X0, Y0); ctx.lineTo(X1, Y1); ctx.lineTo(X2, Y2); ctx.closePath();
  ctx.clip();
  ctx.setTransform(m11, m12, m21, m22, dx, dy);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

// натянуть текстуру на поверхность сеткой треугольников
function warp(ctx, tex, map, n = 22) {
  const W = tex.width, H = tex.height;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const s0 = i / n, s1 = (i + 1) / n, t0 = j / n, t1 = (j + 1) / n;
      const p00 = map(s0, t0), p10 = map(s1, t0), p11 = map(s1, t1), p01 = map(s0, t1);
      drawTri(ctx, tex, [s0 * W, t0 * H], [s1 * W, t0 * H], [s1 * W, t1 * H], p00, p10, p11);
      drawTri(ctx, tex, [s0 * W, t0 * H], [s1 * W, t1 * H], [s0 * W, t1 * H], p00, p11, p01);
    }
  }
}

function boxBlur(src, w, h, r) {
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h), n = 2 * r + 1;
  for (let y = 0; y < h; y++) {
    let acc = 0;
    for (let x = -r; x <= r; x++) acc += src[y * w + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) {
      tmp[y * w + x] = acc / n;
      acc += src[y * w + Math.min(w - 1, x + r + 1)] - src[y * w + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < w; x++) {
    let acc = 0;
    for (let y = -r; y <= r; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = acc / n;
      acc += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
    }
  }
  return out;
}

const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/**
 * Нарисовать мокап.
 * canvas: холст; m: описание мокапа; texFor(mark) -> Promise<canvas|img> текстура логотипа для метки.
 */
async function renderMockup(canvas, m, texFor) {
  const photo = await loadImage(m.photo);
  const PW = photo.naturalWidth, PH = photo.naturalHeight;
  canvas.width = MOCK_W; canvas.height = MOCK_H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const c = m.crop;
  const sx = c.x / 100 * PW, sy = c.y / 100 * PH, sw = c.w / 100 * PW, sh = c.h / 100 * PH;
  ctx.drawImage(photo, sx, sy, sw, sh, 0, 0, MOCK_W, MOCK_H);
  // проценты фото -> пиксели холста
  const toCanvas = ([px, py]) => [((px / 100 * PW) - sx) / sw * MOCK_W, ((py / 100 * PH) - sy) / sh * MOCK_H];

  const base = ctx.getImageData(0, 0, MOCK_W, MOCK_H);
  const N = MOCK_W * MOCK_H;
  const Y = new Float32Array(N);
  for (let i = 0, p = 0; i < N; i++, p += 4) Y[i] = 0.299 * base.data[p] + 0.587 * base.data[p + 1] + 0.114 * base.data[p + 2];
  const Yb = boxBlur(Y, MOCK_W, MOCK_H, 3);   // мягкий рельеф (смещение, свет)
  const Yw = boxBlur(Y, MOCK_W, MOCK_H, 14);  // общий свет поверхности
  const out = base.data;

  for (const mk of m.marks) {
    const tex = await texFor(mk);
    if (!tex) continue;
    const quad = (mk.quad || rectQuad(mk.rect, { ratio: PW / PH })).map(toCanvas);
    const H = homography(quad);
    const ar = mk.ar || 1;
    const tw = tex.width, th = tex.height;
    const pl = mk.place || { u: 0.5, v: 0.5, w: 0.8 };
    // ширина логотипа в долях поверхности, высоту считаем по пропорциям логотипа и поверхности
    let lw = pl.w, lh = pl.w * ar * th / tw;
    if (pl.h && lh > pl.h) { lh = pl.h; lw = lh * tw / th / ar; }
    const cyl = mk.cyl || 0, bow = mk.bow || 0, cylV = mk.cylV || 0;
    const map = (s, t) => {
      let u = pl.u + (s - 0.5) * lw, v = pl.v + (t - 0.5) * lh;
      if (cyl) {
        const th0 = (u - 0.5) * Math.PI * cyl;
        u = 0.5 + 0.5 * Math.sin(th0) / Math.sin(Math.PI * cyl / 2);
        v += bow * Math.cos(th0);
      }
      if (cylV) {
        const th1 = (v - 0.5) * Math.PI * cylV;
        v = 0.5 + 0.5 * Math.sin(th1) / Math.sin(Math.PI * cylV / 2);
      }
      return H(u, v);
    };
    const layer = document.createElement("canvas");
    layer.width = MOCK_W; layer.height = MOCK_H;
    const lc = layer.getContext("2d", { willReadFrequently: true });
    lc.imageSmoothingQuality = "high";
    warp(lc, tex, map);
    let L = lc.getImageData(0, 0, MOCK_W, MOCK_H).data;

    // складки: сдвиг логотипа по рельефу фото
    if (mk.disp) {
      const D = new Uint8ClampedArray(L.length);
      for (let y = 1; y < MOCK_H - 1; y++) {
        for (let x = 1; x < MOCK_W - 1; x++) {
          const i = y * MOCK_W + x;
          const gx = (Yb[i + 1] - Yb[i - 1]) / 255, gy = (Yb[i + MOCK_W] - Yb[i - MOCK_W]) / 255;
          const X = Math.min(MOCK_W - 1, Math.max(0, Math.round(x + gx * mk.disp * 12)));
          const Yy = Math.min(MOCK_H - 1, Math.max(0, Math.round(y + gy * mk.disp * 12)));
          const j = (Yy * MOCK_W + X) * 4, o = i * 4;
          D[o] = L[j]; D[o + 1] = L[j + 1]; D[o + 2] = L[j + 2]; D[o + 3] = L[j + 3];
        }
      }
      L = D;
    }

    // средний свет поверхности под логотипом
    let sum = 0, cnt = 0;
    for (let i = 0; i < N; i++) if (L[i * 4 + 3] > 128) { sum += Yw[i]; cnt++; }
    const mean = cnt ? sum / cnt : 128;
    const op = mk.op ?? 1;
    const finish = mk.finish || "print";
    const A = (i) => L[i * 4 + 3] / 255;

    for (let i = 0; i < N; i++) {
      const a = A(i) * op;
      const p = i * 4;
      if (finish === "deboss" || finish === "foil") {
        // тиснение: вдавленный знак темнее, по краям тень сверху-слева и блик снизу-справа
        const x = i % MOCK_W, y = (i / MOCK_W) | 0;
        const up = (x > 1 && y > 1) ? A(i - MOCK_W * 2 - 2) : 0;
        const dn = (x < MOCK_W - 2 && y < MOCK_H - 2) ? A(i + MOCK_W * 2 + 2) : 0;
        const shadow = Math.max(0, A(i) - up) * op, light = Math.max(0, A(i) - dn) * op;
        let r = out[p], g = out[p + 1], b = out[p + 2];
        if (finish === "foil" && a > 0) {
          // фольга: цвет металла, блеск зависит от света на коже
          const spec = Math.max(0, (Yb[i] - mean) / 60);
          const k = 0.62 + 0.55 * (Yw[i] / Math.max(1, mean) - 1) + spec;
          const fr = L[p] * k, fg = L[p + 1] * k, fb = L[p + 2] * k;
          r = r * (1 - a) + fr * a; g = g * (1 - a) + fg * a; b = b * (1 - a) + fb * a;
        } else {
          const dark = 1 - 0.28 * a;
          r *= dark; g *= dark; b *= dark;
        }
        r = r * (1 - 0.45 * shadow) + 255 * 0.22 * light;
        g = g * (1 - 0.45 * shadow) + 255 * 0.22 * light;
        b = b * (1 - 0.45 * shadow) + 255 * 0.22 * light;
        out[p] = r; out[p + 1] = g; out[p + 2] = b;
        continue;
      }
      if (a <= 0) continue;
      const grain = (Y[i] - Yb[i]) * (mk.grain ?? 0.6); // фактура: ткань, бумага, кожа
      if (finish === "print") {
        // тёмная краска впитывается: умножение на поверхность
        out[p] = out[p] * (1 - a) + (out[p] * L[p] / 255 + grain * 0.3) * a;
        out[p + 1] = out[p + 1] * (1 - a) + (out[p + 1] * L[p + 1] / 255 + grain * 0.3) * a;
        out[p + 2] = out[p + 2] * (1 - a) + (out[p + 2] * L[p + 2] / 255 + grain * 0.3) * a;
      } else {
        // светлая краска лежит сверху: освещение и блики с фото
        const light = Math.min(1.35, Math.max(0.45, Yw[i] / Math.max(1, mean)));
        const spec = Math.max(0, Yb[i] - Yw[i] - 6) * (mk.gloss ?? 0.8);
        for (let ch = 0; ch < 3; ch++) {
          const v = L[p + ch] * light + spec + grain;
          out[p + ch] = out[p + ch] * (1 - a) + v * a;
        }
      }
      if (finish === "embroidery") {
        // вышивка: нитки чуть приподняты, мелкая штриховка
        const x = i % MOCK_W;
        const stitch = ((x + ((i / MOCK_W) | 0)) % 3 === 0) ? -14 : 6;
        for (let ch = 0; ch < 3; ch++) out[p + ch] += stitch * a;
      }
    }
  }
  ctx.putImageData(base, 0, 0);
}

window.Mockup = { renderMockup, loadImage, hexRgb };
