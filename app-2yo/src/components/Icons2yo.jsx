import React from 'react';
import { getIconAsset2yo } from '../utils/assetOverrides2yo';

/**
 * TKあそびまなび 2さい 統一デザイン・オリジナル絵本SVGアイコン集
 * - `src/assets/icons/<name>.png|svg|webp` に画像を置くだけで自動差し替え可能
 */
export default function Icon2yo({ name, size = 28, className = '' }) {
  const s = size;
  const overrideUrl = getIconAsset2yo(name);
  if (overrideUrl) {
    return (
      <img
        src={overrideUrl}
        alt=""
        width={s}
        height={s}
        className={`icon2-svg icon2-img ${className}`}
        aria-hidden="true"
        style={{ width: s, height: s, objectFit: 'contain' }}
      />
    );
  }

  const stroke = '#4A3735';

  return (
    <svg
      viewBox="0 0 64 64"
      width={s}
      height={s}
      className={`icon2-svg ${className}`}
      aria-hidden="true"
    >
      {name === 'home' && (
        <g>
          <path d="M10 31 L32 12 L54 31" fill="#FF8F6B" stroke={stroke} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 29 L16 52 C16 54 18 55 20 55 L44 55 C46 55 48 54 48 52 L48 29 Z" fill="#FFF7EB" stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
          <rect x="26" y="38" width="12" height="17" rx="5" fill="#FFD166" stroke={stroke} strokeWidth="3.5" />
        </g>
      )}

      {name === 'sound_on' && (
        <g>
          <path d="M12 24 L23 24 L36 14 L36 50 L23 40 L12 40 Z" fill="#FF9457" stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
          <path d="M43 24 Q50 32 43 40" fill="none" stroke="#48C78E" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M49 17 Q59 32 49 47" fill="none" stroke="#58B4F5" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      )}

      {name === 'sound_off' && (
        <g>
          <path d="M12 24 L23 24 L36 14 L36 50 L23 40 L12 40 Z" fill="#CBD5E1" stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
          <line x1="43" y1="23" x2="56" y2="41" stroke="#E55B6A" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="56" y1="23" x2="43" y2="41" stroke="#E55B6A" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      )}

      {name === 'lock' && (
        <g>
          <path d="M21 29 L21 20 A11 11 0 0 1 43 20 L43 29" fill="none" stroke={stroke} strokeWidth="4.5" strokeLinecap="round" />
          <rect x="14" y="28" width="36" height="26" rx="8" fill="#FFD166" stroke={stroke} strokeWidth="4" />
          <circle cx="32" cy="40" r="4" fill={stroke} />
          <line x1="32" y1="43" x2="32" y2="48" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {name === 'flower' && (
        <g>
          <circle cx="32" cy="17" r="10" fill="#FF8FA3" stroke={stroke} strokeWidth="3.2" />
          <circle cx="46" cy="27" r="10" fill="#FF8FA3" stroke={stroke} strokeWidth="3.2" />
          <circle cx="41" cy="44" r="10" fill="#FF8FA3" stroke={stroke} strokeWidth="3.2" />
          <circle cx="23" cy="44" r="10" fill="#FF8FA3" stroke={stroke} strokeWidth="3.2" />
          <circle cx="18" cy="27" r="10" fill="#FF8FA3" stroke={stroke} strokeWidth="3.2" />
          <circle cx="32" cy="32" r="10" fill="#FFD166" stroke={stroke} strokeWidth="3.2" />
        </g>
      )}

      {name === 'bud' && (
        <g>
          <circle cx="32" cy="18" r="9" fill="#FFE082" stroke={stroke} strokeWidth="3.2" />
          <circle cx="45" cy="28" r="9" fill="#FFE082" stroke={stroke} strokeWidth="3.2" />
          <circle cx="40" cy="43" r="9" fill="#FFE082" stroke={stroke} strokeWidth="3.2" />
          <circle cx="24" cy="43" r="9" fill="#FFE082" stroke={stroke} strokeWidth="3.2" />
          <circle cx="19" cy="28" r="9" fill="#FFE082" stroke={stroke} strokeWidth="3.2" />
          <circle cx="32" cy="32" r="9.5" fill="#FF9457" stroke={stroke} strokeWidth="3.2" />
        </g>
      )}

      {name === 'sprout' && (
        <g>
          <path d="M32 52 L32 30" stroke="#3BA453" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M32 34 C16 32, 12 18, 24 16 C31 15, 33 25, 32 34 Z" fill="#6ED9A1" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M32 30 C48 28, 52 14, 40 12 C33 11, 31 21, 32 30 Z" fill="#48C78E" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <ellipse cx="32" cy="53" rx="16" ry="5" fill="#D9A36B" stroke={stroke} strokeWidth="3" />
        </g>
      )}

      {name === 'sun' && (
        <g>
          <g stroke="#FFB830" strokeWidth="4.5" strokeLinecap="round">
            <line x1="32" y1="6" x2="32" y2="13" />
            <line x1="32" y1="51" x2="32" y2="58" />
            <line x1="6" y1="32" x2="13" y2="32" />
            <line x1="51" y1="32" x2="58" y2="32" />
            <line x1="14" y1="14" x2="19" y2="19" />
            <line x1="45" y1="45" x2="50" y2="50" />
            <line x1="50" y1="14" x2="45" y2="19" />
            <line x1="19" y1="45" x2="14" y2="50" />
          </g>
          <circle cx="32" cy="32" r="15" fill="#FFD166" stroke={stroke} strokeWidth="3.8" />
        </g>
      )}

      {name === 'hanamaru' && (
        <g>
          <path
            d="M32 7 C38 7 42 13 48 12 C54 11 57 18 55 24 C59 29 58 37 53 41 C55 47 49 54 42 52 C38 58 28 58 23 52 C16 54 10 47 12 41 C7 37 6 29 10 24 C8 18 11 11 17 12 C23 13 26 7 32 7 Z"
            fill="#FFE0E6"
            stroke="#E5536A"
            strokeWidth="4"
          />
          <path d="M32 19 A13 13 0 1 1 20 35 A9 9 0 1 1 36 33" fill="none" stroke="#E5536A" strokeWidth="4.2" strokeLinecap="round" />
        </g>
      )}

      {name === 'replay' && (
        <g>
          <path d="M49 32 A17 17 0 1 1 43 18" fill="none" stroke="#C97300" strokeWidth="5.5" strokeLinecap="round" />
          <polygon points="48,11 49,25 36,22" fill="#C97300" stroke="#C97300" strokeWidth="2" strokeLinejoin="round" />
        </g>
      )}

      {name === 'next' && (
        <polygon points="20,14 49,32 20,50" fill="currentColor" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
      )}

      {name === 'sparkle' && (
        <path d="M32 6 L38 24 L56 30 L38 36 L32 54 L26 36 L8 30 L26 24 Z" fill="#FFD166" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
      )}

      {/* === 6単元の統一イラストアイコン === */}
      {name === 'shape_roll' && (
        <g>
          <path d="M32 10 C32 6 38 6 38 10" fill="none" stroke="#4D8B31" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="35" r="22" fill="#43B05C" stroke={stroke} strokeWidth="3.8" />
          <path d="M22 16 Q18 35 22 54 M32 14 Q29 35 32 56 M42 16 Q46 35 42 54" fill="none" stroke="#1E6B34" strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="24" cy="25" rx="5" ry="3" transform="rotate(-30 24 25)" fill="#FFFFFF" opacity="0.6" />
        </g>
      )}

      {name === 'shapes' && (
        <g>
          <circle cx="24" cy="36" r="15" fill="#FF9F43" stroke={stroke} strokeWidth="3.8" />
          <polygon points="40,14 56,48 24,48" fill="#58B4F5" stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
        </g>
      )}

      {name === 'playground' && (
        <g>
          <path d="M10 46 A22 22 0 0 1 54 46" fill="none" stroke="#FF758F" strokeWidth="7" strokeLinecap="round" />
          <path d="M17 46 A15 15 0 0 1 47 46" fill="none" stroke="#FFD166" strokeWidth="7" strokeLinecap="round" />
          <path d="M24 46 A8 8 0 0 1 40 46" fill="none" stroke="#58B4F5" strokeWidth="7" strokeLinecap="round" />
        </g>
      )}

      {name === 'words_hama' && (
        <g>
          <line x1="32" y1="36" x2="32" y2="56" stroke="#3BA453" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M32 52 C20 50 16 42 22 40 C27 38 30 45 32 50" fill="#5CD68D" stroke={stroke} strokeWidth="3" />
          <path d="M18 16 C18 34 24 40 32 40 C40 40 46 34 46 16 L39 23 L32 12 L25 23 Z" fill="#FF758F" stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
        </g>
      )}

      {name === 'counting' && (
        <g>
          <ellipse cx="23" cy="18" rx="6" ry="13" transform="rotate(-10 23 18)" fill="#FFFDF7" stroke={stroke} strokeWidth="3.6" />
          <ellipse cx="41" cy="18" rx="6" ry="13" transform="rotate(10 41 18)" fill="#FFFDF7" stroke={stroke} strokeWidth="3.6" />
          <ellipse cx="23" cy="18" rx="2.5" ry="7" transform="rotate(-10 23 18)" fill="#FFA6B2" />
          <ellipse cx="41" cy="18" rx="2.5" ry="7" transform="rotate(10 41 18)" fill="#FFA6B2" />
          <ellipse cx="32" cy="40" rx="18" ry="15" fill="#FFFDF7" stroke={stroke} strokeWidth="3.8" />
          <circle cx="25" cy="38" r="2.8" fill={stroke} />
          <circle cx="39" cy="38" r="2.8" fill={stroke} />
          <ellipse cx="32" cy="44" rx="3" ry="2" fill="#FF758F" />
        </g>
      )}

      {name === 'trace_45' && (
        <g>
          <rect x="8" y="8" width="48" height="48" rx="14" fill="#E8F6FF" stroke="#58B4F5" strokeWidth="3.6" />
          {/* 太い点線のなぞり道（4の形） */}
          <path d="M32 16 L18 37 H38" fill="none" stroke="#FF9457" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 0" opacity="0.35" />
          <path d="M32 16 L18 37 H38" fill="none" stroke="#2482C7" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="5 5" />
          <line x1="32" y1="26" x2="32" y2="48" stroke="#2482C7" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="5 5" />
          {/* かわいいクレヨン */}
          <g transform="translate(36 22) rotate(32)">
            <rect x="0" y="6" width="11" height="22" rx="3" fill="#FF758F" stroke={stroke} strokeWidth="2.8" />
            <polygon points="0,6 11,6 5.5,-3" fill="#FFD166" stroke={stroke} strokeWidth="2.6" strokeLinejoin="round" />
            <line x1="2" y1="14" x2="9" y2="14" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
          {/* きらきら星 */}
          <path d="M16 17 L18 13 L20 17 L24 19 L20 21 L18 25 L16 21 L12 19 Z" fill="#FFD166" stroke="#D97706" strokeWidth="1.4" />
        </g>
      )}

      {name === 'vehicles' && (
        <g>
          <rect x="10" y="24" width="44" height="22" rx="7" fill="#FF595E" stroke={stroke} strokeWidth="3.8" />
          <rect x="36" y="28" width="12" height="9" rx="3" fill="#BAE6FD" stroke={stroke} strokeWidth="2.6" />
          <rect x="15" y="16" width="18" height="7" rx="3" fill="#FFD166" stroke={stroke} strokeWidth="3" />
          <circle cx="21" cy="48" r="7" fill="#3A2E2E" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="44" cy="48" r="7" fill="#3A2E2E" stroke="#FFFFFF" strokeWidth="2.5" />
        </g>
      )}

      {name === 'chopsticks' && (
        <g>
          <circle cx="32" cy="42" r="14" fill="#FFFDF7" stroke={stroke} strokeWidth="3.8" />
          <rect x="26" y="45" width="12" height="10" rx="2" fill="#2F3B52" />
          <line x1="12" y1="16" x2="52" y2="28" stroke="#D48A3B" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="12" y1="26" x2="52" y2="33" stroke="#C27428" strokeWidth="5.5" strokeLinecap="round" />
        </g>
      )}

      {name === 'book' && (
        <g>
          <path d="M10 16 L31 20 L31 52 L10 48 Z" fill="#FFF3D1" stroke={stroke} strokeWidth="3.6" strokeLinejoin="round" />
          <path d="M54 16 L33 20 L33 52 L54 48 Z" fill="#E8F6FF" stroke={stroke} strokeWidth="3.6" strokeLinejoin="round" />
        </g>
      )}

      {name === 'shield' && (
        <g>
          <path d="M32 8 L52 16 V32 C52 45 43 53 32 58 C21 53 12 45 12 32 V16 Z" fill="#E7F9EC" stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
          <path d="M23 32 L29 38 L42 25" fill="none" stroke="#38B261" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {name === 'clock' && (
        <g>
          <circle cx="32" cy="32" r="22" fill="#FFF7EB" stroke={stroke} strokeWidth="3.8" />
          <path d="M32 19 V32 L41 37" fill="none" stroke="#FF823A" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="3" fill={stroke} />
        </g>
      )}

      {name === 'warning' && (
        <g>
          <path d="M32 10 L55 52 H9 Z" fill="#FFE8A3" stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
          <line x1="32" y1="25" x2="32" y2="39" stroke="#D14362" strokeWidth="4.8" strokeLinecap="round" />
          <circle cx="32" cy="46" r="3" fill="#D14362" />
        </g>
      )}

      {name === 'bulb' && (
        <g>
          <path d="M32 10 C21 10 14 18 14 27 C14 34 18 39 23 42 V48 H41 V42 C46 39 50 34 50 27 C50 18 43 10 32 10 Z" fill="#FFE899" stroke={stroke} strokeWidth="3.6" strokeLinejoin="round" />
          <line x1="25" y1="54" x2="39" y2="54" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          <path d="M26 24 C27 19 31 17 35 18" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      )}

      {name === 'chevron' && (
        <path d="M20 26 L32 38 L44 26" fill="none" stroke={stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      )}

      {name === 'check' && (
        <g>
          <circle cx="32" cy="32" r="22" fill="#48C78E" stroke={stroke} strokeWidth="3.4" />
          <path d="M21 33 L29 41 L44 24" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {name === 'chart' && (
        <g>
          <rect x="12" y="34" width="10" height="20" rx="3.5" fill="#58B4F5" stroke={stroke} strokeWidth="3.2" />
          <rect x="27" y="22" width="10" height="32" rx="3.5" fill="#FF9457" stroke={stroke} strokeWidth="3.2" />
          <rect x="42" y="12" width="10" height="42" rx="3.5" fill="#FF758F" stroke={stroke} strokeWidth="3.2" />
        </g>
      )}
    </svg>
  );
}
