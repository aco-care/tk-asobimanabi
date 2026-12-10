import React, { useMemo, useState } from 'react';
import { Net2DPreview, MoonPhaseSVG } from './Illustrations';
import { sfx, speak } from '../utils/speech';

const LINE_COLORS = ['#FF7A59', '#3AA7E8', '#48C774', '#A855F7', '#F59E0B'];

/** 3D立体のミニ立体図（p.30 原本上段の5立体を線結びカード用にクリア描画） */
function SolidThumbSVG({ solidType, size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      {solidType === 'cube' && (
        <g stroke="#2D3142" strokeWidth="2.4" strokeLinejoin="round">
          <polygon points="32,10 52,20 32,30 12,20" fill="#93C5FD" />
          <polygon points="12,20 32,30 32,52 12,42" fill="#60A5FA" />
          <polygon points="52,20 32,30 32,52 52,42" fill="#3B82F6" />
        </g>
      )}
      {solidType === 'tetra' && (
        <g stroke="#2D3142" strokeWidth="2.4" strokeLinejoin="round">
          <polygon points="32,10 12,44 36,52" fill="#FDE68A" />
          <polygon points="32,10 52,40 36,52" fill="#FBBF24" />
          <line x1="12" y1="44" x2="52" y2="40" stroke="#2D3142" strokeWidth="1.6" strokeDasharray="3 3" />
        </g>
      )}
      {solidType === 'rect_prism' && (
        <g stroke="#2D3142" strokeWidth="2.4" strokeLinejoin="round">
          <polygon points="32,6 48,14 32,22 16,14" fill="#86EFAC" />
          <polygon points="16,14 32,22 32,56 16,48" fill="#4ADE80" />
          <polygon points="48,14 32,22 32,56 48,48" fill="#22C55E" />
        </g>
      )}
      {solidType === 'cylinder' && (
        <g stroke="#2D3142" strokeWidth="2.4" strokeLinejoin="round">
          <path d="M16,18 L16,46 A16,7 0 0,0 48,46 L48,18 Z" fill="#F9A8D4" />
          <ellipse cx="32" cy="18" rx="16" ry="7" fill="#FBCFE8" />
          <path d="M16,46 A16,7 0 0,1 48,46" fill="none" stroke="#2D3142" strokeWidth="1.5" strokeDasharray="3 3" />
        </g>
      )}
      {solidType === 'cone' && (
        <g stroke="#2D3142" strokeWidth="2.4" strokeLinejoin="round">
          <path d="M32,10 L14,48 A18,7 0 0,0 50,48 Z" fill="#C4B5FD" />
          <path d="M14,48 A18,7 0 0,1 50,48" fill="none" stroke="#2D3142" strokeWidth="1.5" strokeDasharray="3 3" />
        </g>
      )}
    </svg>
  );
}

/**
 * 5対5 線結びボード（p.30 展開図・p.35 月の満ち欠け 原本完全再現！）
 * - 左をタップ → 右をタップでカラフルなベジェ曲線で結ぶ
 * - 5組すべて結ぶと花丸クリア＋音声フィードバック
 */
export default function LineMatchBoard({ question, onComplete }) {
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [matched, setMatched] = useState({}); // { leftId: rightId }
  const [wrongFlash, setWrongFlash] = useState(null);

  const leftItems = question.pairs || [];
  const rightItems = useMemo(() => {
    const map = Object.fromEntries(leftItems.map((p) => [p.id, p]));
    return (question.rightOrder || leftItems.map((p) => p.id)).map((id) => map[id]).filter(Boolean);
  }, [question]);

  const isNet = question.type === 'line_match_net';
  const matchedCount = Object.keys(matched).length;
  const allDone = matchedCount === leftItems.length && leftItems.length > 0;

  const handleLeftTap = (item) => {
    if (matched[item.id]) return;
    sfx.tap();
    setSelectedLeft(item.id);
    speak(isNet ? 'みぎの どの てんかいずと あうかな？' : 'みぎの どの なまえと あうかな？');
  };

  const handleRightTap = (item) => {
    if (!selectedLeft) {
      sfx.pop();
      speak('さきに ひだりの えを タッチしてね！');
      return;
    }
    if (Object.values(matched).includes(item.id)) return;

    if (selectedLeft === item.id) {
      sfx.correct();
      const next = { ...matched, [selectedLeft]: item.id };
      setMatched(next);
      setSelectedLeft(null);
      if (Object.keys(next).length === leftItems.length) {
        onComplete(true);
      } else {
        speak(`${item.label}！ぴったんこ！`);
      }
    } else {
      sfx.tryAgain();
      setWrongFlash(item.id);
      setTimeout(() => setWrongFlash(null), 420);
      speak('おしい！もういちど よーく くらべてみよう！');
    }
  };

  const handleReset = () => {
    sfx.tap();
    setSelectedLeft(null);
    setMatched({});
  };

  return (
    <div className="linematch-wrap">
      <div className="linematch-status-row">
        <span className="linematch-pill">
          {allDone
            ? 'ぜんぶ 5つ むすべたよ！はなまる！'
            : selectedLeft
              ? 'つぎに みぎの あう ものを タッチしよう！'
              : `ひだりから 1つ えらんでね（${matchedCount} / ${leftItems.length}）`}
        </span>
        {matchedCount > 0 && !allDone && (
          <button type="button" className="btn-secondary-sm" onClick={handleReset}>
            やりなおす
          </button>
        )}
      </div>

      <div className="linematch-board">
        {/* 左列：5つの立体 or 5つの月の写真 */}
        <div className="linematch-col">
          {leftItems.map((item, idx) => {
            const isSel = selectedLeft === item.id;
            const isDone = Boolean(matched[item.id]);
            const col = LINE_COLORS[idx % LINE_COLORS.length];
            return (
              <button
                key={item.id}
                type="button"
                className={`lm-card lm-left ${isSel ? 'selected' : ''} ${isDone ? 'matched' : ''}`}
                style={isDone ? { borderColor: col, background: '#F8FFF9' } : undefined}
                onClick={() => handleLeftTap(item)}
              >
                {isNet ? (
                  <SolidThumbSVG solidType={item.solidType} size={56} />
                ) : (
                  <MoonPhaseSVG phase={item.phase} size={56} />
                )}
                <span className="lm-dot dot-right" style={{ background: isDone || isSel ? col : '#CBD5E1' }} />
              </button>
            );
          })}
        </div>

        {/* 中央：線結びSVG */}
        <svg className="linematch-svg" viewBox="0 0 120 412" preserveAspectRatio="none" aria-hidden="true">
          {leftItems.map((item, lIdx) => {
            const rId = matched[item.id];
            if (!rId) return null;
            const rIdx = rightItems.findIndex((r) => r.id === rId);
            if (rIdx < 0) return null;
            const y1 = lIdx * 84 + 38;
            const y2 = rIdx * 84 + 38;
            const col = LINE_COLORS[lIdx % LINE_COLORS.length];
            return (
              <path
                key={item.id}
                d={`M 2 ${y1} C 48 ${y1}, 72 ${y2}, 118 ${y2}`}
                fill="none"
                stroke={col}
                strokeWidth="5"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        {/* 右列：5つの展開図 or 5つの月のなまえ */}
        <div className="linematch-col">
          {rightItems.map((item) => {
            const lIdx = leftItems.findIndex((l) => l.id === item.id);
            const isDone = Boolean(matched[item.id]);
            const isWrong = wrongFlash === item.id;
            const col = LINE_COLORS[(lIdx >= 0 ? lIdx : 0) % LINE_COLORS.length];
            return (
              <button
                key={item.id}
                type="button"
                className={`lm-card lm-right ${isDone ? 'matched' : ''} ${isWrong ? 'is-wrong' : ''}`}
                style={isDone ? { borderColor: col, background: '#F8FFF9' } : undefined}
                onClick={() => handleRightTap(item)}
              >
                <span className="lm-dot dot-left" style={{ background: isDone ? col : '#CBD5E1' }} />
                {isNet ? (
                  <Net2DPreview kind={item.netKind} size={62} />
                ) : (
                  <span className="lm-moon-label">{item.label}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
