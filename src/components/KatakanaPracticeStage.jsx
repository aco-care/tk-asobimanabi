import React, { useEffect, useMemo, useRef, useState } from 'react';
import katakanaData from '../data/katakana-all.json';
import Mascot from './Mascot';
import Icon5yo from './Icon5yo';
import PhraseText from './PhraseText';
import {
  drawStrokeGuideCanvas,
  evaluateGuidedStroke,
  evaluateKatakanaDrawing,
  getExpectedStrokesForCanvas,
} from '../utils/katakanaGrader';
import { sfx, speak, stopSpeaking } from '../utils/speech';

const MASTERY_KEY = 'tk_asobimanabi_katakana_mastered_v1';

/**
 * p.3〜p.10 カタカナ全90項目（濁音・半濁音・小書き・長音30字＋拗音36音＋単語24語）専用ステージ
 *
 * 【ハイブリッド KanjiVG 筆順・手書き判定エンジン搭載】
 * - ① なぞる（および単語なぞり）：
 *   1画ごとに「番号つき赤い丸＋向き矢印」を表示し、指を離した瞬間にリアルタイムで
 *   筆順・向き・長さ・形（離散フレシェ距離）を判定！正解画はきれいに確定し、
 *   間違い画だけを消して「むきが ぎゃくだよ」「かきじゅんが ちがうよ」等と具体的に案内。
 * - ② じぶんで かく：
 *   お手本なしで自由筆記。位置・サイズを5歳児向けに優しく正規化した上で、
 *   画数・筆順・向き・形・各画の相対位置バランスを総合判定し、間違い画を赤矢印で表示。
 * - かきじゅんアニメ：
 *   KanjiVG 公式筆順に沿って1画ずつ動くお手本アニメーションをいつでも再生可能！
 */
export default function KatakanaPracticeStage({ onGoHome, onRecordMastery, onSwitchToDotGrid }) {
  const [pageIdx, setPageIdx] = useState(0);
  const [itemIdx, setItemIdx] = useState(0);
  const [wordGroupIdx, setWordGroupIdx] = useState(0);
  const [step, setStep] = useState(1); // 1: なぞる (1画リアルタイム筆順ガイド), 2: じぶんで かく
  const [guidedDoneCount, setGuidedDoneCount] = useState(0);
  const [freehandStrokeCount, setFreehandStrokeCount] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [isDemoPlaying, setIsDemoPlaying] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'ok'|'warn'|'info', text: string }
  const [activeBeat, setActiveBeat] = useState(-1);
  const [masteredIds, setMasteredIds] = useState(() => {
    try {
      const raw = localStorage.getItem(MASTERY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const canvasRef = useRef(null);
  const guideCanvasRef = useRef(null);
  const drawingRef = useRef(false);
  const strokesRef = useRef([]);
  const currentStrokeRef = useRef([]);
  const errorIndicesRef = useRef([]);
  const demoRafRef = useRef(null);

  const page = katakanaData.pages[pageIdx];
  const isWordsPage = page.kind === 'words';
  const currentGroup = isWordsPage ? page.groups[wordGroupIdx] : null;
  const currentItems = isWordsPage ? currentGroup.words : page.items;
  const item = currentItems[itemIdx] || currentItems[0];

  const canvasW = isWordsPage ? 520 : page.kind === 'digraph' ? 420 : 300;
  const canvasH = isWordsPage ? 190 : 280;
  const isGuidedMode = step === 1 || isWordsPage;

  const expectedStrokes = useMemo(
    () => getExpectedStrokesForCanvas({ width: canvasW, height: canvasH, kind: page.kind, item }),
    [canvasW, canvasH, page.kind, item]
  );

  useEffect(() => {
    try {
      localStorage.setItem(MASTERY_KEY, JSON.stringify(masteredIds));
    } catch {
      // ignore
    }
  }, [masteredIds]);

  useEffect(() => {
    setItemIdx(0);
    setWordGroupIdx(0);
  }, [pageIdx]);

  const stopDemo = () => {
    if (demoRafRef.current) {
      cancelAnimationFrame(demoRafRef.current);
      demoRafRef.current = null;
    }
    setIsDemoPlaying(false);
  };

  const redrawInkCanvas = (strokesList = strokesRef.current, strokeColor = null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = isWordsPage ? 9 : 14;
    ctx.strokeStyle = strokeColor || (isGuidedMode ? '#1E293B' : '#E05A2B');
    for (const st of strokesList) {
      if (!st || st.length === 0) continue;
      ctx.beginPath();
      ctx.moveTo(st[0][0], st[0][1]);
      if (st.length === 1) {
        ctx.lineTo(st[0][0] + 0.5, st[0][1] + 0.5);
      } else {
        for (let i = 1; i < st.length; i++) {
          ctx.lineTo(st[i][0], st[i][1]);
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  };

  const redrawGuide = (opts = {}) => {
    const gCanvas = guideCanvasRef.current;
    if (!gCanvas) return;
    const gCtx = gCanvas.getContext('2d');
    drawStrokeGuideCanvas(gCtx, {
      width: canvasW,
      height: canvasH,
      kind: page.kind,
      item,
      step,
      completedCount: opts.completedCount ?? guidedDoneCount,
      highlightErrorIndices: opts.errorIndices ?? errorIndicesRef.current,
      demoStrokeIndex: opts.demoStrokeIndex ?? -1,
      demoProgress: opts.demoProgress ?? 1,
    });
  };

  const playStrokeOrderDemo = () => {
    stopDemo();
    if (!expectedStrokes.length) return;
    sfx.tap();
    setIsDemoPlaying(true);

    const perStrokeMs = isWordsPage ? 420 : 620;
    const pauseMs = 150;
    const totalStrokes = expectedStrokes.length;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const slotMs = perStrokeMs + pauseMs;
      const sIdx = Math.floor(elapsed / slotMs);
      if (sIdx >= totalStrokes) {
        demoRafRef.current = null;
        setIsDemoPlaying(false);
        redrawGuide({ demoStrokeIndex: -1 });
        return;
      }
      const localT = (elapsed - sIdx * slotMs) / perStrokeMs;
      const progress = Math.max(0, Math.min(1, localT));
      redrawGuide({ demoStrokeIndex: sIdx, demoProgress: progress });
      demoRafRef.current = requestAnimationFrame(tick);
    };

    demoRafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    stopDemo();
    setStep(1);
    setGuidedDoneCount(0);
    setFreehandStrokeCount(0);
    setIsDone(false);
    setFeedback(null);
    strokesRef.current = [];
    currentStrokeRef.current = [];
    errorIndicesRef.current = [];
    setActiveBeat(-1);
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx && canvasRef.current) {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    const t = setTimeout(() => {
      if (item?.speech) speak(item.speech);
    }, 180);
    return () => {
      clearTimeout(t);
      stopDemo();
      stopSpeaking();
    };
  }, [item?.id, pageIdx, wordGroupIdx]);

  useEffect(() => {
    redrawGuide({ completedCount: guidedDoneCount, errorIndices: errorIndicesRef.current });
  }, [item?.id, pageIdx, wordGroupIdx, step, guidedDoneCount, canvasW, canvasH]);

  const clearBoard = (silent = false) => {
    if (!silent) sfx.tap();
    stopDemo();
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx && canvasRef.current) {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    strokesRef.current = [];
    currentStrokeRef.current = [];
    errorIndicesRef.current = [];
    setGuidedDoneCount(0);
    setFreehandStrokeCount(0);
    setIsDone(false);
    setFeedback(null);
    redrawGuide({ completedCount: 0, errorIndices: [] });
  };

  const handleUndo = () => {
    if (strokesRef.current.length === 0) return;
    sfx.tap();
    strokesRef.current = strokesRef.current.slice(0, -1);
    errorIndicesRef.current = [];
    setFeedback(null);
    setIsDone(false);
    if (isGuidedMode) {
      const nextCount = strokesRef.current.length;
      setGuidedDoneCount(nextCount);
      redrawInkCanvas(strokesRef.current);
      redrawGuide({ completedCount: nextCount, errorIndices: [] });
    } else {
      setFreehandStrokeCount(strokesRef.current.length);
      redrawInkCanvas(strokesRef.current);
      redrawGuide({ errorIndices: [] });
    }
  };

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const markItemMastered = () => {
    setIsDone(true);
    if (!masteredIds.includes(item.id)) {
      setMasteredIds((prev) => [...prev, item.id]);
      onRecordMastery?.(item.id);
    }
  };

  const onDown = (e) => {
    if (isDone || isDemoPlaying) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture?.(e.pointerId);
    const ctx = canvas.getContext('2d');
    const p = getPos(e);
    drawingRef.current = true;
    currentStrokeRef.current = [[p.x, p.y]];
    if (feedback?.type === 'warn') {
      setFeedback(null);
      errorIndicesRef.current = [];
      redrawGuide({ completedCount: guidedDoneCount, errorIndices: [] });
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isGuidedMode ? '#1E293B' : '#E05A2B';
    ctx.lineWidth = isWordsPage ? 9 : 14;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + 0.5, p.y + 0.5);
    ctx.stroke();
  };

  const onMove = (e) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const p = getPos(e);
    const cur = currentStrokeRef.current;
    const last = cur[cur.length - 1];
    if (!last || Math.hypot(p.x - last[0], p.y - last[1]) >= 2) {
      cur.push([p.x, p.y]);
    }
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const onUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const cur = currentStrokeRef.current;
    currentStrokeRef.current = [];
    if (cur.length < 1) return;
    if (cur.length === 1) cur.push([cur[0][0] + 1, cur[0][1] + 1]);

    // === モードA：ステップ1「なぞる」＆単語なぞり（1画ずつリアルタイム筆順・向き・形判定！） ===
    if (isGuidedMode) {
      const check = evaluateGuidedStroke({
        userPts: cur,
        expectedStrokes,
        strokeIndex: guidedDoneCount,
      });

      if (!check.ok) {
        // 間違えた1画だけを消去して、これまでの正解画はそのまま維持！
        sfx.tryAgain();
        redrawInkCanvas(strokesRef.current);
        setFeedback({ type: 'warn', text: check.message });
        speak(check.message);
        return;
      }

      // 正解画を確定して次の画へ！
      const nextStrokes = [...strokesRef.current, cur];
      strokesRef.current = nextStrokes;
      const nextCount = nextStrokes.length;
      setGuidedDoneCount(nextCount);
      redrawInkCanvas(nextStrokes);
      redrawGuide({ completedCount: nextCount, errorIndices: [] });

      if (nextCount < expectedStrokes.length) {
        sfx.pop();
        setFeedback({
          type: 'info',
          text: `いいね！つぎは ${nextCount + 1}ばんの せんを なぞろう！`,
        });
      } else {
        // 全画クリア！
        sfx.correct();
        if (!isWordsPage) {
          const msg = `${item.text}、かきじゅん ばっちり！こんどは おてほんを みながら じぶんで かいてみよう！`;
          setFeedback({ type: 'ok', text: 'なぞり クリア！つぎは ② じぶんで かいてみよう！' });
          speak(msg);
          setTimeout(() => {
            setStep(2);
            strokesRef.current = [];
            currentStrokeRef.current = [];
            errorIndicesRef.current = [];
            setGuidedDoneCount(0);
            setFreehandStrokeCount(0);
            redrawInkCanvas([]);
            redrawGuide({ completedCount: 0, errorIndices: [] });
          }, 950);
        } else {
          markItemMastered();
          setFeedback({ type: 'ok', text: 'はなまる！かきじゅんも かたちも ばっちりだね！' });
          speak(`はなまる！「${item.word}」とっても ていねいに かけたね！`);
        }
      }
      return;
    }

    // === モードB：ステップ2「じぶんで かく」（自由筆記：全画書き終えてチェック） ===
    strokesRef.current = [...strokesRef.current, cur];
    setFreehandStrokeCount(strokesRef.current.length);
  };

  const handleCheckFreehand = () => {
    const result = evaluateKatakanaDrawing({
      width: canvasW,
      height: canvasH,
      kind: page.kind,
      item,
      step: 2,
      strokes: strokesRef.current,
    });

    if (!result.ok) {
      sfx.tryAgain();
      errorIndicesRef.current = result.errorIndices || [];
      setFeedback({ type: 'warn', text: result.message });
      redrawGuide({ errorIndices: errorIndicesRef.current });
      speak(result.message);
      return;
    }

    sfx.correct();
    errorIndicesRef.current = [];
    markItemMastered();
    setFeedback({ type: 'ok', text: result.message });
    const lbl = isWordsPage ? item.word : item.text;
    speak(`はなまる！「${lbl}」かきじゅんも かたちも ばっちり かけたね！`);
  };

  const playWordBeats = () => {
    if (!isWordsPage || !item.beats) return;
    sfx.tap();
    speak(item.speech);
    item.beats.forEach((_, idx) => {
      setTimeout(() => {
        setActiveBeat(idx);
        sfx.pop();
      }, idx * 360);
    });
    setTimeout(() => setActiveBeat(-1), item.beats.length * 360 + 300);
  };

  const goNext = () => {
    sfx.tap();
    if (itemIdx + 1 < currentItems.length) {
      setItemIdx(itemIdx + 1);
    } else if (isWordsPage && wordGroupIdx + 1 < page.groups.length) {
      setWordGroupIdx(wordGroupIdx + 1);
      setItemIdx(0);
    } else if (pageIdx + 1 < katakanaData.pages.length) {
      setPageIdx(pageIdx + 1);
      setItemIdx(0);
    } else {
      sfx.fanfare();
      speak('3ページ から 10ページの カタカナ、ぜんぶ れんしゅう したよ！すごーい！');
    }
  };

  const totalStrokes = expectedStrokes.length;

  return (
    <div className="stage-screen katakana-stage">
      <header className="stage-topbar">
        <button type="button" className="icon-pill-btn" onClick={() => { sfx.tap(); stopDemo(); stopSpeaking(); onGoHome(); }}>
          <Icon5yo name="home" size={18} />
          <span>おうちへ</span>
        </button>

        <div className="flower-meter">
          <span className="meter-title">カタカナ かく れんしゅう（{masteredIds.length} / 90）</span>
        </div>

        <button type="button" className="subtab-pill" onClick={() => { sfx.tap(); stopDemo(); onSwitchToDotGrid?.(); }}>
          てんずけい (p.31) へ
        </button>
      </header>

      {/* 原本 p.3〜p.10 ページタブ */}
      <div className="kata-page-tabs" role="tablist" aria-label="カタカナ ページせんたく">
        {katakanaData.pages.map((p, i) => (
          <button
            key={p.id}
            type="button"
            className={`subtab-pill ${pageIdx === i ? 'active' : ''}`}
            onClick={() => { sfx.tap(); setPageIdx(i); }}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* p.10 4分類サブタブ */}
      {isWordsPage && (
        <div className="kata-word-groups">
          {page.groups.map((g, gi) => (
            <button
              key={g.id}
              type="button"
              className={`kata-group-pill ${wordGroupIdx === gi ? 'active' : ''}`}
              style={{ '--g-col': g.color }}
              onClick={() => { sfx.tap(); setWordGroupIdx(gi); setItemIdx(0); }}
            >
              {g.label}（{g.words.length}）
            </button>
          ))}
        </div>
      )}

      {/* ページ内アイテム一覧 */}
      <div className="kata-item-strip">
        {currentItems.map((it, idx) => {
          const done = masteredIds.includes(it.id);
          return (
            <button
              key={it.id}
              type="button"
              className={`kata-item-chip ${idx === itemIdx ? 'active' : ''} ${done ? 'done' : ''}`}
              onClick={() => { sfx.tap(); setItemIdx(idx); }}
            >
              <span>{isWordsPage ? it.word : it.text}</span>
              {done && <span className="kata-chip-star">★</span>}
            </button>
          );
        })}
      </div>

      {/* メイン練習エリア */}
      <div className="kata-main-grid">
        <div className="kata-model-panel">
          <div className="kata-model-head">
            <span className="page-chip">{page.pageRef} おてほん</span>
            <div className="kata-model-btns">
              <button type="button" className="voice-btn" onClick={() => (isWordsPage ? playWordBeats() : speak(item.speech))}>
                <Icon5yo name="sound_on" size={16} />
                <span>{isWordsPage ? 'リズム' : 'おと'}</span>
              </button>
              <button
                type="button"
                className="hint-btn"
                onClick={playStrokeOrderDemo}
                disabled={isDemoPlaying}
              >
                <Icon5yo name="sparkle" size={15} />
                <span>{isDemoPlaying ? 'さいせいちゅう…' : 'かきじゅん'}</span>
              </button>
            </div>
          </div>

          {!isWordsPage ? (
            <div className={`kata-model-box ${page.kind}`}>
              {page.kind === 'digraph' ? (
                <>
                  <span className="kata-big-char">{item.chars[0]}</span>
                  <span className="kata-small-char">{item.chars[1]}</span>
                </>
              ) : (
                <span className={item.small ? 'kata-small-solo' : 'kata-big-char'}>{item.text}</span>
              )}
            </div>
          ) : (
            <div className="kata-beats-box">
              {item.beats.map((b, bi) => (
                <button
                  key={bi}
                  type="button"
                  className={`kata-beat-tile ${item.highlight?.includes(bi) ? 'accent' : ''} ${activeBeat === bi ? 'bounce' : ''}`}
                  onClick={() => { sfx.pop(); setActiveBeat(bi); speak(b); }}
                >
                  {b}
                </button>
              ))}
            </div>
          )}

          <div className="kata-mascot-tip">
            <Mascot mood={isDone ? 'happy' : feedback?.type === 'warn' ? 'thinking' : 'idle'} size={76} />
            <p><PhraseText text={item.hint || item.speech} /></p>
          </div>
        </div>

        <div className="kata-board-panel">
          <div className="kata-step-bar">
            {!isWordsPage ? (
              <>
                <button
                  type="button"
                  className={`kata-step-pill ${step === 1 ? 'active' : 'done'}`}
                  onClick={() => { setStep(1); clearBoard(); }}
                >
                  ① かきじゅん なぞり
                </button>
                <button
                  type="button"
                  className={`kata-step-pill ${step === 2 ? 'active' : ''}`}
                  onClick={() => { setStep(2); clearBoard(); }}
                >
                  ② じぶんで かく
                </button>
              </>
            ) : (
              <span className="kata-step-pill active">かきじゅんどおりに なぞろう！</span>
            )}
            <span className="kata-stroke-badge" aria-live="polite">
              {isGuidedMode
                ? `${Math.min(guidedDoneCount + 1, totalStrokes)} / ${totalStrokes} かくめ`
                : `${freehandStrokeCount} / ${totalStrokes} ほん`}
            </span>
          </div>

          <div className={`kata-canvas-shell ${isWordsPage ? 'words' : page.kind}`}>
            {/* 十字マス＋KanjiVG 公式筆順ガイドキャンバス */}
            <div className="kata-canvas-bg" aria-hidden="true">
              {!isWordsPage && (
                <>
                  <div className="kata-cross-h" />
                  <div className="kata-cross-v" />
                </>
              )}
              <canvas
                ref={guideCanvasRef}
                width={canvasW}
                height={canvasH}
                className="kata-guide-canvas"
              />
            </div>

            <canvas
              ref={canvasRef}
              width={canvasW}
              height={canvasH}
              className="kata-draw-canvas"
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
            />
          </div>

          {feedback && (
            <div className={`kata-feedback-banner ${feedback.type}`} role="status">
              <PhraseText text={feedback.text} />
            </div>
          )}

          <div className="kata-board-actions">
            <button type="button" className="btn-secondary" onClick={handleUndo} disabled={strokesRef.current.length === 0 || isDone}>
              1ぽん もどす
            </button>
            <button type="button" className="btn-secondary" onClick={() => clearBoard(false)}>
              ぜんぶ けす
            </button>
            {isDone ? (
              <button type="button" className="btn-giant-start compact" onClick={goNext}>
                <span>つぎの もじへ！</span>
              </button>
            ) : !isGuidedMode ? (
              <button type="button" className="btn-primary" onClick={handleCheckFreehand}>
                かけたよ！はなまるチェック
              </button>
            ) : (
              <button type="button" className="btn-secondary" onClick={playStrokeOrderDemo} disabled={isDemoPlaying}>
                おてほんを みる
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
