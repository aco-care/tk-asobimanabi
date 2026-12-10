import React, { useEffect, useRef, useState } from 'react';
import katakanaData from '../data/katakana-all.json';
import Mascot from './Mascot';
import Icon5yo from './Icon5yo';
import PhraseText from './PhraseText';
import { drawKatakanaTemplate, evaluateKatakanaDrawing } from '../utils/katakanaGrader';
import { sfx, speak, stopSpeaking } from '../utils/speech';

const MASTERY_KEY = 'tk_asobimanabi_katakana_mastered_v1';

/**
 * p.3〜p.10 カタカナ全90項目（濁音・半濁音・小書き・長音30字＋拗音36音＋単語24語）専用ステージ
 * - ガイドキャンバスと採点マスクを同一描画関数で完全一致（ズレゼロ）
 * - 画数・網羅率・はみ出し正確率・連結成分（濁点゛・半濁点゜・小文字ャュョ・各文字の抜け）を厳密判定
 * - 足りない部分はガイド上にソフトレッドでハイライトし、5歳児がすぐ気づいて書き直せる！
 */
export default function KatakanaPracticeStage({ onGoHome, onRecordMastery, onSwitchToDotGrid }) {
  const [pageIdx, setPageIdx] = useState(0);
  const [itemIdx, setItemIdx] = useState(0);
  const [wordGroupIdx, setWordGroupIdx] = useState(0);
  const [step, setStep] = useState(1); // 1: なぞる (薄ガイド), 2: じぶんで かく (ガイドなし)
  const [isDone, setIsDone] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'ok'|'warn', text: string }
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

  const page = katakanaData.pages[pageIdx];
  const isWordsPage = page.kind === 'words';
  const currentGroup = isWordsPage ? page.groups[wordGroupIdx] : null;
  const currentItems = isWordsPage ? currentGroup.words : page.items;
  const item = currentItems[itemIdx] || currentItems[0];

  const canvasW = isWordsPage ? 520 : page.kind === 'digraph' ? 420 : 300;
  const canvasH = isWordsPage ? 190 : 280;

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

  const redrawGuide = (missingOverlay = null) => {
    const gCanvas = guideCanvasRef.current;
    if (!gCanvas) return;
    const gCtx = gCanvas.getContext('2d');
    gCtx.clearRect(0, 0, canvasW, canvasH);

    // ステップ1（なぞる）または単語ページでは薄いお手本を同一座標系で描画
    if (step === 1 || isWordsPage) {
      drawKatakanaTemplate(gCtx, {
        width: canvasW,
        height: canvasH,
        kind: page.kind,
        item,
        color: 'rgba(148, 163, 184, 0.36)',
      });
    }

    // 抜けている箇所があれば赤いハイライトでわかりやすく示す！
    if (missingOverlay && missingOverlay.mask && (step === 1 || isWordsPage)) {
      const { mask, gridW, gridH } = missingOverlay;
      const ov = document.createElement('canvas');
      ov.width = gridW;
      ov.height = gridH;
      const oCtx = ov.getContext('2d');
      const imgData = oCtx.createImageData(gridW, gridH);
      for (let i = 0; i < mask.length; i++) {
        if (mask[i]) {
          imgData.data[i * 4] = 239;
          imgData.data[i * 4 + 1] = 68;
          imgData.data[i * 4 + 2] = 68;
          imgData.data[i * 4 + 3] = 175;
        }
      }
      oCtx.putImageData(imgData, 0, 0);
      gCtx.save();
      gCtx.imageSmoothingEnabled = true;
      gCtx.drawImage(ov, 0, 0, canvasW, canvasH);
      gCtx.restore();
    }
  };

  useEffect(() => {
    setStep(1);
    setIsDone(false);
    setFeedback(null);
    strokesRef.current = [];
    currentStrokeRef.current = [];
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
      stopSpeaking();
    };
  }, [item?.id, pageIdx, wordGroupIdx]);

  // ガイドキャンバス描画（フォント読込後＆ステップ変更時にも再描画）
  useEffect(() => {
    redrawGuide(null);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => redrawGuide(null)).catch(() => {});
    }
  }, [item?.id, pageIdx, wordGroupIdx, step, canvasW, canvasH]);

  const clearBoard = (silent = false) => {
    if (!silent) sfx.tap();
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx && canvasRef.current) {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    strokesRef.current = [];
    currentStrokeRef.current = [];
    setIsDone(false);
    setFeedback(null);
    redrawGuide(null);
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

  const onDown = (e) => {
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
      redrawGuide(null);
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = step === 1 ? '#2D3142' : '#E05A2B';
    ctx.lineWidth = isWordsPage ? 9 : 14;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    // 短い点（濁点など）も1タップ描画できるように微小ラインを引く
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
    if (cur.length >= 1) {
      // 1タップの短い点（濁点・半濁点）でも画としてカウントできるよう2点化
      if (cur.length === 1) cur.push([cur[0][0] + 1, cur[0][1] + 1]);
      strokesRef.current.push(cur);
    }
    currentStrokeRef.current = [];
  };

  const handleCheck = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const result = evaluateKatakanaDrawing({
      userCanvas: canvas,
      kind: page.kind,
      item,
      step,
      strokes: strokesRef.current,
    });

    if (!result.ok) {
      sfx.tryAgain();
      setFeedback({ type: 'warn', text: result.message });
      if (result.missingMask && result.gridW && result.gridH) {
        redrawGuide({ mask: result.missingMask, gridW: result.gridW, gridH: result.gridH });
      }
      speak(result.message);
      return;
    }

    sfx.correct();
    if (step === 1 && !isWordsPage) {
      const msg = `${item.text}、なぞり じょうず！こんどは おてほんを みながら じぶんで かいてみよう！`;
      setFeedback({ type: 'ok', text: 'なぞり クリア！つぎは じぶんで かいてみよう！' });
      speak(msg);
      setStep(2);
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      strokesRef.current = [];
      currentStrokeRef.current = [];
    } else {
      setIsDone(true);
      setFeedback({ type: 'ok', text: result.message });
      if (!masteredIds.includes(item.id)) {
        setMasteredIds((prev) => [...prev, item.id]);
        onRecordMastery?.(item.id);
      }
      const lbl = isWordsPage ? item.word : item.text;
      speak(`はなまる！「${lbl}」とっても ていねいに かけたね！`);
    }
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

  return (
    <div className="stage-screen katakana-stage">
      <header className="stage-topbar">
        <button type="button" className="icon-pill-btn" onClick={() => { sfx.tap(); stopSpeaking(); onGoHome(); }}>
          <Icon5yo name="home" size={18} />
          <span>おうちへ</span>
        </button>

        <div className="flower-meter">
          <span className="meter-title">カタカナ かく れんしゅう（{masteredIds.length} / 90）</span>
        </div>

        <button type="button" className="subtab-pill" onClick={() => { sfx.tap(); onSwitchToDotGrid?.(); }}>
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
            <button type="button" className="voice-btn" onClick={() => (isWordsPage ? playWordBeats() : speak(item.speech))}>
              <Icon5yo name="sound_on" size={16} />
              <span>{isWordsPage ? 'リズムで きく' : 'おとを きく'}</span>
            </button>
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
                  ① なぞる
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
              <span className="kata-step-pill active">おてほんを なぞって かこう！</span>
            )}
          </div>

          <div className={`kata-canvas-shell ${isWordsPage ? 'words' : page.kind}`}>
            {/* 十字マス＋ピクセル完全一致ガイドキャンバス */}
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
            <button type="button" className="btn-secondary" onClick={() => clearBoard(false)}>
              けす
            </button>
            {!isDone ? (
              <button type="button" className="btn-primary" onClick={handleCheck}>
                {step === 1 && !isWordsPage ? 'なぞれたよ！（つぎへ）' : 'かけたよ！はなまるチェック'}
              </button>
            ) : (
              <button type="button" className="btn-giant-start compact" onClick={goNext}>
                <span>つぎの もじへ！</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
