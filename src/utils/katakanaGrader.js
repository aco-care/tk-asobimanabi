/**
 * カタカナ全90項目（p.3〜p.10）対応・厳密ピクセルマスク＆連結成分＆画数 採点エンジン
 * - 適当な1筆書き・ぐちゃぐちゃ塗りつぶし・濁点「゛」半濁点「゜」忘れ・文字抜けを確実に検出
 * - 5歳児の少しゆがんだ丁寧な字には寛容（許容バンド＋じぶんでかく時の位置・サイズ補正）
 */

const STROKE_COUNTS = {
  // 清音
  ア: 2, イ: 2, ウ: 3, エ: 3, オ: 3,
  カ: 2, キ: 3, ク: 2, ケ: 3, コ: 2,
  サ: 3, シ: 3, ス: 2, セ: 2, ソ: 2,
  タ: 3, チ: 3, ツ: 3, テ: 3, ト: 2,
  ナ: 2, ニ: 2, ヌ: 2, ネ: 4, ノ: 1,
  ハ: 2, ヒ: 2, フ: 1, ヘ: 1, ホ: 4,
  マ: 2, ミ: 3, ム: 2, メ: 2, モ: 3,
  ヤ: 2, ユ: 2, ヨ: 3,
  ラ: 2, リ: 2, ル: 2, レ: 1, ロ: 3,
  ワ: 2, ヲ: 3, ン: 2,
  // 濁音（+2画）
  ガ: 4, ギ: 5, グ: 4, ゲ: 5, ゴ: 4,
  ザ: 5, ジ: 5, ズ: 4, ゼ: 4, ゾ: 4,
  ダ: 5, ヂ: 5, ヅ: 5, デ: 5, ド: 4,
  バ: 4, ビ: 4, ブ: 3, ベ: 3, ボ: 6,
  ヴ: 5,
  // 半濁音（+1画）
  パ: 3, ピ: 3, プ: 2, ペ: 2, ポ: 5,
  // 小書き・長音
  ァ: 2, ィ: 2, ゥ: 3, ェ: 3, ォ: 3,
  ャ: 2, ュ: 2, ョ: 3, ッ: 3, ー: 1,
};

const DAKUTEN_CHARS = new Set('ガギグゲゴザジズゼゾダヂヅデドバビブベボヴ'.split(''));
const HANDAKUTEN_CHARS = new Set('パピプペポ'.split(''));

export function getExpectedStrokeCount(text) {
  let total = 0;
  for (const ch of String(text || '')) {
    total += STROKE_COUNTS[ch] || 2;
  }
  return Math.max(1, total);
}

export function hasDakuten(text) {
  return Array.from(String(text || '')).some((c) => DAKUTEN_CHARS.has(c));
}

export function hasHandakuten(text) {
  return Array.from(String(text || '')).some((c) => HANDAKUTEN_CHARS.has(c));
}

/**
 * ガイドキャンバスおよび採点テンプレートキャンバスに、完全に同一座標でお手本文字を描画する
 * （DOMテキストとCanvasのズレをゼロにするため、両方でこの関数を共通利用！）
 */
export function drawKatakanaTemplate(ctx, { width, height, kind, item, color = 'rgba(148, 163, 184, 0.36)' }) {
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  const fontFamily = "'M PLUS Rounded 1c', 'Hiragino Maru Gothic ProN', 'BIZ UDPGothic', 'Yu Gothic', sans-serif";

  if (kind === 'words') {
    const word = item.word || '';
    const len = Math.max(1, word.length);
    const fontSize = Math.min(86, Math.floor((width - 48) / (len * 0.96)));
    ctx.font = `900 ${fontSize}px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.fillText(word, width / 2, height / 2 + 4);
  } else if (kind === 'digraph' && Array.isArray(item.chars) && item.chars.length >= 2) {
    // 2マス構成：左に大きい文字、右下に小さいャュョ
    const bigSize = Math.round(height * 0.62);
    const smallSize = Math.round(height * 0.40);
    ctx.textAlign = 'center';
    ctx.font = `900 ${bigSize}px ${fontFamily}`;
    ctx.fillText(item.chars[0], width * 0.33, height * 0.52);
    ctx.font = `900 ${smallSize}px ${fontFamily}`;
    ctx.fillText(item.chars[1], width * 0.72, height * 0.62);
  } else {
    // 単音（小さい文字は右下に小さく表示する原本仕様）
    const isSmall = Boolean(item.small);
    const fontSize = isSmall ? Math.round(height * 0.46) : Math.round(height * 0.68);
    ctx.font = `900 ${fontSize}px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.fillText(item.text || '', width / 2, isSmall ? height * 0.58 : height * 0.52);
  }
  ctx.restore();
}

/** バイナリマスクの高速膨張（水平＋垂直の分離ボックス膨張で円形に近い許容帯を生成） */
function dilateMask(mask, w, h, radius) {
  const tmp = new Uint8Array(w * h);
  const out = new Uint8Array(w * h);
  const r = Math.max(1, Math.round(radius));

  // 水平パス
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let count = 0;
    for (let x = 0; x < Math.min(w, r + 1); x++) {
      count += mask[row + x];
    }
    for (let x = 0; x < w; x++) {
      if (count > 0) tmp[row + x] = 1;
      const rem = x - r;
      const add = x + r + 1;
      if (rem >= 0) count -= mask[row + rem];
      if (add < w) count += mask[row + add];
    }
  }

  // 垂直パス
  for (let x = 0; x < w; x++) {
    let count = 0;
    for (let y = 0; y < Math.min(h, r + 1); y++) {
      count += tmp[y * w + x];
    }
    for (let y = 0; y < h; y++) {
      if (count > 0) out[y * w + x] = 1;
      const rem = y - r;
      const add = y + r + 1;
      if (rem >= 0) count -= tmp[rem * w + x];
      if (add < h) count += tmp[add * w + x];
    }
  }
  return out;
}

/** 4連結ラベリングで文字の独立パーツ（本体・濁点2つ・半濁点・小文字・各単語文字）を抽出 */
function extractComponents(mask, w, h) {
  const visited = new Uint8Array(w * h);
  const comps = [];
  const queue = new Int32Array(w * h);

  for (let i = 0; i < w * h; i++) {
    if (!mask[i] || visited[i]) continue;
    let head = 0;
    let tail = 0;
    queue[tail++] = i;
    visited[i] = 1;
    const pixels = [];
    let minX = w, maxX = 0, minY = h, maxY = 0;

    while (head < tail) {
      const idx = queue[head++];
      pixels.push(idx);
      const x = idx % w;
      const y = (idx / w) | 0;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;

      if (x > 0 && mask[idx - 1] && !visited[idx - 1]) { visited[idx - 1] = 1; queue[tail++] = idx - 1; }
      if (x + 1 < w && mask[idx + 1] && !visited[idx + 1]) { visited[idx + 1] = 1; queue[tail++] = idx + 1; }
      if (y > 0 && mask[idx - w] && !visited[idx - w]) { visited[idx - w] = 1; queue[tail++] = idx - w; }
      if (y + 1 < h && mask[idx + w] && !visited[idx + w]) { visited[idx + w] = 1; queue[tail++] = idx + w; }
    }
    if (pixels.length >= 4) {
      comps.push({
        pixels,
        size: pixels.length,
        cx: (minX + maxX) / 2,
        cy: (minY + maxY) / 2,
        minX, maxX, minY, maxY,
      });
    }
  }
  return comps;
}

function getMaskBBox(mask, w, h) {
  let minX = w, maxX = -1, minY = h, maxY = -1, count = 0;
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      if (mask[row + x]) {
        count++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { minX, maxX, minY, maxY, w: maxX - minX + 1, h: maxY - minY + 1, count };
}

/**
 * ユーザー描画キャンバスを厳密に採点する
 * @returns {{ ok: boolean, message: string, missingMask?: Uint8Array, gridW?: number, gridH?: number, metrics?: object }}
 */
export function evaluateKatakanaDrawing({
  userCanvas,
  kind,
  item,
  step,
  strokes,
}) {
  const targetText = kind === 'words' ? item.word : item.text;
  const expectedStrokes = getExpectedStrokeCount(targetText);
  const validStrokes = (strokes || []).filter((s) => s && s.length >= 2);

  if (validStrokes.length === 0) {
    return {
      ok: false,
      message: 'まだ かいていないよ！ゆびで しっかり なぞってね！',
    };
  }

  // 1. 最低画数チェック（例：4画の「ガ」に1筆のぐちゃぐちゃ線は即NG！）
  const minStrokes =
    kind === 'words'
      ? Math.max(2, Math.ceil(expectedStrokes * 0.55))
      : expectedStrokes >= 4
        ? expectedStrokes - 1
        : expectedStrokes === 3
          ? 2
          : expectedStrokes;

  if (validStrokes.length < minStrokes) {
    const hintExtra = hasDakuten(targetText)
      ? 'みぎうえの てんてん（゛）も わすれずに かいてね！'
      : hasHandakuten(targetText)
        ? 'みぎうえの まる（゜）も わすれずに かいてね！'
        : 'おてほんを みて、1ぽんずつ せんを かいてみよう！';
    return {
      ok: false,
      message: `せんが たりないよ！${hintExtra}`,
    };
  }

  // 画数が多すぎる落書きチェック（例：10本以上のぐちゃぐちゃ線）
  const maxStrokes = expectedStrokes + (kind === 'words' ? 6 : 3);
  if (validStrokes.length > maxStrokes) {
    return {
      ok: false,
      message: 'せんが おおすぎるよ！「けす」を おして、おてほんの とおりに すっきり かいてみよう！',
    };
  }

  // 2. 高速・高精度ピクセル比較用 1/2 スケールオフスクリーン作成
  const srcW = userCanvas.width;
  const srcH = userCanvas.height;
  const scale = 2;
  const w = Math.max(40, Math.round(srcW / scale));
  const h = Math.max(40, Math.round(srcH / scale));

  // お手本テンプレート描画
  const tplCanvas = document.createElement('canvas');
  tplCanvas.width = srcW;
  tplCanvas.height = srcH;
  const tplCtx = tplCanvas.getContext('2d');
  drawKatakanaTemplate(tplCtx, { width: srcW, height: srcH, kind, item, color: '#000000' });

  // 縮小してバイナリマスク抽出
  const smallTpl = document.createElement('canvas');
  smallTpl.width = w;
  smallTpl.height = h;
  const stCtx = smallTpl.getContext('2d');
  stCtx.drawImage(tplCanvas, 0, 0, w, h);
  const tplImg = stCtx.getImageData(0, 0, w, h).data;

  const tplMask = new Uint8Array(w * h);
  let tplCount = 0;
  for (let i = 0; i < w * h; i++) {
    if (tplImg[i * 4 + 3] > 60) {
      tplMask[i] = 1;
      tplCount++;
    }
  }

  // ユーザー描画を縮小してバイナリマスク抽出（ステップ2「じぶんでかく」時は自然な位置・サイズズレを補正！）
  const smallUser = document.createElement('canvas');
  smallUser.width = w;
  smallUser.height = h;
  const suCtx = smallUser.getContext('2d');
  suCtx.drawImage(userCanvas, 0, 0, w, h);
  let userImg = suCtx.getImageData(0, 0, w, h).data;

  let userMask = new Uint8Array(w * h);
  let userCount = 0;
  for (let i = 0; i < w * h; i++) {
    if (userImg[i * 4 + 3] > 40) {
      userMask[i] = 1;
      userCount++;
    }
  }

  if (userCount < 25) {
    return {
      ok: false,
      message: 'もうすこし おおきく はっきり かいてみよう！',
    };
  }

  const isFreehand = step === 2 && kind !== 'words';
  const tplBox = getMaskBBox(tplMask, w, h);
  const userBox = getMaskBBox(userMask, w, h);

  // じぶんでかく（ガイドなし）の場合：文字が小さすぎないかチェックしてから、お手本枠に優しく位置合わせ
  if (isFreehand) {
    if (userBox.w < tplBox.w * 0.38 || userBox.h < tplBox.h * 0.38) {
      return {
        ok: false,
        message: 'もじが ちいさすぎるよ！マスの なかに おおきく かいてみよう！',
      };
    }
    const aligned = document.createElement('canvas');
    aligned.width = w;
    aligned.height = h;
    const aCtx = aligned.getContext('2d');
    const sx = Math.max(0.68, Math.min(1.45, tplBox.w / Math.max(1, userBox.w)));
    const sy = Math.max(0.68, Math.min(1.45, tplBox.h / Math.max(1, userBox.h)));
    const sFit = Math.min(sx, sy); // 縦横比は崩さない（棒を正方形に引き伸ばすチート防止！）
    const dstW = userBox.w * sFit;
    const dstH = userBox.h * sFit;
    const dstX = tplBox.minX + (tplBox.w - dstW) / 2;
    const dstY = tplBox.minY + (tplBox.h - dstH) / 2;
    aCtx.drawImage(
      smallUser,
      userBox.minX, userBox.minY, userBox.w, userBox.h,
      dstX, dstY, dstW, dstH
    );
    userImg = aCtx.getImageData(0, 0, w, h).data;
    userMask = new Uint8Array(w * h);
    userCount = 0;
    for (let i = 0; i < w * h; i++) {
      if (userImg[i * 4 + 3] > 40) {
        userMask[i] = 1;
        userCount++;
      }
    }
  }

  // 3. 網羅率（お手本のどれだけをなぞれたか）＆正確率（はみ出し・落書きがないか）
  const coverRadius = isFreehand ? 10 : kind === 'words' ? 7 : 8; // 1/2スケールなので実寸14〜20px許容
  const precisionRadius = isFreehand ? 12 : kind === 'words' ? 8 : 10;

  const dilatedUser = dilateMask(userMask, w, h, coverRadius);
  const dilatedTpl = dilateMask(tplMask, w, h, precisionRadius);

  let coveredTpl = 0;
  const missingMask = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    if (tplMask[i]) {
      if (dilatedUser[i]) {
        coveredTpl++;
      } else {
        missingMask[i] = 1;
      }
    }
  }
  const coverage = tplCount > 0 ? coveredTpl / tplCount : 0;

  let onTargetUser = 0;
  for (let i = 0; i < w * h; i++) {
    if (userMask[i] && dilatedTpl[i]) {
      onTargetUser++;
    }
  }
  const precision = userCount > 0 ? onTargetUser / userCount : 0;

  // 4. 連結成分チェック（濁点「゛」・半濁点「゜」・小文字「ャュョ」・単語の各文字の抜け漏れを個別検出！）
  const components = extractComponents(tplMask, w, h);
  let missedSmallMark = false;
  let missedMajorPart = false;
  for (const comp of components) {
    let hit = 0;
    for (const px of comp.pixels) {
      if (dilatedUser[px]) hit++;
    }
    const compCov = hit / comp.size;
    // 右上の小さなパーツ（濁点・半濁点）は特に厳密にチェック！
    const isTopRightMark =
      comp.size < tplCount * 0.16 &&
      comp.cx > tplBox.minX + tplBox.w * 0.55 &&
      comp.cy < tplBox.minY + tplBox.h * 0.45;
    const minCompCov = isFreehand ? 0.42 : 0.55;

    if (compCov < minCompCov) {
      if (isTopRightMark && (hasDakuten(targetText) || hasHandakuten(targetText))) {
        missedSmallMark = true;
      } else if (comp.size >= 14) {
        missedMajorPart = true;
      }
    }
  }

  const minCoverage = isFreehand ? 0.54 : kind === 'words' ? 0.62 : 0.68;
  const minPrecision = isFreehand ? 0.48 : kind === 'words' ? 0.54 : 0.58;

  if (precision < minPrecision) {
    return {
      ok: false,
      message: isFreehand
        ? 'おてほんと すこし かたちが ちがうみたい！ひだりの おてほんを よく みて かいてみよう！'
        : 'おてほんの せんから はみだしているよ！うすい もじの うえを ゆっくり なぞってみよう！',
      missingMask,
      gridW: w,
      gridH: h,
      metrics: { coverage, precision, strokes: validStrokes.length, expectedStrokes },
    };
  }

  if (missedSmallMark) {
    const markName = hasHandakuten(targetText) ? 'まる（゜）' : 'てんてん（゛）';
    return {
      ok: false,
      message: `みぎうえの ${markName} が たりないよ！あかい ところも わすれずに かいてね！`,
      missingMask,
      gridW: w,
      gridH: h,
      metrics: { coverage, precision, strokes: validStrokes.length, expectedStrokes },
    };
  }

  if (missedMajorPart || coverage < minCoverage) {
    return {
      ok: false,
      message: isFreehand
        ? 'まだ かいていない ところが あるよ！ひだりの おてほんを みて ぜんぶの せんを かこう！'
        : 'まだ なぞっていない ところが あるよ！あかい ところも ていねいに なぞってね！',
      missingMask,
      gridW: w,
      gridH: h,
      metrics: { coverage, precision, strokes: validStrokes.length, expectedStrokes },
    };
  }

  return {
    ok: true,
    message: 'はなまる！とっても じょうずに かけたね！',
    metrics: { coverage, precision, strokes: validStrokes.length, expectedStrokes },
  };
}
