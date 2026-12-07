import React from 'react';

/**
 * TKあそびまなび 2さい 統一タッチ・オリジナル絵本SVGイラスト集
 * は行・ま行（全37語）、数え方（全12種）、乗り物（全8種）、おはし用たべもの（3種）を
 * すべてピヨたまと同じ「あたたかいココア色の丸い輪郭＋パステル塗り」で描き起こしています。
 */
export default function BookArt2yo({ kind, size = 104, className = '' }) {
  const stroke = '#4A3735';

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={`book-art-svg ${className}`}
      role="img"
      aria-label={kind}
    >
      {/* ================= は行（p.5〜10） ================= */}
      {kind === 'hana' && (
        <g>
          <line x1="60" y1="62" x2="60" y2="104" stroke="#3BA453" strokeWidth="7" strokeLinecap="round" />
          <path d="M60 96 C38 92 32 76 44 72 C52 70 57 82 60 92" fill="#5CD68D" stroke={stroke} strokeWidth="4" />
          <path d="M60 96 C82 92 88 76 76 72 C68 70 63 82 60 92" fill="#48C78E" stroke={stroke} strokeWidth="4" />
          <path d="M34 26 C34 56 44 68 60 68 C76 68 86 56 86 26 L73 39 L60 18 L47 39 Z" fill="#FF758F" stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
        </g>
      )}
      {kind === 'hasami' && (
        <g>
          <line x1="36" y1="78" x2="86" y2="24" stroke="#CBD5E1" strokeWidth="10" strokeLinecap="round" />
          <line x1="84" y1="78" x2="34" y2="24" stroke="#E2E8F0" strokeWidth="10" strokeLinecap="round" />
          <line x1="36" y1="78" x2="86" y2="24" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="84" y1="78" x2="34" y2="24" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="60" cy="52" r="5" fill="#FFD166" stroke={stroke} strokeWidth="3" />
          <circle cx="38" cy="86" r="15" fill="none" stroke="#FF758F" strokeWidth="8" />
          <circle cx="82" cy="86" r="15" fill="none" stroke="#FF758F" strokeWidth="8" />
        </g>
      )}
      {kind === 'hako' && (
        <g>
          <rect x="24" y="42" width="72" height="58" rx="8" fill="#FFE082" stroke={stroke} strokeWidth="4.5" />
          <rect x="20" y="32" width="80" height="18" rx="6" fill="#FFD166" stroke={stroke} strokeWidth="4.5" />
          <rect x="52" y="32" width="16" height="68" fill="#FF758F" stroke={stroke} strokeWidth="3.5" />
          <path d="M60 32 C46 14 32 18 38 30 C44 36 55 34 60 32 Z" fill="#FF758F" stroke={stroke} strokeWidth="3.5" />
          <path d="M60 32 C74 14 88 18 82 30 C76 36 65 34 60 32 Z" fill="#FF758F" stroke={stroke} strokeWidth="3.5" />
        </g>
      )}
      {kind === 'hiza' && (
        <g>
          <path d="M46 18 L52 58 L38 102" fill="none" stroke="#FFCCA8" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M46 18 L52 58 L38 102" fill="none" stroke={stroke} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="64" cy="58" r="13" fill="#FF8FA3" opacity="0.45" />
          <path d="M84 58 L70 58" stroke="#E54D3D" strokeWidth="5" strokeLinecap="round" />
          <polygon points="66,58 76,51 76,65" fill="#E54D3D" />
        </g>
      )}
      {kind === 'hiji' && (
        <g>
          <path d="M74 26 L74 68 L34 68" fill="none" stroke="#FFCCA8" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M74 26 L74 68 L34 68" fill="none" stroke={stroke} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="80" cy="74" r="13" fill="#FF8FA3" opacity="0.5" />
          <circle cx="30" cy="68" r="10" fill="#FFCCA8" stroke={stroke} strokeWidth="4" />
        </g>
      )}
      {kind === 'hi' && (
        <g>
          <path d="M60 16 C82 40 94 60 88 82 C84 96 72 104 60 104 C48 104 36 96 32 82 C26 60 38 40 60 16 Z" fill="#FF7849" stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M60 44 C72 60 76 74 72 86 C68 94 64 98 60 98 C56 98 52 94 48 86 C44 74 48 60 60 44 Z" fill="#FFD166" />
        </g>
      )}
      {kind === 'fue' && (
        <g>
          <path d="M22 48 L66 48 A24 24 0 1 1 56 94 L50 74 L22 66 Z" fill="#58B4F5" stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
          <circle cx="70" cy="70" r="9" fill="#FFFDF7" stroke={stroke} strokeWidth="3.5" />
          <path d="M96 36 L106 26 M98 48 L110 46" stroke="#FFB830" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}
      {kind === 'fuyu' && (
        <g>
          <circle cx="60" cy="80" r="24" fill="#FFFFFF" stroke={stroke} strokeWidth="4" />
          <circle cx="60" cy="46" r="18" fill="#FFFFFF" stroke={stroke} strokeWidth="4" />
          <rect x="44" y="20" width="32" height="12" rx="4" fill="#FF6B6B" stroke={stroke} strokeWidth="3.5" />
          <rect x="42" y="59" width="36" height="9" rx="4" fill="#58B4F5" stroke={stroke} strokeWidth="3" />
          <circle cx="53" cy="44" r="3" fill={stroke} />
          <circle cx="67" cy="44" r="3" fill={stroke} />
          <circle cx="60" cy="76" r="3.5" fill="#FF9457" />
          <circle cx="60" cy="88" r="3.5" fill="#FF9457" />
        </g>
      )}
      {kind === 'fuusen' && (
        <g>
          <path d="M60 80 Q54 94 64 106" fill="none" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="60" cy="48" rx="30" ry="34" fill="#FF758F" stroke={stroke} strokeWidth="4.5" />
          <polygon points="54,82 66,82 60,76" fill="#FF758F" stroke={stroke} strokeWidth="3" />
          <ellipse cx="48" cy="36" rx="7" ry="11" transform="rotate(-22 48 36)" fill="#FFFFFF" opacity="0.55" />
        </g>
      )}
      {kind === 'futatsu' && (
        <g>
          <rect x="44" y="20" width="14" height="44" rx="7" transform="rotate(-14 51 42)" fill="#FFCCA8" stroke={stroke} strokeWidth="4" />
          <rect x="64" y="20" width="14" height="44" rx="7" transform="rotate(14 71 42)" fill="#FFCCA8" stroke={stroke} strokeWidth="4" />
          <rect x="34" y="56" width="52" height="42" rx="20" fill="#FFCCA8" stroke={stroke} strokeWidth="4.5" />
        </g>
      )}
      {kind === 'hebi' && (
        <g>
          <path d="M24 88 C24 66 56 66 56 84 C56 96 86 96 86 70 C86 48 44 48 44 34" fill="none" stroke="#5CD68D" strokeWidth="18" strokeLinecap="round" />
          <path d="M24 88 C24 66 56 66 56 84 C56 96 86 96 86 70 C86 48 44 48 44 34" fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          <circle cx="44" cy="32" r="14" fill="#5CD68D" stroke={stroke} strokeWidth="4" />
          <circle cx="39" cy="29" r="3" fill={stroke} />
          <path d="M30 34 L20 34 L16 30 M20 34 L16 38" fill="none" stroke="#FF595E" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}
      {kind === 'hechima' && (
        <g>
          <ellipse cx="60" cy="62" rx="22" ry="40" transform="rotate(18 60 62)" fill="#62C462" stroke={stroke} strokeWidth="4.5" />
          <path d="M52 26 Q58 62 48 96 M68 28 Q74 62 64 96" fill="none" stroke="#2F853B" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M72 24 L80 14" stroke="#4D8B31" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}
      {kind === 'heta' && (
        <g>
          <circle cx="60" cy="68" r="34" fill="#FF595E" stroke={stroke} strokeWidth="4.5" />
          <path d="M60 36 L44 26 L54 42 L34 44 L54 50 L60 44 L66 50 L86 44 L66 42 L76 26 Z" fill="#48C78E" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="60" y1="18" x2="60" y2="36" stroke="#3BA453" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
      {kind === 'heya' && (
        <g>
          <polygon points="18,56 60,20 102,56" fill="#FF8F6B" stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
          <rect x="26" y="54" width="68" height="46" rx="6" fill="#FFF7EB" stroke={stroke} strokeWidth="4.5" />
          <rect x="36" y="66" width="20" height="20" rx="4" fill="#BAE6FD" stroke={stroke} strokeWidth="3.5" />
          <rect x="66" y="64" width="18" height="36" rx="4" fill="#FFD166" stroke={stroke} strokeWidth="3.5" />
        </g>
      )}
      {kind === 'hei' && (
        <g>
          <rect x="18" y="34" width="84" height="62" rx="6" fill="#D98A6C" stroke={stroke} strokeWidth="4.5" />
          <line x1="18" y1="54" x2="102" y2="54" stroke={stroke} strokeWidth="3.5" />
          <line x1="18" y1="74" x2="102" y2="74" stroke={stroke} strokeWidth="3.5" />
          <line x1="46" y1="34" x2="46" y2="54" stroke={stroke} strokeWidth="3.5" />
          <line x1="74" y1="34" x2="74" y2="54" stroke={stroke} strokeWidth="3.5" />
          <line x1="60" y1="54" x2="60" y2="74" stroke={stroke} strokeWidth="3.5" />
          <line x1="46" y1="74" x2="46" y2="96" stroke={stroke} strokeWidth="3.5" />
          <line x1="74" y1="74" x2="74" y2="96" stroke={stroke} strokeWidth="3.5" />
        </g>
      )}
      {kind === 'hoshi' && (
        <polygon points="60,14 73,44 106,46 80,67 89,99 60,80 31,99 40,67 14,46 47,44" fill="#FFD166" stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
      )}
      {kind === 'houseki' && (
        <g>
          <polygon points="36,28 84,28 102,52 60,98 18,52" fill="#7DD3FC" stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
          <polygon points="36,28 84,28 74,52 46,52" fill="#BAE6FD" stroke={stroke} strokeWidth="3" />
          <line x1="46" y1="52" x2="60" y2="98" stroke={stroke} strokeWidth="3" />
          <line x1="74" y1="52" x2="60" y2="98" stroke={stroke} strokeWidth="3" />
        </g>
      )}
      {kind === 'hon' && (
        <g>
          <rect x="26" y="20" width="68" height="80" rx="8" fill="#58B4F5" stroke={stroke} strokeWidth="4.5" />
          <rect x="26" y="20" width="16" height="80" rx="4" fill="#2482C7" stroke={stroke} strokeWidth="4" />
          <rect x="50" y="34" width="32" height="18" rx="4" fill="#FFFDF7" stroke={stroke} strokeWidth="3" />
          <circle cx="66" cy="74" r="10" fill="#FFD166" stroke={stroke} strokeWidth="3" />
        </g>
      )}
      {kind === 'houki' && (
        <g>
          <line x1="86" y1="18" x2="48" y2="66" stroke="#C98A4B" strokeWidth="9" strokeLinecap="round" />
          <path d="M40 58 L60 72 L46 102 L18 82 Z" fill="#F2C97D" stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
          <line x1="32" y1="90" x2="42" y2="74" stroke={stroke} strokeWidth="3" />
          <line x1="40" y1="96" x2="50" y2="80" stroke={stroke} strokeWidth="3" />
        </g>
      )}

      {/* ================= ま行（p.13〜18） ================= */}
      {kind === 'maru' && (
        <g>
          <circle cx="60" cy="60" r="40" fill="#FF9F43" stroke={stroke} strokeWidth="5" />
          <circle cx="48" cy="56" r="4" fill={stroke} />
          <circle cx="72" cy="56" r="4" fill={stroke} />
          <path d="M52 70 Q60 78 68 70" fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {kind === 'mame' && (
        <g>
          <path d="M22 70 C28 40 76 24 98 34 C94 64 50 86 22 70 Z" fill="#5CD68D" stroke={stroke} strokeWidth="4.5" />
          <circle cx="46" cy="60" r="10" fill="#A7F3D0" stroke={stroke} strokeWidth="3.5" />
          <circle cx="68" cy="48" r="10" fill="#A7F3D0" stroke={stroke} strokeWidth="3.5" />
          <circle cx="80" cy="86" r="10" fill="#48C78E" stroke={stroke} strokeWidth="3.5" />
        </g>
      )}
      {kind === 'machi' && (
        <g>
          <rect x="18" y="54" width="26" height="44" rx="4" fill="#FFD166" stroke={stroke} strokeWidth="4" />
          <rect x="46" y="32" width="28" height="66" rx="4" fill="#7DD3FC" stroke={stroke} strokeWidth="4" />
          <rect x="76" y="60" width="26" height="38" rx="4" fill="#FFA6B2" stroke={stroke} strokeWidth="4" />
          <polygon points="14,54 31,38 48,54" fill="#FF758F" stroke={stroke} strokeWidth="3.5" />
          <rect x="54" y="44" width="12" height="12" fill="#FFFDF7" />
          <rect x="54" y="64" width="12" height="12" fill="#FFFDF7" />
        </g>
      )}
      {kind === 'matsumushi' && (
        <g>
          <ellipse cx="62" cy="66" rx="28" ry="15" fill="#B68B4C" stroke={stroke} strokeWidth="4" />
          <circle cx="34" cy="62" r="11" fill="#C99E5E" stroke={stroke} strokeWidth="4" />
          <path d="M26 54 Q14 34 28 24 M30 52 Q24 30 42 22" fill="none" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M72 74 L88 94 M56 76 L50 96 M44 74 L34 92" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {kind === 'mizu' && (
        <g>
          <path d="M60 18 C60 18 92 58 92 76 A32 32 0 1 1 28 76 C28 58 60 18 60 18 Z" fill="#58B4F5" stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
          <ellipse cx="48" cy="70" rx="7" ry="12" transform="rotate(-18 48 70)" fill="#FFFFFF" opacity="0.6" />
        </g>
      )}
      {kind === 'michi' && (
        <g>
          <rect x="14" y="20" width="92" height="80" rx="14" fill="#A6EDB9" stroke={stroke} strokeWidth="4" />
          <polygon points="48,20 72,20 94,100 26,100" fill="#94A3B8" stroke={stroke} strokeWidth="4" />
          <line x1="60" y1="28" x2="60" y2="92" stroke="#FFFFFF" strokeWidth="5" strokeDasharray="10 8" strokeLinecap="round" />
        </g>
      )}
      {kind === 'mikan' && (
        <g>
          <ellipse cx="60" cy="66" rx="38" ry="33" fill="#FF9436" stroke={stroke} strokeWidth="4.5" />
          <path d="M60 34 C66 20 82 20 80 30 C76 36 66 36 60 34 Z" fill="#48C78E" stroke={stroke} strokeWidth="3.5" />
          <ellipse cx="44" cy="54" rx="8" ry="5" transform="rotate(-24 44 54)" fill="#FFFFFF" opacity="0.55" />
        </g>
      )}
      {kind === 'mushi' && (
        <g>
          <circle cx="60" cy="66" r="30" fill="#FF595E" stroke={stroke} strokeWidth="4.5" />
          <path d="M38 46 A22 22 0 0 1 82 46 Z" fill="#3A2E2E" />
          <line x1="60" y1="44" x2="60" y2="96" stroke={stroke} strokeWidth="4" />
          <circle cx="46" cy="64" r="5.5" fill="#3A2E2E" />
          <circle cx="74" cy="64" r="5.5" fill="#3A2E2E" />
          <circle cx="48" cy="80" r="5" fill="#3A2E2E" />
          <circle cx="72" cy="80" r="5" fill="#3A2E2E" />
          <path d="M48 28 L40 18 M72 28 L80 18" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {kind === 'mugi' && (
        <g>
          <path d="M36 98 Q58 64 78 24" fill="none" stroke="#D99B26" strokeWidth="5" strokeLinecap="round" />
          {[[56, 70], [64, 56], [72, 42], [48, 60], [56, 46], [64, 32]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="7" ry="12" transform={`rotate(${i < 3 ? 35 : -15} ${x} ${y})`} fill="#FFD166" stroke={stroke} strokeWidth="3" />
          ))}
        </g>
      )}
      {kind === 'muki' && (
        <g>
          <path d="M22 60 L72 60" stroke="#FF9457" strokeWidth="18" strokeLinecap="round" />
          <polygon points="98,60 66,34 66,86" fill="#FF9457" stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
        </g>
      )}
      {kind === 'mutsugorou' && (
        <g>
          <ellipse cx="64" cy="68" rx="34" ry="16" fill="#7A9E9F" stroke={stroke} strokeWidth="4.5" />
          <polygon points="94,68 108,54 108,82" fill="#7A9E9F" stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="38" cy="52" r="8" fill="#FFFFFF" stroke={stroke} strokeWidth="3.5" />
          <circle cx="37" cy="52" r="3.5" fill={stroke} />
          <circle cx="54" cy="68" r="3.5" fill="#BAE6FD" />
          <circle cx="68" cy="64" r="3.5" fill="#BAE6FD" />
          <circle cx="78" cy="70" r="3.5" fill="#BAE6FD" />
        </g>
      )}
      {kind === 'me' && (
        <g>
          <ellipse cx="38" cy="60" rx="18" ry="24" fill="#FFFFFF" stroke={stroke} strokeWidth="4.5" />
          <ellipse cx="82" cy="60" rx="18" ry="24" fill="#FFFFFF" stroke={stroke} strokeWidth="4.5" />
          <circle cx="42" cy="62" r="9" fill={stroke} />
          <circle cx="86" cy="62" r="9" fill={stroke} />
          <circle cx="39" cy="58" r="3" fill="#FFFFFF" />
          <circle cx="83" cy="58" r="3" fill="#FFFFFF" />
        </g>
      )}
      {kind === 'meiro' && (
        <g>
          <rect x="20" y="20" width="80" height="80" rx="10" fill="#FFFDF7" stroke={stroke} strokeWidth="4.5" />
          <path d="M20 46 L66 46 L66 34 M42 20 L42 34 M80 20 L80 68 L44 68 L44 82 L86 82 M20 74 L32 74" fill="none" stroke="#58B4F5" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {kind === 'megane' && (
        <g>
          <circle cx="36" cy="64" r="20" fill="#E0F4FF" stroke={stroke} strokeWidth="5.5" />
          <circle cx="84" cy="64" r="20" fill="#E0F4FF" stroke={stroke} strokeWidth="5.5" />
          <path d="M56 62 Q60 56 64 62" fill="none" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
          <line x1="16" y1="58" x2="10" y2="54" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
          <line x1="104" y1="58" x2="110" y2="54" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
        </g>
      )}
      {kind === 'medaka' && (
        <g>
          <ellipse cx="56" cy="62" rx="30" ry="14" fill="#FFD166" stroke={stroke} strokeWidth="4" />
          <polygon points="84,62 104,48 104,76" fill="#FFE699" stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="36" cy="58" r="4" fill={stroke} />
          <path d="M54 48 L64 38 L66 49" fill="#FFE699" stroke={stroke} strokeWidth="3" />
        </g>
      )}
      {kind === 'momo' && (
        <g>
          <path d="M60 28 C84 22 100 44 96 68 C92 92 70 100 60 98 C50 100 28 92 24 68 C20 44 36 22 60 28 Z" fill="#FFA6B8" stroke={stroke} strokeWidth="4.5" />
          <path d="M60 28 Q50 62 60 96" fill="none" stroke="#FF758F" strokeWidth="4" strokeLinecap="round" />
          <path d="M62 28 C72 14 88 18 82 28 Z" fill="#48C78E" stroke={stroke} strokeWidth="3.5" />
        </g>
      )}
      {kind === 'mochi' && (
        <g>
          <rect x="26" y="84" width="68" height="16" rx="4" fill="#E8B87D" stroke={stroke} strokeWidth="4" />
          <ellipse cx="60" cy="74" rx="34" ry="16" fill="#FFFDF7" stroke={stroke} strokeWidth="4" />
          <ellipse cx="60" cy="54" rx="24" ry="13" fill="#FFFDF7" stroke={stroke} strokeWidth="4" />
          <circle cx="60" cy="34" r="11" fill="#FF9436" stroke={stroke} strokeWidth="3.5" />
        </g>
      )}
      {kind === 'momiji' && (
        <g>
          <line x1="60" y1="84" x2="60" y2="106" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
          <path d="M60 16 L68 42 L94 34 L76 58 L98 72 L70 76 L60 88 L50 76 L22 72 L44 58 L26 34 L52 42 Z" fill="#FF6242" stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
        </g>
      )}

      {/* ================= かぞえかた（p.27〜31） ================= */}
      {kind === 'usagi' && (
        <g>
          <ellipse cx="46" cy="30" rx="10" ry="22" transform="rotate(-10 46 30)" fill="#FFFDF7" stroke={stroke} strokeWidth="4" />
          <ellipse cx="74" cy="30" rx="10" ry="22" transform="rotate(10 74 30)" fill="#FFFDF7" stroke={stroke} strokeWidth="4" />
          <ellipse cx="46" cy="30" rx="4.5" ry="13" transform="rotate(-10 46 30)" fill="#FFA6B2" />
          <ellipse cx="74" cy="30" rx="4.5" ry="13" transform="rotate(10 74 30)" fill="#FFA6B2" />
          <ellipse cx="60" cy="74" rx="32" ry="26" fill="#FFFDF7" stroke={stroke} strokeWidth="4.5" />
          <circle cx="48" cy="70" r="4.5" fill={stroke} />
          <circle cx="72" cy="70" r="4.5" fill={stroke} />
          <ellipse cx="60" cy="79" rx="4.5" ry="3" fill="#FF758F" />
        </g>
      )}
      {kind === 'choucho' && (
        <g>
          <ellipse cx="36" cy="48" rx="22" ry="20" fill="#FFD166" stroke={stroke} strokeWidth="4" />
          <ellipse cx="84" cy="48" rx="22" ry="20" fill="#FFD166" stroke={stroke} strokeWidth="4" />
          <ellipse cx="40" cy="76" rx="16" ry="15" fill="#FF9457" stroke={stroke} strokeWidth="4" />
          <ellipse cx="80" cy="76" rx="16" ry="15" fill="#FF9457" stroke={stroke} strokeWidth="4" />
          <rect x="54" y="34" width="12" height="54" rx="6" fill={stroke} />
          <path d="M56 34 Q46 18 38 22 M64 34 Q74 18 82 22" fill="none" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}
      {kind === 'tori' && (
        <g>
          <path d="M46 26 C46 14 58 14 58 24 C64 14 74 18 70 28 Z" fill="#FF595E" stroke={stroke} strokeWidth="3.5" />
          <ellipse cx="60" cy="68" rx="32" ry="26" fill="#FFFDF7" stroke={stroke} strokeWidth="4.5" />
          <circle cx="48" cy="58" r="4.5" fill={stroke} />
          <polygon points="28,62 16,68 28,74" fill="#FFB830" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M62 62 C78 60 82 76 66 80" fill="#FFE699" stroke={stroke} strokeWidth="3.5" />
        </g>
      )}
      {kind === 'ushi' && (
        <g>
          <ellipse cx="60" cy="66" rx="36" ry="28" fill="#FFFDF7" stroke={stroke} strokeWidth="4.5" />
          <circle cx="42" cy="52" r="11" fill="#3A2E2E" />
          <circle cx="80" cy="70" r="10" fill="#3A2E2E" />
          <ellipse cx="60" cy="82" rx="22" ry="14" fill="#FFC2CD" stroke={stroke} strokeWidth="4" />
          <circle cx="52" cy="82" r="3" fill={stroke} />
          <circle cx="68" cy="82" r="3" fill={stroke} />
          <circle cx="48" cy="60" r="4" fill={stroke} />
          <circle cx="72" cy="60" r="4" fill={stroke} />
          <path d="M36 42 Q26 26 38 24 M84 42 Q94 26 82 24" fill="none" stroke="#FFD166" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
      {kind === 'broccoli' && (
        <g>
          <rect x="48" y="64" width="24" height="36" rx="8" fill="#A6E394" stroke={stroke} strokeWidth="4.5" />
          <circle cx="40" cy="52" r="20" fill="#3BA453" stroke={stroke} strokeWidth="4.5" />
          <circle cx="80" cy="52" r="20" fill="#3BA453" stroke={stroke} strokeWidth="4.5" />
          <circle cx="60" cy="36" r="22" fill="#48C774" stroke={stroke} strokeWidth="4.5" />
        </g>
      )}
      {kind === 'toufu' && (
        <g>
          <polygon points="24,52 60,30 96,52 60,74" fill="#FFFFFF" stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
          <polygon points="24,52 60,74 60,96 24,74" fill="#F4F1EA" stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
          <polygon points="96,52 60,74 60,96 96,74" fill="#E6E1D6" stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
        </g>
      )}
      {kind === 'sakana' && (
        <g>
          <ellipse cx="54" cy="62" rx="34" ry="22" fill="#58B4F5" stroke={stroke} strokeWidth="4.5" />
          <polygon points="84,62 106,42 106,82" fill="#3B9AE0" stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
          <circle cx="36" cy="56" r="4.5" fill={stroke} />
          <path d="M52 54 Q60 62 52 70" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {kind === 'shizuku' && (
        <g>
          <path d="M60 18 C60 18 90 56 90 74 A30 30 0 1 1 30 74 C30 56 60 18 60 18 Z" fill="#7DD3FC" stroke={stroke} strokeWidth="4.5" />
          <ellipse cx="48" cy="68" rx="6" ry="12" transform="rotate(-18 48 68)" fill="#FFFFFF" opacity="0.65" />
        </g>
      )}
      {kind === 'tent' && (
        <g>
          <polygon points="16,94 60,24 104,94" fill="#FFB830" stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
          <polygon points="44,94 60,56 76,94" fill="#4A3735" />
        </g>
      )}
      {kind === 'hanabira' && (
        <path d="M60 98 C30 82 26 42 46 24 L60 36 L74 24 C94 42 90 82 60 98 Z" fill="#FFA6B8" stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
      )}
      {kind === 'kutsushita' && (
        <g>
          <path d="M44 20 L74 20 L74 68 C74 84 62 96 42 96 C26 96 22 80 34 70 L44 64 Z" fill="#FF8FA3" stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
          <rect x="44" y="20" width="30" height="14" fill="#FFFDF7" stroke={stroke} strokeWidth="4" />
        </g>
      )}
      {kind === 'cabbage' && (
        <g>
          <circle cx="60" cy="62" r="36" fill="#74D988" stroke={stroke} strokeWidth="4.5" />
          <path d="M36 44 Q60 66 84 46 M38 76 Q60 56 82 78" fill="none" stroke="#E8FCEB" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      )}

      {/* ================= のりもの（カード学習） ================= */}
      {kind === 'patrol_car' && (
        <g>
          <rect x="52" y="24" width="16" height="12" rx="4" fill="#FF595E" stroke={stroke} strokeWidth="3.5" />
          <path d="M22 64 L32 38 L82 38 L94 64 Z" fill="#FFFFFF" stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
          <rect x="14" y="60" width="92" height="26" rx="10" fill="#2F3B52" stroke={stroke} strokeWidth="4.5" />
          <rect x="38" y="44" width="38" height="14" rx="3" fill="#BAE6FD" stroke={stroke} strokeWidth="3" />
          <circle cx="34" cy="88" r="12" fill="#3A2E2E" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="86" cy="88" r="12" fill="#3A2E2E" stroke="#FFFFFF" strokeWidth="4" />
        </g>
      )}
      {kind === 'fire_truck' && (
        <g>
          <rect x="16" y="42" width="88" height="44" rx="10" fill="#FF595E" stroke={stroke} strokeWidth="4.5" />
          <rect x="24" y="26" width="46" height="12" rx="4" fill="#FFD166" stroke={stroke} strokeWidth="3.5" />
          <rect x="74" y="50" width="22" height="16" rx="4" fill="#BAE6FD" stroke={stroke} strokeWidth="3.5" />
          <circle cx="34" cy="88" r="12" fill="#3A2E2E" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="86" cy="88" r="12" fill="#3A2E2E" stroke="#FFFFFF" strokeWidth="4" />
        </g>
      )}
      {kind === 'ambulance' && (
        <g>
          <rect x="52" y="26" width="16" height="10" rx="4" fill="#FF595E" stroke={stroke} strokeWidth="3.5" />
          <rect x="16" y="38" width="88" height="48" rx="10" fill="#FFFFFF" stroke={stroke} strokeWidth="4.5" />
          <rect x="16" y="66" width="88" height="8" fill="#FF595E" />
          <rect x="74" y="46" width="22" height="16" rx="4" fill="#BAE6FD" stroke={stroke} strokeWidth="3.5" />
          <path d="M40 46 L40 62 M32 54 L48 54" stroke="#FF595E" strokeWidth="6" strokeLinecap="round" />
          <circle cx="34" cy="88" r="12" fill="#3A2E2E" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="86" cy="88" r="12" fill="#3A2E2E" stroke="#FFFFFF" strokeWidth="4" />
        </g>
      )}
      {kind === 'shinkansen' && (
        <g>
          <path d="M12 78 L12 46 L76 46 C94 46 108 62 108 78 Z" fill="#FFFFFF" stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M12 68 L104 68" stroke="#3B82F6" strokeWidth="8" />
          <rect x="24" y="52" width="14" height="10" rx="3" fill="#BAE6FD" stroke={stroke} strokeWidth="3" />
          <rect x="46" y="52" width="14" height="10" rx="3" fill="#BAE6FD" stroke={stroke} strokeWidth="3" />
          <rect x="68" y="52" width="18" height="10" rx="3" fill="#3A2E2E" />
          <line x1="10" y1="88" x2="110" y2="88" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
      {kind === 'bus' && (
        <g>
          <rect x="14" y="34" width="92" height="52" rx="12" fill="#FFD166" stroke={stroke} strokeWidth="4.5" />
          <rect x="22" y="44" width="18" height="16" rx="4" fill="#BAE6FD" stroke={stroke} strokeWidth="3" />
          <rect x="46" y="44" width="18" height="16" rx="4" fill="#BAE6FD" stroke={stroke} strokeWidth="3" />
          <rect x="70" y="44" width="28" height="16" rx="4" fill="#BAE6FD" stroke={stroke} strokeWidth="3" />
          <circle cx="34" cy="88" r="12" fill="#3A2E2E" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="86" cy="88" r="12" fill="#3A2E2E" stroke="#FFFFFF" strokeWidth="4" />
        </g>
      )}
      {kind === 'airplane' && (
        <g>
          <polygon points="48,54 34,24 52,24 70,54" fill="#58B4F5" stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
          <ellipse cx="60" cy="60" rx="44" ry="15" fill="#FFFFFF" stroke={stroke} strokeWidth="4.5" />
          <polygon points="18,52 14,34 28,48" fill="#FF758F" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="48,66 36,94 54,94 70,66" fill="#58B4F5" stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="80" cy="58" r="4" fill="#58B4F5" />
          <circle cx="66" cy="58" r="4" fill="#58B4F5" />
        </g>
      )}
      {kind === 'ship' && (
        <g>
          <rect x="46" y="28" width="28" height="24" rx="5" fill="#FFFFFF" stroke={stroke} strokeWidth="4" />
          <rect x="54" y="18" width="12" height="12" rx="2" fill="#FF595E" stroke={stroke} strokeWidth="3.5" />
          <polygon points="16,52 104,52 92,84 28,84" fill="#58B4F5" stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M10 88 Q26 80 42 88 T74 88 T110 88" fill="none" stroke="#3B82F6" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
      {kind === 'excavator' && (
        <g>
          <path d="M68 50 L86 24 L104 44" fill="none" stroke="#FFB830" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M96 42 L110 52 L96 66 Z" fill="#64748B" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="22" y="42" width="46" height="36" rx="8" fill="#FFB830" stroke={stroke} strokeWidth="4.5" />
          <rect x="30" y="48" width="24" height="16" rx="3" fill="#BAE6FD" stroke={stroke} strokeWidth="3" />
          <rect x="16" y="78" width="60" height="18" rx="9" fill="#3A2E2E" stroke={stroke} strokeWidth="3.5" />
        </g>
      )}

      {/* ================= おはし体験 たべもの ================= */}
      {kind === 'onigiri' && (
        <g>
          <path d="M60 22 C74 22 98 64 96 84 C94 96 78 98 60 98 C42 98 26 96 24 84 C22 64 46 22 60 22 Z" fill="#FFFDF7" stroke={stroke} strokeWidth="4.5" />
          <rect x="42" y="72" width="36" height="26" rx="4" fill="#2F3B52" />
        </g>
      )}
      {kind === 'mini_tomato' && (
        <g>
          <circle cx="60" cy="64" r="32" fill="#FF595E" stroke={stroke} strokeWidth="4.5" />
          <path d="M50 32 L60 40 L70 32 M60 24 L60 39" stroke="#3BA453" strokeWidth="5.5" strokeLinecap="round" />
          <ellipse cx="46" cy="52" rx="7" ry="4" transform="rotate(-25 46 52)" fill="#FFFFFF" opacity="0.6" />
        </g>
      )}
    </svg>
  );
}
