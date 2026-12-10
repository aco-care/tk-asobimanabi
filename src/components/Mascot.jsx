import React from 'react';
import PhraseText from './PhraseText';
import { getMascotAsset } from '../utils/assetOverrides';

/**
 * TKあそびまなび 5さい 主役キャラクター「ピヨたま」
 * - `src/assets/mascot/<mood>.png|svg|webp` に画像を置くだけで自動差し替え可能
 */
export default function Mascot({
  mood = 'idle',
  size = 150,
  onClick,
  speech,
  isSpeaking = false,
  className = '',
}) {
  const effectiveMood = isSpeaking && mood === 'idle' ? 'talking' : mood;
  const overrideUrl = getMascotAsset(effectiveMood);
  const BodyTag = onClick ? 'button' : 'div';

  return (
    <div className={`mascot-wrap ${className}`} style={{ '--mascot-size': `${size}px` }}>
      {speech && (
        <div className={`mascot-bubble mood-${effectiveMood}`} role="status" aria-live="polite">
          <PhraseText text={speech} />
        </div>
      )}
      <BodyTag
        type={onClick ? 'button' : undefined}
        className={`mascot-btn mood-${effectiveMood} ${onClick ? 'interactive' : 'static'}`}
        onClick={onClick}
        aria-label={onClick ? 'ピヨたまに タッチして おはなしする' : undefined}
        style={{ width: 'var(--mascot-size)', height: 'var(--mascot-size)' }}
      >
        {overrideUrl ? (
          <img
            src={overrideUrl}
            alt="ピヨたま"
            className="mascot-svg mascot-img"
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        ) : (
        <svg viewBox="0 0 200 200" width="100%" height="100%" className="mascot-svg">
          {/* 地面のやわらかい影 */}
          <ellipse cx="100" cy="182" rx="48" ry="10" fill="rgba(45, 72, 102, 0.14)" className="mascot-shadow" />

          {/* キラキラエフェクト（happy / celebrate） */}
          {(effectiveMood === 'happy' || effectiveMood === 'celebrate') && (
            <g className="mascot-sparkles">
              <path d="M26 52 L31 40 L36 52 L48 57 L36 62 L31 74 L26 62 L14 57 Z" fill="#FFB830" />
              <path d="M168 38 L172 28 L176 38 L186 42 L176 46 L172 56 L168 46 L158 42 Z" fill="#FF6B8B" />
              <circle cx="174" cy="112" r="6" fill="#48C774" />
              <circle cx="24" cy="118" r="5" fill="#4BB6F0" />
            </g>
          )}

          <g className="mascot-body-group">
            {/* かわいい両足 */}
            <g className="mascot-feet">
              <ellipse cx="76" cy="166" rx="18" ry="11" fill="#FFFDF7" stroke="#E04338" strokeWidth="6" />
              <ellipse cx="124" cy="166" rx="18" ry="11" fill="#FFFDF7" stroke="#E04338" strokeWidth="6" />
            </g>

            {/* 左手（振るアニメ） */}
            <g className="mascot-arm-left">
              <path
                d="M42 112 C22 104, 18 82, 34 78 C46 75, 50 92, 48 106"
                fill="#FFFDF7"
                stroke="#E04338"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* 右手 */}
            <g className="mascot-arm-right">
              <path
                d="M158 112 C178 104, 182 82, 166 78 C154 75, 150 92, 152 106"
                fill="#FFFDF7"
                stroke="#E04338"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* まるい体（表紙マスコットオマージュの赤いふちどり＋クリームホワイト） */}
            <ellipse
              cx="100"
              cy="108"
              rx="62"
              ry="56"
              fill="#FFFDF7"
              stroke="#E04338"
              strokeWidth="7"
            />
            {/* おなかのほんのり立体感ハイライト */}
            <ellipse cx="82" cy="84" rx="22" ry="13" fill="#FFFFFF" opacity="0.85" />

            {/* あたまの赤いリボン＋小さなふたばアクセント */}
            <g className="mascot-ribbon" transform="translate(100, 50)">
              {/* リボン羽 */}
              <path
                d="M-4 4 L-28 -16 C-34 -8, -32 8, -16 12 Z"
                fill="#FF5A4E"
                stroke="#C93026"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <path
                d="M4 4 L28 -16 C34 -8, 32 8, 16 12 Z"
                fill="#FF5A4E"
                stroke="#C93026"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              {/* ぴょこんと元気な葉っぱ/とさか */}
              <path
                d="M0 0 C-6 -22, 6 -32, 12 -24 C16 -18, 8 -6, 2 0 Z"
                fill="#48C774"
                stroke="#228B44"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              {/* リボン中心 */}
              <circle cx="0" cy="5" r="9" fill="#FFB830" stroke="#C93026" strokeWidth="4" />
            </g>

            {/* ほっぺ */}
            <ellipse cx="64" cy="116" rx="11" ry="7" fill="#FF9AA2" opacity="0.7" />
            <ellipse cx="136" cy="116" rx="11" ry="7" fill="#FF9AA2" opacity="0.7" />

            {/* 目の表情 */}
            {effectiveMood === 'happy' || effectiveMood === 'celebrate' ? (
              <g stroke="#2D3142" strokeWidth="5.5" fill="none" strokeLinecap="round">
                <path d="M68 100 Q77 88 86 100" />
                <path d="M114 100 Q123 88 132 100" />
              </g>
            ) : effectiveMood === 'thinking' ? (
              <g>
                <circle cx="77" cy="98" r="7.5" fill="#2D3142" />
                <circle cx="79" cy="95" r="2.8" fill="#FFFFFF" />
                <circle cx="123" cy="98" r="7.5" fill="#2D3142" />
                <circle cx="125" cy="95" r="2.8" fill="#FFFFFF" />
                {/* ちょっと考え中まゆげ */}
                <path d="M67 84 Q77 80 86 85" stroke="#E04338" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                <path d="M114 85 Q123 80 133 84" stroke="#E04338" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              </g>
            ) : (
              <g className="mascot-eyes">
                <circle cx="77" cy="98" r="8" fill="#2D3142" />
                <circle cx="74.5" cy="95" r="3" fill="#FFFFFF" />
                <circle cx="123" cy="98" r="8" fill="#2D3142" />
                <circle cx="120.5" cy="95" r="3" fill="#FFFFFF" />
              </g>
            )}

            {/* 口の表情 */}
            {effectiveMood === 'talking' ? (
              <ellipse cx="100" cy="122" rx="10" ry="8" fill="#FF6B6B" stroke="#C93026" strokeWidth="3.5" className="mascot-mouth-talk" />
            ) : effectiveMood === 'happy' || effectiveMood === 'celebrate' ? (
              <path
                d="M86 116 Q100 136 114 116 Z"
                fill="#FF6B6B"
                stroke="#C93026"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
            ) : effectiveMood === 'thinking' ? (
              <circle cx="100" cy="123" r="5" fill="#FF8A65" stroke="#C93026" strokeWidth="3" />
            ) : (
              <path
                d="M89 118 Q100 129 111 118"
                fill="none"
                stroke="#C93026"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            )}
          </g>
        </svg>
        )}
      </BodyTag>
    </div>
  );
}
