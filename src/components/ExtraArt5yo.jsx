import React from 'react';

const S = '#2D3142';

/**
 * 5歳児9月テキスト全問（p.11-17・p.33全54絵・p.34全63絵）のオリジナル絵本SVGイラスト集。
 * ※ `src/assets/art/<name>.png|svg|webp` に画像を置くと自動でそちらが優先表示されます。
 */
export function renderExtraArt5yo(name) {
  switch (name) {
    // --- p.11-12 カタカナまちがいなおし ---
    case 'yogurt':
      return (
        <g>
          <polygon points="24,34 76,34 68,84 32,84" fill="#FFFFFF" stroke={S} strokeWidth="3.2" strokeLinejoin="round" />
          <rect x="20" y="24" width="60" height="11" rx="5" fill="#7DD3FC" stroke={S} strokeWidth="3" />
          <path d="M36,54 Q50,44 64,54 Q58,68 50,68 Q42,68 36,54 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
          <circle cx="50" cy="56" r="5" fill="#FF6B8B" />
        </g>
      );
    case 'sausage':
      return (
        <g>
          <rect x="18" y="34" width="62" height="18" rx="9" fill="#E0634E" stroke={S} strokeWidth="3" transform="rotate(-14 50 43)" />
          <rect x="20" y="56" width="62" height="18" rx="9" fill="#D9533F" stroke={S} strokeWidth="3" transform="rotate(10 50 65)" />
          <path d="M38,38 L44,44 M54,35 L60,41 M42,60 L48,66 M58,62 L64,68" stroke="#FFF3E0" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'guitar':
      return (
        <g>
          <ellipse cx="38" cy="68" rx="22" ry="18" fill="#F4A261" stroke={S} strokeWidth="3" transform="rotate(-30 38 68)" />
          <ellipse cx="48" cy="56" rx="14" ry="12" fill="#F4A261" stroke={S} strokeWidth="3" transform="rotate(-30 48 56)" />
          <circle cx="42" cy="64" r="7" fill="#5D3A24" stroke={S} strokeWidth="2" />
          <line x1="54" y1="48" x2="84" y2="18" stroke="#78350F" strokeWidth="8" strokeLinecap="round" />
          <rect x="78" y="10" width="12" height="12" rx="3" fill="#5D3A24" stroke={S} strokeWidth="2.2" transform="rotate(45 84 16)" />
        </g>
      );
    case 'sunglasses':
      return (
        <g>
          <rect x="12" y="38" width="33" height="24" rx="10" fill="#1E293B" stroke={S} strokeWidth="3.5" />
          <rect x="55" y="38" width="33" height="24" rx="10" fill="#1E293B" stroke={S} strokeWidth="3.5" />
          <path d="M45,46 Q50,41 55,46" fill="none" stroke={S} strokeWidth="4" />
          <line x1="18" y1="45" x2="26" y2="55" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          <line x1="61" y1="45" x2="69" y2="55" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'peanuts':
      return (
        <g>
          <path d="M26,48 C22,30 44,24 50,38 C56,24 78,30 74,48 C70,62 56,58 50,52 C44,58 30,62 26,48 Z" fill="#E6B87A" stroke={S} strokeWidth="3" transform="rotate(-24 50 48)" />
          <path d="M36,64 C32,48 52,44 58,56 C64,44 82,50 78,66 C74,80 62,76 56,70 C50,76 40,78 36,64 Z" fill="#D9A05B" stroke={S} strokeWidth="3" transform="rotate(14 56 64)" />
        </g>
      );
    case 'mayo':
      return (
        <g>
          <path d="M36,34 L64,34 L70,80 Q50,90 30,80 Z" fill="#FFF7CC" stroke={S} strokeWidth="3.2" strokeLinejoin="round" />
          <polygon points="40,34 60,34 55,14 45,14" fill="#EF4444" stroke={S} strokeWidth="2.8" strokeLinejoin="round" />
          <rect x="38" y="48" width="24" height="18" rx="4" fill="#EF4444" />
          <circle cx="50" cy="57" r="5" fill="#FFF7CC" />
        </g>
      );
    case 'slippers':
      return (
        <g>
          <ellipse cx="34" cy="54" rx="14" ry="30" fill="#F9A8D4" stroke={S} strokeWidth="3" />
          <path d="M20,48 Q34,34 48,48 L48,62 Q34,54 20,62 Z" fill="#F472B6" stroke={S} strokeWidth="2.5" />
          <ellipse cx="68" cy="58" rx="14" ry="30" fill="#F9A8D4" stroke={S} strokeWidth="3" />
          <path d="M54,52 Q68,38 82,52 L82,66 Q68,58 54,66 Z" fill="#F472B6" stroke={S} strokeWidth="2.5" />
        </g>
      );
    case 'motorbike':
      return (
        <g>
          <circle cx="26" cy="70" r="14" fill="#334155" stroke={S} strokeWidth="3" />
          <circle cx="26" cy="70" r="6" fill="#CBD5E1" />
          <circle cx="76" cy="70" r="14" fill="#334155" stroke={S} strokeWidth="3" />
          <circle cx="76" cy="70" r="6" fill="#CBD5E1" />
          <path d="M26,70 L46,48 L70,48 L76,70 M64,32 L72,48" fill="none" stroke="#EF4444" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M36,44 H54" stroke={S} strokeWidth="6" strokeLinecap="round" />
          <circle cx="74" cy="40" r="5" fill="#FDE047" stroke={S} strokeWidth="2" />
        </g>
      );
    case 'calendar':
      return (
        <g>
          <rect x="18" y="22" width="64" height="62" rx="8" fill="#FFFFFF" stroke={S} strokeWidth="3.2" />
          <rect x="18" y="22" width="64" height="18" rx="6" fill="#FF6B6B" stroke={S} strokeWidth="3" />
          <line x1="34" y1="14" x2="34" y2="26" stroke={S} strokeWidth="4" strokeLinecap="round" />
          <line x1="66" y1="14" x2="66" y2="26" stroke={S} strokeWidth="4" strokeLinecap="round" />
          <text x="50" y="70" textAnchor="middle" fontSize="28" fontWeight="900" fill={S}>9</text>
        </g>
      );
    case 'musicbox':
      return (
        <g>
          <rect x="20" y="50" width="60" height="32" rx="6" fill="#C48B5C" stroke={S} strokeWidth="3" />
          <polygon points="20,50 32,24 80,24 80,50" fill="#E3B587" stroke={S} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="50" cy="64" r="5" fill="#FFD166" stroke={S} strokeWidth="2" />
          <path d="M52,38 V20 L66,17 V32" fill="none" stroke="#EC4899" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="48" cy="39" r="4" fill="#EC4899" />
          <circle cx="62" cy="34" r="4" fill="#EC4899" />
        </g>
      );
    case 'policecar':
      return (
        <g>
          <path d="M14,66 L20,44 L36,34 H64 L78,46 L86,52 V66 Z" fill="#FFFFFF" stroke={S} strokeWidth="3" strokeLinejoin="round" />
          <rect x="14" y="56" width="72" height="12" fill="#1E293B" />
          <rect x="44" y="26" width="12" height="8" rx="3" fill="#EF4444" stroke={S} strokeWidth="2.4" />
          <rect x="34" y="39" width="14" height="12" rx="2" fill="#BAE6FD" stroke={S} strokeWidth="2" />
          <rect x="52" y="39" width="14" height="12" rx="2" fill="#BAE6FD" stroke={S} strokeWidth="2" />
          <circle cx="30" cy="70" r="10" fill="#334155" stroke={S} strokeWidth="3" />
          <circle cx="70" cy="70" r="10" fill="#334155" stroke={S} strokeWidth="3" />
        </g>
      );
    case 'biscuit':
      return (
        <g>
          <circle cx="50" cy="50" r="32" fill="#E9B872" stroke={S} strokeWidth="3.5" strokeDasharray="10 4" />
          <circle cx="50" cy="50" r="26" fill="#F4CC8C" stroke="#C58B3B" strokeWidth="2" />
          {[[38,40],[62,40],[50,50],[38,60],[62,60]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="2.8" fill="#A66E24" />
          ))}
        </g>
      );

    // --- p.13-17 助詞・助動詞用 ---
    case 'ball':
      return (
        <g>
          <circle cx="50" cy="50" r="32" fill="#FF8A3D" stroke={S} strokeWidth="3.5" />
          <path d="M22,36 Q50,50 78,36 M22,64 Q50,50 78,64 M50,18 V82" fill="none" stroke="#FFFFFF" strokeWidth="3" />
        </g>
      );
    case 'book':
      return (
        <g>
          <path d="M16,26 Q33,20 50,28 Q67,20 84,26 V76 Q67,70 50,78 Q33,70 16,76 Z" fill="#FFFFFF" stroke={S} strokeWidth="3.2" strokeLinejoin="round" />
          <line x1="50" y1="28" x2="50" y2="78" stroke={S} strokeWidth="3" />
          <line x1="24" y1="42" x2="42" y2="42" stroke="#60A5FA" strokeWidth="3" strokeLinecap="round" />
          <line x1="24" y1="54" x2="42" y2="54" stroke="#60A5FA" strokeWidth="3" strokeLinecap="round" />
          <circle cx="67" cy="50" r="9" fill="#FFD166" />
        </g>
      );
    case 'ghost':
      return (
        <g>
          <path d="M26,78 V44 A24,24 0 0,1 74,44 V78 L64,70 L56,78 L48,70 L38,78 Z" fill="#FFFFFF" stroke={S} strokeWidth="3.2" strokeLinejoin="round" />
          <circle cx="42" cy="44" r="3.5" fill={S} />
          <circle cx="58" cy="44" r="3.5" fill={S} />
          <ellipse cx="50" cy="56" rx="5" ry="6" fill="#FF6B8B" />
        </g>
      );
    case 'pencil':
      return (
        <g transform="rotate(-35 50 50)">
          <rect x="20" y="42" width="52" height="16" rx="2" fill="#FFD166" stroke={S} strokeWidth="3" />
          <polygon points="72,42 88,50 72,58" fill="#FFE0BD" stroke={S} strokeWidth="3" strokeLinejoin="round" />
          <polygon points="82,47 88,50 82,53" fill={S} />
          <rect x="14" y="42" width="8" height="16" rx="2" fill="#FF85A1" stroke={S} strokeWidth="3" />
        </g>
      );
    case 'bed':
      return (
        <g>
          <rect x="14" y="48" width="72" height="24" rx="6" fill="#93C5FD" stroke={S} strokeWidth="3" />
          <rect x="18" y="36" width="20" height="14" rx="5" fill="#FFFFFF" stroke={S} strokeWidth="2.8" />
          <line x1="16" y1="30" x2="16" y2="82" stroke="#8B5E3C" strokeWidth="5" strokeLinecap="round" />
          <line x1="84" y1="48" x2="84" y2="82" stroke="#8B5E3C" strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case 'box':
      return (
        <g>
          <rect x="20" y="34" width="60" height="48" rx="6" fill="#E6B87A" stroke={S} strokeWidth="3.2" />
          <line x1="20" y1="48" x2="80" y2="48" stroke={S} strokeWidth="2.5" />
          <rect x="44" y="34" width="12" height="20" fill="#FDE68A" stroke={S} strokeWidth="2" />
        </g>
      );
    case 'rain':
      return (
        <g>
          <path d="M24,48 A14,14 0 0,1 38,30 A18,18 0 0,1 72,36 A12,12 0 0,1 74,54 H26 Z" fill="#CBD5E1" stroke={S} strokeWidth="3" />
          <line x1="34" y1="64" x2="30" y2="78" stroke="#3B82F6" strokeWidth="4" strokeLinecap="round" />
          <line x1="50" y1="64" x2="46" y2="82" stroke="#3B82F6" strokeWidth="4" strokeLinecap="round" />
          <line x1="66" y1="64" x2="62" y2="78" stroke="#3B82F6" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'boy':
      return (
        <g>
          <circle cx="50" cy="38" r="20" fill="#FFE0BD" stroke={S} strokeWidth="3" />
          <path d="M30,36 Q50,14 70,36 Z" fill="#4A3728" />
          <circle cx="43" cy="40" r="2.8" fill={S} /><circle cx="57" cy="40" r="2.8" fill={S} />
          <path d="M44,48 Q50,53 56,48" fill="none" stroke="#E04338" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M30,84 C30,62 70,62 70,84 Z" fill="#4BB6F0" stroke={S} strokeWidth="3" />
        </g>
      );
    case 'sun':
      return (
        <g>
          <circle cx="50" cy="50" r="20" fill="#FFD166" stroke={S} strokeWidth="3.2" />
          {[0,45,90,135,180,225,270,315].map((d) => (
            <line key={d} x1="50" y1="14" x2="50" y2="23" stroke="#FF8A3D" strokeWidth="5" strokeLinecap="round" transform={`rotate(${d} 50 50)`} />
          ))}
        </g>
      );
    case 'water':
      return (
        <g>
          <path d="M50,16 C32,44 24,56 24,66 A26,26 0 0,0 76,66 C76,56 68,44 50,16 Z" fill="#60A5FA" stroke={S} strokeWidth="3.2" />
          <path d="M38,62 A12,12 0 0,0 48,76" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case 'tulip':
      return (
        <g>
          <line x1="50" y1="54" x2="50" y2="86" stroke="#22C55E" strokeWidth="5" strokeLinecap="round" />
          <path d="M50,76 C32,74 26,60 32,54 C42,58 46,66 50,76 Z" fill="#4ADE80" stroke={S} strokeWidth="2.4" />
          <path d="M30,26 L40,36 L50,20 L60,36 L70,26 V44 A20,20 0 0,1 30,44 Z" fill="#FF6B8B" stroke={S} strokeWidth="3" strokeLinejoin="round" />
        </g>
      );
    case 'moon':
      return (
        <g>
          <circle cx="50" cy="50" r="36" fill="#1E293B" />
          <path d="M56,22 A28,28 0 1,0 76,66 A22,22 0 1,1 56,22 Z" fill="#FFE66D" />
        </g>
      );
    case 'poster':
      return (
        <g>
          <rect x="22" y="18" width="56" height="64" rx="4" fill="#FFFBEB" stroke={S} strokeWidth="3" />
          <circle cx="50" cy="24" r="4" fill="#EF4444" />
          <circle cx="50" cy="48" r="14" fill="#93C5FD" stroke={S} strokeWidth="2.4" />
          <line x1="34" y1="70" x2="66" y2="70" stroke={S} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'park':
      return (
        <g>
          <rect x="12" y="70" width="76" height="14" rx="7" fill="#4ADE80" stroke={S} strokeWidth="2.5" />
          <rect x="26" y="48" width="10" height="24" fill="#8B5E3C" stroke={S} strokeWidth="2.4" />
          <circle cx="31" cy="38" r="16" fill="#22C55E" stroke={S} strokeWidth="2.8" />
          <path d="M54,70 V34 H66 L80,70" fill="none" stroke="#FF8A3D" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'foot':
      return (
        <g>
          <ellipse cx="50" cy="58" rx="18" ry="26" fill="#FFE0BD" stroke={S} strokeWidth="3" />
          {[34,42,50,58,66].map((x, i) => (
            <circle key={i} cx={x} cy={28 + Math.abs(i - 2) * 2} r={i === 0 ? 5.5 : 4} fill="#FFE0BD" stroke={S} strokeWidth="2.4" />
          ))}
        </g>
      );
    case 'glue':
      return (
        <g>
          <rect x="34" y="34" width="32" height="50" rx="6" fill="#FDE047" stroke={S} strokeWidth="3" />
          <rect x="38" y="18" width="24" height="16" rx="4" fill="#3B82F6" stroke={S} strokeWidth="3" />
          <circle cx="50" cy="58" r="9" fill="#FFFFFF" stroke={S} strokeWidth="2" />
        </g>
      );
    case 'cloud':
      return (
        <g>
          <path d="M22,64 A15,15 0 0,1 36,42 A20,20 0 0,1 74,46 A14,14 0 0,1 78,68 H24 Z" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="3.5" />
        </g>
      );
    case 'sky':
      return (
        <g>
          <rect x="12" y="16" width="76" height="68" rx="14" fill="#7DD3FC" stroke={S} strokeWidth="3" />
          <circle cx="32" cy="34" r="10" fill="#FFE066" />
          <path d="M44,64 A10,10 0 0,1 54,50 A12,12 0 0,1 76,54 A9,9 0 0,1 76,66 H44 Z" fill="#FFFFFF" />
        </g>
      );
    case 'music':
      return (
        <g>
          <path d="M36,70 V26 L74,18 V62" fill="none" stroke="#EC4899" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="28" cy="70" rx="10" ry="7" fill="#EC4899" stroke={S} strokeWidth="2.5" />
          <ellipse cx="66" cy="62" rx="10" ry="7" fill="#EC4899" stroke={S} strokeWidth="2.5" />
        </g>
      );
    case 'rainbow':
      return (
        <g fill="none" strokeWidth="7" strokeLinecap="round">
          <path d="M16,74 A34,34 0 0,1 84,74" stroke="#EF4444" />
          <path d="M23,74 A27,27 0 0,1 77,74" stroke="#F59E0B" />
          <path d="M30,74 A20,20 0 0,1 70,74" stroke="#22C55E" />
          <path d="M37,74 A13,13 0 0,1 63,74" stroke="#3B82F6" />
        </g>
      );
    case 'door':
      return (
        <g>
          <rect x="26" y="16" width="48" height="70" rx="4" fill="#C48B5C" stroke={S} strokeWidth="3.2" />
          <rect x="34" y="24" width="32" height="22" rx="2" fill="#BAE6FD" stroke={S} strokeWidth="2.2" />
          <circle cx="64" cy="56" r="4" fill="#FFD166" stroke={S} strokeWidth="2" />
        </g>
      );
    case 'dog':
      return (
        <g>
          <ellipse cx="26" cy="48" rx="9" ry="18" fill="#B5835A" stroke={S} strokeWidth="3" transform="rotate(14 26 48)" />
          <ellipse cx="74" cy="48" rx="9" ry="18" fill="#B5835A" stroke={S} strokeWidth="3" transform="rotate(-14 74 48)" />
          <circle cx="50" cy="52" r="24" fill="#F4C98E" stroke={S} strokeWidth="3" />
          <circle cx="42" cy="48" r="3" fill={S} /><circle cx="58" cy="48" r="3" fill={S} />
          <ellipse cx="50" cy="57" rx="5" ry="3.8" fill={S} />
          <path d="M44,64 Q50,69 56,64" fill="none" stroke={S} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'teacher':
      return (
        <g>
          <circle cx="50" cy="36" r="18" fill="#FFE0BD" stroke={S} strokeWidth="3" />
          <path d="M30,36 C30,14 70,14 70,36" fill="#4A3728" />
          <circle cx="43" cy="37" r="4" fill="none" stroke={S} strokeWidth="2" />
          <circle cx="57" cy="37" r="4" fill="none" stroke={S} strokeWidth="2" />
          <line x1="47" y1="37" x2="53" y2="37" stroke={S} strokeWidth="2" />
          <path d="M28,84 C28,58 72,58 72,84 Z" fill="#F472B6" stroke={S} strokeWidth="3" />
        </g>
      );
    case 'rice':
      return (
        <g>
          <path d="M20,52 A30,26 0 0,1 80,52 Z" fill="#FFFFFF" stroke={S} strokeWidth="3" />
          <path d="M18,52 H82 L72,80 H28 Z" fill="#3B82F6" stroke={S} strokeWidth="3" strokeLinejoin="round" />
        </g>
      );
    case 'trophy':
      return (
        <g>
          <path d="M30,22 H70 V42 A20,20 0 0,1 30,42 Z" fill="#FFD166" stroke={S} strokeWidth="3.2" />
          <rect x="44" y="60" width="12" height="14" fill="#F59E0B" stroke={S} strokeWidth="2.5" />
          <rect x="32" y="74" width="36" height="10" rx="3" fill="#B45309" stroke={S} strokeWidth="2.5" />
        </g>
      );
    case 'star':
      return (
        <polygon points="50,14 60,36 84,39 66,55 71,80 50,68 29,80 34,55 16,39 40,36" fill="#FFD166" stroke={S} strokeWidth="3.2" strokeLinejoin="round" />
      );

    // --- p.33 頭音一致 (残り全アイテム) ---
    case 'bubbles':
      return (
        <g>
          <circle cx="36" cy="40" r="18" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="3" />
          <circle cx="66" cy="54" r="14" fill="#FCE7F3" stroke="#F472B6" strokeWidth="3" />
          <circle cx="44" cy="70" r="10" fill="#DCFCE7" stroke="#4ADE80" strokeWidth="3" />
          <circle cx="30" cy="34" r="4" fill="#FFFFFF" />
          <circle cx="62" cy="49" r="3" fill="#FFFFFF" />
        </g>
      );
    case 'candle':
      return (
        <g>
          <rect x="38" y="44" width="24" height="42" rx="4" fill="#FFF7ED" stroke={S} strokeWidth="3" />
          <path d="M50,16 C58,28 58,38 50,42 C42,38 42,28 50,16 Z" fill="#FF8A3D" stroke={S} strokeWidth="2.5" />
          <path d="M50,24 C54,30 54,36 50,38 C46,36 46,30 50,24 Z" fill="#FFE066" />
        </g>
      );
    case 'fridge':
      return (
        <g>
          <rect x="26" y="14" width="48" height="72" rx="8" fill="#E0F2FE" stroke={S} strokeWidth="3.2" />
          <line x1="26" y1="42" x2="74" y2="42" stroke={S} strokeWidth="3" />
          <line x1="34" y1="24" x2="34" y2="34" stroke={S} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="34" y1="50" x2="34" y2="66" stroke={S} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case 'robot':
      return (
        <g>
          <line x1="50" y1="14" x2="50" y2="24" stroke={S} strokeWidth="3.5" />
          <circle cx="50" cy="14" r="4" fill="#EF4444" stroke={S} strokeWidth="2" />
          <rect x="28" y="24" width="44" height="28" rx="8" fill="#94A3B8" stroke={S} strokeWidth="3" />
          <circle cx="40" cy="36" r="5" fill="#FDE047" stroke={S} strokeWidth="2" />
          <circle cx="60" cy="36" r="5" fill="#FDE047" stroke={S} strokeWidth="2" />
          <rect x="32" y="54" width="36" height="30" rx="6" fill="#64748B" stroke={S} strokeWidth="3" />
        </g>
      );
    case 'hat':
      return (
        <g>
          <path d="M26,62 C26,30 74,30 74,62 Z" fill="#60A5FA" stroke={S} strokeWidth="3.2" />
          <ellipse cx="50" cy="64" rx="38" ry="10" fill="#3B82F6" stroke={S} strokeWidth="3" />
          <path d="M26,56 H74" stroke="#FDE047" strokeWidth="5" />
        </g>
      );
    case 'wolf':
      return (
        <g>
          <polygon points="24,42 28,16 44,32" fill="#64748B" stroke={S} strokeWidth="3" />
          <polygon points="76,42 72,16 56,32" fill="#64748B" stroke={S} strokeWidth="3" />
          <polygon points="24,44 76,44 64,76 50,84 36,76" fill="#94A3B8" stroke={S} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="40" cy="52" r="3" fill="#FDE047" /><circle cx="60" cy="52" r="3" fill="#FDE047" />
          <polygon points="45,68 55,68 50,76" fill={S} />
        </g>
      );
    case 'oni':
      return (
        <g>
          <polygon points="36,30 32,12 44,26" fill="#FDE047" stroke={S} strokeWidth="2.5" />
          <polygon points="64,30 68,12 56,26" fill="#FDE047" stroke={S} strokeWidth="2.5" />
          <circle cx="50" cy="54" r="26" fill="#EF4444" stroke={S} strokeWidth="3" />
          <circle cx="40" cy="50" r="3.5" fill={S} /><circle cx="60" cy="50" r="3.5" fill={S} />
          <path d="M36,64 Q50,72 64,64" fill="none" stroke={S} strokeWidth="3" />
          <polygon points="40,65 44,72 47,66" fill="#FFFFFF" />
          <polygon points="60,65 56,72 53,66" fill="#FFFFFF" />
        </g>
      );
    case 'koala':
      return (
        <g>
          <circle cx="24" cy="40" r="14" fill="#9CA3AF" stroke={S} strokeWidth="3" />
          <circle cx="76" cy="40" r="14" fill="#9CA3AF" stroke={S} strokeWidth="3" />
          <circle cx="50" cy="54" r="24" fill="#D1D5DB" stroke={S} strokeWidth="3" />
          <circle cx="40" cy="48" r="2.8" fill={S} /><circle cx="60" cy="48" r="2.8" fill={S} />
          <ellipse cx="50" cy="58" rx="6" ry="9" fill="#374151" />
        </g>
      );
    case 'gorilla':
      return (
        <g>
          <circle cx="50" cy="50" r="28" fill="#374151" stroke={S} strokeWidth="3" />
          <ellipse cx="50" cy="58" rx="18" ry="14" fill="#6B7280" />
          <circle cx="41" cy="46" r="3" fill="#FFFFFF" /><circle cx="59" cy="46" r="3" fill="#FFFFFF" />
          <circle cx="41" cy="46" r="1.4" fill="#111" /><circle cx="59" cy="46" r="1.4" fill="#111" />
          <path d="M42,64 H58" stroke={S} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'cricket':
      return (
        <g>
          <ellipse cx="52" cy="56" rx="26" ry="12" fill="#5D4037" stroke={S} strokeWidth="3" />
          <circle cx="26" cy="54" r="9" fill="#4E342E" stroke={S} strokeWidth="2.8" />
          <path d="M22,46 Q10,30 16,20 M26,45 Q18,28 28,20" fill="none" stroke={S} strokeWidth="2.2" />
          <path d="M56,56 L70,36 L82,66" fill="none" stroke={S} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'vacuum':
      return (
        <g>
          <ellipse cx="36" cy="66" rx="20" ry="14" fill="#EF4444" stroke={S} strokeWidth="3" />
          <path d="M52,58 Q66,30 74,40 L84,78" fill="none" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
          <rect x="74" y="74" width="18" height="8" rx="3" fill="#334155" />
        </g>
      );
    case 'cards':
      return (
        <g>
          <rect x="24" y="20" width="38" height="54" rx="6" fill="#FFFFFF" stroke={S} strokeWidth="3" transform="rotate(-10 43 47)" />
          <rect x="40" y="24" width="38" height="54" rx="6" fill="#FFFFFF" stroke={S} strokeWidth="3" transform="rotate(8 59 51)" />
          <path d="M59,42 C55,36 48,40 52,48 L59,56 L66,48 C70,40 63,36 59,42 Z" fill="#EF4444" />
        </g>
      );
    case 'firetruck':
      return (
        <g>
          <rect x="14" y="42" width="72" height="28" rx="5" fill="#EF4444" stroke={S} strokeWidth="3" />
          <rect x="62" y="47" width="18" height="12" rx="2" fill="#BAE6FD" stroke={S} strokeWidth="2" />
          <line x1="18" y1="34" x2="66" y2="26" stroke="#CBD5E1" strokeWidth="6" strokeLinecap="round" />
          <circle cx="30" cy="72" r="9" fill="#1E293B" stroke={S} strokeWidth="3" />
          <circle cx="70" cy="72" r="9" fill="#1E293B" stroke={S} strokeWidth="3" />
        </g>
      );
    case 'balloon':
      return (
        <g>
          <ellipse cx="50" cy="40" rx="24" ry="28" fill="#FF6B8B" stroke={S} strokeWidth="3" />
          <polygon points="45,68 55,68 50,74" fill="#FF6B8B" stroke={S} strokeWidth="2" />
          <path d="M50,74 Q56,82 48,90" fill="none" stroke={S} strokeWidth="2.5" />
          <ellipse cx="40" cy="30" rx="5" ry="9" fill="#FFFFFF" opacity="0.5" transform="rotate(-20 40 30)" />
        </g>
      );
    case 'owl':
      return (
        <g>
          <ellipse cx="50" cy="54" rx="26" ry="30" fill="#A17449" stroke={S} strokeWidth="3" />
          <circle cx="39" cy="44" r="10" fill="#FFFBEB" stroke={S} strokeWidth="2.5" />
          <circle cx="61" cy="44" r="10" fill="#FFFBEB" stroke={S} strokeWidth="2.5" />
          <circle cx="39" cy="44" r="4" fill={S} /><circle cx="61" cy="44" r="4" fill={S} />
          <polygon points="46,52 54,52 50,60" fill="#F59E0B" stroke={S} strokeWidth="2" />
        </g>
      );
    case 'bun':
      return (
        <g>
          <ellipse cx="50" cy="56" rx="30" ry="22" fill="#D98A4E" stroke={S} strokeWidth="3" />
          <circle cx="50" cy="44" r="4" fill="#5D3A24" />
          <circle cx="44" cy="47" r="2" fill="#5D3A24" /><circle cx="56" cy="47" r="2" fill="#5D3A24" />
        </g>
      );
    case 'pig':
      return (
        <g>
          <polygon points="24,38 30,20 42,32" fill="#F9A8D4" stroke={S} strokeWidth="3" />
          <polygon points="76,38 70,20 58,32" fill="#F9A8D4" stroke={S} strokeWidth="3" />
          <circle cx="50" cy="54" r="26" fill="#FBCFE8" stroke={S} strokeWidth="3" />
          <circle cx="40" cy="46" r="2.8" fill={S} /><circle cx="60" cy="46" r="2.8" fill={S} />
          <ellipse cx="50" cy="58" rx="11" ry="8" fill="#F472B6" stroke={S} strokeWidth="2.4" />
          <circle cx="46" cy="58" r="2" fill={S} /><circle cx="54" cy="58" r="2" fill={S} />
        </g>
      );
    case 'bear':
      return (
        <g>
          <circle cx="28" cy="30" r="11" fill="#8D5B3E" stroke={S} strokeWidth="3" />
          <circle cx="72" cy="30" r="11" fill="#8D5B3E" stroke={S} strokeWidth="3" />
          <circle cx="50" cy="54" r="26" fill="#A16E4B" stroke={S} strokeWidth="3" />
          <ellipse cx="50" cy="60" rx="12" ry="9" fill="#FDE6C4" />
          <circle cx="40" cy="48" r="2.8" fill={S} /><circle cx="60" cy="48" r="2.8" fill={S} />
          <ellipse cx="50" cy="56" rx="4.5" ry="3.2" fill={S} />
        </g>
      );
    case 'dolphin':
      return (
        <g>
          <path d="M18,62 Q36,24 72,38 Q84,44 88,54 Q74,54 66,58 Q50,74 22,68 Z" fill="#60A5FA" stroke={S} strokeWidth="3" strokeLinejoin="round" />
          <polygon points="48,34 56,20 62,36" fill="#3B82F6" stroke={S} strokeWidth="2.5" />
          <circle cx="70" cy="46" r="2.8" fill={S} />
        </g>
      );
    case 'deer':
      return (
        <g>
          <path d="M38,32 L28,14 M33,22 L22,22 M62,32 L72,14 M67,22 L78,22" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="50" cy="56" rx="20" ry="24" fill="#D99B66" stroke={S} strokeWidth="3" />
          <circle cx="42" cy="50" r="2.8" fill={S} /><circle cx="58" cy="50" r="2.8" fill={S} />
          <ellipse cx="50" cy="64" rx="5" ry="3.5" fill={S} />
        </g>
      );
    case 'carrot':
      return (
        <g>
          <polygon points="34,34 66,34 50,86" fill="#FF8A3D" stroke={S} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M50,34 L40,16 M50,34 L50,14 M50,34 L60,16" stroke="#22C55E" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      );
    case 'goldfish':
      return (
        <g>
          <polygon points="62,50 86,30 82,50 86,70" fill="#FF6B57" stroke={S} strokeWidth="2.8" strokeLinejoin="round" />
          <ellipse cx="44" cy="50" rx="24" ry="18" fill="#FF5A4E" stroke={S} strokeWidth="3" />
          <circle cx="32" cy="46" r="3.5" fill="#FFFFFF" />
          <circle cx="31" cy="46" r="1.8" fill={S} />
        </g>
      );
    case 'chestnut':
      return (
        <g>
          <path d="M50,20 C72,34 80,58 72,76 Q50,84 28,76 C20,58 28,34 50,20 Z" fill="#8B4513" stroke={S} strokeWidth="3.2" />
          <path d="M28,72 Q50,62 72,72 Q50,84 28,72 Z" fill="#E6C9A2" stroke={S} strokeWidth="2.2" />
        </g>
      );
    case 'juice':
      return (
        <g>
          <line x1="60" y1="30" x2="72" y2="12" stroke="#EF4444" strokeWidth="4.5" strokeLinecap="round" />
          <polygon points="30,30 70,30 64,84 36,84" fill="#FFA726" stroke={S} strokeWidth="3.2" strokeLinejoin="round" />
          <rect x="31" y="30" width="38" height="10" fill="#FFE0B2" />
        </g>
      );
    case 'lily':
      return (
        <g>
          <line x1="50" y1="54" x2="50" y2="86" stroke="#22C55E" strokeWidth="4.5" />
          {[0, 60, 120, 180, 240, 300].map((d) => (
            <ellipse key={d} cx="50" cy="24" rx="7" ry="16" fill="#FFFFFF" stroke={S} strokeWidth="2.2" transform={`rotate(${d} 50 42)`} />
          ))}
          <circle cx="50" cy="42" r="6" fill="#FDE047" />
        </g>
      );
    case 'dustpan':
      return (
        <g>
          <rect x="45" y="16" width="10" height="24" rx="4" fill="#3B82F6" stroke={S} strokeWidth="2.8" />
          <polygon points="24,40 76,40 84,82 16,82" fill="#60A5FA" stroke={S} strokeWidth="3" strokeLinejoin="round" />
        </g>
      );
    case 'cat':
      return (
        <g>
          <polygon points="24,42 28,18 44,32" fill="#FBBF24" stroke={S} strokeWidth="3" />
          <polygon points="76,42 72,18 56,32" fill="#FBBF24" stroke={S} strokeWidth="3" />
          <circle cx="50" cy="54" r="24" fill="#FDE68A" stroke={S} strokeWidth="3" />
          <circle cx="41" cy="50" r="2.8" fill={S} /><circle cx="59" cy="50" r="2.8" fill={S} />
          <polygon points="47,56 53,56 50,60" fill="#FF6B8B" />
          <path d="M18,54 H30 M18,60 H30 M70,54 H82 M70,60 H82" stroke={S} strokeWidth="2" />
        </g>
      );
    case 'helicopter':
      return (
        <g>
          <line x1="20" y1="24" x2="80" y2="24" stroke={S} strokeWidth="4.5" strokeLinecap="round" />
          <line x1="50" y1="24" x2="50" y2="38" stroke={S} strokeWidth="4" />
          <ellipse cx="44" cy="54" rx="24" ry="16" fill="#38BDF8" stroke={S} strokeWidth="3" />
          <path d="M66,52 L88,46" stroke="#38BDF8" strokeWidth="6" strokeLinecap="round" />
          <line x1="26" y1="76" x2="64" y2="76" stroke={S} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'mouse':
      return (
        <g>
          <circle cx="30" cy="32" r="13" fill="#CBD5E1" stroke={S} strokeWidth="3" />
          <circle cx="70" cy="32" r="13" fill="#CBD5E1" stroke={S} strokeWidth="3" />
          <ellipse cx="50" cy="56" rx="22" ry="20" fill="#E2E8F0" stroke={S} strokeWidth="3" />
          <circle cx="42" cy="52" r="2.8" fill={S} /><circle cx="58" cy="52" r="2.8" fill={S} />
          <circle cx="50" cy="64" r="3.5" fill="#FF6B8B" />
        </g>
      );
    case 'ladybug':
      return (
        <g>
          <circle cx="50" cy="54" r="26" fill="#EF4444" stroke={S} strokeWidth="3.2" />
          <path d="M32,36 A26,26 0 0,1 68,36 Z" fill="#1E293B" />
          <line x1="50" y1="36" x2="50" y2="80" stroke={S} strokeWidth="3" />
          {[[38,50],[62,50],[38,64],[62,64]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="4.5" fill={S} />
          ))}
        </g>
      );
    case 'yarn':
      return (
        <g>
          <circle cx="50" cy="50" r="28" fill="#F472B6" stroke={S} strokeWidth="3.2" />
          <path d="M28,38 Q50,52 72,38 M26,56 Q50,70 74,56 M36,26 Q52,50 38,76" fill="none" stroke="#BE185D" strokeWidth="2.8" />
          <path d="M74,64 Q86,74 78,84" fill="none" stroke="#F472B6" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'medaka':
      return (
        <g>
          <ellipse cx="44" cy="50" rx="26" ry="12" fill="#FDBA74" stroke={S} strokeWidth="3" />
          <polygon points="68,50 86,38 86,62" fill="#FB923C" stroke={S} strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="28" cy="48" r="3" fill={S} />
        </g>
      );
    case 'bowl':
      return (
        <g>
          <path d="M16,44 H84 C84,74 68,80 50,80 C32,80 16,74 16,44 Z" fill="#E04338" stroke={S} strokeWidth="3.2" />
          <ellipse cx="50" cy="44" rx="34" ry="8" fill="#FFF3E0" stroke={S} strokeWidth="2.8" />
        </g>
      );
    case 'phone':
      return (
        <g>
          <path d="M20,38 Q50,18 80,38 L76,48 H64 L60,40 Q50,36 40,40 L36,48 H24 Z" fill="#1E293B" stroke={S} strokeWidth="2.5" />
          <rect x="24" y="48" width="52" height="34" rx="8" fill="#334155" stroke={S} strokeWidth="3" />
          <circle cx="50" cy="65" r="10" fill="#E2E8F0" stroke={S} strokeWidth="2" />
        </g>
      );
    case 'lemon':
      return (
        <g>
          <ellipse cx="50" cy="52" rx="32" ry="22" fill="#FDE047" stroke={S} strokeWidth="3.2" />
          <circle cx="18" cy="52" r="5" fill="#FDE047" stroke={S} strokeWidth="2.5" />
          <circle cx="82" cy="52" r="5" fill="#FDE047" stroke={S} strokeWidth="2.5" />
        </g>
      );
    case 'bib':
      return (
        <g>
          <path d="M30,22 Q50,38 70,22 C82,36 82,78 50,84 C18,78 18,36 30,22 Z" fill="#FBCFE8" stroke={S} strokeWidth="3" />
          <circle cx="50" cy="56" r="10" fill="#FFE066" />
        </g>
      );
    case 'melon':
      return (
        <g>
          <circle cx="50" cy="56" r="28" fill="#86EFAC" stroke={S} strokeWidth="3.2" />
          <path d="M50,28 V16 M40,18 H60" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
          <path d="M30,44 L70,68 M30,68 L70,44 M50,28 V84" stroke="#4ADE80" strokeWidth="2.2" />
        </g>
      );

    // --- p.34 季節 (残り全アイテム) ---
    case 'shavedice':
      return (
        <g>
          <path d="M22 52 A28 28 0 0 1 78 52 Z" fill="#FFFFFF" stroke={S} strokeWidth="3" />
          <path d="M26 46 Q50 26 74 46 Z" fill="#FF5A4E" opacity="0.85" />
          <polygon points="24,52 76,52 64,74 36,74" fill="#4BB6F0" stroke={S} strokeWidth="3" />
          <rect x="34" y="74" width="32" height="10" rx="4" fill="#2187C4" stroke={S} strokeWidth="2.5" />
        </g>
      );
    case 'swimring':
      return (
        <g>
          <circle cx="50" cy="52" r="32" fill="#4BB6F0" stroke={S} strokeWidth="3.5" />
          <path d="M50 20 A32 32 0 0 1 82 52 L64 52 A14 14 0 0 0 50 38 Z" fill="#FF6B6B" />
          <path d="M50 84 A32 32 0 0 1 18 52 L36 52 A14 14 0 0 0 50 66 Z" fill="#FFB830" />
          <circle cx="50" cy="52" r="14" fill="#FFFDF7" stroke={S} strokeWidth="3" />
        </g>
      );
    case 'hagoita':
      return (
        <g>
          <polygon points="32,16 68,16 60,64 40,64" fill="#FF85A1" stroke={S} strokeWidth="3" strokeLinejoin="round" />
          <rect x="45" y="64" width="10" height="22" rx="3" fill="#E6B87A" stroke={S} strokeWidth="2.8" />
          <circle cx="50" cy="36" r="10" fill="#FFE066" />
        </g>
      );
    case 'stove':
      return (
        <g>
          <rect x="24" y="22" width="52" height="58" rx="6" fill="#E2E8F0" stroke={S} strokeWidth="3" />
          <rect x="34" y="34" width="32" height="24" rx="4" fill="#FF8A3D" stroke={S} strokeWidth="2.5" />
          <rect x="18" y="78" width="64" height="8" rx="3" fill="#475569" />
        </g>
      );
    case 'sweater':
      return (
        <g>
          <path d="M28,24 H72 L88,48 L76,56 L68,44 V80 H32 V44 L24,56 L12,48 Z" fill="#F87171" stroke={S} strokeWidth="3" strokeLinejoin="round" />
          <path d="M32,52 H68 M32,64 H68" stroke="#FFFFFF" strokeWidth="4" strokeDasharray="6 4" />
        </g>
      );
    case 'hyacinth':
      return (
        <g>
          <ellipse cx="50" cy="76" rx="14" ry="10" fill="#D9A05B" stroke={S} strokeWidth="2.8" />
          <path d="M36,72 Q26,48 34,36 M64,72 Q74,48 66,36" fill="none" stroke="#22C55E" strokeWidth="4.5" strokeLinecap="round" />
          {[[50,24],[42,34],[58,34],[42,46],[58,46],[50,54]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="8" fill="#A855F7" stroke={S} strokeWidth="2" />
          ))}
        </g>
      );
    case 'icepop':
      return (
        <g>
          <rect x="32" y="16" width="36" height="48" rx="14" fill="#38BDF8" stroke={S} strokeWidth="3.2" />
          <rect x="45" y="64" width="10" height="22" rx="4" fill="#E6B87A" stroke={S} strokeWidth="2.5" />
        </g>
      );
    case 'mantis':
      return (
        <g>
          <ellipse cx="52" cy="58" rx="22" ry="10" fill="#4ADE80" stroke={S} strokeWidth="3" />
          <line x1="36" y1="54" x2="28" y2="30" stroke="#22C55E" strokeWidth="6" strokeLinecap="round" />
          <polygon points="20,26 36,26 28,38" fill="#4ADE80" stroke={S} strokeWidth="2.5" />
          <path d="M32,42 L18,48 L24,62" fill="none" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case 'ski':
      return (
        <g>
          <circle cx="50" cy="26" r="11" fill="#FFE0BD" stroke={S} strokeWidth="2.8" />
          <path d="M40,22 Q50,12 60,22" fill="#EF4444" stroke={S} strokeWidth="2" />
          <rect x="40" y="38" width="20" height="24" rx="6" fill="#3B82F6" stroke={S} strokeWidth="2.8" />
          <line x1="16" y1="74" x2="84" y2="82" stroke="#F59E0B" strokeWidth="6" strokeLinecap="round" />
          <line x1="28" y1="48" x2="18" y2="74" stroke={S} strokeWidth="3" />
          <line x1="72" y1="48" x2="82" y2="74" stroke={S} strokeWidth="3" />
        </g>
      );
    case 'kadomatsu':
      return (
        <g>
          <rect x="30" y="24" width="10" height="36" fill="#4ADE80" stroke={S} strokeWidth="2.5" />
          <rect x="45" y="14" width="10" height="46" fill="#22C55E" stroke={S} strokeWidth="2.5" />
          <rect x="60" y="24" width="10" height="36" fill="#4ADE80" stroke={S} strokeWidth="2.5" />
          <rect x="26" y="56" width="48" height="28" rx="4" fill="#E6B87A" stroke={S} strokeWidth="3" />
          <line x1="26" y1="68" x2="74" y2="68" stroke="#EF4444" strokeWidth="4" />
        </g>
      );
    case 'schoolbag':
      return (
        <g>
          <rect x="24" y="24" width="52" height="58" rx="10" fill="#EF4444" stroke={S} strokeWidth="3.2" />
          <path d="M24,48 Q50,62 76,48" fill="none" stroke={S} strokeWidth="3" />
          <circle cx="50" cy="64" r="5" fill="#FDE047" stroke={S} strokeWidth="2" />
        </g>
      );
    case 'sweetpotato':
      return (
        <g>
          <ellipse cx="50" cy="52" rx="34" ry="18" fill="#9333EA" stroke={S} strokeWidth="3.2" transform="rotate(-20 50 52)" />
          <ellipse cx="66" cy="46" rx="8" ry="10" fill="#FDE047" stroke={S} strokeWidth="2" transform="rotate(-20 66 46)" />
        </g>
      );
    case 'tsukimi':
      return (
        <g>
          <circle cx="72" cy="26" r="14" fill="#FFE066" stroke={S} strokeWidth="2.5" />
          <rect x="22" y="66" width="44" height="16" fill="#C48B5C" stroke={S} strokeWidth="2.8" />
          {[[34,60],[44,60],[54,60],[39,50],[49,50],[44,41]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="6.5" fill="#FFFFFF" stroke={S} strokeWidth="2.2" />
          ))}
        </g>
      );
    case 'xmastree':
      return (
        <g>
          <rect x="44" y="72" width="12" height="14" fill="#8B5E3C" stroke={S} strokeWidth="2.5" />
          <polygon points="50,18 22,74 78,74" fill="#22C55E" stroke={S} strokeWidth="3.2" strokeLinejoin="round" />
          <circle cx="50" cy="18" r="6" fill="#FDE047" stroke={S} strokeWidth="2" />
          <circle cx="42" cy="46" r="4" fill="#EF4444" /><circle cx="58" cy="56" r="4" fill="#60A5FA" /><circle cx="44" cy="64" r="4" fill="#FDE047" />
        </g>
      );
    case 'hydrangea':
      return (
        <g>
          <line x1="50" y1="60" x2="50" y2="86" stroke="#22C55E" strokeWidth="4.5" />
          {[[38,38],[50,30],[62,38],[34,50],[50,48],[66,50],[42,60],[58,60]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="10" fill={i % 2 === 0 ? '#60A5FA' : '#A78BFA'} stroke={S} strokeWidth="2" />
          ))}
        </g>
      );
    case 'gloves':
      return (
        <g>
          <path d="M26,72 V42 C26,24 54,24 54,42 V50 L64,42 C72,38 76,48 68,54 L54,68 V74 Z" fill="#F97316" stroke={S} strokeWidth="3" strokeLinejoin="round" />
          <rect x="24" y="68" width="32" height="12" rx="4" fill="#FDE047" stroke={S} strokeWidth="2.8" />
        </g>
      );
    case 'butterfly':
      return (
        <g>
          <ellipse cx="32" cy="42" rx="18" ry="15" fill="#FDE047" stroke={S} strokeWidth="3" />
          <ellipse cx="68" cy="42" rx="18" ry="15" fill="#FDE047" stroke={S} strokeWidth="3" />
          <ellipse cx="36" cy="62" rx="13" ry="11" fill="#FDBA74" stroke={S} strokeWidth="3" />
          <ellipse cx="64" cy="62" rx="13" ry="11" fill="#FDBA74" stroke={S} strokeWidth="3" />
          <rect x="46" y="30" width="8" height="42" rx="4" fill={S} />
        </g>
      );
    case 'firefly':
      return (
        <g>
          <ellipse cx="50" cy="46" rx="14" ry="20" fill="#1E293B" stroke={S} strokeWidth="3" />
          <circle cx="50" cy="70" r="11" fill="#BEF264" stroke="#84CC16" strokeWidth="3" />
          <circle cx="50" cy="24" r="7" fill="#EF4444" stroke={S} strokeWidth="2.4" />
        </g>
      );
    case 'cosmos':
      return (
        <g transform="translate(50,48)">
          {[0,45,90,135,180,225,270,315].map((d) => (
            <ellipse key={d} cx="0" cy="-22" rx="7" ry="14" fill="#F472B6" stroke={S} strokeWidth="2" transform={`rotate(${d})`} />
          ))}
          <circle cx="0" cy="0" r="9" fill="#FDE047" stroke={S} strokeWidth="2" />
        </g>
      );
    case 'scarf':
      return (
        <g>
          <rect x="20" y="28" width="60" height="20" rx="8" fill="#EF4444" stroke={S} strokeWidth="3" />
          <rect x="52" y="42" width="18" height="40" rx="5" fill="#EF4444" stroke={S} strokeWidth="3" />
          <line x1="28" y1="38" x2="72" y2="38" stroke="#FDE047" strokeWidth="4" strokeDasharray="6 4" />
        </g>
      );
    case 'skate':
      return (
        <g>
          <path d="M26,24 H52 V52 H76 V68 H26 Z" fill="#FFFFFF" stroke={S} strokeWidth="3.2" strokeLinejoin="round" />
          <line x1="18" y1="78" x2="84" y2="78" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
          <line x1="34" y1="68" x2="34" y2="78" stroke={S} strokeWidth="3.5" />
          <line x1="66" y1="68" x2="66" y2="78" stroke={S} strokeWidth="3.5" />
        </g>
      );
    case 'bamboo_shoot':
      return (
        <g>
          <polygon points="50,14 22,84 78,84" fill="#B47B44" stroke={S} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M32,64 L68,52 M28,76 L72,66 M40,42 L60,36" stroke="#78350F" strokeWidth="3" />
        </g>
      );
    case 'kagamimochi':
      return (
        <g>
          <rect x="24" y="70" width="52" height="14" fill="#E6B87A" stroke={S} strokeWidth="2.8" />
          <ellipse cx="50" cy="60" rx="28" ry="13" fill="#FFFFFF" stroke={S} strokeWidth="3" />
          <ellipse cx="50" cy="42" rx="20" ry="11" fill="#FFFFFF" stroke={S} strokeWidth="3" />
          <circle cx="50" cy="26" r="9" fill="#FF8A3D" stroke={S} strokeWidth="2.5" />
        </g>
      );
    case 'uchiwa':
      return (
        <g>
          <circle cx="50" cy="40" r="28" fill="#60A5FA" stroke={S} strokeWidth="3.2" />
          <rect x="46" y="66" width="8" height="22" rx="3" fill="#E6B87A" stroke={S} strokeWidth="2.5" />
          <path d="M28,44 Q38,34 50,44 T72,44" fill="none" stroke="#FFFFFF" strokeWidth="3.5" />
        </g>
      );
    case 'hina':
      return (
        <g>
          <circle cx="34" cy="36" r="11" fill="#FFE0BD" stroke={S} strokeWidth="2.5" />
          <polygon points="18,78 34,46 50,78" fill="#3B82F6" stroke={S} strokeWidth="2.8" />
          <circle cx="66" cy="36" r="11" fill="#FFE0BD" stroke={S} strokeWidth="2.5" />
          <polygon points="50,78 66,46 82,78" fill="#FF6B8B" stroke={S} strokeWidth="2.8" />
        </g>
      );
    case 'cicada':
      return (
        <g>
          <ellipse cx="38" cy="56" rx="14" ry="26" fill="#E0F2FE" stroke={S} strokeWidth="2.5" transform="rotate(14 38 56)" />
          <ellipse cx="62" cy="56" rx="14" ry="26" fill="#E0F2FE" stroke={S} strokeWidth="2.5" transform="rotate(-14 62 56)" />
          <ellipse cx="50" cy="50" rx="12" ry="24" fill="#8B5E3C" stroke={S} strokeWidth="3" />
          <circle cx="42" cy="28" r="3.5" fill={S} /><circle cx="58" cy="28" r="3.5" fill={S} />
        </g>
      );
    case 'ginkgo':
      return (
        <g>
          <path d="M50,64 L18,36 A36,36 0 0,1 82,36 Z" fill="#FDE047" stroke={S} strokeWidth="3.2" strokeLinejoin="round" />
          <line x1="50" y1="64" x2="50" y2="86" stroke="#A16207" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'nanohana':
      return (
        <g>
          <line x1="50" y1="30" x2="50" y2="86" stroke="#22C55E" strokeWidth="5" />
          {[[50,24],[40,34],[60,34],[42,46],[58,46]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="8" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
          ))}
        </g>
      );
    case 'koinobori':
      return (
        <g>
          <line x1="22" y1="14" x2="22" y2="88" stroke="#8B5E3C" strokeWidth="5" strokeLinecap="round" />
          <polygon points="24,22 76,22 68,32 76,42 24,42" fill="#3B82F6" stroke={S} strokeWidth="2.8" />
          <polygon points="24,48 70,48 64,56 70,64 24,64" fill="#EF4444" stroke={S} strokeWidth="2.8" />
          <circle cx="34" cy="30" r="3" fill="#FFFFFF" /><circle cx="34" cy="54" r="3" fill="#FFFFFF" />
        </g>
      );
    case 'mamemaki':
      return (
        <g>
          <rect x="26" y="42" width="48" height="40" rx="4" fill="#E6B87A" stroke={S} strokeWidth="3.2" />
          {[[38,34],[50,30],[62,34],[44,40],[56,40]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="6" fill="#FDE68A" stroke={S} strokeWidth="2" />
          ))}
        </g>
      );
    case 'kotatsu':
      return (
        <g>
          <polygon points="24,38 76,38 88,78 12,78" fill="#F87171" stroke={S} strokeWidth="3" strokeLinejoin="round" />
          <rect x="22" y="34" width="56" height="12" rx="4" fill="#C48B5C" stroke={S} strokeWidth="3" />
          <circle cx="50" cy="28" r="7" fill="#FF8A3D" stroke={S} strokeWidth="2" />
        </g>
      );
    case 'dandelion':
      return (
        <g>
          <line x1="50" y1="50" x2="50" y2="86" stroke="#22C55E" strokeWidth="4.5" />
          <circle cx="50" cy="36" r="20" fill="#FDE047" stroke="#CA8A04" strokeWidth="3" strokeDasharray="6 3" />
          <circle cx="50" cy="36" r="10" fill="#FACC15" />
        </g>
      );
    case 'butterfly_net':
      return (
        <g>
          <line x1="22" y1="84" x2="58" y2="48" stroke="#B5835A" strokeWidth="5.5" strokeLinecap="round" />
          <ellipse cx="64" cy="34" rx="18" ry="14" fill="#E0F2FE" stroke="#22C55E" strokeWidth="3.5" transform="rotate(-35 64 34)" />
          <circle cx="34" cy="34" r="6" fill="#FDE047" stroke={S} strokeWidth="2" />
        </g>
      );
    case 'tanabata':
      return (
        <g>
          <line x1="26" y1="84" x2="66" y2="18" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
          <rect x="34" y="36" width="12" height="22" fill="#F472B6" stroke={S} strokeWidth="2" />
          <rect x="52" y="44" width="12" height="22" fill="#60A5FA" stroke={S} strokeWidth="2" />
          <rect x="64" y="26" width="12" height="20" fill="#FDE047" stroke={S} strokeWidth="2" />
        </g>
      );
    case 'tsukushi':
      return (
        <g>
          <line x1="38" y1="40" x2="38" y2="84" stroke="#D9A05B" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="38" cy="34" rx="9" ry="14" fill="#B47B44" stroke={S} strokeWidth="2.8" />
          <line x1="62" y1="46" x2="62" y2="84" stroke="#D9A05B" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="62" cy="40" rx="8" ry="13" fill="#B47B44" stroke={S} strokeWidth="2.8" />
        </g>
      );
    case 'beetle':
      return (
        <g>
          <ellipse cx="50" cy="60" rx="22" ry="24" fill="#5D3A24" stroke={S} strokeWidth="3.2" />
          <path d="M50,36 V16 M42,20 L50,14 L58,20" fill="none" stroke={S} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="50" y1="48" x2="50" y2="84" stroke={S} strokeWidth="2.5" />
        </g>
      );
    case 'acorn':
      return (
        <g>
          <ellipse cx="50" cy="60" rx="20" ry="24" fill="#B45309" stroke={S} strokeWidth="3.2" />
          <path d="M26,46 C26,24 74,24 74,46 Z" fill="#78350F" stroke={S} strokeWidth="3" />
          <line x1="50" y1="28" x2="50" y2="16" stroke={S} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'snowball':
      return (
        <g>
          <circle cx="36" cy="58" r="18" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="3" />
          <circle cx="64" cy="42" r="14" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="3" />
          <circle cx="68" cy="68" r="10" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="2.8" />
        </g>
      );
    case 'kashiwamochi':
      return (
        <g>
          <ellipse cx="50" cy="54" rx="28" ry="22" fill="#4ADE80" stroke={S} strokeWidth="3" />
          <ellipse cx="50" cy="48" rx="22" ry="15" fill="#FFFFFF" stroke={S} strokeWidth="2.8" />
        </g>
      );
    case 'persimmon':
      return (
        <g>
          <ellipse cx="50" cy="58" rx="28" ry="24" fill="#F97316" stroke={S} strokeWidth="3.2" />
          <polygon points="34,36 50,24 66,36 50,42" fill="#22C55E" stroke={S} strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      );
    case 'mosquito':
      return (
        <g>
          <ellipse cx="42" cy="40" rx="16" ry="6" fill="#E2E8F0" stroke={S} strokeWidth="2" transform="rotate(-20 42 40)" />
          <ellipse cx="58" cy="40" rx="16" ry="6" fill="#E2E8F0" stroke={S} strokeWidth="2" transform="rotate(20 58 40)" />
          <line x1="22" y1="54" x2="78" y2="54" stroke={S} strokeWidth="5" strokeLinecap="round" />
          <line x1="78" y1="54" x2="90" y2="50" stroke={S} strokeWidth="2.5" />
        </g>
      );
    case 'beach':
      return (
        <g>
          <rect x="12" y="18" width="76" height="64" rx="12" fill="#BAE6FD" stroke={S} strokeWidth="3" />
          <rect x="12" y="54" width="76" height="28" rx="4" fill="#38BDF8" />
          <circle cx="30" cy="34" r="9" fill="#FDE047" />
          <path d="M52,54 Q66,32 80,54 Z" fill="#EF4444" stroke={S} strokeWidth="2" />
        </g>
      );
    case 'fan':
      return (
        <g>
          <circle cx="50" cy="40" r="24" fill="#E0F2FE" stroke={S} strokeWidth="3.2" />
          {[0, 120, 240].map((d) => (
            <ellipse key={d} cx="50" cy="28" rx="6" ry="12" fill="#38BDF8" transform={`rotate(${d} 50 40)`} />
          ))}
          <circle cx="50" cy="40" r="5" fill={S} />
          <line x1="50" y1="64" x2="50" y2="82" stroke={S} strokeWidth="5" />
          <rect x="32" y="78" width="36" height="8" rx="4" fill="#94A3B8" stroke={S} strokeWidth="2.5" />
        </g>
      );
    case 'watermelon':
      return (
        <g>
          <circle cx="50" cy="50" r="30" fill="#22C55E" stroke={S} strokeWidth="3.2" />
          <path d="M36,24 Q42,50 36,76 M50,20 V80 M64,24 Q58,50 64,76" fill="none" stroke="#14532D" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      );
    case 'scarecrow':
      return (
        <g>
          <line x1="50" y1="20" x2="50" y2="86" stroke="#8B5E3C" strokeWidth="5" />
          <line x1="20" y1="48" x2="80" y2="48" stroke="#8B5E3C" strokeWidth="5" />
          <circle cx="50" cy="34" r="11" fill="#FFFBEB" stroke={S} strokeWidth="2.8" />
          <polygon points="32,26 68,26 50,14" fill="#E6B87A" stroke={S} strokeWidth="2.5" />
          <rect x="38" y="44" width="24" height="26" fill="#60A5FA" stroke={S} strokeWidth="2.5" />
        </g>
      );
    case 'icicle':
      return (
        <g>
          <rect x="14" y="18" width="72" height="12" rx="4" fill="#94A3B8" stroke={S} strokeWidth="2.5" />
          <polygon points="22,30 36,30 29,76" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2.5" />
          <polygon points="42,30 58,30 50,86" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
          <polygon points="64,30 78,30 71,68" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2.5" />
        </g>
      );
    default:
      return null;
  }
}
