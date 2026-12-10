import React from 'react';
import { getArtAsset } from '../utils/assetOverrides';

/**
 * テキストブックの写真を直接使わず、5歳児が見やすくワクワクするオリジナルSVGイラスト集。
 * - `src/assets/art/<name>.png|svg|webp` に画像を置くだけで自動差し替え可能
 */

/** 1. 積み木の上から見た図（3Dブロック配列から幾何学的に100%正確に生成！） */
export function TopViewBlocksSVG({ blocks = [], size = 120 }) {
  // 同じ(x, z)に複数積まれている場合、一番上(y最大)のブロックを上から見た図に採用
  const topMap = new Map();
  for (const b of blocks) {
    const key = `${b.x},${b.z}`;
    const prev = topMap.get(key);
    if (!prev || b.y >= prev.y) {
      topMap.set(key, b);
    }
  }
  const cells = Array.from(topMap.values());
  if (!cells.length) return null;

  const xs = cells.map((c) => c.x);
  const zs = cells.map((c) => c.z);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minZ = Math.min(...zs);
  const maxZ = Math.max(...zs);
  const cols = maxX - minX + 1;
  const rows = maxZ - minZ + 1;

  const cell = 30;
  const pad = 12;
  const w = cols * cell + pad * 2;
  const h = rows * cell + pad * 2;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={size} height={(size * h) / w} style={{ maxHeight: 112, maxWidth: '100%' }}>
      {cells.map((b, i) => {
        const px = pad + (b.x - minX) * cell;
        const py = pad + (b.z - minZ) * cell;
        return (
          <g key={i}>
            <rect
              x={px}
              y={py}
              width={cell}
              height={cell}
              fill="#FFFFFF"
              stroke="#2D3142"
              strokeWidth="2.5"
              rx="2"
            />
            {b.shape === 'cylinder' && (
              <circle
                cx={px + cell / 2}
                cy={py + cell / 2}
                r={cell * 0.36}
                fill="#FFE4E6"
                stroke="#2D3142"
                strokeWidth="2.4"
              />
            )}
            {b.shape === 'prism_ne' && (
              <>
                <polygon points={`${px},${py} ${px + cell},${py + cell} ${px},${py + cell}`} fill="#DCFCE7" />
                <line x1={px} y1={py} x2={px + cell} y2={py + cell} stroke="#2D3142" strokeWidth="2.4" />
              </>
            )}
            {b.shape === 'prism_nw' && (
              <>
                <polygon points={`${px + cell},${py} ${px},${py + cell} ${px + cell},${py + cell}`} fill="#DCFCE7" />
                <line x1={px + cell} y1={py} x2={px} y2={py + cell} stroke="#2D3142" strokeWidth="2.4" />
              </>
            )}
            {b.shape === 'prism_sw' && (
              <>
                <polygon points={`${px},${py} ${px + cell},${py} ${px + cell},${py + cell}`} fill="#DCFCE7" />
                <line x1={px} y1={py} x2={px + cell} y2={py + cell} stroke="#2D3142" strokeWidth="2.4" />
              </>
            )}
            {b.shape === 'prism_se' && (
              <>
                <polygon points={`${px},${py} ${px + cell},${py} ${px},${py + cell}`} fill="#DCFCE7" />
                <line x1={px + cell} y1={py} x2={px} y2={py + cell} stroke="#2D3142" strokeWidth="2.4" />
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** 2. 展開図の2D選択肢イラスト（p.30準拠＋入試レベルのひっかけ展開図） */
export function Net2DPreview({ kind, size = 110 }) {
  const stroke = '#2D3142';
  return (
    <svg viewBox="0 0 120 100" width={size} height={(size * 100) / 120}>
      {kind === 'cube_stairs' && (
        <g stroke={stroke} strokeWidth="2.2" fill="#E0F2FE">
          {/* 正解：階段型立方体展開図（6枚） */}
          <rect x="46" y="10" width="22" height="20" />
          <rect x="68" y="10" width="22" height="20" fill="#BAE6FD" />
          <rect x="46" y="30" width="22" height="20" />
          <rect x="46" y="50" width="22" height="20" />
          <rect x="46" y="70" width="22" height="20" />
          <rect x="24" y="70" width="22" height="20" fill="#BAE6FD" />
        </g>
      )}
      {kind === 'cube_bad_2x3' && (
        <g stroke={stroke} strokeWidth="2.2" fill="#E0F2FE">
          {/* ひっかけ：同じ6枚だが2×3の塊（立方体にならない） */}
          <rect x="27" y="25" width="22" height="24" />
          <rect x="49" y="25" width="22" height="24" fill="#BAE6FD" />
          <rect x="71" y="25" width="22" height="24" />
          <rect x="27" y="49" width="22" height="24" fill="#BAE6FD" />
          <rect x="49" y="49" width="22" height="24" />
          <rect x="71" y="49" width="22" height="24" fill="#BAE6FD" />
        </g>
      )}
      {kind === 'cube_bad_line' && (
        <g stroke={stroke} strokeWidth="2.2" fill="#E0F2FE">
          {/* ひっかけ：同じ6枚だが横4枚＋片側に2枚（ふたが重なり反対が空く） */}
          <rect x="16" y="52" width="22" height="22" />
          <rect x="38" y="52" width="22" height="22" />
          <rect x="60" y="52" width="22" height="22" />
          <rect x="82" y="52" width="22" height="22" />
          <rect x="38" y="30" width="22" height="22" fill="#BAE6FD" />
          <rect x="60" y="30" width="22" height="22" fill="#BAE6FD" />
        </g>
      )}
      {kind === 'tetra' && (
        <g stroke={stroke} strokeWidth="2.2" fill="#FEF3C7">
          {/* 正解：正三角形4枚（p.30準拠） */}
          <polygon points="60,88 18,16 102,16" />
          <polygon points="60,16 39,52 81,52" fill="#FDE68A" strokeDasharray="4 3" />
        </g>
      )}
      {kind === 'tetra_bad_3' && (
        <g stroke={stroke} strokeWidth="2.2" fill="#FEF3C7">
          {/* ひっかけ：三角形が3枚しかない（1面足りない） */}
          <polygon points="60,20 39,56 81,56" fill="#FDE68A" />
          <polygon points="39,56 18,20 60,20" />
          <polygon points="81,56 60,20 102,20" />
        </g>
      )}
      {kind === 'tetra_bad_sq' && (
        <g stroke={stroke} strokeWidth="2.2" fill="#FEF3C7">
          {/* ひっかけ：底面が四角形（四角錐） */}
          <rect x="44" y="36" width="32" height="32" fill="#FDE68A" />
          <polygon points="44,36 76,36 60,10" />
          <polygon points="44,68 76,68 60,94" />
          <polygon points="44,36 44,68 18,52" />
          <polygon points="76,36 76,68 102,52" />
        </g>
      )}
      {kind === 'prism' && (
        <g stroke={stroke} strokeWidth="2.2" fill="#DCFCE7">
          {/* 正解：四角柱の十字展開図（長方形4枚＋正方形2枚） */}
          <rect x="47" y="8" width="26" height="20" />
          <rect x="47" y="28" width="26" height="20" fill="#BBF7D0" />
          <rect x="27" y="28" width="20" height="20" fill="#FDE68A" />
          <rect x="73" y="28" width="20" height="20" fill="#FDE68A" />
          <rect x="47" y="48" width="26" height="20" />
          <rect x="47" y="68" width="26" height="20" />
        </g>
      )}
      {kind === 'prism_bad_onecap' && (
        <g stroke={stroke} strokeWidth="2.2" fill="#DCFCE7">
          {/* ひっかけ：ふた2枚が同じ側についている */}
          <rect x="47" y="8" width="26" height="20" />
          <rect x="47" y="28" width="26" height="20" fill="#BBF7D0" />
          <rect x="73" y="28" width="20" height="20" fill="#FDE68A" />
          <rect x="73" y="48" width="20" height="20" fill="#FDE68A" />
          <rect x="47" y="48" width="26" height="20" />
          <rect x="47" y="68" width="26" height="20" />
        </g>
      )}
      {kind === 'cylinder' && (
        <g stroke={stroke} strokeWidth="2.2" fill="#FFE4E6">
          {/* 正解：円柱の展開図（左右に丸1つずつ） */}
          <rect x="46" y="14" width="28" height="72" rx="1" />
          <circle cx="31" cy="34" r="14" fill="#FECDD3" />
          <circle cx="89" cy="64" r="14" fill="#FECDD3" />
        </g>
      )}
      {kind === 'cylinder_bad_same' && (
        <g stroke={stroke} strokeWidth="2.2" fill="#FFE4E6">
          {/* ひっかけ：丸が2つとも同じ側についている */}
          <rect x="34" y="14" width="28" height="72" rx="1" />
          <circle cx="77" cy="30" r="14" fill="#FECDD3" />
          <circle cx="77" cy="68" r="14" fill="#FECDD3" />
        </g>
      )}
      {kind === 'cone' && (
        <g stroke={stroke} strokeWidth="2.2" fill="#F3E8FF">
          {/* 正解：円錐の展開図（扇形の弧に底面の円が1つ接合） */}
          <path d="M60 12 L22 50 Q60 66 98 50 Z" fill="#DDD6FE" />
          <circle cx="60" cy="74" r="16" fill="#E9D5FF" />
        </g>
      )}
      {kind === 'cone_bad_two' && (
        <g stroke={stroke} strokeWidth="2.2" fill="#F3E8FF">
          {/* ひっかけ：底面の円が2つ付いている */}
          <path d="M60 12 L22 50 Q60 66 98 50 Z" fill="#DDD6FE" />
          <circle cx="42" cy="74" r="14" fill="#E9D5FF" />
          <circle cx="78" cy="74" r="14" fill="#E9D5FF" />
        </g>
      )}
    </svg>
  );
}

/** 3. 重ね図形カード（p.29準拠） */
export function OverlapCardSVG({ layers = [], size = 96 }) {
  const renderLayer = (name, idx) => {
    switch (name) {
      case 'x_lines':
        return (
          <g key={idx} stroke="#2D3142" strokeWidth="3.2" fill="none">
            <line x1="10" y1="10" x2="90" y2="90" />
            <line x1="90" y1="10" x2="10" y2="90" />
          </g>
        );
      case 'diamond_plus':
        return (
          <g key={idx} stroke="#E04338" strokeWidth="3.2" fill="none">
            <polygon points="50,10 90,50 50,90 10,50" />
            <line x1="50" y1="10" x2="50" y2="90" />
            <line x1="10" y1="50" x2="90" y2="50" />
          </g>
        );
      case 'plus_only':
        return (
          <g key={idx} stroke="#E04338" strokeWidth="3.2" fill="none">
            <line x1="50" y1="10" x2="50" y2="90" />
            <line x1="10" y1="50" x2="90" y2="50" />
          </g>
        );
      case 'diamond_only':
        return (
          <g key={idx} stroke="#E04338" strokeWidth="3.2" fill="none">
            <polygon points="50,10 90,50 50,90 10,50" />
          </g>
        );
      case 'pie_1':
        return (
          <g key={idx}>
            <circle cx="50" cy="50" r="38" fill="none" stroke="#2D3142" strokeWidth="2.5" />
            <path d="M50,50 L50,12 A38,38 0 0,1 88,50 Z" fill="#2D3142" />
            <path d="M50,50 L50,88 A38,38 0 0,1 12,50 Z" fill="#2D3142" />
          </g>
        );
      case 'pie_2':
        return (
          <g key={idx}>
            <circle cx="50" cy="50" r="38" fill="none" stroke="#2D3142" strokeWidth="2.5" />
            <path d="M50,50 L23,23 A38,38 0 0,1 50,12 Z" fill="#2D3142" />
            <path d="M50,50 L77,77 A38,38 0 0,1 50,88 Z" fill="#2D3142" />
          </g>
        );
      case 'pie_wrong1':
        return (
          <g key={idx}>
            <circle cx="50" cy="50" r="38" fill="none" stroke="#2D3142" strokeWidth="2.5" />
            <path d="M50,50 L12,50 A38,38 0 0,1 50,12 Z" fill="#2D3142" />
            <path d="M50,50 L88,50 A38,38 0 0,1 50,88 Z" fill="#2D3142" />
          </g>
        );
      case 'pie_wrong2':
        return (
          <g key={idx}>
            <circle cx="50" cy="50" r="38" fill="none" stroke="#2D3142" strokeWidth="2.5" />
            <path d="M50,50 L50,12 A38,38 0 0,1 88,50 Z" fill="#2D3142" />
            <path d="M50,50 L88,50 A38,38 0 0,1 50,88 Z" fill="#2D3142" />
          </g>
        );
      default:
        return null;
    }
  };

  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ background: '#FFFFFF', borderRadius: 12 }}>
      <rect x="10" y="10" width="80" height="80" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" rx="4" />
      {layers.map((l, i) => renderLayer(l, i))}
    </svg>
  );
}

/** 4. 鏡映像シーン（p.28準拠：おとこのこといぬ / うさぎとにんぎょう） */
export function MirrorSceneSVG({ scene = 'boy_dog', transform = 'none', size = 140 }) {
  const tf =
    transform === 'flipX'
      ? 'translate(160, 0) scale(-1, 1)'
      : transform === 'flipY'
      ? 'translate(0, 110) scale(1, -1)'
      : '';
  return (
    <svg viewBox="0 0 160 110" width={size} height={(size * 110) / 160} style={{ borderRadius: 12, background: '#FFFDF7' }}>
      <g transform={tf}>
        {scene === 'bunny_doll' ? (
          <>
            {/* うさぎ（左側） */}
            <ellipse cx="36" cy="24" rx="6" ry="16" fill="#FFFFFF" stroke="#2D3142" strokeWidth="2.5" transform="rotate(-12 36 24)" />
            <ellipse cx="50" cy="24" rx="6" ry="16" fill="#FFFFFF" stroke="#2D3142" strokeWidth="2.5" transform="rotate(10 50 24)" />
            <circle cx="44" cy="48" r="16" fill="#FFFFFF" stroke="#2D3142" strokeWidth="2.5" />
            <circle cx="39" cy="46" r="2.2" fill="#2D3142" />
            <circle cx="49" cy="46" r="2.2" fill="#2D3142" />
            <circle cx="44" cy="52" r="2.5" fill="#FF6B8B" />
            <ellipse cx="44" cy="78" rx="18" ry="18" fill="#FFE4E6" stroke="#2D3142" strokeWidth="2.5" />
            {/* ボール（中央下） */}
            <circle cx="80" cy="84" r="12" fill="#FFB830" stroke="#2D3142" strokeWidth="2.5" />
            <path d="M68 84 Q80 76 92 84" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
            {/* 赤い帽子の人形（右側・鏡に近い！） */}
            <polygon points="122,12 104,34 140,34" fill="#FF5A4E" stroke="#2D3142" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="122" cy="46" r="13" fill="#FFE0BD" stroke="#2D3142" strokeWidth="2.5" />
            <circle cx="118" cy="45" r="2" fill="#2D3142" />
            <circle cx="126" cy="45" r="2" fill="#2D3142" />
            <path d="M118 52 Q122 55 126 52" fill="none" stroke="#E04338" strokeWidth="2" />
            <polygon points="110,60 134,60 142,94 102,94" fill="#48C774" stroke="#2D3142" strokeWidth="2.5" strokeLinejoin="round" />
            {/* 右側に伸ばした手 */}
            <path d="M134 66 L148 56" stroke="#2D3142" strokeWidth="4" strokeLinecap="round" />
          </>
        ) : (
          <>
            {/* まど（左側） */}
            <rect x="10" y="14" width="38" height="34" rx="4" fill="#BAE6FD" stroke="#2D3142" strokeWidth="2.5" />
            <line x1="29" y1="14" x2="29" y2="48" stroke="#2D3142" strokeWidth="2" />
            <line x1="10" y1="31" x2="48" y2="31" stroke="#2D3142" strokeWidth="2" />
            {/* おとこのこ（中央・右手を挙げている） */}
            <circle cx="76" cy="36" r="14" fill="#FFE0BD" stroke="#2D3142" strokeWidth="2.5" />
            <path d="M62 32 Q76 16 90 32" fill="#4A3728" />
            <circle cx="72" cy="36" r="2" fill="#2D3142" />
            <circle cx="81" cy="36" r="2" fill="#2D3142" />
            <path d="M72 42 Q76 46 80 42" fill="none" stroke="#E04338" strokeWidth="2" strokeLinecap="round" />
            <rect x="64" y="51" width="24" height="30" rx="6" fill="#4BB6F0" stroke="#2D3142" strokeWidth="2.5" />
            <path d="M88 58 L104 42" stroke="#2D3142" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M64 58 L52 72" stroke="#2D3142" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="70" y1="81" x2="66" y2="98" stroke="#2D3142" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="82" y1="81" x2="86" y2="98" stroke="#2D3142" strokeWidth="4.5" strokeLinecap="round" />
            {/* わんちゃん（右側・鏡に近い！） */}
            <ellipse cx="126" cy="84" rx="14" ry="11" fill="#FBBF24" stroke="#2D3142" strokeWidth="2.5" />
            <circle cx="122" cy="68" r="10" fill="#FBBF24" stroke="#2D3142" strokeWidth="2.5" />
            <ellipse cx="114" cy="67" rx="4" ry="7" fill="#D97706" stroke="#2D3142" strokeWidth="2" />
            <circle cx="120" cy="66" r="1.8" fill="#2D3142" />
            <circle cx="126" cy="66" r="1.8" fill="#2D3142" />
            <path d="M140 80 Q148 74 146 68" fill="none" stroke="#2D3142" strokeWidth="3" strokeLinecap="round" />
            {/* 時計（右上） */}
            <circle cx="136" cy="28" r="13" fill="#FFFFFF" stroke="#E04338" strokeWidth="2.5" />
            <line x1="136" y1="28" x2="136" y2="20" stroke="#2D3142" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="136" y1="28" x2="143" y2="30" stroke="#2D3142" strokeWidth="2.2" strokeLinecap="round" />
          </>
        )}
      </g>
    </svg>
  );
}

/** 5. 規則性の図形シンボル（p.27準拠） */
export function PatternSymbolSVG({ symbol, size = 46 }) {
  return (
    <svg viewBox="0 0 60 60" width={size} height={size}>
      {symbol === '?' && (
        <g>
          <rect x="4" y="4" width="52" height="52" rx="12" fill="#FFF3C4" stroke="#FFB830" strokeWidth="3" strokeDasharray="5 4" />
          <text x="30" y="41" textAnchor="middle" fontSize="30" fontWeight="900" fill="#D97706">?</text>
        </g>
      )}
      {symbol === 'square' && (
        <rect x="12" y="12" width="36" height="36" rx="4" fill="#E0F2FE" stroke="#2187C4" strokeWidth="4" />
      )}
      {symbol === 'triangle' && (
        <polygon points="30,10 50,48 10,48" fill="#DCFCE7" stroke="#24944B" strokeWidth="4" strokeLinejoin="round" />
      )}
      {symbol === 'circle' && (
        <circle cx="30" cy="30" r="19" fill="#FFE4E6" stroke="#E04338" strokeWidth="4" />
      )}
      {symbol === 'right' && (
        <path d="M12 30 H44 M34 18 L46 30 L34 42" fill="none" stroke="#2187C4" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {symbol === 'up' && (
        <path d="M30 48 V16 M18 26 L30 14 L42 26" fill="none" stroke="#24944B" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {symbol === 'down' && (
        <path d="M30 12 V44 M18 34 L30 46 L42 34" fill="none" stroke="#E04338" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

/** 6. 月の満ち欠け（p.35準拠・夜空つき） */
export function MoonPhaseSVG({ phase, size = 130 }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} style={{ borderRadius: 20 }}>
      <defs>
        <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B2559" />
          <stop offset="100%" stopColor="#2B3A7A" />
        </linearGradient>
      </defs>
      <rect width="120" height="120" rx="20" fill="url(#nightSky)" />
      {/* お星さま */}
      <circle cx="20" cy="22" r="2.2" fill="#FDE68A" />
      <circle cx="98" cy="26" r="1.8" fill="#FDE68A" />
      <circle cx="26" cy="96" r="1.8" fill="#BAE6FD" />
      <circle cx="96" cy="94" r="2.5" fill="#FDE68A" />

      {/* 月のシルエットベース */}
      <circle cx="60" cy="60" r="34" fill="#32407B" stroke="#4D5CA0" strokeWidth="1.5" />

      {phase === 'full' && (
        <g>
          <circle cx="60" cy="60" r="34" fill="#FFE66D" />
          <circle cx="48" cy="50" r="6" fill="#F5D042" opacity="0.7" />
          <circle cx="72" cy="66" r="8" fill="#F5D042" opacity="0.6" />
          <circle cx="56" cy="74" r="4" fill="#F5D042" opacity="0.65" />
        </g>
      )}
      {phase === 'crescent' && (
        <path d="M60 26 A34 34 0 0 1 60 94 A24 34 0 0 0 60 26 Z" fill="#FFE66D" />
      )}
      {phase === 'first_quarter' && (
        <path d="M60 26 A34 34 0 0 1 60 94 Z" fill="#FFE66D" />
      )}
      {phase === 'last_quarter' && (
        <path d="M60 26 A34 34 0 0 0 60 94 Z" fill="#FFE66D" />
      )}
      {phase === 'new' && (
        <circle cx="60" cy="60" r="34" fill="#1E274E" stroke="#6474B8" strokeWidth="2.5" strokeDasharray="5 4" />
      )}
    </svg>
  );
}

/** 7. オリジナル生活・自然イラスト（p.11-19, p.33-34対応） */
export function ItemIllustration({ name, size = 84 }) {
  const overrideUrl = getArtAsset(name);
  if (overrideUrl) {
    return (
      <img
        src={overrideUrl}
        alt={name}
        width={size}
        height={size}
        style={{ width: size, height: size, objectFit: 'contain' }}
      />
    );
  }
  const map = {
    seesaw: (
      <g>
        <polygon points="50,74 36,90 64,90" fill="#FFB830" stroke="#2D3142" strokeWidth="3" strokeLinejoin="round" />
        <line x1="14" y1="62" x2="86" y2="82" stroke="#E04338" strokeWidth="7" strokeLinecap="round" />
        <circle cx="22" cy="52" r="8" fill="#4BB6F0" stroke="#2D3142" strokeWidth="2.5" />
        <circle cx="78" cy="70" r="8" fill="#48C774" stroke="#2D3142" strokeWidth="2.5" />
      </g>
    ),
    donut: (
      <g>
        <circle cx="50" cy="52" r="34" fill="#F4A261" stroke="#2D3142" strokeWidth="3.5" />
        <path d="M22 46 Q35 60 50 52 Q65 44 78 54 A30 30 0 0 0 22 46 Z" fill="#FF85A1" />
        <circle cx="50" cy="52" r="12" fill="#FFFDF7" stroke="#2D3142" strokeWidth="3" />
        <rect x="34" y="30" width="7" height="3" rx="1.5" fill="#FFE66D" transform="rotate(-20 34 30)" />
        <rect x="58" y="28" width="7" height="3" rx="1.5" fill="#4BB6F0" transform="rotate(25 58 28)" />
        <rect x="66" y="42" width="7" height="3" rx="1.5" fill="#48C774" transform="rotate(-10 66 42)" />
      </g>
    ),
    soccer: (
      <g>
        <circle cx="50" cy="50" r="34" fill="#FFFFFF" stroke="#2D3142" strokeWidth="3.5" />
        <polygon points="50,34 64,44 59,60 41,60 36,44" fill="#2D3142" />
        <line x1="50" y1="34" x2="50" y2="16" stroke="#2D3142" strokeWidth="2.5" />
        <line x1="64" y1="44" x2="82" y2="38" stroke="#2D3142" strokeWidth="2.5" />
        <line x1="59" y1="60" x2="72" y2="76" stroke="#2D3142" strokeWidth="2.5" />
        <line x1="41" y1="60" x2="28" y2="76" stroke="#2D3142" strokeWidth="2.5" />
        <line x1="36" y1="44" x2="18" y2="38" stroke="#2D3142" strokeWidth="2.5" />
      </g>
    ),
    pepper: (
      <g>
        <path d="M50 22 C30 22 22 36 26 62 C28 78 40 84 50 80 C60 84 72 78 74 62 C78 36 70 22 50 22 Z" fill="#48C774" stroke="#2D3142" strokeWidth="3.5" />
        <path d="M50 22 C50 12 56 10 60 12" fill="none" stroke="#1B7A3E" strokeWidth="5" strokeLinecap="round" />
        <path d="M38 36 C36 52 38 66 42 72" fill="none" stroke="#86EFAC" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    ),
    apple: (
      <g>
        <path d="M50 28 C30 22 18 42 22 64 C26 82 40 86 50 82 C60 86 74 82 78 64 C82 42 70 22 50 28 Z" fill="#FF5A4E" stroke="#2D3142" strokeWidth="3.5" />
        <path d="M50 28 L52 14" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M52 20 C64 12 72 20 62 28 Z" fill="#48C774" stroke="#2D3142" strokeWidth="2.5" />
        <ellipse cx="36" cy="46" rx="5" ry="9" fill="#FFFFFF" opacity="0.45" transform="rotate(-18 36 46)" />
      </g>
    ),
    house: (
      <g>
        <polygon points="50,16 16,48 84,48" fill="#FF6B6B" stroke="#2D3142" strokeWidth="3.5" strokeLinejoin="round" />
        <rect x="24" y="48" width="52" height="38" fill="#FFF3C4" stroke="#2D3142" strokeWidth="3.5" />
        <rect x="42" y="60" width="16" height="26" rx="2" fill="#8B5E3C" stroke="#2D3142" strokeWidth="2.5" />
        <rect x="29" y="56" width="10" height="10" fill="#BAE6FD" stroke="#2D3142" strokeWidth="2" />
      </g>
    ),
    wind: (
      <g fill="none" stroke="#4BB6F0" strokeWidth="5" strokeLinecap="round">
        <path d="M16 40 H64 C74 40 74 26 64 26 C56 26 56 34 62 34" />
        <path d="M12 56 H78 C88 56 88 70 76 70 C68 70 68 62 74 62" />
        <path d="M26 74 H56" stroke="#93C5FD" />
        <path d="M72 24 C80 20 86 24 82 32 Z" fill="#48C774" stroke="#24944B" strokeWidth="2" />
      </g>
    ),
    scissors: (
      <g>
        <line x1="28" y1="68" x2="78" y2="24" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
        <line x1="28" y1="32" x2="78" y2="76" stroke="#64748B" strokeWidth="6" strokeLinecap="round" />
        <circle cx="24" cy="30" r="11" fill="none" stroke="#FF6B6B" strokeWidth="5" />
        <circle cx="24" cy="70" r="11" fill="none" stroke="#FF6B6B" strokeWidth="5" />
        <circle cx="52" cy="50" r="3.5" fill="#2D3142" />
      </g>
    ),
    star_medal: (
      <g>
        <polygon points="36,58 28,90 46,80" fill="#FF6B6B" stroke="#2D3142" strokeWidth="2.5" />
        <polygon points="64,58 72,90 54,80" fill="#FF6B6B" stroke="#2D3142" strokeWidth="2.5" />
        <circle cx="50" cy="44" r="26" fill="#FFB830" stroke="#2D3142" strokeWidth="3.5" />
        <polygon points="50,24 56,37 70,39 59,48 62,62 50,55 38,62 41,48 30,39 44,37" fill="#FFFDF7" />
      </g>
    ),
    friends: (
      <g>
        <circle cx="34" cy="38" r="14" fill="#FFE0BD" stroke="#2D3142" strokeWidth="3" />
        <path d="M20 76 C20 58 48 58 48 76 Z" fill="#4BB6F0" stroke="#2D3142" strokeWidth="3" />
        <circle cx="66" cy="38" r="14" fill="#FFE0BD" stroke="#2D3142" strokeWidth="3" />
        <path d="M52 76 C52 58 80 58 80 76 Z" fill="#FF6B8B" stroke="#2D3142" strokeWidth="3" />
        <circle cx="30" cy="38" r="2" fill="#2D3142" />
        <circle cx="38" cy="38" r="2" fill="#2D3142" />
        <circle cx="62" cy="38" r="2" fill="#2D3142" />
        <circle cx="70" cy="38" r="2" fill="#2D3142" />
      </g>
    ),
    monkey: (
      <g>
        <circle cx="22" cy="48" r="10" fill="#C68642" stroke="#2D3142" strokeWidth="3" />
        <circle cx="78" cy="48" r="10" fill="#C68642" stroke="#2D3142" strokeWidth="3" />
        <circle cx="50" cy="52" r="28" fill="#A05A2C" stroke="#2D3142" strokeWidth="3" />
        <ellipse cx="50" cy="58" rx="20" ry="16" fill="#FDE6C4" />
        <circle cx="42" cy="46" r="3" fill="#2D3142" />
        <circle cx="58" cy="46" r="3" fill="#2D3142" />
        <path d="M42 62 Q50 69 58 62" fill="none" stroke="#2D3142" strokeWidth="3" strokeLinecap="round" />
      </g>
    ),
    cherry: (
      <g>
        <path d="M34 58 Q44 24 56 18 Q62 34 68 58" fill="none" stroke="#24944B" strokeWidth="4" strokeLinecap="round" />
        <circle cx="32" cy="68" r="15" fill="#FF4D5A" stroke="#2D3142" strokeWidth="3" />
        <circle cx="68" cy="68" r="15" fill="#FF4D5A" stroke="#2D3142" strokeWidth="3" />
        <circle cx="27" cy="63" r="3.5" fill="#FFFFFF" opacity="0.65" />
        <circle cx="63" cy="63" r="3.5" fill="#FFFFFF" opacity="0.65" />
      </g>
    ),
    umbrella: (
      <g>
        <path d="M16 52 A34 32 0 0 1 84 52 Z" fill="#4BB6F0" stroke="#2D3142" strokeWidth="3.5" />
        <path d="M50 52 V80 C50 88 60 88 60 80" fill="none" stroke="#2D3142" strokeWidth="4" strokeLinecap="round" />
        <line x1="50" y1="20" x2="50" y2="14" stroke="#2D3142" strokeWidth="4" strokeLinecap="round" />
      </g>
    ),
    kettle: (
      <g>
        <path d="M32 36 A18 18 0 0 1 68 36" fill="none" stroke="#2D3142" strokeWidth="4.5" />
        <ellipse cx="50" cy="62" rx="26" ry="20" fill="#FFB830" stroke="#2D3142" strokeWidth="3.5" />
        <path d="M74 56 L88 46" stroke="#2D3142" strokeWidth="5" strokeLinecap="round" />
        <circle cx="50" cy="40" r="5" fill="#E04338" stroke="#2D3142" strokeWidth="2.5" />
      </g>
    ),
    tanuki: (
      <g>
        <circle cx="28" cy="30" r="9" fill="#8B5E3C" stroke="#2D3142" strokeWidth="3" />
        <circle cx="72" cy="30" r="9" fill="#8B5E3C" stroke="#2D3142" strokeWidth="3" />
        <ellipse cx="50" cy="54" rx="28" ry="24" fill="#B5835A" stroke="#2D3142" strokeWidth="3" />
        <ellipse cx="38" cy="50" rx="9" ry="7" fill="#4A3728" />
        <ellipse cx="62" cy="50" rx="9" ry="7" fill="#4A3728" />
        <circle cx="38" cy="50" r="2.5" fill="#FFFFFF" />
        <circle cx="62" cy="50" r="2.5" fill="#FFFFFF" />
        <ellipse cx="50" cy="60" rx="5" ry="3.5" fill="#2D3142" />
      </g>
    ),
    clock: (
      <g>
        <circle cx="28" cy="24" r="9" fill="#FFB830" stroke="#2D3142" strokeWidth="3" />
        <circle cx="72" cy="24" r="9" fill="#FFB830" stroke="#2D3142" strokeWidth="3" />
        <circle cx="50" cy="54" r="28" fill="#FFFFFF" stroke="#FF6B6B" strokeWidth="5" />
        <line x1="50" y1="54" x2="50" y2="36" stroke="#2D3142" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="50" y1="54" x2="64" y2="54" stroke="#2D3142" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    ),
    dragonfly: (
      <g>
        <ellipse cx="32" cy="36" rx="18" ry="6" fill="#BAE6FD" stroke="#2D3142" strokeWidth="2.5" transform="rotate(-12 32 36)" />
        <ellipse cx="68" cy="36" rx="18" ry="6" fill="#BAE6FD" stroke="#2D3142" strokeWidth="2.5" transform="rotate(12 68 36)" />
        <ellipse cx="34" cy="48" rx="15" ry="5" fill="#BAE6FD" stroke="#2D3142" strokeWidth="2.5" transform="rotate(8 34 48)" />
        <ellipse cx="66" cy="48" rx="15" ry="5" fill="#BAE6FD" stroke="#2D3142" strokeWidth="2.5" transform="rotate(-8 66 48)" />
        <line x1="50" y1="30" x2="50" y2="86" stroke="#E04338" strokeWidth="6" strokeLinecap="round" />
        <circle cx="46" cy="26" r="5" fill="#2D3142" />
        <circle cx="54" cy="26" r="5" fill="#2D3142" />
      </g>
    ),
    peach: (
      <g>
        <path d="M50 20 C24 30 20 68 50 84 C80 68 76 30 50 20 Z" fill="#FFB3C6" stroke="#2D3142" strokeWidth="3.5" />
        <path d="M50 24 Q58 50 50 82" fill="none" stroke="#FF758F" strokeWidth="2.5" />
        <path d="M24 72 C14 78 24 88 40 80 Z" fill="#48C774" stroke="#2D3142" strokeWidth="2.5" />
      </g>
    ),
    cup: (
      <g>
        <polygon points="28,24 72,24 64,82 36,82" fill="#E0F2FE" stroke="#2D3142" strokeWidth="3.5" strokeLinejoin="round" />
        <ellipse cx="50" cy="24" rx="22" ry="6" fill="#BAE6FD" stroke="#2D3142" strokeWidth="3" />
      </g>
    ),
    broom: (
      <g>
        <line x1="68" y1="16" x2="36" y2="62" stroke="#B5835A" strokeWidth="6" strokeLinecap="round" />
        <polygon points="36,56 16,78 44,86 48,66" fill="#FFB830" stroke="#2D3142" strokeWidth="3" strokeLinejoin="round" />
      </g>
    ),
    windchime: (
      <g>
        <path d="M28 46 A22 22 0 0 1 72 46 Z" fill="#7DD3FC" stroke="#2D3142" strokeWidth="3" />
        <line x1="50" y1="16" x2="50" y2="56" stroke="#2D3142" strokeWidth="2.5" />
        <rect x="42" y="56" width="16" height="30" rx="2" fill="#FF6B8B" stroke="#2D3142" strokeWidth="2.5" />
      </g>
    ),
    shaved_ice: (
      <g>
        <path d="M22 52 A28 28 0 0 1 78 52 Z" fill="#FFFFFF" stroke="#2D3142" strokeWidth="3" />
        <path d="M26 46 Q50 26 74 46 Z" fill="#FF5A4E" opacity="0.85" />
        <polygon points="24,52 76,52 64,74 36,74" fill="#4BB6F0" stroke="#2D3142" strokeWidth="3" />
        <rect x="34" y="74" width="32" height="10" rx="4" fill="#2187C4" stroke="#2D3142" strokeWidth="2.5" />
      </g>
    ),
    swim_ring: (
      <g>
        <circle cx="50" cy="52" r="32" fill="#4BB6F0" stroke="#2D3142" strokeWidth="3.5" />
        <path d="M50 20 A32 32 0 0 1 82 52 L64 52 A14 14 0 0 0 50 38 Z" fill="#FF6B6B" />
        <path d="M50 84 A32 32 0 0 1 18 52 L36 52 A14 14 0 0 0 50 66 Z" fill="#FFB830" />
        <circle cx="50" cy="52" r="14" fill="#FFFDF7" stroke="#2D3142" strokeWidth="3" />
      </g>
    ),
    sakura: (
      <g transform="translate(50,52)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d="M0,-6 C-12,-22 -8,-34 0,-28 C8,-34 12,-22 0,-6 Z"
            fill="#FFB3C6"
            stroke="#E04338"
            strokeWidth="2"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx="0" cy="0" r="6" fill="#FFB830" />
      </g>
    ),
    snowman: (
      <g>
        <circle cx="50" cy="68" r="20" fill="#FFFFFF" stroke="#2D3142" strokeWidth="3" />
        <circle cx="50" cy="38" r="14" fill="#FFFFFF" stroke="#2D3142" strokeWidth="3" />
        <rect x="40" y="14" width="20" height="12" rx="2" fill="#FF6B6B" stroke="#2D3142" strokeWidth="2.5" />
        <circle cx="45" cy="36" r="2" fill="#2D3142" />
        <circle cx="55" cy="36" r="2" fill="#2D3142" />
        <polygon points="50,39 60,42 50,44" fill="#FF8A3D" />
      </g>
    ),
    susuki: (
      <g stroke="#8B5E3C" strokeWidth="3.5" fill="none" strokeLinecap="round">
        <path d="M36 86 Q34 50 22 24" />
        <path d="M50 86 Q50 48 50 18" />
        <path d="M64 86 Q66 50 78 24" />
        <ellipse cx="22" cy="24" rx="5" ry="12" fill="#FDE68A" stroke="#B45309" strokeWidth="2" transform="rotate(-20 22 24)" />
        <ellipse cx="50" cy="20" rx="5" ry="13" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
        <ellipse cx="78" cy="24" rx="5" ry="12" fill="#FDE68A" stroke="#B45309" strokeWidth="2" transform="rotate(20 78 24)" />
      </g>
    ),
    maple: (
      <g>
        <path d="M50 14 L58 36 L80 28 L66 48 L84 62 L58 64 L54 78 L46 78 L42 64 L16 62 L34 48 L20 28 L42 36 Z" fill="#FF5A4E" stroke="#2D3142" strokeWidth="3" strokeLinejoin="round" />
        <line x1="50" y1="68" x2="50" y2="88" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
      </g>
    ),
    mushroom: (
      <g>
        <rect x="40" y="54" width="20" height="30" rx="6" fill="#FEF3C7" stroke="#2D3142" strokeWidth="3" />
        <path d="M18 56 C18 22 82 22 82 56 Z" fill="#D97706" stroke="#2D3142" strokeWidth="3.5" />
        <circle cx="38" cy="40" r="5" fill="#FEF3C7" />
        <circle cx="62" cy="42" r="4" fill="#FEF3C7" />
      </g>
    ),
    sunflower: (
      <g transform="translate(50,48)">
        {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((d) => (
          <ellipse key={d} cx="0" cy="-24" rx="6" ry="12" fill="#FFB830" stroke="#B45309" strokeWidth="1.5" transform={`rotate(${d})`} />
        ))}
        <circle cx="0" cy="0" r="16" fill="#78350F" stroke="#2D3142" strokeWidth="2.5" />
      </g>
    ),
    santa: (
      <g>
        <polygon points="50,12 24,42 76,42" fill="#E04338" stroke="#2D3142" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="50" cy="12" r="6" fill="#FFFFFF" stroke="#2D3142" strokeWidth="2" />
        <circle cx="50" cy="54" r="18" fill="#FFE0BD" stroke="#2D3142" strokeWidth="3" />
        <path d="M30 58 Q50 88 70 58 Z" fill="#FFFFFF" stroke="#2D3142" strokeWidth="2.5" />
        <circle cx="44" cy="50" r="2.2" fill="#2D3142" />
        <circle cx="56" cy="50" r="2.2" fill="#2D3142" />
      </g>
    ),
  };

  return (
    <svg viewBox="0 0 100 100" width={size} height={size}>
      {map[name] || <circle cx="50" cy="50" r="28" fill="#BAE6FD" stroke="#2D3142" strokeWidth="3" />}
    </svg>
  );
}
