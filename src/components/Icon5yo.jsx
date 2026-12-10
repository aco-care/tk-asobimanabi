import React from 'react';
import { getIconAsset } from '../utils/assetOverrides';

/**
 * TKあそびまなび 5さい 統一オリジナルSVGアイコンセット
 * - 生OS絵文字を廃止し、2歳児アプリとも世界観を揃えたやさしいココア色輪郭で統一
 * - `src/assets/icons/<name>.png|svg|webp` に画像を置くだけで自動差し替え可能
 */
export default function Icon5yo({ name, size = 24, className = '' }) {
  const overrideUrl = getIconAsset(name);
  if (overrideUrl) {
    return (
      <img
        src={overrideUrl}
        alt=""
        width={size}
        height={size}
        className={`icon5-svg icon5-img ${className}`}
        aria-hidden="true"
        style={{ width: size, height: size, objectFit: 'contain' }}
      />
    );
  }

  const stroke = '#4A3735';

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={`icon5-svg ${className}`}
      aria-hidden="true"
    >
      {name === 'sun' && (
        <g>
          <circle cx="32" cy="32" r="14" fill="#FFD166" stroke={stroke} strokeWidth="3.8" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line key={deg} x1="32" y1="7" x2="32" y2="13" stroke="#FF9F1C" strokeWidth="4.5" strokeLinecap="round" transform={`rotate(${deg} 32 32)`} />
          ))}
        </g>
      )}

      {name === 'sprout' && (
        <g>
          <path d="M16 52 H48" stroke="#A67C52" strokeWidth="5" strokeLinecap="round" />
          <line x1="32" y1="50" x2="32" y2="30" stroke="#48C78E" strokeWidth="5" strokeLinecap="round" />
          <path d="M32 32 C20 32 14 22 20 16 C27 12 32 22 32 30 Z" fill="#6BE0A0" stroke={stroke} strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M32 30 C44 30 50 20 44 14 C37 10 32 20 32 28 Z" fill="#48C78E" stroke={stroke} strokeWidth="3.4" strokeLinejoin="round" />
        </g>
      )}

      {name === 'flower' && (
        <g>
          {[0, 72, 144, 216, 288].map((deg) => (
            <circle key={deg} cx="32" cy="18" r="11" fill="#FF8FA3" stroke={stroke} strokeWidth="3.2" transform={`rotate(${deg} 32 32)`} />
          ))}
          <circle cx="32" cy="32" r="10" fill="#FFE066" stroke={stroke} strokeWidth="3.2" />
        </g>
      )}

      {name === 'star' && (
        <path
          d="M32 8 L39 23 L55 25 L43 36 L46 53 L32 45 L18 53 L21 36 L9 25 L25 23 Z"
          fill="#FFD166"
          stroke={stroke}
          strokeWidth="3.6"
          strokeLinejoin="round"
        />
      )}

      {name === 'flame' && (
        <g>
          <path d="M32 8 C46 21 52 33 48 45 C45 53 39 56 32 56 C25 56 19 53 16 45 C12 33 18 21 32 8 Z" fill="#FF823A" stroke={stroke} strokeWidth="3.6" strokeLinejoin="round" />
          <path d="M32 25 C39 33 41 42 38 49 C36 52 34 53 32 53 C30 53 28 52 26 49 C23 42 25 33 32 25 Z" fill="#FFE066" />
        </g>
      )}

      {name === 'sound_on' && (
        <g>
          <path d="M12 24 H22 L35 13 V51 L22 40 H12 Z" fill="#FF9457" stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
          <path d="M43 22 C49 27 49 37 43 42" fill="none" stroke="#42A5F5" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M49 15 C58 23 58 41 49 49" fill="none" stroke="#42A5F5" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      )}

      {name === 'sound_off' && (
        <g>
          <path d="M12 24 H22 L35 13 V51 L22 40 H12 Z" fill="#D5C8BE" stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
          <line x1="42" y1="23" x2="55" y2="41" stroke="#E05263" strokeWidth="4.8" strokeLinecap="round" />
          <line x1="55" y1="23" x2="42" y2="41" stroke="#E05263" strokeWidth="4.8" strokeLinecap="round" />
        </g>
      )}

      {name === 'lock' && (
        <g>
          <path d="M21 29 V22 C21 15 43 15 43 22 V29" fill="none" stroke={stroke} strokeWidth="4.5" strokeLinecap="round" />
          <rect x="14" y="28" width="36" height="26" rx="8" fill="#FFD166" stroke={stroke} strokeWidth="3.8" />
          <circle cx="32" cy="41" r="4" fill={stroke} />
        </g>
      )}

      {name === 'home' && (
        <g>
          <path d="M10 31 L32 12 L54 31" fill="none" stroke="#FF758F" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 29 V53 H48 V29" fill="#FFF7EB" stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
          <rect x="26" y="38" width="12" height="15" rx="3" fill="#FFB830" stroke={stroke} strokeWidth="3" />
        </g>
      )}

      {name === 'rocket' && (
        <g>
          <path d="M32 9 C42 17 46 30 43 44 H21 C18 30 22 17 32 9 Z" fill="#FFFDF7" stroke={stroke} strokeWidth="3.6" strokeLinejoin="round" />
          <path d="M25 17 H39 L32 9 Z" fill="#FF6B6B" stroke={stroke} strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="32" cy="28" r="5.5" fill="#70C4FF" stroke={stroke} strokeWidth="3" />
          <path d="M21 36 L12 45 L21 44 Z" fill="#FF6B6B" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
          <path d="M43 36 L52 45 L43 44 Z" fill="#FF6B6B" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
          <path d="M27 45 L32 56 L37 45 Z" fill="#FFD166" stroke="#FF823A" strokeWidth="2.6" strokeLinejoin="round" />
        </g>
      )}

      {name === 'cube3d' && (
        <g>
          <polygon points="32,10 53,21 32,32 11,21" fill="#8CD4FF" stroke={stroke} strokeWidth="3.6" strokeLinejoin="round" />
          <polygon points="11,21 32,32 32,54 11,43" fill="#4BA3F0" stroke={stroke} strokeWidth="3.6" strokeLinejoin="round" />
          <polygon points="53,21 32,32 32,54 53,43" fill="#2F7ED8" stroke={stroke} strokeWidth="3.6" strokeLinejoin="round" />
        </g>
      )}

      {name === 'crayon' && (
        <g>
          <rect x="8" y="8" width="48" height="48" rx="14" fill="#FFF1F5" stroke="#FF758F" strokeWidth="3.4" />
          <path d="M16 42 Q26 24 38 40" fill="none" stroke="#FF9457" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="5 5" />
          <g transform="translate(36 16) rotate(32)">
            <rect x="0" y="6" width="11" height="24" rx="3" fill="#FF758F" stroke={stroke} strokeWidth="2.8" />
            <polygon points="0,6 11,6 5.5,-3" fill="#FFD166" stroke={stroke} strokeWidth="2.6" strokeLinejoin="round" />
          </g>
        </g>
      )}

      {name === 'mirror' && (
        <g>
          <ellipse cx="32" cy="29" rx="18" ry="20" fill="#B8E4FF" stroke="#4BA3F0" strokeWidth="4" />
          <ellipse cx="32" cy="29" rx="13" ry="15" fill="#E6F5FF" stroke={stroke} strokeWidth="2.4" />
          <path d="M24 22 L30 16 M24 30 L34 20" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="28" y="48" width="8" height="9" rx="3" fill="#FFD166" stroke={stroke} strokeWidth="3" />
        </g>
      )}

      {name === 'map' && (
        <g>
          <polygon points="10,16 25,12 25,48 10,52" fill="#FFF3D1" stroke={stroke} strokeWidth="3.4" strokeLinejoin="round" />
          <polygon points="25,12 40,17 40,53 25,48" fill="#E6FAF1" stroke={stroke} strokeWidth="3.4" strokeLinejoin="round" />
          <polygon points="40,17 54,12 54,48 40,53" fill="#E8F6FF" stroke={stroke} strokeWidth="3.4" strokeLinejoin="round" />
          <circle cx="32" cy="30" r="5" fill="#FF6B6B" stroke={stroke} strokeWidth="2.5" />
        </g>
      )}

      {name === 'hanamaru' && (
        <g>
          <circle cx="32" cy="32" r="19" fill="none" stroke="#FF5E7E" strokeWidth="5.5" />
          <path d="M32 23 C38 23 41 29 37 35 C33 41 24 40 22 33 C20 26 27 19 35 20" fill="none" stroke="#FF5E7E" strokeWidth="4" strokeLinecap="round" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <circle key={deg} cx="32" cy="10" r="4.5" fill="#FF8FA3" transform={`rotate(${deg} 32 32)`} />
          ))}
        </g>
      )}

      {name === 'sparkle' && (
        <path
          d="M32 8 L38 26 L56 32 L38 38 L32 56 L26 38 L8 32 L26 26 Z"
          fill="#FFD166"
          stroke={stroke}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
      )}

      {name === 'chart' && (
        <g>
          <rect x="12" y="34" width="10" height="20" rx="3.5" fill="#58B4F5" stroke={stroke} strokeWidth="3.2" />
          <rect x="27" y="22" width="10" height="32" rx="3.5" fill="#FF9457" stroke={stroke} strokeWidth="3.2" />
          <rect x="42" y="12" width="10" height="42" rx="3.5" fill="#FF758F" stroke={stroke} strokeWidth="3.2" />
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

      {name === 'warning' && (
        <g>
          <path d="M32 10 L55 52 H9 Z" fill="#FFE8A3" stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
          <line x1="32" y1="25" x2="32" y2="39" stroke="#D14362" strokeWidth="4.8" strokeLinecap="round" />
          <circle cx="32" cy="46" r="3" fill="#D14362" />
        </g>
      )}

      {name === 'settings' && (
        <g>
          <circle cx="32" cy="32" r="18" fill="#FFF3E5" stroke={stroke} strokeWidth="3.8" />
          <circle cx="32" cy="32" r="7" fill="#FF9457" stroke={stroke} strokeWidth="3.2" />
        </g>
      )}

      {name === 'next' && (
        <path d="M22 14 L46 32 L22 50 Z" fill="#FFFFFF" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
      )}

      {name === 'moon' && (
        <path d="M40 12 C24 14 14 26 16 40 C18 50 28 56 40 54 C30 49 27 38 30 27 C32 20 35 15 40 12 Z" fill="#FFD166" stroke={stroke} strokeWidth="3.6" strokeLinejoin="round" />
      )}

      {name === 'calc' && (
        <g>
          <rect x="12" y="10" width="40" height="44" rx="10" fill="#E8F6FF" stroke={stroke} strokeWidth="3.6" />
          <line x1="23" y1="26" x2="33" y2="26" stroke="#FF823A" strokeWidth="4" strokeLinecap="round" />
          <line x1="28" y1="21" x2="28" y2="31" stroke="#FF823A" strokeWidth="4" strokeLinecap="round" />
          <line x1="37" y1="40" x2="45" y2="40" stroke="#4BA3F0" strokeWidth="4" strokeLinecap="round" />
          <line x1="37" y1="46" x2="45" y2="46" stroke="#4BA3F0" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {name === 'words' && (
        <g>
          <rect x="10" y="12" width="44" height="36" rx="12" fill="#FFF0F4" stroke={stroke} strokeWidth="3.6" />
          <polygon points="22,48 28,56 34,48" fill="#FFF0F4" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
          <text x="32" y="37" textAnchor="middle" fill="#D14362" fontSize="22" fontWeight="900">あ</text>
        </g>
      )}

      {name === 'globe' && (
        <g>
          <circle cx="32" cy="32" r="22" fill="#7DD3FC" stroke={stroke} strokeWidth="3.6" />
          <path d="M18,22 Q28,16 34,26 Q28,36 20,34 Z" fill="#6EE7B7" stroke={stroke} strokeWidth="2.2" />
          <path d="M38,24 Q48,22 50,34 Q44,44 36,38 Z" fill="#4ADE80" stroke={stroke} strokeWidth="2.2" />
          <path d="M24,42 Q34,40 38,50 Q28,54 22,48 Z" fill="#86EFAC" stroke={stroke} strokeWidth="2.2" />
          <ellipse cx="32" cy="32" rx="11" ry="22" fill="none" stroke={stroke} strokeWidth="2" opacity="0.45" />
          <line x1="10" y1="32" x2="54" y2="32" stroke={stroke} strokeWidth="2" opacity="0.45" />
        </g>
      )}
    </svg>
  );
}
