import React, { useEffect, useRef, useState } from 'react';
import { sfx } from '../utils/speech';

/**
 * 書く練習コンポーネント（ズレゼロの点線お手本＋動く赤い点＋厳密採点＆PCマウス安定動作）
 * - 画数チェック（例：3画の「パ」に4画の「バ」を描いたら即NG）
 * - 向き・傾きチェック（例：「/\」と「\/」の逆向きを確実に検出）
 * - まる（゜）の閉ループ判定（直線「゛」と丸「゜」を明確に区別）
 * - 左右反転（鏡文字）検出
 */

const CANVAS_SIZE = 280;

function toCanvasPts(normStroke) {
  return normStroke.map(([x, y]) => [(x / 100) * CANVAS_SIZE, (y / 100) * CANVAS_SIZE]);
}

function polylineLength(pts) {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  }
  return len;
}

function getBounds(pts) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return { minX, maxX, minY, maxY, w: maxX - minX, h: maxY - minY };
}

function isClosedLoopStroke(pts) {
  const len = polylineLength(pts);
  if (len < 24) return false;
  const startEnd = Math.hypot(
    pts[pts.length - 1][0] - pts[0][0],
    pts[pts.length - 1][1] - pts[0][1]
  );
  const b = getBounds(pts);
  // 始点と終点が近く、かつ縦横ともに広がりがある（直線ではなく丸・輪になっている）
  return startEnd < len * 0.42 && b.w >= 11 && b.h >= 11;
}

function totalTurnAngle(pts) {
  const r = resamplePolyline(pts, 14);
  let total = 0;
  for (let i = 1; i < r.length - 1; i++) {
    const v1x = r[i][0] - r[i - 1][0];
    const v1y = r[i][1] - r[i - 1][1];
    const v2x = r[i + 1][0] - r[i][0];
    const v2y = r[i + 1][1] - r[i][1];
    const m1 = Math.hypot(v1x, v1y);
    const m2 = Math.hypot(v2x, v2y);
    if (m1 > 1e-3 && m2 > 1e-3) {
      const cos = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (m1 * m2)));
      total += Math.acos(cos);
    }
  }
  return total;
}

function resamplePolyline(pts, count = 18) {
  if (!pts || pts.length === 0) return [];
  if (pts.length === 1) return Array.from({ length: count }, () => [...pts[0]]);
  const total = polylineLength(pts);
  if (total < 1e-3) return Array.from({ length: count }, () => [...pts[0]]);

  const out = [pts[0]];
  const step = total / (count - 1);
  let acc = 0;
  let idx = 1;
  let prev = pts[0];

  while (out.length < count && idx < pts.length) {
    const cur = pts[idx];
    const seg = Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
    if (acc + seg >= step) {
      const remain = step - acc;
      const t = seg > 0 ? remain / seg : 0;
      const nx = prev[0] + (cur[0] - prev[0]) * t;
      const ny = prev[1] + (cur[1] - prev[1]) * t;
      out.push([nx, ny]);
      prev = [nx, ny];
      acc = 0;
    } else {
      acc += seg;
      prev = cur;
      idx++;
    }
  }
  while (out.length < count) out.push(pts[pts.length - 1]);
  return out;
}

/** 2本のストローク間の厳密評価（位置・向き・始点終点・丸の形状トポロジー） */
function evaluateSingleStroke(userPts, modelPts) {
  const u = resamplePolyline(userPts, 16);
  const m = resamplePolyline(modelPts, 16);

  const modelIsLoop = isClosedLoopStroke(modelPts);

  // 順番対応の平均距離（始点→終点の軌道が一致しているか）
  let orderedDist = 0;
  for (let i = 0; i < u.length; i++) {
    orderedDist += Math.hypot(u[i][0] - m[i][0], u[i][1] - m[i][1]);
  }
  orderedDist /= u.length;

  // 双方向最近傍距離
  let uToM = 0;
  for (const [ux, uy] of u) {
    let best = Infinity;
    for (const [mx, my] of m) {
      const d = Math.hypot(ux - mx, uy - my);
      if (d < best) best = d;
    }
    uToM += best;
  }
  uToM /= u.length;

  let mToU = 0;
  for (const [mx, my] of m) {
    let best = Infinity;
    for (const [ux, uy] of u) {
      const d = Math.hypot(ux - mx, uy - my);
      if (d < best) best = d;
    }
    mToU += best;
  }
  mToU /= m.length;

  const avgU = u.reduce((a, p) => [a[0] + p[0], a[1] + p[1]], [0, 0]).map((v) => v / u.length);
  const avgM = m.reduce((a, p) => [a[0] + p[0], a[1] + p[1]], [0, 0]).map((v) => v / m.length);
  const centroidDist = Math.hypot(avgU[0] - avgM[0], avgU[1] - avgM[1]);

  if (modelIsLoop) {
    // 半濁点「゜」などの丸：閉じた輪になっているか＆一定以上曲がっているかを厳密チェック！
    const userIsLoop = isClosedLoopStroke(userPts);
    const turn = totalTurnAngle(userPts); // 直線は~0、円は~5〜6.3 rad
    const loopFail = !userIsLoop || turn < 3.2;
    return {
      combined: uToM * 0.45 + mToU * 0.45 + centroidDist * 0.1 + (loopFail ? 80 : 0),
      loopFail,
      directionFail: false,
      startEndDist: centroidDist,
    };
  }

  // 非ループ画：始点・終点のズレ＋全体の傾き（ベクトル内積）をチェック！
  const startDist = Math.hypot(u[0][0] - m[0][0], u[0][1] - m[0][1]);
  const endDist = Math.hypot(u[u.length - 1][0] - m[m.length - 1][0], u[u.length - 1][1] - m[m.length - 1][1]);
  const startEndDist = (startDist + endDist) / 2;

  const mDx = m[m.length - 1][0] - m[0][0];
  const mDy = m[m.length - 1][1] - m[0][1];
  const uDx = u[u.length - 1][0] - u[0][0];
  const uDy = u[u.length - 1][1] - u[0][1];
  const mMag = Math.hypot(mDx, mDy);
  const uMag = Math.hypot(uDx, uDy);

  let dirCos = 1;
  if (mMag > 16 && uMag > 10) {
    dirCos = (mDx * uDx + mDy * uDy) / (mMag * uMag);
  }
  // 全体の向きが約30度以上ズレている、または斜め線なのに左右の傾きが逆（例：「/」が「\」）ならNG！
  const oppositeSlant = Math.abs(mDx) >= 28 && mDx * uDx < -120;
  const directionFail = (mMag > 25 && dirCos < 0.86) || oppositeSlant;

  // 向きズレ・始点終点ズレをスコアに強く反映
  const dirPenalty = directionFail ? Math.max(45, (0.95 - dirCos) * 110) : 0;
  const combined =
    orderedDist * 0.42 +
    uToM * 0.22 +
    mToU * 0.22 +
    centroidDist * 0.14 +
    dirPenalty;

  return {
    combined,
    loopFail: false,
    directionFail,
    startEndDist,
  };
}

function evaluateTemplate(userStrokes, modelStrokes) {
  const used = new Set();
  let sumErr = 0;
  let maxStrokeErr = 0;
  let hasLoopFail = false;
  let hasDirectionFail = false;

  for (const m of modelStrokes) {
    let best = null;
    let bestIdx = -1;
    for (let i = 0; i < userStrokes.length; i++) {
      if (used.has(i)) continue;
      const res = evaluateSingleStroke(userStrokes[i], m);
      if (!best || res.combined < best.combined) {
        best = res;
        bestIdx = i;
      }
    }
    if (bestIdx >= 0 && best) {
      used.add(bestIdx);
      sumErr += best.combined;
      maxStrokeErr = Math.max(maxStrokeErr, best.combined);
      if (best.loopFail) hasLoopFail = true;
      if (best.directionFail) hasDirectionFail = true;
    } else {
      sumErr += 120;
      maxStrokeErr = 120;
    }
  }

  const allModelPts = modelStrokes.flatMap((m) => resamplePolyline(m, 14));
  const allUserPts = userStrokes.flatMap((u) => resamplePolyline(u, 14));
  let onTrack = 0;
  for (const [ux, uy] of allUserPts) {
    if (allModelPts.some(([mx, my]) => Math.hypot(ux - mx, uy - my) <= 26)) onTrack++;
  }
  const precision = allUserPts.length ? onTrack / allUserPts.length : 0;

  return {
    avgErr: sumErr / Math.max(1, modelStrokes.length),
    maxStrokeErr,
    precision,
    hasLoopFail,
    hasDirectionFail,
  };
}

export function TraceWritingBoard({ question, onComplete }) {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const [practiceStep, setPracticeStep] = useState('trace'); // 'trace' | 'free'
  const [strokePoints, setStrokePoints] = useState([]);
  const [animPhase, setAnimPhase] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [done, setDone] = useState(false);

  const strokes = question.strokes || [];

  useEffect(() => {
    isDrawingRef.current = false;
    setPracticeStep('trace');
    setStrokePoints([]);
    setFeedback('');
    setDone(false);
  }, [question.id]);

  // PCマウスでキャンバス外でボタンを離しても描画状態が残らないよう安全に解除
  useEffect(() => {
    const finishOutside = () => {
      if (isDrawingRef.current) {
        isDrawingRef.current = false;
      }
    };
    window.addEventListener('pointerup', finishOutside);
    window.addEventListener('blur', finishOutside);
    return () => {
      window.removeEventListener('pointerup', finishOutside);
      window.removeEventListener('blur', finishOutside);
    };
  }, []);

  // 動く赤い点（お手本ストロークに100%一致して滑らかに移動）
  useEffect(() => {
    let raf;
    const start = performance.now();
    const secPerStroke = 1.65;
    const tick = (now) => {
      const elapsed = ((now - start) / 1000) % (Math.max(1, strokes.length) * secPerStroke);
      setAnimPhase(elapsed / secPerStroke);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [strokes.length]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const size = CANVAS_SIZE;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    // やさしいマス目背景
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(size / 2, 10);
    ctx.lineTo(size / 2, size - 10);
    ctx.moveTo(10, size / 2);
    ctx.lineTo(size - 10, size / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // お手本ストロークそのものを「点（ドット列）」で描画→ズレ0px！
    const canvasStrokes = strokes.map(toCanvasPts);

    canvasStrokes.forEach((pts, idx) => {
      const len = polylineLength(pts);
      const dotCount = Math.max(3, Math.round(len / 13));
      const dots = resamplePolyline(pts, dotCount);

      ctx.save();
      ctx.fillStyle =
        practiceStep === 'trace'
          ? 'rgba(56, 163, 223, 0.44)'
          : 'rgba(148, 163, 184, 0.22)';
      const dotR = practiceStep === 'trace' ? 5.2 : 3.2;
      dots.forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.arc(dx, dy, dotR, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      if (practiceStep === 'trace' && pts.length > 0) {
        const [sx, sy] = pts[0];
        ctx.save();
        ctx.fillStyle = '#FF8A3D';
        ctx.beginPath();
        ctx.arc(sx, sy, 11.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(idx + 1), sx, sy + 0.5);
        ctx.restore();
      }
    });

    // 動く赤いガイド点
    if (practiceStep === 'trace' && canvasStrokes.length > 0) {
      const sIdx = Math.floor(animPhase) % canvasStrokes.length;
      const localT = animPhase - Math.floor(animPhase);
      const dense = resamplePolyline(canvasStrokes[sIdx], 40);
      const posIdx = Math.min(dense.length - 1, Math.floor(localT * dense.length));
      const [gx, gy] = dense[posIdx];

      ctx.save();
      ctx.fillStyle = 'rgba(255, 90, 78, 0.25)';
      ctx.beginPath();
      ctx.arc(gx, gy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FF3B30';
      ctx.beginPath();
      ctx.arc(gx, gy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    // 子どもが描いたクレヨン風の太い線
    ctx.save();
    ctx.strokeStyle = '#253047';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const path of strokePoints) {
      if (path.length < 2) continue;
      ctx.beginPath();
      path.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }
    ctx.restore();
  }, [strokePoints, practiceStep, animPhase, strokes]);

  const getLocalPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = CANVAS_SIZE / rect.width;
    const scaleY = CANVAS_SIZE / rect.height;
    return [(e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY];
  };

  const handleDown = (e) => {
    if (done) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    try {
      canvasRef.current?.setPointerCapture?.(e.pointerId);
    } catch (_) {}
    const pos = getLocalPos(e);
    isDrawingRef.current = true;
    setStrokePoints((prev) => [...prev, [pos]]);
  };

  const handleMove = (e) => {
    if (!isDrawingRef.current || done) return;
    // マウスボタンが離れているのにmoveが来た場合は即終了
    if (e.pointerType === 'mouse' && e.buttons === 0) {
      isDrawingRef.current = false;
      return;
    }
    const pos = getLocalPos(e);
    setStrokePoints((prev) => {
      if (!prev.length) return [[pos]];
      const copy = [...prev];
      copy[copy.length - 1] = [...copy[copy.length - 1], pos];
      return copy;
    });
  };

  const handleUp = (e) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    try {
      if (e?.pointerId != null) {
        canvasRef.current?.releasePointerCapture?.(e.pointerId);
      }
    } catch (_) {}
    sfx.pop();
  };

  const handleClear = () => {
    isDrawingRef.current = false;
    sfx.tap();
    setStrokePoints([]);
    setFeedback('');
  };

  const handleUndo = () => {
    isDrawingRef.current = false;
    sfx.tap();
    setStrokePoints((prev) => prev.slice(0, -1));
    setFeedback('');
  };

  const evaluateDrawing = () => {
    isDrawingRef.current = false;
    // 意味のある長さの画だけを抽出（誤タップの1ドットを除外）
    const validUser = strokePoints.filter((s) => s.length >= 2 && polylineLength(s) >= 8);
    const modelStrokes = strokes.map(toCanvasPts);

    if (validUser.length < modelStrokes.length) {
      sfx.tryAgain();
      setFeedback(
        `まだ せんが たりないよ！ぜんぶで ${modelStrokes.length}かく かいてみよう！`
      );
      return;
    }

    // 画数が一致しない場合（例：3画の「パ」に4画の「バ」を描いた場合）は確実にNG！
    if (validUser.length > modelStrokes.length) {
      sfx.tryAgain();
      setFeedback(
        `せんが おおいよ！この もじは ぜんぶで ${modelStrokes.length}かく だよ！けしゴムで なおしてみよう！`
      );
      return;
    }

    const realScore = evaluateTemplate(validUser, modelStrokes);
    const mirroredModel = modelStrokes.map((s) => s.map(([x, y]) => [CANVAS_SIZE - x, y]));
    const mirrorScore = evaluateTemplate(validUser, mirroredModel);

    // 1. 鏡文字チェック
    if (mirrorScore.avgErr + 8 < realScore.avgErr) {
      sfx.tryAgain();
      setFeedback(
        'あっ！ひだりと みぎが はんたい（かがみもじ）に なっているよ！あかい てんを みて かいてみよう！'
      );
      return;
    }

    // 2. 半濁点「゜」などの丸チェック
    if (realScore.hasLoopFail) {
      sfx.tryAgain();
      setFeedback(
        'みぎうえの ちいさな まる（゜）を くるんと まるく かいてみよう！'
      );
      return;
    }

    // 3. 線の向き・傾きチェック（例：「/\」が「\/」になっている等）
    if (realScore.hasDirectionFail) {
      sfx.tryAgain();
      setFeedback(
        'せんの むき（ななめ）が ちがうみたい！あかい てんの うごきを みて かいてみよう！'
      );
      return;
    }

    const maxAvgErr = practiceStep === 'trace' ? 23 : 27;
    const maxSingleErr = practiceStep === 'trace' ? 32 : 38;
    const minPrecision = practiceStep === 'trace' ? 0.78 : 0.70;

    const passed =
      realScore.avgErr <= maxAvgErr &&
      realScore.maxStrokeErr <= maxSingleErr &&
      realScore.precision >= minPrecision;

    if (passed) {
      if (practiceStep === 'trace') {
        sfx.stamp();
        setFeedback('とっても じょうず！つぎは「② じぶんで かこう！」に チャレンジ！');
        setPracticeStep('free');
        setStrokePoints([]);
      } else {
        setDone(true);
        setFeedback('はなまる！とっても じょうずに かけたよ！💮');
        onComplete(true);
      }
    } else {
      sfx.tryAgain();
      setFeedback(
        practiceStep === 'trace'
          ? 'おしい！あおい てんと あかい てんの うえを ゆっくり なぞってみよう！'
          : 'おしい！かたちや ばしょを もういちど たしかめて かいてみよう！'
      );
    }
  };

  return (
    <div className="writing-stage">
      <div className="writing-step-tabs">
        <button
          type="button"
          className={`pill-btn ${practiceStep === 'trace' ? 'active' : ''}`}
          onClick={() => { isDrawingRef.current = false; sfx.tap(); setPracticeStep('trace'); setStrokePoints([]); setFeedback(''); setDone(false); }}
        >
          ① てんを なぞろう
        </button>
        <button
          type="button"
          className={`pill-btn ${practiceStep === 'free' ? 'active' : ''}`}
          onClick={() => { isDrawingRef.current = false; sfx.tap(); setPracticeStep('free'); setStrokePoints([]); setFeedback(''); setDone(false); }}
        >
          ② じぶんで かこう！
        </button>
      </div>

      <div className="writing-canvas-box">
        <div className="writing-word-badge">{question.wordHint}</div>
        <canvas
          ref={canvasRef}
          className="writing-canvas"
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleUp}
          onLostPointerCapture={handleUp}
          aria-label={`${question.targetChar} を かく キャンバス`}
        />
      </div>

      {feedback && <div className="writing-feedback">{feedback}</div>}

      {!done && (
        <div className="writing-actions">
          <button type="button" className="btn-secondary" onClick={handleUndo} disabled={strokePoints.length === 0}>
            ↩️ 1かく もどす
          </button>
          <button type="button" className="btn-secondary" onClick={handleClear}>
            🧽 けしゴム
          </button>
          <button type="button" className="btn-primary" onClick={evaluateDrawing}>
            {practiceStep === 'trace' ? '✨ なぞれたよ！採点する' : '💮 かけたよ！こたえあわせ'}
          </button>
        </div>
      )}
    </div>
  );
}

/** 2) 点図形ボード（p.31 原本準拠：6×8グリッド＋半円弧カーブ対応！） */
export function DotGridBoard({ question, onComplete }) {
  const cols = question.cols || question.gridSize || 5;
  const rows = question.rows || question.gridSize || 5;
  const hasArcs = (question.targetArcs || []).length > 0;

  const toKey = (pt) => (Array.isArray(pt) ? `${pt[0]},${pt[1]}` : String(pt));
  const targetEdges = (question.targetEdges || []).map(([a, b]) => [toKey(a), toKey(b)]);
  const targetArcs = (question.targetArcs || []).map((a) => ({
    from: toKey(a.from),
    to: toKey(a.to),
    sweep: a.sweep ?? 1,
  }));

  const [edges, setEdges] = useState([]); // ["x1,y1|x2,y2"]
  const [arcs, setArcs] = useState([]); // [{ from, to, sweep }]
  const [history, setHistory] = useState([]); // [{ type: 'edge'|'arc', key }]
  const [tool, setTool] = useState('line'); // 'line' | 'arc_pos' | 'arc_neg'
  const [activeDot, setActiveDot] = useState(null);
  const [dragState, setDragState] = useState(null); // { from, x, y, hoverKey }
  const [done, setDone] = useState(false);

  const svgRef = useRef(null);
  const movedDuringDragRef = useRef(false);

  useEffect(() => {
    setEdges([]);
    setArcs([]);
    setHistory([]);
    setTool('line');
    setActiveDot(null);
    setDragState(null);
    setDone(false);
  }, [question.id]);

  const normEdge = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

  const normArcKey = (arc) => {
    if (arc.from < arc.to) return `${arc.from}|${arc.to}|${arc.sweep}`;
    return `${arc.to}|${arc.from}|${arc.sweep ? 0 : 1}`;
  };

  const gcd = (a, b) => {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
      const t = x % y;
      x = y;
      y = t;
    }
    return x || 1;
  };

  const expandToUnitEdges = (edgePairs) => {
    const set = new Set();
    for (const [a, b] of edgePairs) {
      const [x1, y1] = a.split(',').map(Number);
      const [x2, y2] = b.split(',').map(Number);
      const dx = x2 - x1;
      const dy = y2 - y1;
      const steps = gcd(dx, dy);
      const sx = dx / steps;
      const sy = dy / steps;
      for (let i = 0; i < steps; i += 1) {
        const p1 = `${x1 + sx * i},${y1 + sy * i}`;
        const p2 = `${x1 + sx * (i + 1)},${y1 + sy * (i + 1)}`;
        set.add(normEdge(p1, p2));
      }
    }
    return set;
  };

  const targetUnitSet = expandToUnitEdges(targetEdges);
  const targetArcSet = new Set(targetArcs.map(normArcKey));

  const pad = 22;
  const step = cols >= 6 ? 32 : 36;
  const gridW = pad * 2 + step * (cols - 1);
  const gridH = pad * 2 + step * (rows - 1);

  const coord = (k) => {
    const [x, y] = k.split(',').map(Number);
    return [pad + x * step, pad + y * step];
  };

  const toggleConnection = (fromKey, toKey) => {
    if (!fromKey || !toKey || fromKey === toKey) return;
    sfx.tap();
    if (tool === 'line') {
      const id = normEdge(fromKey, toKey);
      setEdges((prev) => {
        if (prev.includes(id)) {
          setHistory((h) => h.filter((item) => !(item.type === 'edge' && item.key === id)));
          return prev.filter((e) => e !== id);
        }
        setHistory((h) => [...h, { type: 'edge', key: id }]);
        return [...prev, id];
      });
    } else {
      const newArc = { from: fromKey, to: toKey, sweep: tool === 'arc_pos' ? 1 : 0 };
      const k = normArcKey(newArc);
      setArcs((prev) => {
        const exists = prev.some((a) => normArcKey(a) === k);
        if (exists) {
          setHistory((h) => h.filter((item) => !(item.type === 'arc' && item.key === k)));
          return prev.filter((a) => normArcKey(a) !== k);
        }
        setHistory((h) => [...h, { type: 'arc', key: k }]);
        return [...prev, newArc];
      });
    }
  };

  const removeSingleEdge = (id) => {
    if (done) return;
    sfx.tap();
    setEdges((prev) => prev.filter((e) => e !== id));
    setHistory((h) => h.filter((item) => !(item.type === 'edge' && item.key === id)));
    setActiveDot(null);
  };

  const removeSingleArc = (arcObj) => {
    if (done) return;
    sfx.tap();
    const k = normArcKey(arcObj);
    setArcs((prev) => prev.filter((a) => normArcKey(a) !== k));
    setHistory((h) => h.filter((item) => !(item.type === 'arc' && item.key === k)));
    setActiveDot(null);
  };

  const getSvgCoords = (e) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * gridW;
    const y = ((e.clientY - rect.top) / rect.height) * gridH;
    return { x, y };
  };

  const findNearestDot = (pt, maxDist = step * 0.48) => {
    if (!pt) return null;
    const gx = Math.round((pt.x - pad) / step);
    const gy = Math.round((pt.y - pad) / step);
    if (gx < 0 || gx >= cols || gy < 0 || gy >= rows) return null;
    const cx = pad + gx * step;
    const cy = pad + gy * step;
    if (Math.hypot(pt.x - cx, pt.y - cy) <= maxDist) {
      return `${gx},${gy}`;
    }
    return null;
  };

  const handleSvgPointerDown = (e) => {
    if (done) return;
    const pt = getSvgCoords(e);
    const dotKey = findNearestDot(pt);
    if (!dotKey) {
      // 何もない場所をタップしたら選択解除（ペンを離す）
      if (activeDot) {
        sfx.tap();
        setActiveDot(null);
      }
      return;
    }
    e.preventDefault();
    svgRef.current?.setPointerCapture?.(e.pointerId);
    movedDuringDragRef.current = false;
    const [cx, cy] = coord(dotKey);
    setDragState({ from: dotKey, x: cx, y: cy, hoverKey: dotKey });
  };

  const handleSvgPointerMove = (e) => {
    if (!dragState || done) return;
    e.preventDefault();
    const pt = getSvgCoords(e);
    if (!pt) return;
    const [fx, fy] = coord(dragState.from);
    if (Math.hypot(pt.x - fx, pt.y - fy) > 10) {
      movedDuringDragRef.current = true;
    }
    const hoverKey = findNearestDot(pt);
    setDragState((prev) => (prev ? { ...prev, x: pt.x, y: pt.y, hoverKey } : null));
  };

  const handleSvgPointerUp = (e) => {
    if (!dragState || done) return;
    const pt = getSvgCoords(e);
    const endKey = findNearestDot(pt) || dragState.hoverKey;
    const startKey = dragState.from;
    const wasDrag = movedDuringDragRef.current;
    setDragState(null);

    if (wasDrag && endKey && endKey !== startKey) {
      // ドラッグで2点を結んだ場合：線を引いて自動でペンを離す（離れた点への移動が超スムーズ！）
      toggleConnection(startKey, endKey);
      setActiveDot(null);
      return;
    }

    // タップ操作の場合：1点目選択 → 2点目タップで線を引いて自動でペンを離す！
    if (!activeDot) {
      sfx.tap();
      setActiveDot(startKey);
    } else if (activeDot === startKey) {
      sfx.tap();
      setActiveDot(null);
    } else {
      toggleConnection(activeDot, startKey);
      setActiveDot(null);
    }
  };

  const checkAnswer = () => {
    const userUnitSet = expandToUnitEdges(edges.map((e) => e.split('|')));
    const edgesMatch =
      targetUnitSet.size === userUnitSet.size && [...targetUnitSet].every((e) => userUnitSet.has(e));
    const userArcSet = new Set(arcs.map(normArcKey));
    const arcsMatch =
      targetArcSet.size === userArcSet.size && [...targetArcSet].every((a) => userArcSet.has(a));
    if (edgesMatch && arcsMatch) {
      setDone(true);
      setActiveDot(null);
      onComplete(true);
    } else {
      onComplete(false);
    }
  };

  const arcPathFromCoords = (x1, y1, x2, y2, sweep) => {
    const r = Math.hypot(x2 - x1, y2 - y1) / 2;
    return `M ${x1} ${y1} A ${r} ${r} 0 0 ${sweep} ${x2} ${y2}`;
  };

  const renderGrid = (edgeList, arcList, interactive) => {
    const arcPath = (a) => {
      const [x1, y1] = coord(a.from);
      const [x2, y2] = coord(a.to);
      return arcPathFromCoords(x1, y1, x2, y2, a.sweep);
    };

    // ドラッグ中のプレビュー座標（近くの点にピタッと吸着！）
    let previewEl = null;
    if (interactive && dragState && movedDuringDragRef.current) {
      const [x1, y1] = coord(dragState.from);
      const [x2, y2] =
        dragState.hoverKey && dragState.hoverKey !== dragState.from
          ? coord(dragState.hoverKey)
          : [dragState.x, dragState.y];
      if (tool === 'line') {
        previewEl = (
          <line
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#FF8A3D"
            strokeWidth="4"
            strokeDasharray="6 4"
            strokeLinecap="round"
            pointerEvents="none"
          />
        );
      } else {
        previewEl = (
          <path
            d={arcPathFromCoords(x1, y1, x2, y2, tool === 'arc_pos' ? 1 : 0)}
            fill="none"
            stroke="#FF8A3D"
            strokeWidth="4"
            strokeDasharray="6 4"
            strokeLinecap="round"
            pointerEvents="none"
          />
        );
      }
    }

    return (
      <svg
        ref={interactive ? svgRef : undefined}
        viewBox={`0 0 ${gridW} ${gridH}`}
        className={`dotgrid-svg ${cols >= 6 ? 'rect-6x8' : ''} ${interactive ? 'interactive' : 'model'}`}
        style={interactive ? { touchAction: 'none' } : undefined}
        onPointerDown={interactive ? handleSvgPointerDown : undefined}
        onPointerMove={interactive ? handleSvgPointerMove : undefined}
        onPointerUp={interactive ? handleSvgPointerUp : undefined}
        onPointerCancel={interactive ? () => setDragState(null) : undefined}
      >
        {edgeList.map((e, i) => {
          const [a, b] = Array.isArray(e) ? e : e.split('|');
          const [x1, y1] = coord(a);
          const [x2, y2] = coord(b);
          const edgeId = Array.isArray(e) ? normEdge(a, b) : e;
          return (
            <g key={`e-${i}`}>
              {interactive && !done && (
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="transparent"
                  strokeWidth="16"
                  style={{ cursor: 'pointer' }}
                  onPointerDown={(ev) => {
                    // 端点（点の上）でなければ、線タップでその1本だけ消せる！
                    const pt = getSvgCoords(ev);
                    if (!findNearestDot(pt, step * 0.34)) {
                      ev.stopPropagation();
                      removeSingleEdge(edgeId);
                    }
                  }}
                />
              )}
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={interactive ? '#FF6B6B' : '#2187C4'}
                strokeWidth="4.2"
                strokeLinecap="round"
                pointerEvents="none"
              />
            </g>
          );
        })}
        {arcList.map((a, i) => (
          <g key={`a-${i}`}>
            {interactive && !done && (
              <path
                d={arcPath(a)}
                fill="none"
                stroke="transparent"
                strokeWidth="16"
                style={{ cursor: 'pointer' }}
                onPointerDown={(ev) => {
                  const pt = getSvgCoords(ev);
                  if (!findNearestDot(pt, step * 0.34)) {
                    ev.stopPropagation();
                    removeSingleArc(a);
                  }
                }}
              />
            )}
            <path
              d={arcPath(a)}
              fill="none"
              stroke={interactive ? '#FF6B6B' : '#2187C4'}
              strokeWidth="4.2"
              strokeLinecap="round"
              pointerEvents="none"
            />
          </g>
        ))}

        {previewEl}

        {Array.from({ length: rows }).map((_, y) =>
          Array.from({ length: cols }).map((__, x) => {
            const key = `${x},${y}`;
            const [cx, cy] = coord(key);
            const isSel = interactive && (activeDot === key || dragState?.from === key);
            const isHover = interactive && dragState?.hoverKey === key && dragState?.from !== key;
            return (
              <g key={key} style={{ cursor: interactive ? 'pointer' : 'default' }}>
                {interactive && <circle cx={cx} cy={cy} r="14" fill="transparent" />}
                {isSel && (
                  <circle cx={cx} cy={cy} r="11" fill="rgba(255, 184, 48, 0.32)" pointerEvents="none" />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSel || isHover ? 7.2 : 4.2}
                  fill={isSel ? '#FFB830' : isHover ? '#38BDF8' : '#2D3142'}
                  stroke={isSel ? '#E04338' : isHover ? '#0284C7' : 'none'}
                  strokeWidth="2.4"
                  pointerEvents="none"
                />
              </g>
            );
          })
        )}
      </svg>
    );
  };

  const handleUndo = () => {
    sfx.tap();
    setActiveDot(null);
    if (!history.length) return;
    const last = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    if (last.type === 'edge') {
      setEdges((e) => e.filter((id) => id !== last.key));
    } else {
      setArcs((a) => a.filter((arc) => normArcKey(arc) !== last.key));
    }
  };

  return (
    <div className="dotgrid-stage">
      {hasArcs && (
        <div className="dotgrid-tool-bar" role="group" aria-label="せんの しゅるい">
          <button
            type="button"
            className={`pill-btn ${tool === 'line' ? 'active' : ''}`}
            onClick={() => { sfx.tap(); setTool('line'); setActiveDot(null); }}
          >
            ／ まっすぐ
          </button>
          <button
            type="button"
            className={`pill-btn ${tool === 'arc_pos' ? 'active' : ''}`}
            onClick={() => { sfx.tap(); setTool('arc_pos'); setActiveDot(null); }}
          >
            ⌒ カーブ（みぎふくらみ）
          </button>
          <button
            type="button"
            className={`pill-btn ${tool === 'arc_neg' ? 'active' : ''}`}
            onClick={() => { sfx.tap(); setTool('arc_neg'); setActiveDot(null); }}
          >
            ⌣ カーブ（ぎゃくむき）
          </button>
        </div>
      )}

      <div className="dotgrid-tip-pill">
        {activeDot
          ? 'つぎの てんを タッチして つなごう！（おなじ てんで キャンセル）'
          : 'てんと てんを タッチ または なぞって つなぐよ（ひいた せんを タッチすると 1ぽん けせるよ）'}
      </div>

      <div className="dotgrid-pair">
        <div className="dotgrid-panel">
          <div className="dotgrid-label">おてほん（{cols}×{rows}）</div>
          {renderGrid(targetEdges, targetArcs, false)}
        </div>
        <div className="dotgrid-panel">
          <div className="dotgrid-label">じぶんで かこう！</div>
          {renderGrid(edges, arcs, true)}
        </div>
      </div>

      {!done && (
        <div className="writing-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => { sfx.tap(); setEdges([]); setArcs([]); setHistory([]); setActiveDot(null); }}
          >
            ぜんぶ けす
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={handleUndo}
            disabled={!history.length}
          >
            1ぽん もどす
          </button>
          {activeDot && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => { sfx.tap(); setActiveDot(null); }}
            >
              ペンを はなす
            </button>
          )}
          <button type="button" className="btn-primary" onClick={checkAnswer}>
            できたよ！こたえあわせ
          </button>
        </div>
      )}
    </div>
  );
}
