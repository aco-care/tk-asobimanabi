import React, { useEffect, useRef, useState } from 'react';
import katakanaData from '../data/katakana-all.json';
import Mascot from './Mascot';
import Icon5yo from './Icon5yo';
import { sfx, speak, stopSpeaking } from '../utils/speech';

const MASTERY_KEY = 'tk_asobimanabi_katakana_mastered_v1';

/**
 * p.3〜p.10 カタカナ全90項目（濁音・半濁音・小書き・長音30字＋拗音36音＋単語24語）専用ステージ
 * - LetterSchool式3ステップ（①おてほんを みる → ②うすいせんを なぞる → ③じぶんで かく）
 * - p.6〜9 拗音は2マス（大きい文字＋小さいャュョ）の原本構成を忠実再現
 * - p.10 単語24語は「おとの リズム手拍子」＋「なぞり書き」で音と表記を結びつける
 */
export default function KatakanaPracticeStage({ onGoHome, onRecordMastery, onSwitchToDotGrid }) {
  const [pageIdx, setPageIdx] = useState(0);
  const [itemIdx, setItemIdx] = useState(0);
  const [wordGroupIdx, setWordGroupIdx] = useState(0);
  const [step, setStep] = useState(1); // 1: なぞる (薄ガイド), 2: じぶんで かく (ガイドなし)
  const [strokeCount, setStrokeCount] = useState(0);
  const [isDone, setIsDone] = useState(false);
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
  const drawingRef = useRef(false);
  const pointCountRef = useRef(0);

  const page = katakanaData.pages[pageIdx];
  const isWordsPage = page.kind === 'words';
  const currentGroup = isWordsPage ? page.groups[wordGroupIdx] : null;
  const currentItems = isWordsPage ? currentGroup.words : page.items;
  const item = currentItems[itemIdx] || currentItems[0];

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

  useEffect(() => {
    setStep(1);
    setIsDone(false);
    setStrokeCount(0);
    pointCountRef.current = 0;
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

  const clearBoard = () => {
    sfx.tap();
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx && canvasRef.current) {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    setStrokeCount(0);
    pointCountRef.current = 0;
    setIsDone(false);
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
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = step === 1 ? '#2D3142' : '#E05A2B';
    ctx.lineWidth = isWordsPage ? 9 : 14;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  };

  const onMove = (e) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    pointCountRef.current += 1;
  };

  const onUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    setStrokeCount((s) => s + 1);
  };

  const handleCheck = () => {
    if (pointCountRef.current < 10) {
      sfx.tryAgain();
      speak('ゆびで しっかり なぞってから おしてね！');
      return;
    }
    sfx.correct();
    if (step === 1 && !isWordsPage) {
      // ステップ1（なぞる）完了 → ステップ2（じぶんで かく）へ
      speak(`${item.text}、なぞり じょうず！こんどは おてほんを みながら じぶんで かいてみよう！`);
      setStep(2);
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx && canvasRef.current) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
      setStrokeCount(0);
      pointCountRef.current = 0;
    } else {
      setIsDone(true);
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
      speak('p.3 から p.10 の カタカナ ぜんぶ みたよ！すごーい！');
    }
  };

  const canvasW = isWordsPage ? 520 : page.kind === 'digraph' ? 420 : 300;
  const canvasH = isWordsPage ? 190 : 280;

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

      {/* ページ内アイテム一覧（タップでどれでもすぐ練習！） */}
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

      {/* メイン練習エリア（左：おてほん＆ピヨたま / 右：なぞり・じぶんでかくボード） */}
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
            <Mascot mood={isDone ? 'happy' : 'idle'} size={76} />
            <p>{item.hint || item.speech}</p>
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
            {/* 十字マス＋薄いお手本ガイド */}
            <div className="kata-canvas-bg" aria-hidden="true">
              {!isWordsPage && (
                <>
                  <div className="kata-cross-h" />
                  <div className="kata-cross-v" />
                </>
              )}
              {(step === 1 || isWordsPage) && (
                <div className={`kata-ghost-text ${isWordsPage ? 'words' : page.kind} ${item.small ? 'small-solo' : ''}`}>
                  {isWordsPage
                    ? item.word
                    : page.kind === 'digraph'
                      ? (
                        <>
                          <span>{item.chars[0]}</span>
                          <span className="ghost-small">{item.chars[1]}</span>
                        </>
                      )
                      : item.text}
                </div>
              )}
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

          <div className="kata-board-actions">
            <button type="button" className="btn-secondary" onClick={clearBoard}>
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
