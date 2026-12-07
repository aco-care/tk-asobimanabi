import React, { useEffect, useRef, useState } from 'react';
import { sfx } from '../utils/speech';

/**
 * 書く練習プロトタイプ
 * 1) TraceWritingBoard: カタカナ濁音・半濁音（p.3〜9）・助詞「は・へ・を」（p.13）
 *    「なぞってみよう」⇔「じぶんで かいてみよう！」の2ステップ＋書き順アニメガイド！
 * 2) DotGridBoard: 小学校入試 点図形（p.31）のマグネットスナップ描画！
 */

export function TraceWritingBoard({ question, onComplete }) {
  const canvasRef = useRef(null);
  const [practiceStep, setPracticeStep] = useState('trace'); // 'trace' | 'free'
  const [strokePoints, setStrokePoints] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [animPhase, setAnimPhase] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [done, setDone] = useState(false);

  const strokes = question.strokes || [];

  // 問題が変わったらリセット
  useEffect(() => {
    setPracticeStep('trace');
    setStrokePoints([]);
    setFeedback('');
    setDone(false);
  }, [question.id]);

  // 書き順お手本ドットアニメーション
  useEffect(() => {
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const elapsed = ((now - start) / 1000) % (Math.max(1, strokes.length) * 1.4);
      setAnimPhase(elapsed / 1.4);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [strokes.length]);

  // Canvas 描画
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const size = 280;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    // やさしい原稿用紙マス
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

    // うすいお手本文字（なぞりステップはくっきり、じぶんステップはうっすら）
    ctx.save();
    ctx.font = '800 186px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = practiceStep === 'trace' ? 'rgba(75, 182, 240, 0.22)' : 'rgba(203, 213, 225, 0.24)';
    ctx.fillText(question.targetChar || '', size / 2, size / 2 + 6);
    ctx.restore();

    // 書き順ガイド線＆番号（なぞりステップ時）
    if (practiceStep === 'trace') {
      strokes.forEach((pts, idx) => {
        if (pts.length < 2) return;
        ctx.save();
        ctx.strokeStyle = 'rgba(75, 182, 240, 0.55)';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        pts.forEach(([x, y], pi) => {
          const px = (x / 100) * size;
          const py = (y / 100) * size;
          if (pi === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
        ctx.setLineDash([]);

        // 書き順番号バッジ ① ② ③
        const [sx, sy] = pts[0];
        ctx.fillStyle = '#FF8A3D';
        ctx.beginPath();
        ctx.arc((sx / 100) * size, (sy / 100) * size, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(idx + 1), (sx / 100) * size, (sy / 100) * size + 0.5);
        ctx.restore();
      });

      // アニメーションするお手本えんぴつガイド
      const sIdx = Math.floor(animPhase) % Math.max(1, strokes.length);
      const localT = animPhase - Math.floor(animPhase);
      const curStroke = strokes[sIdx];
      if (curStroke && curStroke.length >= 2) {
        const segFloat = localT * (curStroke.length - 1);
        const segI = Math.min(curStroke.length - 2, Math.floor(segFloat));
        const frac = segFloat - segI;
        const gx = curStroke[segI][0] + (curStroke[segI + 1][0] - curStroke[segI][0]) * frac;
        const gy = curStroke[segI][1] + (curStroke[segI + 1][1] - curStroke[segI][1]) * frac;
        ctx.save();
        ctx.fillStyle = '#FF5A4E';
        ctx.beginPath();
        ctx.arc((gx / 100) * size, (gy / 100) * size, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      }
    }

    // 子どもが描いたクレヨン風の太い線
    ctx.save();
    ctx.strokeStyle = '#2D3142';
    ctx.lineWidth = 14;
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
  }, [strokePoints, practiceStep, animPhase, question, strokes]);

  const getLocalPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = 280 / rect.width;
    const scaleY = 280 / rect.height;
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
    const allPts = strokePoints.flat();
    if (allPts.length < 12) {
      sfx.tryAgain();
      setFeedback('もじを ゆっくり なぞって かいてみよう！');
      return;
    }

    // お手本ストローク上のサンプル点との距離をチェック（5歳児にやさしい判定）
    const samples = [];
    for (const s of strokes) {
      for (let i = 0; i < s.length - 1; i++) {
        for (let k = 0; k <= 4; k++) {
          const t = k / 4;
          samples.push([
            ((s[i][0] + (s[i + 1][0] - s[i][0]) * t) / 100) * 280,
            ((s[i][1] + (s[i + 1][1] - s[i][1]) * t) / 100) * 280,
          ]);
        }
      }
    }

    let covered = 0;
    for (const [sx, sy] of samples) {
      const hit = allPts.some(([px, py]) => Math.hypot(px - sx, py - sy) < 40);
      if (hit) covered++;
    }
    const ratio = samples.length ? covered / samples.length : 1;

    if (ratio >= 0.52) {
      if (practiceStep === 'trace') {
        sfx.stamp();
        setFeedback('とっても じょうず！つぎは「じぶんで かいてみよう！」に チャレンジ！');
        setPracticeStep('free');
        setStrokePoints([]);
      } else {
        setDone(true);
        onComplete(true);
      }
    } else {
      sfx.tryAgain();
      setFeedback('おしい！もうすこし せんを ぜんぶ つなげて かいてみよう！');
    }
  };

  return (
    <div className="writing-stage">
      <div className="writing-step-tabs">
        <button
          type="button"
          className={`pill-btn ${practiceStep === 'trace' ? 'active' : ''}`}
          onClick={() => { sfx.tap(); setPracticeStep('trace'); setStrokePoints([]); }}
        >
          ① なぞって れんしゅう
        </button>
        <button
          type="button"
          className={`pill-btn ${practiceStep === 'free' ? 'active' : ''}`}
          onClick={() => { sfx.tap(); setPracticeStep('free'); setStrokePoints([]); }}
        >
          ② じぶんで かいてみよう！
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
          {practiceStep === 'trace' ? '✨ なぞれたよ！つぎへ' : '💮 かけたよ！こたえあわせ'}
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
    setActiveDot(key); // 続けて描きやすく！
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
