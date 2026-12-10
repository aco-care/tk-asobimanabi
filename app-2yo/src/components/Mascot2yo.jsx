import React from 'react';
import PhraseText from './PhraseText';
import Icon2yo from './Icons2yo';
import { getMascotAsset2yo } from '../utils/assetOverrides2yo';

/**
 * TKあそびまなび 2さい 主役キャラクター「ピヨたま」
 * - `src/assets/mascot/<mood>.png|svg|webp` に画像を置くだけで自動差し替え可能
 */
export default function Mascot2yo({
  mood = 'idle',
  size = 160,
  onClick,
  speech,
  isSpeaking = false,
  compact = false,
  className = '',
}) {
  const effectiveMood = isSpeaking && mood === 'idle' ? 'talking' : mood;
  const overrideUrl = getMascotAsset2yo(effectiveMood);

  return (
    <div
      className={`mascot2-wrap ${compact ? 'compact' : ''} ${className}`}
      style={{ '--mascot-size': `${size}px` }}
    >
      {speech && (
        <button
          type="button"
          className={`mascot2-bubble mood-${effectiveMood}`}
          onClick={onClick}
          aria-label="ピヨたまのおはなしを もういちど きく"
        >
          <span className="bubble-speaker" aria-hidden="true">
            <Icon2yo name="sound_on" size={20} />
          </span>
          <PhraseText text={speech} />
        </button>
      )}
      <button
        type="button"
        className={`mascot2-btn mood-${effectiveMood}`}
        onClick={onClick}
        aria-label="ピヨたまに タッチする"
        style={{ width: 'var(--mascot-size)', height: 'var(--mascot-size)' }}
      >
        {overrideUrl ? (
          <img
            src={overrideUrl}
            alt="ピヨたま"
            className="mascot2-svg mascot2-img"
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        ) : (
        <svg viewBox="0 0 200 200" width="100%" height="100%" className="mascot2-svg">
          {/* やわらかな地面のかげ */}
          <ellipse cx="100" cy="182" rx="50" ry="11" fill="rgba(160, 102, 54, 0.16)" className="mascot2-shadow" />

          {/* うれしい・お祝いときのキラキラ＆ハート */}
          {(effectiveMood === 'happy' || effectiveMood === 'celebrate') && (
            <g className="mascot2-sparkles">
              <path d="M24 50 L30 36 L36 50 L50 56 L36 62 L30 76 L24 62 L10 56 Z" fill="#FFB830" />
              <path d="M166 36 L171 25 L176 36 L187 41 L176 46 L171 57 L166 46 L155 41 Z" fill="#FF758F" />
              <circle cx="176" cy="112" r="7" fill="#48C78E" />
              <circle cx="22" cy="116" r="6" fill="#58B4F5" />
              <path
                d="M168 78 C168 73, 175 72, 176 77 C177 72, 184 73, 184 78 C184 84, 176 89, 176 89 C176 89, 168 84, 168 78 Z"
                fill="#FF6B8B"
              />
            </g>
          )}

          {/* びっくり・発見（curious）ときのぷかぷかマーク */}
          {effectiveMood === 'curious' && (
            <g className="mascot2-sparkles">
              <circle cx="170" cy="48" r="8" fill="#FFD166" />
              <circle cx="182" cy="64" r="5" fill="#FF9457" />
              <circle cx="26" cy="60" r="6" fill="#58B4F5" />
            </g>
          )}

          <g className="mascot2-body-group">
            {/* ぽてぽて両足 */}
            <g className="mascot2-feet">
              <ellipse cx="75" cy="166" rx="19" ry="12" fill="#FFFDF7" stroke="#E54D3D" strokeWidth="6" />
              <ellipse cx="125" cy="166" rx="19" ry="12" fill="#FFFDF7" stroke="#E54D3D" strokeWidth="6" />
            </g>

            {/* 左手 */}
            <g className="mascot2-arm-left">
              <path
                d="M42 112 C20 102, 16 78, 34 74 C46 72, 51 90, 48 106"
                fill="#FFFDF7"
                stroke="#E54D3D"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* 右手 */}
            <g className="mascot2-arm-right">
              <path
                d="M158 112 C180 102, 184 78, 166 74 C154 72, 149 90, 152 106"
                fill="#FFFDF7"
                stroke="#E54D3D"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* まるっこい体（2才テキスト表紙マスコットオマージュ） */}
            <ellipse
              cx="100"
              cy="108"
              rx="64"
              ry="58"
              fill="#FFFDF7"
              stroke="#E54D3D"
              strokeWidth="7"
            />
            <ellipse cx="80" cy="83" rx="23" ry="13" fill="#FFFFFF" opacity="0.9" />

            {/* あたまの赤いリボン＋ふたば */}
            <g className="mascot2-ribbon" transform="translate(100, 48)">
              <path
                d="M-4 4 L-30 -16 C-36 -8, -33 9, -16 13 Z"
                fill="#FF6257"
                stroke="#C93026"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <path
                d="M4 4 L30 -16 C36 -8, 33 9, 16 13 Z"
                fill="#FF6257"
                stroke="#C93026"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <path
                d="M0 0 C-7 -23, 6 -33, 13 -24 C17 -18, 8 -6, 2 0 Z"
                fill="#48C78E"
                stroke="#1F8A59"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              <circle cx="0" cy="5" r="9.5" fill="#FFD166" stroke="#C93026" strokeWidth="4" />
            </g>

            {/* ぽわぽわ ほっぺ */}
            <ellipse cx="62" cy="116" rx="13" ry="8" fill="#FFA6B2" opacity="0.78" />
            <ellipse cx="138" cy="116" rx="13" ry="8" fill="#FFA6B2" opacity="0.78" />

            {/* 目の表情 */}
            {effectiveMood === 'happy' || effectiveMood === 'celebrate' ? (
              <g stroke="#33292A" strokeWidth="6" fill="none" strokeLinecap="round">
                <path d="M66 100 Q76 86 86 100" />
                <path d="M114 100 Q124 86 134 100" />
              </g>
            ) : effectiveMood === 'curious' ? (
              <g>
                <circle cx="76" cy="97" r="9" fill="#33292A" />
                <circle cx="73" cy="93.5" r="3.5" fill="#FFFFFF" />
                <circle cx="124" cy="97" r="9" fill="#33292A" />
                <circle cx="121" cy="93.5" r="3.5" fill="#FFFFFF" />
              </g>
            ) : (
              <g className="mascot2-eyes">
                <circle cx="76" cy="98" r="8.5" fill="#33292A" />
                <circle cx="73.5" cy="94.5" r="3.2" fill="#FFFFFF" />
                <circle cx="124" cy="98" r="8.5" fill="#33292A" />
                <circle cx="121.5" cy="94.5" r="3.2" fill="#FFFFFF" />
              </g>
            )}

            {/* 口の表情 */}
            {effectiveMood === 'talking' ? (
              <ellipse
                cx="100"
                cy="123"
                rx="11"
                ry="9"
                fill="#FF758F"
                stroke="#C93026"
                strokeWidth="3.5"
                className="mascot2-mouth-talk"
              />
            ) : effectiveMood === 'happy' || effectiveMood === 'celebrate' ? (
              <path
                d="M84 116 Q100 139 116 116 Z"
                fill="#FF758F"
                stroke="#C93026"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
            ) : effectiveMood === 'curious' ? (
              <ellipse cx="100" cy="123" rx="7" ry="7.5" fill="#FF9A76" stroke="#C93026" strokeWidth="3.5" />
            ) : (
              <path
                d="M88 119 Q100 131 112 119"
                fill="none"
                stroke="#C93026"
                strokeWidth="5"
                strokeLinecap="round"
              />
            )}
          </g>
        </svg>
        )}
      </button>
    </div>
  );
}
