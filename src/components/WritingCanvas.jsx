import React, { useEffect, useRef, useState } from 'react';
import { sfx } from '../utils/speech';

/**
 * 書く練習コンポーネント（ズレゼロの点線お手本＋動く赤い点＋鏡文字チェック付き厳密採点）
 * 1) TraceWritingBoard: カタカナ濁音・半濁音（p.3〜9）・助詞「は」（p.13）
 * 2) DotGridBoard: 小学校入試 点図形（p.31）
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

/** 2本のストローク間の双方向平均距離（順方向重視） */
function strokeError(userPts, modelPts) {
  const u = resamplePolyline(userPts, 16);
  const m = resamplePolyline(modelPts, 16);
  // 順番対応の平均距離（向きも含めてチェック！）
  let orderedDist = 0;
  for (let i = 0; i < u.length; i++) {
    orderedDist += Math.hypot(u[i][0] - m[i][0], u[i][1] - m[i][1]);
  }
  orderedDist /= u.length;

  // 双方向最近傍距離（形の重なりチェック）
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

  // 重心位置のズレも加味（鏡文字・左右ズレを確実に検出）
  const avgU = u.reduce((a, p) => [a[0] + p[0], a[1] + p[1]], [0, 0]).map((v) => v / u.length);
  const avgM = m.reduce((a, p) => [a[0] + p[0], a[1] + p[1]], [0, 0]).map((v) => v / m.length);
  const centroidDist = Math.hypot(avgU[0] - avgM[0], avgU[1] - avgM[1]);

  return {
    combined: uToM * 0.4 + mToU * 0.4 + centroidDist * 0.2,
    orderedDist,
    uToM,
    mToU,
  };
}

/** モデル画群とユーザー画群の最適1対1マッチング誤差を計算 */
function totalTemplateError(userStrokes, modelStrokes) {
  const used = new Set();
  let sumErr = 0;
  let maxStrokeErr = 0;

  for (const m of modelStrokes) {
    let bestErr = Infinity;
    let bestIdx = -1;
    for (let i = 0; i < userStrokes.length; i++) {
      if (used.has(i)) continue;
      const res = strokeError(userStrokes[i], m);
      // 向きが大きく逆すぎる場合（例：横線を逆向きに引く等）に軽いペナルティ
      const score = res.combined + Math.max(0, res.orderedDist - 42) * 0.25;
      if (score < bestErr) {
        bestErr = score;
        bestIdx = i;
      }
    }
    if (bestIdx >= 0) {
      used.add(bestIdx);
      sumErr += bestErr;
      maxStrokeErr = Math.max(maxStrokeErr, bestErr);
    } else {
      sumErr += 120;
      maxStrokeErr = 120;
    }
  }

  // 余分な落書き・はみ出しペナルティ（全ユーザー点がモデルのどれかに近いか）
  const allModelPts = modelStrokes.flatMap((m) => resamplePolyline(m, 14));
  const allUserPts = userStrokes.flatMap((u) => resamplePolyline(u, 14));
  let onTrack = 0;
  for (const [ux, uy] of allUserPts) {
    const near = allModelPts.some(([mx, my]) => Math.hypot(ux - mx, uy - my) <= 28);
    if (near) onTrack++;
  }
  const precision = allUserPts.length ? onTrack / allUserPts.length : 0;

  return {
    avgErr: sumErr / Math.max(1, modelStrokes.length),
    maxStrokeErr,
    precision,
  };
}

export function TraceWritingBoard({ question, onComplete }) {
  const canvasRef = useRef(null);
  const [practiceStep, setPracticeStep] = useState('trace'); // 'trace' | 'free'
  const [strokePoints, setStrokePoints] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [animPhase, setAnimPhase] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [done, setDone] = useState(false);

  const strokes = question.strokes || [];

  useEffect(() => {
    setPracticeStep('trace');
    setStrokePoints([]);
    setFeedback('');
    setDone(false);
  }, [question.id]);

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

    // フォント描画は使わず、お手本ストロークそのものを「点（ドット列）」で描画→ズレ0px！
    const canvasStrokes = strokes.map(toCanvasPts);

    canvasStrokes.forEach((pts, idx) => {
      const len = polylineLength(pts);
      const dotCount = Math.max(3, Math.round(len / 13));
      const dots = resamplePolyline(pts, dotCount);

      // 薄い見本ドット
      ctx.save();
      ctx.fillStyle =
        practiceStep === 'trace'
          ? 'rgba(56, 163, 223, 0.42)'
          : 'rgba(148, 163, 184, 0.22)';
      const dotR = practiceStep === 'trace' ? 5.2 : 3.2;
      dots.forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.arc(dx, dy, dotR, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // 書き順番号バッジ ① ② ③（なぞりステップ時）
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

    // 動く赤いガイド点（なぞりステップ時・正確に同じドット軌道上を移動！）
    if (practiceStep === 'trace' && canvasStrokes.length > 0) {
      const sIdx = Math.floor(animPhase) % canvasStrokes.length;
      const localT = animPhase - Math.floor(animPhase);
      const dense = resamplePolyline(canvasStrokes[sIdx], 40);
      const posIdx = Math.min(dense.length - 1, Math.floor(localT * dense.length));
      const [gx, gy] = dense[posIdx];

      ctx.save();
      // 外側のやわらかい赤リング
      ctx.fillStyle = 'rgba(255, 90, 78, 0.25)';
      ctx.beginPath();
      ctx.arc(gx, gy, 14, 0, Math.PI * 2);
      ctx.fill();
      // 中心のくっきり赤い点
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
    e.preventDefault();
    canvasRef.current.setPointerCapture?.(e.pointerId);
    const pos = getLocalPos(e);
    setIsDrawing(true);
    setStrokePoints((prev) => [...prev, [pos]]);
  };

  const handleMove = (e) => {
    if (!isDrawing) return;
    const pos = getLocalPos(e);
    setStrokePoints((prev) => {
      if (!prev.length) return [[pos]];
      const copy = [...prev];
      copy[copy.length - 1] = [...copy[copy.length - 1], pos];
      return copy;
    });
  };

  const handleUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    sfx.pop();
  };

  const handleClear = () => {
    sfx.tap();
    setStrokePoints([]);
    setFeedback('');
  };

  const evaluateDrawing = () => {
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

    if (validUser.length > modelStrokes.length + 2) {
      sfx.tryAgain();
      setFeedback('せんが すこし おおいみたい！けしゴムで けして きれいに かいてみよう！');
      return;
    }

    // 通常のモデルと左右反転（鏡文字）モデルの両方で評価！
    const realScore = totalTemplateError(validUser, modelStrokes);
    const mirroredModel = modelStrokes.map((s) => s.map(([x, y]) => [CANVAS_SIZE - x, y]));
    const mirrorScore = totalTemplateError(validUser, mirroredModel);

    // 鏡文字チェック（左右反転モデルの方が圧倒的に近い場合は即NG＋わかりやすく指摘！）
    if (mirrorScore.avgErr + 8 < realScore.avgErr) {
      sfx.tryAgain();
      setFeedback(
        'あっ！ひだりと みぎが はんたい（かがみもじ）に なっているよ！あかい てんの ばしょを みて かいてみよう！'
      );
      return;
    }

    const maxAvgErr = practiceStep === 'trace' ? 24 : 30;
    const maxSingleErr = practiceStep === 'trace' ? 35 : 44;
    const minPrecision = practiceStep === 'trace' ? 0.76 : 0.66;

    const passed =
      realScore.avgErr <= maxAvgErr &&
      realScore.maxStrokeErr <= maxSingleErr &&
      realScore.precision >= minPrecision;

    if (passed) {
      if (practiceStep === 'trace') {
        sfx.stamp();
        setFeedback('とっても じょうず！つぎは「② じぶんで かいてみよう！」に チャレンジ！');
        setPracticeStep('free');
        setStrokePoints([]);
      } else {
        setDone(true);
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
          onClick={() => { sfx.tap(); setPracticeStep('trace'); setStrokePoints([]); setFeedback(''); }}
        >
          ① てんを なぞろう
        </button>
        <button
          type="button"
          className={`pill-btn ${practiceStep === 'free' ? 'active' : ''}`}
          onClick={() => { sfx.tap(); setPracticeStep('free'); setStrokePoints([]); setFeedback(''); }}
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
          aria-label={`${question.targetChar} を かく キャンバス`}
        />
      </div>

      {feedback && <div className="writing-feedback">{feedback}</div>}

      <div className="writing-actions">
        <button type="button" className="btn-secondary" onClick={handleClear} disabled={done}>
          🧽 けしゴム
        </button>
        <button type="button" className="btn-primary" onClick={evaluateDrawing} disabled={done}>
          {practiceStep === 'trace' ? '✨ なぞれたよ！採点する' : '💮 かけたよ！こたえあわせ'}
        </button>
      </div>
    </div>
  );
}

/** 2) 点図形ボード（p.31準拠：左のお手本を見て右のドットをむすぶ） */
export function DotGridBoard({ question, onComplete }) {
  const n = question.gridSize || 5;
  const targetEdges = question.targetEdges || [];
  const [edges, setEdges] = useState([]);
  const [activeDot, setActiveDot] = useState(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setEdges([]);
    setActiveDot(null);
    setDone(false);
  }, [question.id]);

  const normEdge = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
  const targetSet = new Set(targetEdges.map(([a, b]) => normEdge(a, b)));

  const handleDotClick = (key) => {
    if (done) return;
    sfx.tap();
    if (!activeDot) {
      setActiveDot(key);
      return;
    }
    if (activeDot === key) {
      setActiveDot(null);
      return;
    }
    const id = normEdge(activeDot, key);
    setEdges((prev) => (prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]));
    setActiveDot(key);
  };

  const checkAnswer = () => {
    const userSet = new Set(edges);
    const allMatch =
      targetSet.size === userSet.size && [...targetSet].every((e) => userSet.has(e));
    if (allMatch) {
      setDone(true);
      onComplete(true);
    } else {
      onComplete(false);
    }
  };

  const renderGrid = (edgeList, interactive) => {
    const pad = 22;
    const step = 36;
    const dim = pad * 2 + step * (n - 1);
    const coord = (k) => {
      const [x, y] = k.split(',').map(Number);
      return [pad + x * step, pad + y * step];
    };

    return (
      <svg viewBox={`0 0 ${dim} ${dim}`} className={`dotgrid-svg ${interactive ? 'interactive' : 'model'}`}>
        {edgeList.map((e, i) => {
          const [a, b] = Array.isArray(e) ? e : e.split('|');
          const [x1, y1] = coord(a);
          const [x2, y2] = coord(b);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={interactive ? '#FF6B6B' : '#2187C4'}
              strokeWidth="5"
              strokeLinecap="round"
            />
          );
        })}
        {Array.from({ length: n }).map((_, y) =>
          Array.from({ length: n }).map((__, x) => {
            const key = `${x},${y}`;
            const [cx, cy] = coord(key);
            const isSel = interactive && activeDot === key;
            return (
              <g key={key} onClick={interactive ? () => handleDotClick(key) : undefined} style={{ cursor: interactive ? 'pointer' : 'default' }}>
                {interactive && <circle cx={cx} cy={cy} r="15" fill="transparent" />}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSel ? 8 : 5}
                  fill={isSel ? '#FFB830' : '#2D3142'}
                  stroke={isSel ? '#E04338' : 'none'}
                  strokeWidth="2.5"
                />
              </g>
            );
          })
        )}
      </svg>
    );
  };

  return (
    <div className="dotgrid-stage">
      <div className="dotgrid-pair">
        <div className="dotgrid-panel">
          <div className="dotgrid-label">👀 おてほん</div>
          {renderGrid(targetEdges, false)}
        </div>
        <div className="dotgrid-panel">
          <div className="dotgrid-label">✏️ てんを タッチして つなごう！</div>
          {renderGrid(edges, true)}
        </div>
      </div>
      <div className="writing-actions">
        <button type="button" className="btn-secondary" onClick={() => { sfx.tap(); setEdges([]); setActiveDot(null); }} disabled={done}>
          🧽 ぜんぶ けす
        </button>
        <button type="button" className="btn-secondary" onClick={() => { sfx.tap(); setEdges((e) => e.slice(0, -1)); setActiveDot(null); }} disabled={done || !edges.length}>
          ↩️ 1ぽん もどす
        </button>
        <button type="button" className="btn-primary" onClick={checkAnswer} disabled={done}>
          💮 できたよ！こたえあわせ
        </button>
      </div>
    </div>
  );
}
