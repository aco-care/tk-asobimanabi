import React from 'react';

/**
 * 2歳児テキスト（後期・9月 p.32〜p.35）「ころがる のは どっち？」全19種のオリジナル絵本風SVGイラスト
 * テキストブックのモノクロ写真をそのまま使わず、2歳児がひと目でわくわく認識できる
 * あたたかい色彩とやさしい丸みのある線で、すべてのアイテムを省略せず描き起こしています。
 */
export function RollingIllustration({ kind, size = 148, className = '' }) {
  const s = size;
  const stroke = '#3A2E2E';

  return (
    <svg
      viewBox="0 0 180 180"
      width={s}
      height={s}
      className={`illu-svg ${className}`}
      role="img"
      aria-label={kind}
    >
      {/* 1. まるい スイカ（p.32・33） */}
      {kind === 'watermelon_whole' && (
        <g>
          {/* つる */}
          <path d="M90 30 C90 16, 106 14, 108 24 C109 30, 99 30, 96 26" fill="none" stroke="#4D8B31" strokeWidth="5.5" strokeLinecap="round" />
          {/* 本体 */}
          <circle cx="90" cy="98" r="62" fill="#43B05C" stroke={stroke} strokeWidth="5" />
          {/* しま模様（ぎざぎざウェーブ） */}
          <path d="M62 42 Q50 70 58 98 Q48 126 62 154" fill="none" stroke="#1E6B34" strokeWidth="11" strokeLinecap="round" />
          <path d="M90 38 Q82 68 92 98 Q82 128 90 158" fill="none" stroke="#1E6B34" strokeWidth="12" strokeLinecap="round" />
          <path d="M118 42 Q128 70 120 98 Q130 126 118 154" fill="none" stroke="#1E6B34" strokeWidth="11" strokeLinecap="round" />
          {/* つやハイライト */}
          <ellipse cx="66" cy="70" rx="14" ry="8" transform="rotate(-32 66 70)" fill="#FFFFFF" opacity="0.55" />
        </g>
      )}

      {/* 2. きった スイカ（p.32・33） */}
      {kind === 'watermelon_cut' && (
        <g>
          {/* 緑の皮（半月） */}
          <path d="M20 74 A70 70 0 0 0 160 74 Z" fill="#3BA453" stroke={stroke} strokeWidth="5" strokeLinejoin="round" />
          {/* 白い内皮 */}
          <path d="M29 74 A61 61 0 0 0 151 74 Z" fill="#E9F9E5" />
          {/* 赤い果肉 */}
          <path d="M36 74 A54 54 0 0 0 144 74 Z" fill="#FF5D6C" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          {/* つや */}
          <path d="M52 84 Q70 80 86 84" fill="none" stroke="#FFA3AC" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
          {/* たね */}
          <ellipse cx="64" cy="96" rx="4.2" ry="6.5" transform="rotate(20 64 96)" fill="#2D2323" />
          <ellipse cx="90" cy="108" rx="4.2" ry="6.5" fill="#2D2323" />
          <ellipse cx="116" cy="96" rx="4.2" ry="6.5" transform="rotate(-20 116 96)" fill="#2D2323" />
          <ellipse cx="77" cy="112" rx="3.8" ry="6" transform="rotate(10 77 112)" fill="#2D2323" />
          <ellipse cx="103" cy="112" rx="3.8" ry="6" transform="rotate(-10 103 112)" fill="#2D2323" />
        </g>
      )}

      {/* 3. やきゅう ボール（p.32・33） */}
      {kind === 'baseball' && (
        <g>
          <circle cx="90" cy="92" r="62" fill="#FFFDF8" stroke={stroke} strokeWidth="5" />
          <circle cx="90" cy="92" r="60" fill="none" stroke="#EFE6D8" strokeWidth="4" />
          {/* 左の縫い目 */}
          <path d="M56 42 Q78 92 56 142" fill="none" stroke="#E54D3D" strokeWidth="4.5" strokeLinecap="round" />
          <g stroke="#E54D3D" strokeWidth="4" strokeLinecap="round">
            <line x1="56" y1="54" x2="68" y2="50" />
            <line x1="62" y1="70" x2="74" y2="67" />
            <line x1="65" y1="88" x2="77" y2="88" />
            <line x1="62" y1="106" x2="74" y2="109" />
            <line x1="56" y1="124" x2="68" y2="128" />
          </g>
          {/* 右の縫い目 */}
          <path d="M124 42 Q102 92 124 142" fill="none" stroke="#E54D3D" strokeWidth="4.5" strokeLinecap="round" />
          <g stroke="#E54D3D" strokeWidth="4" strokeLinecap="round">
            <line x1="124" y1="54" x2="112" y2="50" />
            <line x1="118" y1="70" x2="106" y2="67" />
            <line x1="115" y1="88" x2="103" y2="88" />
            <line x1="118" y1="106" x2="106" y2="109" />
            <line x1="124" y1="124" x2="112" y2="128" />
          </g>
          <ellipse cx="68" cy="60" rx="12" ry="7" transform="rotate(-30 68 60)" fill="#FFFFFF" opacity="0.8" />
        </g>
      )}

      {/* 4. やきゅう グローブ（p.32・33） */}
      {kind === 'glove' && (
        <g>
          {/* グローブ本体（指4本＋親指のあたたかい茶色革） */}
          <path
            d="M44 106 C32 96, 26 78, 38 70 C47 64, 56 76, 58 84 L58 48 C58 36, 74 36, 76 48 L78 40 C80 28, 96 28, 98 40 L102 42 C104 30, 120 32, 120 44 L124 52 C128 42, 142 46, 140 60 L136 112 C134 140, 114 154, 88 154 C62 154, 48 136, 44 106 Z"
            fill="#C97B42"
            stroke={stroke}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          {/* 手のひらポケット */}
          <path
            d="M66 96 C66 78, 114 78, 114 104 C114 126, 98 138, 86 138 C72 138, 66 122, 66 96 Z"
            fill="#A85E2B"
            stroke={stroke}
            strokeWidth="3.5"
          />
          {/* 指の区切り線と革ひも */}
          <line x1="76" y1="48" x2="77" y2="82" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="98" y1="40" x2="97" y2="80" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="120" y1="44" x2="116" y2="84" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
          {/* 網（ウェブ）のステッチ */}
          <path d="M46 74 L60 72 M48 86 L62 84" stroke="#F6D1A7" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M60 144 Q90 150 120 140" fill="none" stroke="#F6D1A7" strokeWidth="4" strokeDasharray="7 6" strokeLinecap="round" />
        </g>
      )}

      {/* 5. サッカー ボール（p.32・33） */}
      {kind === 'soccer_ball' && (
        <g>
          <circle cx="90" cy="92" r="62" fill="#FFFFFF" stroke={stroke} strokeWidth="5" />
          {/* 中央の五角形 */}
          <polygon points="90,66 112,82 104,108 76,108 68,82" fill="#2F3B52" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
          {/* つなぎ線 */}
          <g stroke={stroke} strokeWidth="3.5">
            <line x1="90" y1="66" x2="90" y2="42" />
            <line x1="112" y1="82" x2="136" y2="74" />
            <line x1="104" y1="108" x2="122" y2="130" />
            <line x1="76" y1="108" x2="58" y2="130" />
            <line x1="68" y1="82" x2="44" y2="74" />
          </g>
          {/* 外周の黒い五角形パーツ */}
          <polygon points="90,30 105,36 99,48 81,48 75,36" fill="#2F3B52" />
          <polygon points="150,78 144,94 134,88 135,73 145,68" fill="#2F3B52" />
          <polygon points="30,78 36,94 46,88 45,73 35,68" fill="#2F3B52" />
          <polygon points="132,140 116,147 114,134 126,126 136,130" fill="#2F3B52" />
          <polygon points="48,140 64,147 66,134 54,126 44,130" fill="#2F3B52" />
          <circle cx="90" cy="92" r="62" fill="none" stroke={stroke} strokeWidth="5" />
          <ellipse cx="66" cy="58" rx="14" ry="8" transform="rotate(-32 66 58)" fill="#FFFFFF" opacity="0.65" />
        </g>
      )}

      {/* 6. くつ / スニーカー（p.32・33） */}
      {kind === 'sneaker' && (
        <g>
          {/* 靴本体 */}
          <path
            d="M30 114 L38 68 C44 64, 56 64, 62 74 C70 84, 88 86, 102 82 L134 98 C150 104, 156 116, 154 128 L30 128 Z"
            fill="#56A8F5"
            stroke={stroke}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          {/* 白いソール */}
          <path
            d="M26 124 L156 124 C158 134, 150 142, 138 142 L34 142 C26 142, 24 134, 26 124 Z"
            fill="#FFFDF8"
            stroke={stroke}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          {/* つま先ガード */}
          <path d="M132 100 C148 106, 154 116, 153 124 L126 124 Z" fill="#FFFFFF" stroke={stroke} strokeWidth="3.5" />
          {/* サイドライン＆靴ひも */}
          <path d="M54 112 Q84 100 114 114" fill="none" stroke="#FFD166" strokeWidth="7" strokeLinecap="round" />
          <line x1="88" y1="84" x2="100" y2="76" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
          <line x1="100" y1="90" x2="112" y2="82" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
          <line x1="112" y1="96" x2="122" y2="89" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}

      {/* 7. まるい びん（p.32・33） */}
      {kind === 'bottle' && (
        <g>
          {/* びん本体 */}
          <path
            d="M78 24 L102 24 L102 54 C102 68, 120 76, 120 98 L120 150 C120 158, 112 162, 90 162 C68 162, 60 158, 60 150 L60 98 C60 76, 78 68, 78 54 Z"
            fill="#52B788"
            stroke={stroke}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          {/* ふた */}
          <rect x="75" y="18" width="30" height="12" rx="4" fill="#FFB830" stroke={stroke} strokeWidth="4" />
          {/* かわいいクリーム色のラベル */}
          <rect x="64" y="98" width="52" height="38" rx="6" fill="#FFF8E6" stroke={stroke} strokeWidth="3.5" />
          <circle cx="90" cy="117" r="10" fill="#FF758F" />
          <path d="M90 105 C90 100, 96 98, 99 102" fill="none" stroke="#48C78E" strokeWidth="3" strokeLinecap="round" />
          {/* ガラスのつや */}
          <path d="M72 86 L72 146" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.5" />
        </g>
      )}

      {/* 8. ぎゅうにゅう パック（p.32・33） */}
      {kind === 'milk_carton' && (
        <g>
          {/* てっぺん折り目 */}
          <rect x="60" y="22" width="60" height="14" rx="3" fill="#FFFFFF" stroke={stroke} strokeWidth="4.5" />
          {/* 屋根（三角部分） */}
          <polygon points="60,36 120,36 138,64 42,64" fill="#A6DCFA" stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
          <polygon points="120,36 138,64 108,64" fill="#70C1F2" stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
          {/* 四角い本体 */}
          <rect x="42" y="64" width="66" height="94" fill="#FFFFFF" stroke={stroke} strokeWidth="5" strokeLinejoin="round" />
          <rect x="108" y="64" width="30" height="94" fill="#CBEBFC" stroke={stroke} strokeWidth="5" strokeLinejoin="round" />
          {/* 青い帯と文字 */}
          <rect x="45" y="84" width="60" height="32" fill="#4BA8E8" />
          <text x="75" y="106" textAnchor="middle" fill="#FFFFFF" fontSize="17" fontWeight="900" fontFamily="sans-serif">MILK</text>
          <circle cx="75" cy="136" r="10" fill="#FFE082" stroke={stroke} strokeWidth="2.5" />
        </g>
      )}

      {/* 9. かんづめ（p.32 トマトの缶詰） */}
      {kind === 'tomato_can' && (
        <g>
          {/* 円柱ボディ */}
          <path
            d="M50 48 L50 138 A40 16 0 0 0 130 138 L130 48 Z"
            fill="#FFE29A"
            stroke={stroke}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          {/* 上のふた（金属の丸） */}
          <ellipse cx="90" cy="48" rx="40" ry="15" fill="#E2E8F0" stroke={stroke} strokeWidth="5" />
          <ellipse cx="90" cy="48" rx="30" ry="10" fill="none" stroke="#94A3B8" strokeWidth="3" />
          {/* 帯とトマトイラスト */}
          <path d="M52 72 A40 14 0 0 0 128 72 L128 122 A40 14 0 0 1 52 122 Z" fill="#FFFDF7" stroke={stroke} strokeWidth="3" />
          <circle cx="90" cy="100" r="17" fill="#FF595E" stroke={stroke} strokeWidth="3.5" />
          <path d="M82 86 L90 92 L98 86 M90 82 L90 91" stroke="#38B000" strokeWidth="4" strokeLinecap="round" />
          {/* ハイライト */}
          <line x1="62" y1="68" x2="62" y2="132" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.6" />
        </g>
      )}

      {/* 10. まないた（p.32） */}
      {kind === 'cutting_board' && (
        <g>
          {/* 木の板の厚み */}
          <rect x="24" y="54" width="132" height="82" rx="14" fill="#D49A6A" stroke={stroke} strokeWidth="5" />
          {/* 木の表面 */}
          <rect x="24" y="46" width="132" height="78" rx="14" fill="#F2C994" stroke={stroke} strokeWidth="5" />
          {/* 持ち手の穴 */}
          <rect x="38" y="68" width="12" height="34" rx="6" fill="#FFF9F0" stroke={stroke} strokeWidth="4" />
          {/* やさしい木目 */}
          <path d="M66 64 Q102 60 140 66" fill="none" stroke="#D9A36B" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M64 84 Q108 88 142 82" fill="none" stroke="#D9A36B" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M68 104 Q104 100 138 106" fill="none" stroke="#D9A36B" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {/* 11. まるい えんぴつ（p.32・33） */}
      {kind === 'pencil' && (
        <g transform="rotate(42 90 90)">
          {/* 消しゴム */}
          <rect x="74" y="20" width="32" height="22" rx="8" fill="#FF8FA3" stroke={stroke} strokeWidth="4.5" />
          {/* 金具 */}
          <rect x="74" y="38" width="32" height="14" fill="#CBD5E1" stroke={stroke} strokeWidth="4" />
          {/* 丸い軸（オレンジ） */}
          <rect x="74" y="52" width="32" height="78" fill="#FFB830" stroke={stroke} strokeWidth="4.5" />
          <line x1="84" y1="54" x2="84" y2="128" stroke="#FFE29A" strokeWidth="5" strokeLinecap="round" />
          {/* 削った木の部分 */}
          <polygon points="74,130 106,130 90,162" fill="#F6D1A7" stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
          {/* 芯 */}
          <polygon points="84,150 96,150 90,162" fill="#3A2E2E" />
        </g>
      )}

      {/* 12. さんかく じょうぎ（p.32・33） */}
      {kind === 'triangle_ruler' && (
        <g>
          {/* 外の直角三角形 */}
          <polygon
            points="34,30 34,148 150,148"
            fill="#BAE6FD"
            stroke={stroke}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          {/* 中のくり抜き三角 */}
          <polygon
            points="54,74 54,128 106,128"
            fill="#FFFDF7"
            stroke={stroke}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {/* 目盛り */}
          <g stroke="#2563EB" strokeWidth="3.2" strokeLinecap="round">
            <line x1="50" y1="148" x2="50" y2="138" />
            <line x1="68" y1="148" x2="68" y2="136" />
            <line x1="86" y1="148" x2="86" y2="138" />
            <line x1="104" y1="148" x2="104" y2="136" />
            <line x1="122" y1="148" x2="122" y2="138" />
            <line x1="34" y1="54" x2="44" y2="54" />
            <line x1="34" y1="74" x2="46" y2="74" />
            <line x1="34" y1="94" x2="44" y2="94" />
            <line x1="34" y1="114" x2="46" y2="114" />
          </g>
        </g>
      )}

      {/* 13. まる（p.34・35） */}
      {kind === 'circle' && (
        <g>
          <circle cx="90" cy="90" r="60" fill="#FF9F43" stroke={stroke} strokeWidth="6" />
          <circle cx="90" cy="90" r="48" fill="#FFB85C" />
          <ellipse cx="66" cy="64" rx="14" ry="8" transform="rotate(-32 66 64)" fill="#FFFFFF" opacity="0.65" />
          {/* 親しみやすいにっこり */}
          <circle cx="74" cy="88" r="5" fill={stroke} />
          <circle cx="106" cy="88" r="5" fill={stroke} />
          <path d="M80 104 Q90 114 100 104" fill="none" stroke={stroke} strokeWidth="4.5" strokeLinecap="round" />
        </g>
      )}

      {/* 14. しかく（p.34・35） */}
      {kind === 'square' && (
        <g>
          <rect x="34" y="34" width="112" height="112" rx="4" fill="#58B4F5" stroke={stroke} strokeWidth="6" />
          <rect x="46" y="46" width="88" height="88" rx="2" fill="#82CAFF" />
          <circle cx="74" cy="88" r="5" fill={stroke} />
          <circle cx="106" cy="88" r="5" fill={stroke} />
          <path d="M80 104 Q90 112 100 104" fill="none" stroke={stroke} strokeWidth="4.5" strokeLinecap="round" />
        </g>
      )}

      {/* 15. さんかく（p.34・35 直角三角形） */}
      {kind === 'triangle' && (
        <g>
          <polygon points="36,36 36,144 148,144" fill="#5CD68D" stroke={stroke} strokeWidth="6" strokeLinejoin="round" />
          <polygon points="48,62 48,132 120,132" fill="#84E6AB" />
          <circle cx="68" cy="108" r="4.8" fill={stroke} />
          <circle cx="94" cy="108" r="4.8" fill={stroke} />
          <path d="M74 120 Q81 128 88 120" fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {/* 16. まるい つつ / えんちゅう（p.34・35） */}
      {kind === 'cylinder' && (
        <g>
          <path
            d="M48 48 L48 134 A42 16 0 0 0 132 134 L132 48 Z"
            fill="#FF8FA3"
            stroke={stroke}
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          <ellipse cx="90" cy="48" rx="42" ry="16" fill="#FFB3C1" stroke={stroke} strokeWidth="5.5" />
          {/* テキストブック風の奥の点線（丸い底がわかる） */}
          <path d="M48 134 A42 16 0 0 1 132 134" fill="none" stroke={stroke} strokeWidth="3.2" strokeDasharray="6 6" opacity="0.6" />
          <line x1="62" y1="68" x2="62" y2="128" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.55" />
        </g>
      )}

      {/* 17. しかくの はこ / りっぽうたい（p.34・35） */}
      {kind === 'cube' && (
        <g>
          {/* 前面 */}
          <rect x="38" y="64" width="80" height="80" fill="#74C0FC" stroke={stroke} strokeWidth="5" strokeLinejoin="round" />
          {/* 上面 */}
          <polygon points="38,64 66,38 146,38 118,64" fill="#A5D8FF" stroke={stroke} strokeWidth="5" strokeLinejoin="round" />
          {/* 右面 */}
          <polygon points="118,64 146,38 146,118 118,144" fill="#4DABF7" stroke={stroke} strokeWidth="5" strokeLinejoin="round" />
          {/* 隠れた辺（点線） */}
          <line x1="66" y1="38" x2="66" y2="118" stroke={stroke} strokeWidth="3" strokeDasharray="6 6" opacity="0.45" />
          <line x1="38" y1="144" x2="66" y2="118" stroke={stroke} strokeWidth="3" strokeDasharray="6 6" opacity="0.45" />
          <line x1="66" y1="118" x2="146" y2="118" stroke={stroke} strokeWidth="3" strokeDasharray="6 6" opacity="0.45" />
        </g>
      )}

      {/* 18. とんがり ぼうし / えんすい（p.34・35） */}
      {kind === 'cone' && (
        <g>
          <path
            d="M90 26 L44 138 A46 16 0 0 0 136 138 Z"
            fill="#FFD166"
            stroke={stroke}
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          <path d="M44 138 A46 16 0 0 1 136 138" fill="none" stroke={stroke} strokeWidth="3.2" strokeDasharray="6 6" opacity="0.6" />
          <path d="M84 54 L64 122" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.55" />
          {/* てっぺんのかわいいポンポン */}
          <circle cx="90" cy="24" r="9" fill="#FF758F" stroke={stroke} strokeWidth="3.5" />
        </g>
      )}

      {/* 19. さんかくの はこ / さんかくちゅう（p.34・35） */}
      {kind === 'triangular_prism' && (
        <g>
          {/* 前面（四角） */}
          <rect x="44" y="62" width="76" height="84" fill="#B197FC" stroke={stroke} strokeWidth="5" strokeLinejoin="round" />
          {/* 右の斜め面 */}
          <polygon points="120,62 146,40 146,124 120,146" fill="#9775FA" stroke={stroke} strokeWidth="5" strokeLinejoin="round" />
          {/* 上の三角形 */}
          <polygon points="44,62 120,62 146,40" fill="#D0BFFF" stroke={stroke} strokeWidth="5" strokeLinejoin="round" />
          {/* 奥の点線 */}
          <line x1="44" y1="146" x2="146" y2="124" stroke={stroke} strokeWidth="3" strokeDasharray="6 6" opacity="0.45" />
        </g>
      )}
    </svg>
  );
}
