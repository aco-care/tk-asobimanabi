import React, { useId } from 'react';
import { getArtAsset2yo } from '../utils/assetOverrides2yo';

/**
 * TKあそびまなび 2さい 絵本デザイナー仕様・オリジナルイラスト集
 * - `src/assets/art/<kind>.png|svg|webp` に画像を置くだけで自動差し替え可能
 */
export default function BookArt2yo({ kind, size = 112, className = '' }) {
  const uid = useId().replace(/:/g, '');
  const overrideUrl = getArtAsset2yo(kind);
  if (overrideUrl) {
    return (
      <img
        src={overrideUrl}
        alt={kind}
        width={size}
        height={size}
        className={`book-art-svg book-art-img ${className}`}
        style={{ width: size, height: size, objectFit: 'contain' }}
      />
    );
  }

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
      <defs>
        <linearGradient id={`${uid}-pink`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF9EB2" />
          <stop offset="100%" stopColor="#FF6B88" />
        </linearGradient>
        <linearGradient id={`${uid}-red`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF7B7B" />
          <stop offset="100%" stopColor="#E84855" />
        </linearGradient>
        <linearGradient id={`${uid}-yellow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE899" />
          <stop offset="100%" stopColor="#FFB830" />
        </linearGradient>
        <linearGradient id={`${uid}-orange`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFB76B" />
          <stop offset="100%" stopColor="#FF823A" />
        </linearGradient>
        <linearGradient id={`${uid}-green`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7CE39E" />
          <stop offset="100%" stopColor="#38B261" />
        </linearGradient>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94D8FF" />
          <stop offset="100%" stopColor="#429CE8" />
        </linearGradient>
        <linearGradient id={`${uid}-skin`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFE0C2" />
          <stop offset="100%" stopColor="#F5BD94" />
        </linearGradient>
        <linearGradient id={`${uid}-cream`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F4ECE1" />
        </linearGradient>
        <linearGradient id={`${uid}-wood`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F4C98E" />
          <stop offset="100%" stopColor="#C98A4B" />
        </linearGradient>
      </defs>

      {/* やさしい絵本の地面影（全イラスト共通の接地感） */}
      <ellipse cx="60" cy="107" rx="34" ry="7" fill="rgba(130, 92, 68, 0.12)" />

      {/* ================= は行（p.5〜10） ================= */}
      {kind === 'hana' && (
        <g>
          <path d="M60 62 Q58 84 60 103" fill="none" stroke="#38A85B" strokeWidth="7" strokeLinecap="round" />
          <path d="M59 95 C36 92 26 75 40 69 C50 66 56 79 59 92 Z" fill={`url(#${uid}-green)`} stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
          <path d="M61 95 C84 92 94 75 80 69 C70 66 64 79 61 92 Z" fill={`url(#${uid}-green)`} stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
          {/* 3枚花びらのふっくらチューリップ */}
          <path d="M60 18 C46 28 42 52 60 66 C78 52 74 28 60 18 Z" fill="#FF8AA0" stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
          <path d="M35 28 C33 56 44 68 60 68 C53 54 50 38 35 28 Z" fill={`url(#${uid}-pink)`} stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
          <path d="M85 28 C87 56 76 68 60 68 C67 54 70 38 85 28 Z" fill={`url(#${uid}-pink)`} stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
          <ellipse cx="47" cy="44" rx="4.5" ry="9" transform="rotate(-14 47 44)" fill="#FFFFFF" opacity="0.45" />
        </g>
      )}

      {kind === 'hasami' && (
        <g>
          <path d="M38 74 L84 22 C88 26 86 34 78 42 L48 76 Z" fill="#E2E8F0" stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
          <path d="M82 74 L36 22 C32 26 34 34 42 42 L72 76 Z" fill="#F8FAFC" stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
          <circle cx="60" cy="52" r="5.5" fill={`url(#${uid}-yellow)`} stroke={stroke} strokeWidth="3" />
          <path d="M48 72 C34 72 24 82 28 94 C32 104 48 102 52 90 C54 83 52 76 48 72 Z" fill="none" stroke="#FF6B88" strokeWidth="9" strokeLinejoin="round" />
          <path d="M72 72 C86 72 96 82 92 94 C88 104 72 102 68 90 C66 83 68 76 72 72 Z" fill="none" stroke="#FF6B88" strokeWidth="9" strokeLinejoin="round" />
          <path d="M48 72 C34 72 24 82 28 94 C32 104 48 102 52 90" fill="none" stroke={stroke} strokeWidth="2.5" />
          <path d="M72 72 C86 72 96 82 92 94 C88 104 72 102 68 90" fill="none" stroke={stroke} strokeWidth="2.5" />
        </g>
      )}

      {kind === 'hako' && (
        <g>
          <rect x="24" y="44" width="72" height="56" rx="9" fill={`url(#${uid}-yellow)`} stroke={stroke} strokeWidth="4" />
          <rect x="20" y="34" width="80" height="17" rx="7" fill="#FFE899" stroke={stroke} strokeWidth="4" />
          <rect x="52" y="34" width="16" height="66" fill={`url(#${uid}-pink)`} stroke={stroke} strokeWidth="3.2" />
          <rect x="24" y="66" width="72" height="13" fill={`url(#${uid}-pink)`} stroke={stroke} strokeWidth="3" />
          <path d="M58 34 C42 14 26 20 35 32 C42 38 54 36 58 34 Z" fill={`url(#${uid}-pink)`} stroke={stroke} strokeWidth="3.5" />
          <path d="M62 34 C78 14 94 20 85 32 C78 38 66 36 62 34 Z" fill={`url(#${uid}-pink)`} stroke={stroke} strokeWidth="3.5" />
          <circle cx="60" cy="34" r="6" fill="#FF6B88" stroke={stroke} strokeWidth="3" />
        </g>
      )}

      {/* ひざ：半ズボン＋赤い靴を履いた子どもの曲げた足で「ひざ」が一目でわかる！ */}
      {kind === 'hiza' && (
        <g>
          {/* 水色の半ズボン */}
          <path d="M28 16 L62 16 L66 44 L32 48 Z" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
          {/* ふっくらした太もも〜ひざ〜すね */}
          <path
            d="M35 46 L62 43 L74 60 C77 65 76 70 72 74 L58 92 L38 88 L50 67 L35 46 Z"
            fill={`url(#${uid}-skin)`}
            stroke={stroke}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {/* 白い靴下＆かわいい赤い靴 */}
          <path d="M39 84 L57 88 L55 96 L37 92 Z" fill="#FFFFFF" stroke={stroke} strokeWidth="3.2" />
          <path d="M34 91 L58 94 C66 95 70 101 66 105 L36 104 C31 104 30 96 34 91 Z" fill={`url(#${uid}-red)`} stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
          {/* 「ひざ」をやさしく指し示すピンクの丸ハイライト＆矢印 */}
          <circle cx="68" cy="65" r="14" fill="rgba(255, 107, 136, 0.28)" stroke="#FF595E" strokeWidth="3" strokeDasharray="5 4" />
          <path d="M102 65 L85 65" stroke="#FF595E" strokeWidth="5" strokeLinecap="round" />
          <polygon points="81,65 92,58 92,72" fill="#FF595E" />
        </g>
      )}

      {/* ひじ：みどり半袖Ｔシャツを着た子どもの曲げた腕＆かわいい手＋肘ハイライト */}
      {kind === 'hiji' && (
        <g>
          {/* みどり半袖シャツ */}
          <path d="M62 16 L94 18 L92 44 L60 44 Z" fill={`url(#${uid}-green)`} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
          {/* 腕〜ひじ〜前腕 */}
          <path
            d="M62 44 L88 44 L86 72 C86 80 80 85 72 85 L38 82 L39 62 L63 63 Z"
            fill={`url(#${uid}-skin)`}
            stroke={stroke}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {/* ふっくらした手（親指付き） */}
          <path d="M39 61 C28 58 20 64 20 72 C20 80 30 85 39 82 Z" fill={`url(#${uid}-skin)`} stroke={stroke} strokeWidth="3.8" />
          <ellipse cx="32" cy="58" rx="6" ry="4" transform="rotate(-25 32 58)" fill={`url(#${uid}-skin)`} stroke={stroke} strokeWidth="3" />
          {/* ひじの丸ハイライト */}
          <circle cx="80" cy="76" r="14" fill="rgba(255, 107, 136, 0.28)" stroke="#FF595E" strokeWidth="3" strokeDasharray="5 4" />
          <path d="M105 94 L92 85" stroke="#FF595E" strokeWidth="5" strokeLinecap="round" />
          <polygon points="88,82 99,83 93,93" fill="#FF595E" />
        </g>
      )}

      {kind === 'hi' && (
        <g>
          <path d="M60 14 C86 38 96 60 88 84 C83 97 72 104 60 104 C48 104 37 97 32 84 C24 60 34 38 60 14 Z" fill={`url(#${uid}-orange)`} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
          <path d="M60 40 C74 58 78 74 72 88 C68 96 64 99 60 99 C56 99 52 96 48 88 C42 74 46 58 60 40 Z" fill={`url(#${uid}-yellow)`} />
          <ellipse cx="56" cy="82" rx="7" ry="11" fill="#FFFDF7" opacity="0.65" />
        </g>
      )}

      {kind === 'fue' && (
        <g>
          <path d="M20 48 L66 48 A25 25 0 1 1 56 96 L49 74 L20 66 Z" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="4.2" strokeLinejoin="round" />
          <circle cx="71" cy="71" r="10" fill="#FFFFFF" stroke={stroke} strokeWidth="3.5" />
          <ellipse cx="64" cy="56" rx="10" ry="4" fill="#FFFFFF" opacity="0.45" />
          <path d="M97 34 L107 24 M100 47 L112 45" stroke="#FFB830" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}

      {kind === 'fuyu' && (
        <g>
          <circle cx="60" cy="80" r="24" fill={`url(#${uid}-cream)`} stroke={stroke} strokeWidth="4" />
          <circle cx="60" cy="47" r="18" fill={`url(#${uid}-cream)`} stroke={stroke} strokeWidth="4" />
          <path d="M44 33 L48 16 L72 16 L76 33 Z" fill={`url(#${uid}-red)`} stroke={stroke} strokeWidth="3.6" strokeLinejoin="round" />
          <rect x="42" y="59" width="36" height="9" rx="4.5" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="3" />
          <path d="M66 66 L72 82" stroke="#429CE8" strokeWidth="8" strokeLinecap="round" />
          <circle cx="53" cy="45" r="3" fill={stroke} />
          <circle cx="67" cy="45" r="3" fill={stroke} />
          <ellipse cx="48" cy="50" rx="3.8" ry="2.4" fill="#FFA6B2" />
          <ellipse cx="72" cy="50" rx="3.8" ry="2.4" fill="#FFA6B2" />
          <polygon points="60,48 70,51 60,54" fill="#FF9436" />
          <circle cx="60" cy="76" r="3.5" fill="#FF758F" />
          <circle cx="60" cy="89" r="3.5" fill="#FF758F" />
        </g>
      )}

      {kind === 'fuusen' && (
        <g>
          <path d="M60 80 Q53 93 64 105" fill="none" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="60" cy="47" rx="30" ry="34" fill={`url(#${uid}-pink)`} stroke={stroke} strokeWidth="4" />
          <polygon points="54,82 66,82 60,76" fill="#FF6B88" stroke={stroke} strokeWidth="3" />
          <ellipse cx="47" cy="35" rx="7" ry="12" transform="rotate(-22 47 35)" fill="#FFFFFF" opacity="0.55" />
        </g>
      )}

      {/* ふたつ：ふっくらした子どもの手のピースサイン */}
      {kind === 'futatsu' && (
        <g>
          <path d="M44 58 L38 22 C37 16 47 14 49 21 L56 54" fill={`url(#${uid}-skin)`} stroke={stroke} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M64 54 L71 21 C73 14 83 16 82 22 L76 58" fill={`url(#${uid}-skin)`} stroke={stroke} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M36 62 C36 52 84 52 84 64 L82 86 C82 98 70 102 60 102 C48 102 36 96 36 84 Z" fill={`url(#${uid}-skin)`} stroke={stroke} strokeWidth="4" />
          {/* 折り曲げた薬指・小指・親指 */}
          <ellipse cx="48" cy="70" rx="11" ry="8" fill="#F5BD94" stroke={stroke} strokeWidth="3.2" />
          <ellipse cx="68" cy="72" rx="9" ry="7" fill="#F5BD94" stroke={stroke} strokeWidth="3.2" />
          <ellipse cx="79" cy="75" rx="7" ry="6" fill="#F5BD94" stroke={stroke} strokeWidth="3.2" />
        </g>
      )}

      {kind === 'hebi' && (
        <g>
          <path d="M24 88 C24 68 58 68 58 84 C58 96 90 96 90 70 C90 48 46 48 46 34" fill="none" stroke="#48C78E" strokeWidth="19" strokeLinecap="round" />
          <path d="M24 88 C24 68 58 68 58 84 C58 96 90 96 90 70 C90 48 46 48 46 34" fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="46" cy="32" rx="16" ry="14" fill={`url(#${uid}-green)`} stroke={stroke} strokeWidth="4" />
          <circle cx="40" cy="29" r="3.5" fill={stroke} />
          <circle cx="39" cy="27.8" r="1.3" fill="#FFFFFF" />
          <ellipse cx="48" cy="36" rx="4" ry="2.5" fill="#FFA6B2" />
          <path d="M30 34 L20 34 L16 30 M20 34 L16 38" fill="none" stroke="#FF595E" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {kind === 'hechima' && (
        <g>
          <path d="M72 24 L82 14" stroke="#3BA453" strokeWidth="5.5" strokeLinecap="round" />
          <ellipse cx="60" cy="62" rx="22" ry="40" transform="rotate(18 60 62)" fill={`url(#${uid}-green)`} stroke={stroke} strokeWidth="4" />
          <path d="M52 27 Q58 62 48 95 M68 29 Q74 62 64 95" fill="none" stroke="#247A3C" strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="52" cy="46" rx="4" ry="10" transform="rotate(18 52 46)" fill="#FFFFFF" opacity="0.35" />
        </g>
      )}

      {kind === 'heta' && (
        <g>
          <circle cx="60" cy="70" r="32" fill={`url(#${uid}-red)`} stroke={stroke} strokeWidth="4" />
          <ellipse cx="46" cy="60" rx="8" ry="5" transform="rotate(-28 46 60)" fill="#FFFFFF" opacity="0.45" />
          <path d="M60 36 L42 25 L53 42 L32 45 L53 51 L60 44 L67 51 L88 45 L67 42 L78 25 Z" fill={`url(#${uid}-green)`} stroke={stroke} strokeWidth="3.6" strokeLinejoin="round" />
          <line x1="60" y1="18" x2="60" y2="36" stroke="#2E8B47" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}

      {kind === 'heya' && (
        <g>
          <rect x="16" y="24" width="88" height="76" rx="14" fill="#FFF7EB" stroke={stroke} strokeWidth="4" />
          <rect x="16" y="76" width="88" height="24" rx="6" fill="#F2D1A8" stroke={stroke} strokeWidth="3.5" />
          {/* 窓 */}
          <rect x="26" y="34" width="28" height="26" rx="5" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="3.2" />
          <line x1="40" y1="34" x2="40" y2="60" stroke="#FFFFFF" strokeWidth="3" />
          <line x1="26" y1="47" x2="54" y2="47" stroke="#FFFFFF" strokeWidth="3" />
          {/* かわいいベッド */}
          <rect x="52" y="64" width="44" height="22" rx="6" fill={`url(#${uid}-pink)`} stroke={stroke} strokeWidth="3.5" />
          <rect x="78" y="56" width="16" height="12" rx="4" fill="#FFFFFF" stroke={stroke} strokeWidth="3" />
        </g>
      )}

      {kind === 'hei' && (
        <g>
          <rect x="16" y="34" width="88" height="64" rx="8" fill="#E39676" stroke={stroke} strokeWidth="4" />
          <rect x="14" y="28" width="92" height="12" rx="5" fill="#F2B89B" stroke={stroke} strokeWidth="3.5" />
          <line x1="16" y1="58" x2="104" y2="58" stroke={stroke} strokeWidth="3.2" />
          <line x1="16" y1="78" x2="104" y2="78" stroke={stroke} strokeWidth="3.2" />
          <line x1="46" y1="40" x2="46" y2="58" stroke={stroke} strokeWidth="3.2" />
          <line x1="76" y1="40" x2="76" y2="58" stroke={stroke} strokeWidth="3.2" />
          <line x1="60" y1="58" x2="60" y2="78" stroke={stroke} strokeWidth="3.2" />
          <line x1="46" y1="78" x2="46" y2="98" stroke={stroke} strokeWidth="3.2" />
          <line x1="76" y1="78" x2="76" y2="98" stroke={stroke} strokeWidth="3.2" />
        </g>
      )}

      {kind === 'hoshi' && (
        <g>
          <polygon points="60,14 73,44 106,46 80,67 89,99 60,80 31,99 40,67 14,46 47,44" fill={`url(#${uid}-yellow)`} stroke={stroke} strokeWidth="4.2" strokeLinejoin="round" />
          <circle cx="52" cy="58" r="3.5" fill={stroke} />
          <circle cx="68" cy="58" r="3.5" fill={stroke} />
          <path d="M55 67 Q60 72 65 67" fill="none" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
        </g>
      )}

      {kind === 'houseki' && (
        <g>
          <polygon points="34,26 86,26 104,52 60,98 16,52" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="4.2" strokeLinejoin="round" />
          <polygon points="34,26 86,26 74,52 46,52" fill="#E0F4FF" stroke={stroke} strokeWidth="3" />
          <line x1="46" y1="52" x2="60" y2="98" stroke={stroke} strokeWidth="3" />
          <line x1="74" y1="52" x2="60" y2="98" stroke={stroke} strokeWidth="3" />
          <line x1="16" y1="52" x2="104" y2="52" stroke={stroke} strokeWidth="3" />
        </g>
      )}

      {kind === 'hon' && (
        <g>
          <rect x="24" y="20" width="72" height="80" rx="10" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="4" />
          <rect x="24" y="20" width="16" height="80" rx="5" fill="#2A7EC2" stroke={stroke} strokeWidth="3.8" />
          <rect x="48" y="34" width="36" height="22" rx="5" fill="#FFFDF7" stroke={stroke} strokeWidth="3" />
          <polygon points="66,64 70,74 80,75 72,81 74,90 66,85 58,90 60,81 52,75 62,74" fill={`url(#${uid}-yellow)`} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      )}

      {kind === 'houki' && (
        <g>
          <line x1="88" y1="18" x2="48" y2="66" stroke="#C98A4B" strokeWidth="9" strokeLinecap="round" />
          <line x1="88" y1="18" x2="48" y2="66" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <path d="M40 58 L60 72 L46 102 L18 82 Z" fill={`url(#${uid}-yellow)`} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
          <line x1="32" y1="90" x2="42" y2="74" stroke={stroke} strokeWidth="3" />
          <line x1="40" y1="96" x2="50" y2="80" stroke={stroke} strokeWidth="3" />
        </g>
      )}

      {/* ================= ま行（p.13〜18） ================= */}
      {kind === 'maru' && (
        <g>
          <circle cx="60" cy="60" r="40" fill={`url(#${uid}-orange)`} stroke={stroke} strokeWidth="4.5" />
          <ellipse cx="45" cy="42" rx="10" ry="6" transform="rotate(-28 45 42)" fill="#FFFFFF" opacity="0.45" />
          <circle cx="48" cy="58" r="4.2" fill={stroke} />
          <circle cx="72" cy="58" r="4.2" fill={stroke} />
          <ellipse cx="40" cy="66" rx="5" ry="3" fill="#FF758F" opacity="0.6" />
          <ellipse cx="80" cy="66" rx="5" ry="3" fill="#FF758F" opacity="0.6" />
          <path d="M52 70 Q60 79 68 70" fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {kind === 'mame' && (
        <g>
          <path d="M20 72 C26 38 78 22 100 32 C96 66 50 88 20 72 Z" fill={`url(#${uid}-green)`} stroke={stroke} strokeWidth="4" />
          <circle cx="44" cy="61" r="10.5" fill="#B9F5C9" stroke={stroke} strokeWidth="3.5" />
          <circle cx="67" cy="48" r="10.5" fill="#B9F5C9" stroke={stroke} strokeWidth="3.5" />
          <circle cx="82" cy="86" r="10.5" fill={`url(#${uid}-green)`} stroke={stroke} strokeWidth="3.5" />
        </g>
      )}

      {kind === 'machi' && (
        <g>
          <rect x="16" y="54" width="28" height="44" rx="5" fill={`url(#${uid}-yellow)`} stroke={stroke} strokeWidth="3.8" />
          <rect x="46" y="30" width="28" height="68" rx="5" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="3.8" />
          <rect x="76" y="58" width="28" height="40" rx="5" fill={`url(#${uid}-pink)`} stroke={stroke} strokeWidth="3.8" />
          <polygon points="12,54 30,36 48,54" fill={`url(#${uid}-red)`} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="54" y="42" width="12" height="12" rx="2" fill="#FFFDF7" />
          <rect x="54" y="62" width="12" height="12" rx="2" fill="#FFFDF7" />
        </g>
      )}

      {kind === 'matsumushi' && (
        <g>
          <ellipse cx="64" cy="66" rx="28" ry="15" fill={`url(#${uid}-wood)`} stroke={stroke} strokeWidth="4" />
          <circle cx="34" cy="62" r="11" fill="#E3B372" stroke={stroke} strokeWidth="4" />
          <circle cx="31" cy="60" r="2.8" fill={stroke} />
          <path d="M26 54 Q14 34 28 24 M30 52 Q24 30 42 22" fill="none" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M72 74 L88 94 M56 76 L50 96 M44 74 L34 92" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {kind === 'mizu' && (
        <g>
          <path d="M60 16 C60 16 92 56 92 75 A32 32 0 1 1 28 75 C28 56 60 16 60 16 Z" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="4.2" strokeLinejoin="round" />
          <ellipse cx="47" cy="68" rx="7" ry="13" transform="rotate(-18 47 68)" fill="#FFFFFF" opacity="0.65" />
        </g>
      )}

      {kind === 'michi' && (
        <g>
          <rect x="14" y="20" width="92" height="80" rx="16" fill={`url(#${uid}-green)`} stroke={stroke} strokeWidth="4" />
          <polygon points="48,20 72,20 96,100 24,100" fill="#94A3B8" stroke={stroke} strokeWidth="3.8" />
          <line x1="60" y1="28" x2="60" y2="92" stroke="#FFFFFF" strokeWidth="5" strokeDasharray="10 8" strokeLinecap="round" />
        </g>
      )}

      {kind === 'mikan' && (
        <g>
          <ellipse cx="60" cy="66" rx="38" ry="33" fill={`url(#${uid}-orange)`} stroke={stroke} strokeWidth="4.2" />
          <path d="M60 34 C66 19 84 19 82 30 C77 37 66 36 60 34 Z" fill={`url(#${uid}-green)`} stroke={stroke} strokeWidth="3.5" />
          <ellipse cx="44" cy="54" rx="9" ry="5" transform="rotate(-24 44 54)" fill="#FFFFFF" opacity="0.5" />
        </g>
      )}

      {kind === 'mushi' && (
        <g>
          <circle cx="60" cy="66" r="30" fill={`url(#${uid}-red)`} stroke={stroke} strokeWidth="4.2" />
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
          <path d="M34 98 Q58 64 80 22" fill="none" stroke="#C98A24" strokeWidth="5" strokeLinecap="round" />
          {[[56, 70], [64, 56], [72, 42], [48, 60], [56, 46], [64, 32]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="7.5" ry="12.5" transform={`rotate(${i < 3 ? 35 : -15} ${x} ${y})`} fill={`url(#${uid}-yellow)`} stroke={stroke} strokeWidth="3" />
          ))}
        </g>
      )}

      {/* むき：右を指さすかわいい子どもの手 */}
      {kind === 'muki' && (
        <g>
          <path d="M22 48 L88 48 C96 48 96 62 88 62 L58 62 L58 84 C58 92 22 92 22 76 Z" fill={`url(#${uid}-skin)`} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
          <ellipse cx="48" cy="70" rx="10" ry="6.5" fill="#F5BD94" stroke={stroke} strokeWidth="3" />
          <ellipse cx="46" cy="81" rx="9" ry="6" fill="#F5BD94" stroke={stroke} strokeWidth="3" />
          <path d="M98 55 L110 55" stroke="#FF823A" strokeWidth="5" strokeLinecap="round" />
          <polygon points="114,55 104,48 104,62" fill="#FF823A" />
        </g>
      )}

      {kind === 'mutsugorou' && (
        <g>
          <ellipse cx="62" cy="68" rx="34" ry="17" fill="#7CA8AA" stroke={stroke} strokeWidth="4" />
          <polygon points="92,68 108,52 108,84" fill="#639092" stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="38" cy="50" r="9" fill="#FFFFFF" stroke={stroke} strokeWidth="3.5" />
          <circle cx="37" cy="50" r="4" fill={stroke} />
          <circle cx="54" cy="68" r="3.5" fill="#BAE6FD" />
          <circle cx="68" cy="64" r="3.5" fill="#BAE6FD" />
          <circle cx="78" cy="70" r="3.5" fill="#BAE6FD" />
        </g>
      )}

      {kind === 'me' && (
        <g>
          <ellipse cx="38" cy="60" rx="18" ry="24" fill="#FFFFFF" stroke={stroke} strokeWidth="4.2" />
          <ellipse cx="82" cy="60" rx="18" ry="24" fill="#FFFFFF" stroke={stroke} strokeWidth="4.2" />
          <circle cx="42" cy="62" r="9.5" fill={stroke} />
          <circle cx="86" cy="62" r="9.5" fill={stroke} />
          <circle cx="39" cy="57" r="3.5" fill="#FFFFFF" />
          <circle cx="83" cy="57" r="3.5" fill="#FFFFFF" />
        </g>
      )}

      {kind === 'meiro' && (
        <g>
          <rect x="18" y="18" width="84" height="84" rx="12" fill="#FFFDF7" stroke={stroke} strokeWidth="4.2" />
          <path d="M18 46 L66 46 L66 34 M42 18 L42 34 M80 18 L80 68 L44 68 L44 82 L86 82 M18 74 L32 74" fill="none" stroke="#429CE8" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {kind === 'megane' && (
        <g>
          <circle cx="36" cy="64" r="20" fill="#E0F4FF" stroke={stroke} strokeWidth="5.2" />
          <circle cx="84" cy="64" r="20" fill="#E0F4FF" stroke={stroke} strokeWidth="5.2" />
          <path d="M56 62 Q60 55 64 62" fill="none" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
          <line x1="16" y1="58" x2="10" y2="54" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
          <line x1="104" y1="58" x2="110" y2="54" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
        </g>
      )}

      {kind === 'medaka' && (
        <g>
          <ellipse cx="56" cy="62" rx="30" ry="15" fill={`url(#${uid}-yellow)`} stroke={stroke} strokeWidth="4" />
          <polygon points="84,62 104,48 104,76" fill="#FFE899" stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="36" cy="58" r="4" fill={stroke} />
          <circle cx="35" cy="56.8" r="1.4" fill="#FFFFFF" />
        </g>
      )}

      {kind === 'momo' && (
        <g>
          <path d="M60 28 C84 22 100 44 96 68 C92 92 70 100 60 98 C50 100 28 92 24 68 C20 44 36 22 60 28 Z" fill={`url(#${uid}-pink)`} stroke={stroke} strokeWidth="4.2" />
          <path d="M60 28 Q50 62 60 96" fill="none" stroke="#E85A78" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M62 28 C72 13 88 17 82 28 Z" fill={`url(#${uid}-green)`} stroke={stroke} strokeWidth="3.5" />
          <ellipse cx="44" cy="50" rx="6" ry="10" transform="rotate(-18 44 50)" fill="#FFFFFF" opacity="0.45" />
        </g>
      )}

      {kind === 'mochi' && (
        <g>
          <rect x="24" y="84" width="72" height="16" rx="5" fill={`url(#${uid}-wood)`} stroke={stroke} strokeWidth="3.8" />
          <ellipse cx="60" cy="74" rx="34" ry="16" fill={`url(#${uid}-cream)`} stroke={stroke} strokeWidth="3.8" />
          <ellipse cx="60" cy="54" rx="24" ry="13" fill={`url(#${uid}-cream)`} stroke={stroke} strokeWidth="3.8" />
          <circle cx="60" cy="34" r="11" fill={`url(#${uid}-orange)`} stroke={stroke} strokeWidth="3.5" />
        </g>
      )}

      {kind === 'momiji' && (
        <g>
          <line x1="60" y1="84" x2="60" y2="104" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
          <path d="M60 16 L68 42 L94 34 L76 58 L98 72 L70 76 L60 88 L50 76 L22 72 L44 58 L26 34 L52 42 Z" fill={`url(#${uid}-red)`} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
        </g>
      )}

      {/* ================= かぞえかた（p.27〜31） ================= */}
      {kind === 'usagi' && (
        <g>
          <ellipse cx="46" cy="29" rx="10" ry="23" transform="rotate(-10 46 29)" fill={`url(#${uid}-cream)`} stroke={stroke} strokeWidth="3.8" />
          <ellipse cx="74" cy="29" rx="10" ry="23" transform="rotate(10 74 29)" fill={`url(#${uid}-cream)`} stroke={stroke} strokeWidth="3.8" />
          <ellipse cx="46" cy="30" rx="4.5" ry="13" transform="rotate(-10 46 30)" fill="#FFA6B8" />
          <ellipse cx="74" cy="30" rx="4.5" ry="13" transform="rotate(10 74 30)" fill="#FFA6B8" />
          <ellipse cx="60" cy="74" rx="33" ry="27" fill={`url(#${uid}-cream)`} stroke={stroke} strokeWidth="4.2" />
          <circle cx="48" cy="69" r="4.8" fill={stroke} />
          <circle cx="46.5" cy="67.5" r="1.8" fill="#FFFFFF" />
          <circle cx="72" cy="69" r="4.8" fill={stroke} />
          <circle cx="70.5" cy="67.5" r="1.8" fill="#FFFFFF" />
          <ellipse cx="38" cy="77" rx="5.5" ry="3.5" fill="#FFA6B8" opacity="0.7" />
          <ellipse cx="82" cy="77" rx="5.5" ry="3.5" fill="#FFA6B8" opacity="0.7" />
          <ellipse cx="60" cy="78" rx="4.5" ry="3" fill="#FF758F" />
        </g>
      )}

      {kind === 'choucho' && (
        <g>
          <ellipse cx="35" cy="48" rx="23" ry="20" fill={`url(#${uid}-yellow)`} stroke={stroke} strokeWidth="3.8" />
          <ellipse cx="85" cy="48" rx="23" ry="20" fill={`url(#${uid}-yellow)`} stroke={stroke} strokeWidth="3.8" />
          <ellipse cx="40" cy="76" rx="16" ry="15" fill={`url(#${uid}-orange)`} stroke={stroke} strokeWidth="3.8" />
          <ellipse cx="80" cy="76" rx="16" ry="15" fill={`url(#${uid}-orange)`} stroke={stroke} strokeWidth="3.8" />
          <circle cx="34" cy="48" r="6" fill="#FFFFFF" opacity="0.6" />
          <circle cx="86" cy="48" r="6" fill="#FFFFFF" opacity="0.6" />
          <rect x="54" y="34" width="12" height="54" rx="6" fill={stroke} />
          <path d="M56 34 Q46 18 38 22 M64 34 Q74 18 82 22" fill="none" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {kind === 'tori' && (
        <g>
          <path d="M46 26 C46 14 58 14 58 24 C64 14 74 18 70 28 Z" fill={`url(#${uid}-red)`} stroke={stroke} strokeWidth="3.5" />
          <ellipse cx="60" cy="68" rx="32" ry="27" fill={`url(#${uid}-cream)`} stroke={stroke} strokeWidth="4.2" />
          <circle cx="48" cy="58" r="4.5" fill={stroke} />
          <circle cx="46.8" cy="56.5" r="1.6" fill="#FFFFFF" />
          <ellipse cx="52" cy="67" rx="5" ry="3" fill="#FFA6B8" opacity="0.7" />
          <polygon points="28,62 15,68 28,74" fill={`url(#${uid}-yellow)`} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M62 62 C78 60 83 78 66 82" fill="#FFE899" stroke={stroke} strokeWidth="3.5" />
        </g>
      )}

      {/* うし：耳・つの・きれいな白い顔で【模様が目に一切重ならない】かわいい乳牛！ */}
      {kind === 'ushi' && (
        <g>
          {/* 両側の丸い耳（左耳だけ黒模様！） */}
          <ellipse cx="22" cy="46" rx="13" ry="8" transform="rotate(-18 22 46)" fill="#4A3E3E" stroke={stroke} strokeWidth="3.6" />
          <ellipse cx="98" cy="46" rx="13" ry="8" transform="rotate(18 98 46)" fill={`url(#${uid}-cream)`} stroke={stroke} strokeWidth="3.6" />
          <ellipse cx="98" cy="47" rx="7" ry="4" transform="rotate(18 98 47)" fill="#FFA6B8" />
          {/* かわいいクリーム色のつの */}
          <path d="M40 34 Q32 18 44 17 Q46 25 46 32" fill={`url(#${uid}-yellow)`} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M80 34 Q88 18 76 17 Q74 25 74 32" fill={`url(#${uid}-yellow)`} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          {/* 顔本体（白ベース） */}
          <ellipse cx="60" cy="62" rx="34" ry="30" fill={`url(#${uid}-cream)`} stroke={stroke} strokeWidth="4.2" />
          {/* おでこの上端だけに配置した牛の黒ぶち（目の位置 y=58 から完全に離れている！） */}
          <path d="M35 42 C42 32 54 32 56 41 C50 46 41 47 35 42 Z" fill="#4A3E3E" />
          <path d="M84 44 C91 49 92 58 86 62 C82 56 80 48 84 44 Z" fill="#4A3E3E" />
          {/* くっきり見やすいキラキラ両目＋ほっぺ */}
          <circle cx="46" cy="58" r="4.8" fill={stroke} />
          <circle cx="44.5" cy="56.4" r="1.8" fill="#FFFFFF" />
          <circle cx="74" cy="58" r="4.8" fill={stroke} />
          <circle cx="72.5" cy="56.4" r="1.8" fill="#FFFFFF" />
          <ellipse cx="36" cy="65" rx="4.8" ry="2.8" fill="#FFA6B8" opacity="0.65" />
          <ellipse cx="84" cy="65" rx="4.8" ry="2.8" fill="#FFA6B8" opacity="0.65" />
          {/* ふっくらピンクの口元 */}
          <ellipse cx="60" cy="80" rx="24" ry="15" fill="#FFC4D0" stroke={stroke} strokeWidth="4" />
          <ellipse cx="51" cy="78" rx="3.2" ry="4" fill={stroke} />
          <ellipse cx="69" cy="78" rx="3.2" ry="4" fill={stroke} />
          <path d="M54 86 Q60 91 66 86" fill="none" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
        </g>
      )}

      {kind === 'broccoli' && (
        <g>
          <path d="M48 64 L72 64 L69 98 C69 101 51 101 51 98 Z" fill="#B5E89B" stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="38" cy="52" r="20" fill={`url(#${uid}-green)`} stroke={stroke} strokeWidth="4" />
          <circle cx="82" cy="52" r="20" fill={`url(#${uid}-green)`} stroke={stroke} strokeWidth="4" />
          <circle cx="60" cy="36" r="23" fill={`url(#${uid}-green)`} stroke={stroke} strokeWidth="4" />
          <ellipse cx="52" cy="27" rx="7" ry="4" transform="rotate(-20 52 27)" fill="#FFFFFF" opacity="0.35" />
        </g>
      )}

      {kind === 'toufu' && (
        <g>
          <ellipse cx="60" cy="86" rx="44" ry="14" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="3.8" />
          <polygon points="28,54 60,34 92,54 60,74" fill="#FFFFFF" stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
          <polygon points="28,54 60,74 60,92 28,72" fill="#F4F1EA" stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
          <polygon points="92,54 60,74 60,92 92,72" fill="#E6E0D3" stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
        </g>
      )}

      {kind === 'sakana' && (
        <g>
          <ellipse cx="54" cy="62" rx="34" ry="22" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="4.2" />
          <polygon points="84,62 106,42 106,82" fill="#3B9AE0" stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="36" cy="56" r="4.8" fill={stroke} />
          <circle cx="34.8" cy="54.5" r="1.7" fill="#FFFFFF" />
          <path d="M52 54 Q60 62 52 70" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {kind === 'shizuku' && (
        <g>
          <path d="M60 16 C60 16 90 55 90 74 A30 30 0 1 1 30 74 C30 55 60 16 60 16 Z" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="4.2" />
          <ellipse cx="48" cy="68" rx="6" ry="12" transform="rotate(-18 48 68)" fill="#FFFFFF" opacity="0.65" />
        </g>
      )}

      {kind === 'tent' && (
        <g>
          <polygon points="16,94 60,24 104,94" fill={`url(#${uid}-yellow)`} stroke={stroke} strokeWidth="4.2" strokeLinejoin="round" />
          <polygon points="44,94 60,56 76,94" fill="#5A4540" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
        </g>
      )}

      {kind === 'hanabira' && (
        <path d="M60 98 C30 82 26 42 46 24 L60 36 L74 24 C94 42 90 82 60 98 Z" fill={`url(#${uid}-pink)`} stroke={stroke} strokeWidth="4.2" strokeLinejoin="round" />
      )}

      {kind === 'kutsushita' && (
        <g>
          <path d="M44 20 L74 20 L74 68 C74 84 62 96 42 96 C26 96 22 80 34 70 L44 64 Z" fill={`url(#${uid}-pink)`} stroke={stroke} strokeWidth="4.2" strokeLinejoin="round" />
          <rect x="44" y="20" width="30" height="14" fill="#FFFDF7" stroke={stroke} strokeWidth="3.8" />
          <line x1="44" y1="46" x2="74" y2="46" stroke="#FFFFFF" strokeWidth="5" />
        </g>
      )}

      {kind === 'cabbage' && (
        <g>
          <circle cx="60" cy="62" r="36" fill={`url(#${uid}-green)`} stroke={stroke} strokeWidth="4.2" />
          <path d="M36 44 Q60 66 84 46 M38 76 Q60 56 82 78" fill="none" stroke="#E8FCEB" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      )}

      {/* ================= のりもの（カード学習） ================= */}
      {kind === 'patrol_car' && (
        <g>
          <rect x="52" y="24" width="16" height="12" rx="4" fill={`url(#${uid}-red)`} stroke={stroke} strokeWidth="3.5" />
          <path d="M22 64 L32 38 L82 38 L94 64 Z" fill={`url(#${uid}-cream)`} stroke={stroke} strokeWidth="4.2" strokeLinejoin="round" />
          <rect x="14" y="60" width="92" height="26" rx="10" fill="#2F3B52" stroke={stroke} strokeWidth="4.2" />
          <rect x="38" y="44" width="38" height="14" rx="3" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="3" />
          <circle cx="34" cy="88" r="12" fill="#3A2E2E" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="86" cy="88" r="12" fill="#3A2E2E" stroke="#FFFFFF" strokeWidth="4" />
        </g>
      )}
      {kind === 'fire_truck' && (
        <g>
          <rect x="16" y="42" width="88" height="44" rx="10" fill={`url(#${uid}-red)`} stroke={stroke} strokeWidth="4.2" />
          <rect x="24" y="26" width="46" height="12" rx="4" fill={`url(#${uid}-yellow)`} stroke={stroke} strokeWidth="3.5" />
          <rect x="74" y="50" width="22" height="16" rx="4" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="3.2" />
          <circle cx="34" cy="88" r="12" fill="#3A2E2E" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="86" cy="88" r="12" fill="#3A2E2E" stroke="#FFFFFF" strokeWidth="4" />
        </g>
      )}
      {kind === 'ambulance' && (
        <g>
          <rect x="52" y="26" width="16" height="10" rx="4" fill={`url(#${uid}-red)`} stroke={stroke} strokeWidth="3.5" />
          <rect x="16" y="38" width="88" height="48" rx="10" fill={`url(#${uid}-cream)`} stroke={stroke} strokeWidth="4.2" />
          <rect x="16" y="66" width="88" height="8" fill="#FF595E" />
          <rect x="74" y="46" width="22" height="16" rx="4" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="3.2" />
          <path d="M40 46 L40 62 M32 54 L48 54" stroke="#FF595E" strokeWidth="6" strokeLinecap="round" />
          <circle cx="34" cy="88" r="12" fill="#3A2E2E" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="86" cy="88" r="12" fill="#3A2E2E" stroke="#FFFFFF" strokeWidth="4" />
        </g>
      )}
      {kind === 'shinkansen' && (
        <g>
          <path d="M12 78 L12 46 L76 46 C94 46 108 62 108 78 Z" fill={`url(#${uid}-cream)`} stroke={stroke} strokeWidth="4.2" strokeLinejoin="round" />
          <path d="M12 68 L104 68" stroke="#3B82F6" strokeWidth="8" />
          <rect x="24" y="52" width="14" height="10" rx="3" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="2.8" />
          <rect x="46" y="52" width="14" height="10" rx="3" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="2.8" />
          <rect x="68" y="52" width="18" height="10" rx="3" fill="#3A2E2E" />
          <line x1="10" y1="88" x2="110" y2="88" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
      {kind === 'bus' && (
        <g>
          <rect x="14" y="34" width="92" height="52" rx="12" fill={`url(#${uid}-yellow)`} stroke={stroke} strokeWidth="4.2" />
          <rect x="22" y="44" width="18" height="16" rx="4" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="3" />
          <rect x="46" y="44" width="18" height="16" rx="4" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="3" />
          <rect x="70" y="44" width="28" height="16" rx="4" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="3" />
          <circle cx="34" cy="88" r="12" fill="#3A2E2E" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="86" cy="88" r="12" fill="#3A2E2E" stroke="#FFFFFF" strokeWidth="4" />
        </g>
      )}
      {kind === 'airplane' && (
        <g>
          <polygon points="48,54 34,24 52,24 70,54" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
          <ellipse cx="60" cy="60" rx="44" ry="15" fill={`url(#${uid}-cream)`} stroke={stroke} strokeWidth="4.2" />
          <polygon points="18,52 14,34 28,48" fill={`url(#${uid}-pink)`} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="48,66 36,94 54,94 70,66" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="3.8" strokeLinejoin="round" />
          <circle cx="80" cy="58" r="4" fill="#429CE8" />
          <circle cx="66" cy="58" r="4" fill="#429CE8" />
        </g>
      )}
      {kind === 'ship' && (
        <g>
          <rect x="46" y="28" width="28" height="24" rx="5" fill={`url(#${uid}-cream)`} stroke={stroke} strokeWidth="4" />
          <rect x="54" y="18" width="12" height="12" rx="2" fill={`url(#${uid}-red)`} stroke={stroke} strokeWidth="3.5" />
          <polygon points="16,52 104,52 92,84 28,84" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="4.2" strokeLinejoin="round" />
          <path d="M10 88 Q26 80 42 88 T74 88 T110 88" fill="none" stroke="#3B82F6" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
      {kind === 'excavator' && (
        <g>
          <path d="M68 50 L86 24 L104 44" fill="none" stroke="#FFB830" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M96 42 L110 52 L96 66 Z" fill="#64748B" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="22" y="42" width="46" height="36" rx="8" fill={`url(#${uid}-yellow)`} stroke={stroke} strokeWidth="4.2" />
          <rect x="30" y="48" width="24" height="16" rx="3" fill={`url(#${uid}-sky)`} stroke={stroke} strokeWidth="3" />
          <rect x="16" y="78" width="60" height="18" rx="9" fill="#3A2E2E" stroke={stroke} strokeWidth="3.5" />
        </g>
      )}

      {/* ================= おはし体験 たべもの ================= */}
      {kind === 'onigiri' && (
        <g>
          <path d="M60 22 C74 22 98 64 96 84 C94 96 78 98 60 98 C42 98 26 96 24 84 C22 64 46 22 60 22 Z" fill={`url(#${uid}-cream)`} stroke={stroke} strokeWidth="4.2" />
          <rect x="42" y="70" width="36" height="28" rx="4" fill="#2F3B52" />
          <circle cx="52" cy="54" r="2.2" fill="#CBD5E1" />
          <circle cx="67" cy="48" r="2.2" fill="#CBD5E1" />
          <circle cx="60" cy="60" r="2.2" fill="#CBD5E1" />
        </g>
      )}
      {kind === 'mini_tomato' && (
        <g>
          <circle cx="60" cy="66" r="32" fill={`url(#${uid}-red)`} stroke={stroke} strokeWidth="4.2" />
          <path d="M50 34 L60 42 L70 34 M60 25 L60 40" stroke="#3BA453" strokeWidth="5.5" strokeLinecap="round" />
          <ellipse cx="46" cy="54" rx="7" ry="4.5" transform="rotate(-25 46 54)" fill="#FFFFFF" opacity="0.55" />
        </g>
      )}
    </svg>
  );
}
