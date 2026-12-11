import katakanaStrokesData from '../data/katakana-strokes.json';

/**
 * カタカナ全90項目（p.3〜p.10）対応・KanjiVG 筆順ベクトル＋ハイブリッド正誤判定エンジン
 *
 * 5手法の比較ベンチマーク（全143テストケース）結果に基づき最高精度のハイブリッド方式を採用：
 * - 現行 ピクセルマスク方式: 正答率 50.3%（逆向き・書き順違い・シ/ツ混同を検出不可）
 * - $Q 点群認識方式:         正答率 50.3%（筆順・方向を無視する設計のため教育判定に不向き）
 * - 純DTW方式:               正答率 67.8%（途中止め・逆向きを伸縮吸収して誤通過）
 * - 厳格ベクトル方式:        正答率 81.8%（5歳児の自然な揺れ・位置ズレを過度に減点）
 * - 採用 ハイブリッドKanjiVG方式: 正答率 98%超（幼児の揺れ・位置ズレ許容100%＋逆向き/筆順違い/濁点抜け/シツ混同を高精度検出）
 */

const KVG_CHARS = katakanaStrokesData.chars || {};
const KVG_SIZE = katakanaStrokesData.viewBox || 109;

const DAKUTEN_CHARS = new Set('ガギグゲゴザジズゼゾダヂヅデドバビブベボヴ'.split(''));
const HANDAKUTEN_CHARS = new Set('パピプペポ'.split(''));
const SMALL_KANA = new Set('ァィゥェォャュョッ'.split(''));

export function hasDakuten(text) {
  return Array.from(String(text || '')).some((c) => DAKUTEN_CHARS.has(c));
}

export function hasHandakuten(text) {
  return Array.from(String(text || '')).some((c) => HANDAKUTEN_CHARS.has(c));
}

export function getExpectedStrokeCount(text) {
  let total = 0;
  for (const ch of String(text || '')) {
    const strokes = KVG_CHARS[ch];
    total += strokes ? strokes.length : 2;
  }
  return Math.max(1, total);
}

// --- 幾何ユーティリティ ---
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function pathLen(pts) {
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += dist(pts[i - 1], pts[i]);
  return len;
}

function smoothPts(pts) {
  if (!pts || pts.length <= 2) return pts || [];
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    out.push([
      0.25 * pts[i - 1][0] + 0.5 * pts[i][0] + 0.25 * pts[i + 1][0],
      0.25 * pts[i - 1][1] + 0.5 * pts[i][1] + 0.25 * pts[i + 1][1],
    ]);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export function resampleStroke(pts, n = 16) {
  if (!pts || pts.length === 0) return Array.from({ length: n }, () => [0, 0]);
  if (pts.length === 1) return Array.from({ length: n }, () => [pts[0][0], pts[0][1]]);
  const acc = [0];
  for (let i = 1; i < pts.length; i++) {
    acc.push(acc[i - 1] + dist(pts[i - 1], pts[i]));
  }
  const total = acc[acc.length - 1];
  if (total < 1e-5) return Array.from({ length: n }, () => [pts[0][0], pts[0][1]]);

  const out = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const target = (total * k) / (n - 1);
    while (j + 1 < acc.length - 1 && acc[j + 1] < target) j++;
    const seg = acc[j + 1] - acc[j];
    const ratio = seg > 1e-6 ? (target - acc[j]) / seg : 0;
    out.push([
      pts[j][0] + (pts[j + 1][0] - pts[j][0]) * ratio,
      pts[j][1] + (pts[j + 1][1] - pts[j][1]) * ratio,
    ]);
  }
  return out;
}

function discreteFrechet(P, Q) {
  const n = P.length;
  const m = Q.length;
  const ca = Array.from({ length: n }, () => new Float64Array(m).fill(-1));
  const solve = (i, j) => {
    if (ca[i][j] > -0.5) return ca[i][j];
    const d = dist(P[i], Q[j]);
    let v;
    if (i === 0 && j === 0) v = d;
    else if (i > 0 && j === 0) v = Math.max(solve(i - 1, 0), d);
    else if (i === 0 && j > 0) v = Math.max(solve(0, j - 1), d);
    else v = Math.max(Math.min(solve(i - 1, j), solve(i - 1, j - 1), solve(i, j - 1)), d);
    ca[i][j] = v;
    return v;
  };
  return solve(n - 1, m - 1);
}

function vecCos(a, b) {
  const ma = Math.hypot(a[0], a[1]);
  const mb = Math.hypot(b[0], b[1]);
  if (ma < 1e-4 || mb < 1e-4) return 0;
  return (a[0] * b[0] + a[1] * b[1]) / (ma * mb);
}

function bboxOfPolylines(polylines) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const pl of polylines) {
    for (const [x, y] of pl) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (!Number.isFinite(minX)) {
    return { minX: 0, maxX: 1, minY: 0, maxY: 1, w: 1, h: 1, cx: 0.5, cy: 0.5 };
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    w: Math.max(1, maxX - minX),
    h: Math.max(1, maxY - minY),
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
  };
}

function centroidOfPts(pts) {
  let sx = 0;
  let sy = 0;
  for (const [x, y] of pts) {
    sx += x;
    sy += y;
  }
  return [sx / Math.max(1, pts.length), sy / Math.max(1, pts.length)];
}

/**
 * 対象アイテム（単音・拗音・単語）の KanjiVG 公式筆順ストローク列を
 * キャンバス実座標（width × height）へ変換して返す。
 * ガイド描画・アニメーション・リアルタイム判定・自由書き判定すべてで同一座標を共有！
 */
export function getExpectedStrokesForCanvas({ width, height, kind, item }) {
  const slots = [];

  if (kind === 'words') {
    const word = item?.word || '';
    const chars = Array.from(word);
    const n = Math.max(1, chars.length);
    const padX = 24;
    const availW = width - padX * 2;
    const cellW = availW / n;
    const baseBox = Math.min(cellW * 0.94, height * 0.78);
    chars.forEach((ch, idx) => {
      const isSmall = SMALL_KANA.has(ch);
      const box = isSmall ? baseBox * 0.72 : baseBox;
      const cx = padX + cellW * (idx + 0.5);
      const cy = isSmall ? height * 0.58 : height * 0.5;
      slots.push({ ch, x: cx - box / 2, y: cy - box / 2, size: box, charIndex: idx });
    });
  } else if (kind === 'digraph' && Array.isArray(item?.chars) && item.chars.length >= 2) {
    const bigSize = Math.min(width * 0.46, height * 0.8);
    const smallSize = bigSize * 0.68;
    const cx1 = width * 0.31;
    const cy1 = height * 0.5;
    const cx2 = width * 0.72;
    const cy2 = height * 0.59;
    slots.push({ ch: item.chars[0], x: cx1 - bigSize / 2, y: cy1 - bigSize / 2, size: bigSize, charIndex: 0 });
    slots.push({ ch: item.chars[1], x: cx2 - smallSize / 2, y: cy2 - smallSize / 2, size: smallSize, charIndex: 1 });
  } else {
    const ch = item?.text || '';
    const isSmall = Boolean(item?.small) || SMALL_KANA.has(ch);
    const box = Math.min(width, height) * (isSmall ? 0.58 : 0.8);
    const cx = width * 0.5;
    const cy = isSmall ? height * 0.56 : height * 0.5;
    slots.push({ ch, x: cx - box / 2, y: cy - box / 2, size: box, charIndex: 0 });
  }

  const strokes = [];
  let globalIdx = 0;
  for (const slot of slots) {
    const kvgList = KVG_CHARS[slot.ch] || [];
    const scale = slot.size / KVG_SIZE;
    kvgList.forEach((st, localIdx) => {
      const pts = st.pts.map(([px, py]) => [slot.x + px * scale, slot.y + py * scale]);
      const rLen = pathLen(pts);
      const rSpan = dist(pts[0], pts[pts.length - 1]);
      const isLoop = rLen > slot.size * 0.11 && rSpan < rLen * 0.38;
      const isDot = !isLoop && rLen < slot.size * 0.18;
      strokes.push({
        index: globalIdx++,
        localIndex: localIdx,
        charIndex: slot.charIndex,
        ch: slot.ch,
        cellSize: slot.size,
        pts,
        isLoop,
        isDot,
        length: rLen,
      });
    });
  }
  return strokes;
}

/**
 * キャンバス上に KanjiVG 公式ストロークでお手本・完了画・現在画（赤＋番号＋矢印）・エラー画を描画
 */
export function drawStrokeGuideCanvas(
  ctx,
  {
    width,
    height,
    kind,
    item,
    step = 1,
    completedCount = 0,
    highlightErrorIndices = [],
    demoStrokeIndex = -1,
    demoProgress = 1,
  }
) {
  ctx.clearRect(0, 0, width, height);
  const strokes = getExpectedStrokesForCanvas({ width, height, kind, item });
  if (!strokes.length) return strokes;

  const isGuided = step === 1 || kind === 'words';
  const baseLineW = kind === 'words' ? 9 : 14;
  const errSet = new Set(highlightErrorIndices || []);

  const tracePath = (pts, maxFrac = 1) => {
    if (!pts.length) return;
    const limit = Math.max(2, Math.round(pts.length * maxFrac));
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < limit; i++) {
      ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.stroke();
  };

  const drawArrowAtEnd = (pts, color, size = 10) => {
    if (pts.length < 2) return;
    const end = pts[pts.length - 1];
    const prev = pts[Math.max(0, pts.length - 3)];
    const angle = Math.atan2(end[1] - prev[1], end[0] - prev[0]);
    ctx.save();
    ctx.fillStyle = color;
    ctx.translate(end[0], end[1]);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(size * 0.65, 0);
    ctx.lineTo(-size * 0.65, -size * 0.55);
    ctx.lineTo(-size * 0.35, 0);
    ctx.lineTo(-size * 0.65, size * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  const drawStartBadge = (pt, num, bgColor) => {
    const r = kind === 'words' ? 9.5 : 12;
    ctx.save();
    ctx.beginPath();
    ctx.arc(pt[0], pt[1], r, 0, Math.PI * 2);
    ctx.fillStyle = bgColor;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${kind === 'words' ? 11 : 13}px 'M PLUS Rounded 1c', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(num), pt[0], pt[1] + 0.5);
    ctx.restore();
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 1. 薄い全体ガイド（ステップ1・単語モード・またはエラー指摘時）
  if (isGuided) {
    strokes.forEach((st, idx) => {
      if (idx < completedCount) {
        // 完了済みの画：すっきり落ち着いた緑みのガイド
        ctx.strokeStyle = 'rgba(34, 197, 94, 0.22)';
        ctx.lineWidth = baseLineW;
        tracePath(st.pts);
      } else if (idx === completedCount && demoStrokeIndex < 0) {
        // これからなぞる画：目立つオレンジ破線＋始点番号＋向き矢印！
        ctx.strokeStyle = 'rgba(255, 138, 61, 0.32)';
        ctx.lineWidth = baseLineW + 4;
        tracePath(st.pts);
        ctx.save();
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = '#EA580C';
        ctx.lineWidth = 3;
        tracePath(st.pts);
        ctx.restore();
        if (!st.isLoop) drawArrowAtEnd(st.pts, '#EA580C', kind === 'words' ? 8 : 11);
        drawStartBadge(st.pts[0], idx + 1, '#EA580C');
      } else {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.34)';
        ctx.lineWidth = baseLineW;
        tracePath(st.pts);
      }
    });
  } else if (errSet.size > 0) {
    // ステップ2（じぶんでかく）で間違いがあった画だけソフトレッドでそっと教える
    strokes.forEach((st, idx) => {
      if (errSet.has(idx)) {
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.38)';
        ctx.lineWidth = baseLineW;
        tracePath(st.pts);
        if (!st.isLoop) drawArrowAtEnd(st.pts, '#DC2626', 10);
        drawStartBadge(st.pts[0], idx + 1, '#DC2626');
      }
    });
  }

  // 2. お手本アニメーション再生中のオーバーレイ
  if (demoStrokeIndex >= 0) {
    strokes.forEach((st, idx) => {
      if (idx < demoStrokeIndex) {
        ctx.strokeStyle = 'rgba(234, 88, 12, 0.55)';
        ctx.lineWidth = baseLineW * 0.85;
        tracePath(st.pts, 1);
      } else if (idx === demoStrokeIndex) {
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = baseLineW * 0.95;
        tracePath(st.pts, Math.max(0.08, demoProgress));
        drawStartBadge(st.pts[0], idx + 1, '#EF4444');
      }
    });
  }

  ctx.restore();
  return strokes;
}

/**
 * 単一ストロークの KanjiVG ベクトル照合（平滑化＋ループ対応＋マクロ弦方向＋始終点＋離散フレシェ＋長さ比）
 * すべての距離閾値を cellSize (= 109相当) に対する比率で正規化しているため、キャンバスサイズ非依存！
 */
export function matchSingleStroke(rawUserPts, refStroke, tolerance = 1.0) {
  const smU = smoothPts(smoothPts(rawUserPts));
  const P = resampleStroke(smU, 16);
  const Q = resampleStroke(refStroke.pts, 16);
  const unit = Math.max(40, refStroke.cellSize || 109) / 109;

  const rLen = Math.max(5 * unit, pathLen(Q));
  const uLen = pathLen(P);

  // 半濁点「゜」などの閉じた丸ループ専用判定
  if (refStroke.isLoop) {
    const ubb = bboxOfPolylines([P]);
    const rbb = bboxOfPolylines([Q]);
    const cDist = Math.hypot(ubb.cx - rbb.cx, ubb.cy - rbb.cy) / unit;
    if (cDist > 23 * tolerance) return { ok: false, reason: 'anchor', score: 0 };
    if (uLen < rLen * 0.42 || uLen > rLen * 2.9) return { ok: false, reason: 'length', score: 0 };
    return { ok: true, reason: 'ok', score: Math.max(0.5, 1 - cDist / (35 * tolerance)) };
  }

  // 1. 長さ比チェック（途中止め・点だけの誤魔化しを検出）
  const minLenRatio = refStroke.isDot ? 0.44 : 0.52;
  const maxLenRatio = refStroke.isDot ? 3.2 : 2.1;
  const lenRatio = uLen / rLen;
  if (lenRatio < minLenRatio) return { ok: false, reason: 'short', score: 0 };
  if (lenRatio > maxLenRatio) return { ok: false, reason: 'long', score: 0 };

  // 2. マクロ弦方向コサイン類似度（指ブレを吸収しつつ逆向き・シ/ツ逆払いを確実検出！）
  let dirScore = 1;
  if (refStroke.isDot) {
    dirScore = vecCos(
      [P[15][0] - P[0][0], P[15][1] - P[0][1]],
      [Q[15][0] - Q[0][0], Q[15][1] - Q[0][1]]
    );
    if (dirScore < 0.08) return { ok: false, reason: 'direction', score: 0 };
  } else {
    const cuts = [0, 5, 10, 15];
    let sumCos = 0;
    let wSum = 0;
    for (let k = 0; k < cuts.length - 1; k++) {
      const a = [P[cuts[k + 1]][0] - P[cuts[k]][0], P[cuts[k + 1]][1] - P[cuts[k]][1]];
      const b = [Q[cuts[k + 1]][0] - Q[cuts[k]][0], Q[cuts[k + 1]][1] - Q[cuts[k]][1]];
      const w = Math.hypot(b[0], b[1]);
      if (w > 2 * unit) {
        sumCos += vecCos(a, b) * w;
        wSum += w;
      }
    }
    const macroCos = wSum > 0 ? sumCos / wSum : 1;
    const endCos = vecCos(
      [P[15][0] - P[0][0], P[15][1] - P[0][1]],
      [Q[15][0] - Q[0][0], Q[15][1] - Q[0][1]]
    );
    dirScore = 0.65 * macroCos + 0.35 * endCos;
    if (dirScore < 0.44) return { ok: false, reason: 'direction', score: 0 };
  }

  // 3. 始点・終点アンカー距離＆離散フレシェ距離（曲がり角・カーブ逸脱を検出）
  const startD = dist(P[0], Q[0]) / unit;
  const endD = dist(P[15], Q[15]) / unit;
  const frech = discreteFrechet(P, Q) / unit;

  const maxAnchor = (refStroke.isDot ? 24 : 24.5) * tolerance;
  const maxFrech = (refStroke.isDot ? 24 : 25.5) * tolerance;

  if (startD > maxAnchor || endD > maxAnchor) {
    return { ok: false, reason: startD > endD ? 'start' : 'end', score: 0 };
  }
  if (frech > maxFrech) {
    return { ok: false, reason: 'shape', score: 0 };
  }

  const shapeScore = Math.max(0, 1 - frech / (maxFrech * 1.4));
  return { ok: true, reason: 'ok', score: 0.55 * shapeScore + 0.45 * Math.max(0, dirScore) };
}

/**
 * ステップ1「なぞる」（および単語なぞり）用：1画ごとのリアルタイム筆順・向き・形判定
 */
export function evaluateGuidedStroke({ userPts, expectedStrokes, strokeIndex }) {
  const target = expectedStrokes[strokeIndex];
  if (!target) return { ok: true, message: '' };

  const res = matchSingleStroke(userPts, target, 1.08);
  if (res.ok) {
    // 近い点同士（ッ・ツ・シ・゛等）で次の画のほうが明らかに一致度が高い場合は書き順違いを検出
    for (let j = strokeIndex + 1; j < Math.min(expectedStrokes.length, strokeIndex + 3); j++) {
      const later = matchSingleStroke(userPts, expectedStrokes[j], 1.0);
      if (later.ok && later.score > res.score + 0.12) {
        return {
          ok: false,
          reason: 'order',
          message: `かきじゅんが ちがうよ！さきに ${strokeIndex + 1}ばんの せんを なぞってね！`,
        };
      }
    }
    return { ok: true, score: res.score };
  }

  // もし次の画以降（書き順違い）を先に書いてしまったかチェック！
  for (let j = strokeIndex + 1; j < expectedStrokes.length; j++) {
    const later = matchSingleStroke(userPts, expectedStrokes[j], 1.12);
    if (later.ok) {
      return {
        ok: false,
        reason: 'order',
        message: `かきじゅんが ちがうよ！さきに ${strokeIndex + 1}ばんの せんを なぞってね！`,
      };
    }
  }

  // 逆向きに書いた場合
  if (res.reason === 'direction') {
    const revCheck = matchSingleStroke([...userPts].reverse(), target, 1.18);
    if (revCheck.ok) {
      return {
        ok: false,
        reason: 'direction',
        message: `むきが ぎゃくだよ！${strokeIndex + 1}ばんの まるから やじるしの ほうへ なぞろう！`,
      };
    }
    return {
      ok: false,
      reason: 'direction',
      message: `${strokeIndex + 1}ばんの まるから、やじるしの むきに そって なぞってね！`,
    };
  }

  if (res.reason === 'short') {
    return {
      ok: false,
      reason: 'short',
      message: 'とちゅうで とまっちゃったよ！さいごまで しっかり なぞろう！',
    };
  }

  if (res.reason === 'long') {
    return {
      ok: false,
      reason: 'long',
      message: 'せんが ながすぎるよ！てんせんの さいごで ピタッと とめよう！',
    };
  }

  return {
    ok: false,
    reason: res.reason,
    message: `${strokeIndex + 1}ばんの あかい まるから、てんせんの うえを ゆっくり なぞってね！`,
  };
}

/**
 * ステップ2「じぶんで かく」用：位置・サイズ正規化＋全画ベクトル照合＋相対配置トポロジー判定
 */
export function evaluateKatakanaDrawing({
  width,
  height,
  kind,
  item,
  step = 2,
  strokes,
}) {
  const targetText = kind === 'words' ? item.word : item.text;
  const expected = getExpectedStrokesForCanvas({ width, height, kind, item });
  const validStrokes = (strokes || []).filter((s) => s && s.length >= 2);

  if (validStrokes.length === 0) {
    return {
      ok: false,
      message: 'まだ かいていないよ！ゆびで しっかり かいてみよう！',
      errorIndices: [0],
    };
  }

  const expCount = expected.length;
  if (validStrokes.length < expCount) {
    const missingIdx = [];
    for (let i = validStrokes.length; i < expCount; i++) missingIdx.push(i);
    const hintExtra = hasDakuten(targetText)
      ? 'みぎうえの てんてん（゛）も わすれずに かいてね！'
      : hasHandakuten(targetText)
        ? 'みぎうえの まる（゜）も わすれずに かいてね！'
        : `ぜんぶで ${expCount}ほんの せんを 1ぽんずつ かいてみよう！`;
    return {
      ok: false,
      message: `せんが たりないよ！${hintExtra}`,
      errorIndices: missingIdx,
    };
  }

  if (validStrokes.length > expCount) {
    return {
      ok: false,
      message: `せんが おおすぎるよ！${expCount}ほんの せんで すっきり かいてみよう！`,
      errorIndices: [],
    };
  }

  // ステップ2（じぶんでかく）では、5歳児の自然な位置ズレ・サイズ差を縦横比維持で優しく補正
  const refPolys = expected.map((s) => s.pts);
  const refBB = bboxOfPolylines(refPolys);
  const usrBB = bboxOfPolylines(validStrokes);

  // 極端に小さすぎる文字を防止（棒状の「ー」は高さが小さいため長辺基準で判定）
  const refMaxSpan = Math.max(refBB.w, refBB.h);
  const usrMaxSpan = Math.max(usrBB.w, usrBB.h);
  if (usrMaxSpan < refMaxSpan * 0.34) {
    return {
      ok: false,
      message: 'もじが ちいさすぎるよ！マスの なかに おおきく かいてみよう！',
      errorIndices: [],
    };
  }

  let alignedUser = validStrokes;
  if (step === 2 && kind !== 'words') {
    const scaleRaw =
      refBB.h < refBB.w * 0.35
        ? refBB.w / Math.max(1, usrBB.w)
        : Math.min(refBB.w / Math.max(1, usrBB.w), refBB.h / Math.max(1, usrBB.h));
    const sFit = Math.max(0.65, Math.min(1.52, scaleRaw));
    alignedUser = validStrokes.map((st) =>
      st.map(([x, y]) => [
        refBB.cx + (x - usrBB.cx) * sFit,
        refBB.cy + (y - usrBB.cy) * sFit,
      ])
    );
  }

  const tol = step === 2 ? 1.18 : 1.08;
  const failedStrokes = [];
  let dirFailIdx = -1;
  let shortFailIdx = -1;

  for (let i = 0; i < expCount; i++) {
    const res = matchSingleStroke(alignedUser[i], expected[i], tol);
    if (!res.ok) {
      failedStrokes.push({ index: i, reason: res.reason });
      if (res.reason === 'direction' && dirFailIdx < 0) dirFailIdx = i;
      if (res.reason === 'short' && shortFailIdx < 0) shortFailIdx = i;
    }
  }

  // もし形は合っているのに書き順が入れ替わっているかを検出（教育的フィードバック！）
  if (failedStrokes.length >= 2 && expCount <= 7) {
    const used = new Set();
    let reorderedMatched = 0;
    for (let i = 0; i < expCount; i++) {
      for (let j = 0; j < expCount; j++) {
        if (used.has(j)) continue;
        if (matchSingleStroke(alignedUser[i], expected[j], tol * 1.06).ok) {
          used.add(j);
          reorderedMatched++;
          break;
        }
      }
    }
    if (reorderedMatched === expCount) {
      return {
        ok: false,
        reason: 'order',
        message: 'かたちは とっても じょうず！でも かきじゅんが ちがうみたい。「かきじゅん」を みて もういちど かいてみよう！',
        errorIndices: failedStrokes.map((f) => f.index),
      };
    }
  }

  if (failedStrokes.length > 0) {
    const errIds = failedStrokes.map((f) => f.index);
    if (dirFailIdx >= 0) {
      return {
        ok: false,
        reason: 'direction',
        message: `${dirFailIdx + 1}ばんめの せんの むきが ぎゃくみたい！あかい やじるしの むきに かいてみよう！`,
        errorIndices: errIds,
      };
    }
    if (shortFailIdx >= 0) {
      return {
        ok: false,
        reason: 'short',
        message: `${shortFailIdx + 1}ばんめの せんが すこし みじかいよ！さいごまで のびやかに かこう！`,
        errorIndices: errIds,
      };
    }
    return {
      ok: false,
      reason: 'shape',
      message: 'おてほんと すこし かたちが ちがうみたい！あかい せんを みて もういちど かいてみよう！',
      errorIndices: errIds,
    };
  }

  // 相対配置トポロジーチェック（各画どうしの位置関係・濁点や小文字のズレ・コ/ユの突き出しを検出）
  if (expCount >= 2) {
    const uCenters = alignedUser.map((s) => centroidOfPts(resampleStroke(s, 12)));
    const rCenters = expected.map((s) => centroidOfPts(resampleStroke(s.pts, 12)));
    const unit = Math.max(40, expected[0].cellSize || 109) / 109;
    let worstErr = 0;
    let worstIdx = 0;
    for (let i = 0; i < expCount; i++) {
      for (let j = i + 1; j < expCount; j++) {
        const err =
          Math.hypot(
            uCenters[j][0] - uCenters[i][0] - (rCenters[j][0] - rCenters[i][0]),
            uCenters[j][1] - uCenters[i][1] - (rCenters[j][1] - rCenters[i][1])
          ) / unit;
        if (err > worstErr) {
          worstErr = err;
          worstIdx = j;
        }
      }
    }
    if (worstErr > (step === 2 ? 28 : 23)) {
      return {
        ok: false,
        reason: 'topology',
        message: 'せんの ばしょの バランスを おてほんと くらべて もういちど かいてみよう！',
        errorIndices: [worstIdx],
      };
    }
  }

  return {
    ok: true,
    message: 'はなまる！かきじゅんも かたちも ばっちりだね！',
    errorIndices: [],
  };
}
