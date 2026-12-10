import React, { useEffect, useMemo, useState } from 'react';
import worldData from '../data/world-cards.json';
import Mascot from './Mascot';
import Icon5yo from './Icon5yo';
import PhraseText from './PhraseText';
import WorldMapSVG from './WorldMapSVG';
import { sfx, speak, stopSpeaking } from '../utils/speech';

const CONTINENTS = worldData.continents;
const CONTINENT_MAP = Object.fromEntries(CONTINENTS.map((c) => [c.id, c]));
const FLAGS = worldData.flags.map((f) => ({ ...f, name: f.name || f.country || f.id }));
const ANIMALS = worldData.animals.map((a) => ({ ...a, name: a.name || a.animal || a.id }));

/** 5芒星パス生成 */
function starPoints(cx, cy, outerR, innerR = outerR * 0.4) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

/** 24か国の正確なベクター国旗SVG（レスポンシブ 3:2 比率・細部も忠実描画） */
export function FlagSVG({ id, className = '', maxWidth }) {
  const style = maxWidth ? { width: '100%', maxWidth, height: 'auto', display: 'block' } : { width: '100%', height: 'auto', display: 'block' };

  const renderInner = () => {
    switch (id) {
      case 'jp':
        return (
          <>
            <rect width="120" height="80" fill="#FFFFFF" />
            <circle cx="60" cy="40" r="22" fill="#BC002D" />
          </>
        );
      case 'kr':
        return (
          <>
            <rect width="120" height="80" fill="#FFFFFF" />
            {/* 太極（赤上・青下） */}
            <g transform="translate(60,40)">
              <circle r="17" fill="#CD2E3A" />
              <path d="M-17,0 A17,17 0 0,0 17,0 A8.5,8.5 0 0,0 0,0 A8.5,8.5 0 0,1 -17,0 Z" fill="#0047A0" />
              <circle cx="-8.5" cy="0" r="8.5" fill="#CD2E3A" />
              <circle cx="8.5" cy="0" r="8.5" fill="#0047A0" />
            </g>
            {/* 四卦（正確な3本線・破線構成） */}
            {/* 左上：乾（実3） */}
            <g transform="translate(27,20) rotate(-34)" stroke="#111827" strokeWidth="2.4">
              <line x1="-8" y1="-4.5" x2="8" y2="-4.5" />
              <line x1="-8" y1="0" x2="8" y2="0" />
              <line x1="-8" y1="4.5" x2="8" y2="4.5" />
            </g>
            {/* 右上：坎（破・実・破） */}
            <g transform="translate(93,20) rotate(34)" stroke="#111827" strokeWidth="2.4">
              <line x1="-8" y1="-4.5" x2="-1.2" y2="-4.5" /><line x1="1.2" y1="-4.5" x2="8" y2="-4.5" />
              <line x1="-8" y1="0" x2="8" y2="0" />
              <line x1="-8" y1="4.5" x2="-1.2" y2="4.5" /><line x1="1.2" y1="4.5" x2="8" y2="4.5" />
            </g>
            {/* 左下：離（実・破・実） */}
            <g transform="translate(27,60) rotate(34)" stroke="#111827" strokeWidth="2.4">
              <line x1="-8" y1="-4.5" x2="8" y2="-4.5" />
              <line x1="-8" y1="0" x2="-1.2" y2="0" /><line x1="1.2" y1="0" x2="8" y2="0" />
              <line x1="-8" y1="4.5" x2="8" y2="4.5" />
            </g>
            {/* 右下：坤（破3） */}
            <g transform="translate(93,60) rotate(-34)" stroke="#111827" strokeWidth="2.4">
              <line x1="-8" y1="-4.5" x2="-1.2" y2="-4.5" /><line x1="1.2" y1="-4.5" x2="8" y2="-4.5" />
              <line x1="-8" y1="0" x2="-1.2" y2="0" /><line x1="1.2" y1="0" x2="8" y2="0" />
              <line x1="-8" y1="4.5" x2="-1.2" y2="4.5" /><line x1="1.2" y1="4.5" x2="8" y2="4.5" />
            </g>
          </>
        );
      case 'cn':
        return (
          <>
            <rect width="120" height="80" fill="#DE2910" />
            <polygon points={starPoints(22, 22, 11)} fill="#FFDE00" />
            <polygon points={starPoints(39, 10, 3.8)} fill="#FFDE00" />
            <polygon points={starPoints(46, 18, 3.8)} fill="#FFDE00" />
            <polygon points={starPoints(46, 29, 3.8)} fill="#FFDE00" />
            <polygon points={starPoints(39, 37, 3.8)} fill="#FFDE00" />
          </>
        );
      case 'in':
        return (
          <>
            <rect width="120" height="26.7" fill="#FF9933" />
            <rect y="26.7" width="120" height="26.6" fill="#FFFFFF" />
            <rect y="53.3" width="120" height="26.7" fill="#138808" />
            <circle cx="60" cy="40" r="9.5" fill="none" stroke="#000080" strokeWidth="1.6" />
            <circle cx="60" cy="40" r="1.8" fill="#000080" />
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i * Math.PI) / 6;
              return (
                <line
                  key={i}
                  x1={60 - Math.cos(a) * 9.2}
                  y1={40 - Math.sin(a) * 9.2}
                  x2={60 + Math.cos(a) * 9.2}
                  y2={40 + Math.sin(a) * 9.2}
                  stroke="#000080"
                  strokeWidth="0.9"
                />
              );
            })}
          </>
        );
      case 'th':
        return (
          <>
            <rect width="120" height="13.3" fill="#A51931" />
            <rect y="13.3" width="120" height="13.3" fill="#F4F5F8" />
            <rect y="26.6" width="120" height="26.8" fill="#2D2A4A" />
            <rect y="53.4" width="120" height="13.3" fill="#F4F5F8" />
            <rect y="66.7" width="120" height="13.3" fill="#A51931" />
          </>
        );
      case 'id':
        return (
          <>
            <rect width="120" height="40" fill="#CE1126" />
            <rect y="40" width="120" height="40" fill="#FFFFFF" />
          </>
        );
      case 'fr':
        return (
          <>
            <rect width="40" height="80" fill="#002395" />
            <rect x="40" width="40" height="80" fill="#FFFFFF" />
            <rect x="80" width="40" height="80" fill="#ED2939" />
          </>
        );
      case 'it':
        return (
          <>
            <rect width="40" height="80" fill="#009246" />
            <rect x="40" width="40" height="80" fill="#FFFFFF" />
            <rect x="80" width="40" height="80" fill="#CE2B37" />
          </>
        );
      case 'de':
        return (
          <>
            <rect width="120" height="26.7" fill="#111827" />
            <rect y="26.7" width="120" height="26.6" fill="#DD0000" />
            <rect y="53.3" width="120" height="26.7" fill="#FFCE00" />
          </>
        );
      case 'gb':
        return (
          <>
            <rect width="120" height="80" fill="#012169" />
            <path d="M0,0 L120,80 M120,0 L0,80" stroke="#FFFFFF" strokeWidth="15" />
            <path d="M0,0 L120,80 M120,0 L0,80" stroke="#C8102E" strokeWidth="7" />
            <path d="M60,0 L60,80 M0,40 L120,40" stroke="#FFFFFF" strokeWidth="22" />
            <path d="M60,0 L60,80 M0,40 L120,40" stroke="#C8102E" strokeWidth="12" />
          </>
        );
      case 'ch':
        return (
          <>
            <rect width="120" height="80" fill="#D52B1E" />
            <rect x="51" y="17" width="18" height="46" fill="#FFFFFF" />
            <rect x="37" y="31" width="46" height="18" fill="#FFFFFF" />
          </>
        );
      case 'se':
        return (
          <>
            <rect width="120" height="80" fill="#006AA7" />
            <rect x="34" y="0" width="16" height="80" fill="#FECC00" />
            <rect x="0" y="32" width="120" height="16" fill="#FECC00" />
          </>
        );
      case 'eg':
        return (
          <>
            <rect width="120" height="26.7" fill="#CE1126" />
            <rect y="26.7" width="120" height="26.6" fill="#FFFFFF" />
            <rect y="53.3" width="120" height="26.7" fill="#111827" />
            <path d="M60,31 L66,37 L63,48 L57,48 L54,37 Z" fill="#C09300" />
            <path d="M54,36 L50,41 L55,44 M66,36 L70,41 L65,44" stroke="#C09300" strokeWidth="2" fill="none" />
          </>
        );
      case 'ke':
        return (
          <>
            <rect width="120" height="24" fill="#111827" />
            <rect y="24" width="120" height="4" fill="#FFFFFF" />
            <rect y="28" width="120" height="24" fill="#BB0000" />
            <rect y="52" width="120" height="4" fill="#FFFFFF" />
            <rect y="56" width="120" height="24" fill="#006600" />
            <line x1="48" y1="20" x2="72" y2="60" stroke="#FFFFFF" strokeWidth="2.2" />
            <line x1="72" y1="20" x2="48" y2="60" stroke="#FFFFFF" strokeWidth="2.2" />
            <ellipse cx="60" cy="40" rx="8.5" ry="17" fill="#BB0000" stroke="#111827" strokeWidth="2" />
            <ellipse cx="60" cy="40" rx="2.5" ry="7" fill="#FFFFFF" />
          </>
        );
      case 'za':
        return (
          <>
            <rect width="120" height="40" fill="#E03C31" />
            <rect y="40" width="120" height="40" fill="#001489" />
            <polygon points="0,0 52,40 0,80" fill="#FFB81C" />
            <polygon points="0,7 43,40 0,73" fill="#111827" />
            <path d="M0,0 L48,36 L120,36 L120,44 L48,44 L0,80 L0,69 L39,40 L0,11 Z" fill="#007749" stroke="#FFFFFF" strokeWidth="3.5" />
          </>
        );
      case 'gh':
        return (
          <>
            <rect width="120" height="26.7" fill="#CE1126" />
            <rect y="26.7" width="120" height="26.6" fill="#FCD116" />
            <rect y="53.3" width="120" height="26.7" fill="#006B3F" />
            <polygon points={starPoints(60, 40, 10.5)} fill="#111827" />
          </>
        );
      case 'us':
        return (
          <>
            {Array.from({ length: 13 }).map((_, i) => (
              <rect
                key={i}
                y={(i * 80) / 13}
                width="120"
                height={80 / 13 + 0.5}
                fill={i % 2 === 0 ? '#B22234' : '#FFFFFF'}
              />
            ))}
            <rect width="50" height="43.5" fill="#3C3B6E" />
            {[7, 15.5, 24, 32.5, 41].map((sx) =>
              [6.5, 16, 25.5, 35].map((sy) => (
                <polygon key={`${sx}-${sy}`} points={starPoints(sx, sy, 2.2)} fill="#FFFFFF" />
              ))
            )}
          </>
        );
      case 'ca':
        return (
          <>
            <rect width="30" height="80" fill="#FF0000" />
            <rect x="30" width="60" height="80" fill="#FFFFFF" />
            <rect x="90" width="30" height="80" fill="#FF0000" />
            <path
              d="M60,17 L64,29 L73,26 L69,36 L78,39 L74,45 L77,50 L64,49 L62,62 L58,62 L56,49 L43,50 L46,45 L42,39 L51,36 L47,26 L56,29 Z"
              fill="#FF0000"
            />
          </>
        );
      case 'mx':
        return (
          <>
            <rect width="40" height="80" fill="#006847" />
            <rect x="40" width="40" height="80" fill="#FFFFFF" />
            <rect x="80" width="40" height="80" fill="#CE1126" />
            <circle cx="60" cy="40" r="9.5" fill="#8B5A2B" />
            <path d="M51,44 Q60,52 69,44" fill="none" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
            <circle cx="60" cy="38" r="4" fill="#FDE047" />
          </>
        );
      case 'br':
        return (
          <>
            <rect width="120" height="80" fill="#009C3B" />
            <polygon points="60,11 107,40 60,69 13,40" fill="#FFDF00" />
            <circle cx="60" cy="40" r="16.5" fill="#002776" />
            <path d="M44,37 Q60,31 76,43" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />
            <circle cx="56" cy="46" r="1.2" fill="#FFFFFF" />
            <circle cx="62" cy="48" r="1.2" fill="#FFFFFF" />
            <circle cx="66" cy="45" r="1.2" fill="#FFFFFF" />
          </>
        );
      case 'ar':
        return (
          <>
            <rect width="120" height="26.7" fill="#74ACDF" />
            <rect y="26.7" width="120" height="26.6" fill="#FFFFFF" />
            <rect y="53.3" width="120" height="26.7" fill="#74ACDF" />
            <circle cx="60" cy="40" r="7.5" fill="#F6B40E" stroke="#B45309" strokeWidth="1" />
            {Array.from({ length: 8 }).map((_, i) => {
              const a = (i * Math.PI) / 4;
              return (
                <line
                  key={i}
                  x1={60 + Math.cos(a) * 8}
                  y1={40 + Math.sin(a) * 8}
                  x2={60 + Math.cos(a) * 11.5}
                  y2={40 + Math.sin(a) * 11.5}
                  stroke="#F6B40E"
                  strokeWidth="1.5"
                />
              );
            })}
          </>
        );
      case 'pe':
        return (
          <>
            <rect width="40" height="80" fill="#D91023" />
            <rect x="40" width="40" height="80" fill="#FFFFFF" />
            <rect x="80" width="40" height="80" fill="#D91023" />
          </>
        );
      case 'au':
        return (
          <>
            <rect width="120" height="80" fill="#012169" />
            <g transform="scale(0.46)">
              <rect width="120" height="80" fill="#012169" />
              <path d="M0,0 L120,80 M120,0 L0,80" stroke="#FFFFFF" strokeWidth="15" />
              <path d="M0,0 L120,80 M120,0 L0,80" stroke="#C8102E" strokeWidth="7" />
              <path d="M60,0 L60,80 M0,40 L120,40" stroke="#FFFFFF" strokeWidth="22" />
              <path d="M60,0 L60,80 M0,40 L120,40" stroke="#C8102E" strokeWidth="12" />
            </g>
            <polygon points={starPoints(28, 57, 7.5)} fill="#FFFFFF" />
            <polygon points={starPoints(88, 20, 4.5)} fill="#FFFFFF" />
            <polygon points={starPoints(102, 34, 4.5)} fill="#FFFFFF" />
            <polygon points={starPoints(78, 40, 4.5)} fill="#FFFFFF" />
            <polygon points={starPoints(91, 61, 5)} fill="#FFFFFF" />
            <polygon points={starPoints(96, 46, 2.8)} fill="#FFFFFF" />
          </>
        );
      case 'nz':
        return (
          <>
            <rect width="120" height="80" fill="#00247D" />
            <g transform="scale(0.46)">
              <rect width="120" height="80" fill="#012169" />
              <path d="M0,0 L120,80 M120,0 L0,80" stroke="#FFFFFF" strokeWidth="15" />
              <path d="M0,0 L120,80 M120,0 L0,80" stroke="#C8102E" strokeWidth="7" />
              <path d="M60,0 L60,80 M0,40 L120,40" stroke="#FFFFFF" strokeWidth="22" />
              <path d="M60,0 L60,80 M0,40 L120,40" stroke="#C8102E" strokeWidth="12" />
            </g>
            {[[88, 20], [103, 36], [76, 40], [89, 62]].map(([x, y], i) => (
              <polygon key={i} points={starPoints(x, y, 5.2)} fill="#CC142B" stroke="#FFFFFF" strokeWidth="1.2" />
            ))}
          </>
        );
      default:
        return <rect width="120" height="80" fill="#E2E8F0" />;
    }
  };

  return (
    <svg
      viewBox="0 0 120 80"
      className={`flag-svg ${className}`}
      style={{ ...style, borderRadius: 10, border: '2px solid #CBD5E1', boxShadow: '0 3px 10px rgba(15,23,42,0.1)' }}
      aria-hidden="true"
    >
      {renderInner()}
    </svg>
  );
}

const ANIMAL_PHOTO_MODULES = import.meta.glob('../assets/animals/*.jpg', {
  eager: true,
  import: 'default',
});
const ANIMAL_PHOTOS = Object.fromEntries(
  Object.entries(ANIMAL_PHOTO_MODULES).map(([path, url]) => {
    const file = path.split('/').pop().replace(/\.jpg$/i, '');
    return [file, url];
  })
);

/** 24種の野生動物・本物の写真コンポーネント（4:3 フルブリード・Viteバンドル完全対応） */
export function AnimalPhoto({ id, name, className = '', maxWidth }) {
  const src = ANIMAL_PHOTOS[id] || '';
  return (
    <div
      className={`animal-photo-frame ${className}`}
      style={maxWidth ? { width: '100%', maxWidth } : undefined}
    >
      {src && (
        <img
          src={src}
          alt={name || id}
          loading="lazy"
          decoding="async"
          className="animal-photo-img"
        />
      )}
    </div>
  );
}

/** 単語を自然な位置で折り返せるように（パスポートの1文字改行ゼロ化） */
function formatPassportName(name) {
  const breaks = {
    アメリカバイソン: ['アメリカ', 'バイソン'],
    ジャイアントパンダ: ['ジャイアント', 'パンダ'],
    ニュージーランド: ['ニュージー', 'ランド'],
    コウテイペンギン: ['コウテイ', 'ペンギン'],
    オーストラリア: ['オースト', 'ラリア'],
    みなみアフリカ: ['みなみ', 'アフリカ'],
  };
  if (breaks[name]) {
    return (
      <>
        {breaks[name][0]}
        <wbr />
        {breaks[name][1]}
      </>
    );
  }
  return name;
}

const STAMP_KEY = 'tk_asobimanabi_5yo_world_stamps_v1';

function loadStamps() {
  try {
    const raw = localStorage.getItem(STAMP_KEY);
    return raw ? JSON.parse(raw) : { flags: [], animals: [] };
  } catch {
    return { flags: [], animals: [] };
  }
}

function saveStamps(data) {
  try {
    localStorage.setItem(STAMP_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

export default function WorldCardsStage({ onGoHome, onBack, onRecordMastery, onEarnStar }) {
  const handleGoHome = () => {
    sfx.tap();
    stopSpeaking();
    (onGoHome || onBack)?.();
  };
  const recordStar = onRecordMastery || onEarnStar;

  const [deck, setDeck] = useState('flags'); // 'flags' | 'animals' | 'passport'
  const [mode, setMode] = useState('explore'); // 'explore' | 'quiz' | 'teach'
  const [exploreView, setExploreView] = useState('spotlight'); // 'spotlight' (1枚集中) | 'grid' (一覧)
  const [continentId, setContinentId] = useState('all');
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [modalItem, setModalItem] = useState(null); // { deck, item } for grid/passport tap review
  const [lockedHintItem, setLockedHintItem] = useState(null);
  const [stamps, setStamps] = useState(() => loadStamps());

  // クイズ・ピヨたまに教えて！（せんせいモード）状態
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState(null); // null | 'correct' | 'wrong'
  const [selectedChoice, setSelectedChoice] = useState(null);

  const items = deck === 'animals' ? ANIMALS : FLAGS;
  const filteredItems = useMemo(
    () => (continentId === 'all' ? items : items.filter((it) => it.continent === continentId)),
    [items, continentId]
  );

  // スポットライト位置を安全にクランプ
  const safeSpotIdx = filteredItems.length ? Math.min(spotlightIdx, filteredItems.length - 1) : 0;
  const currentSpotItem = filteredItems[safeSpotIdx] || items[0];

  const earnStamp = (targetDeck, id) => {
    setStamps((prev) => {
      const list = prev[targetDeck] || [];
      if (list.includes(id)) return prev;
      const next = { ...prev, [targetDeck]: [...list, id] };
      saveStamps(next);
      recordStar?.(`world_${targetDeck}_${id}`);
      return next;
    });
  };

  const speakCard = (item, targetDeck = deck, includeFact = true) => {
    const cont = CONTINENT_MAP[item.continent];
    const spokenName = item.reading || item.name;
    if (targetDeck === 'flags') {
      const msg = includeFact
        ? `${spokenName}！${cont?.name || ''} の くに だよ。${item.fact}`
        : `${spokenName}！あいさつは ${item.greeting}！`;
      speak(msg);
    } else {
      const msg = includeFact
        ? `${spokenName}！${item.habitat} に すんでいるよ。${item.fact}`
        : `${spokenName}！${item.sound || ''}`;
      speak(msg);
    }
  };

  // クイズ＆先生モードの選択肢生成（決定論的に3択、先生モードではピヨたまの勘違いカードを明示！）
  const quizItem = items[quizIndex % items.length];

  const quizChoices = useMemo(() => {
    if (!quizItem) return [];
    const sameCont = items.filter((i) => i.id !== quizItem.id && i.continent === quizItem.continent);
    const others = items.filter((i) => i.id !== quizItem.id && i.continent !== quizItem.continent);
    const pool = [...sameCont, ...others];
    // 3択（5歳児に最適な視認性・大カードサイズ！）
    const d1 = pool[quizIndex % pool.length];
    const d2 = pool[(quizIndex + 5) % pool.length];
    const list = [quizItem, d1, d2].filter(Boolean);
    // 重複防止
    const unique = [];
    for (const x of list) {
      if (!unique.some((u) => u.id === x.id)) unique.push(x);
    }
    const shift = quizIndex % unique.length;
    return [...unique.slice(shift), ...unique.slice(0, shift)];
  }, [items, quizItem, quizIndex]);

  // 先生モードでピヨたまが勘違いして掲げる「まちがいカード」
  const piyoWrongItem = useMemo(() => {
    const wrongs = quizChoices.filter((c) => c.id !== quizItem?.id);
    return wrongs[0] || items.find((i) => i.id !== quizItem?.id);
  }, [quizChoices, quizItem, items]);

  // 問題切替時に自動で読み上げ
  useEffect(() => {
    if (deck === 'passport') return;
    if (mode === 'quiz' && quizItem) {
      const msg =
        deck === 'flags'
          ? `「${quizItem.name}」の こっきは どれかな？`
          : `「${quizItem.name}」は どれかな？`;
      speak(msg);
    } else if (mode === 'teach' && quizItem && piyoWrongItem) {
      const msg =
        deck === 'flags'
          ? `あれれ？「${quizItem.name}」の こっきって、これだよね？ちがうの？ほんとうの「${quizItem.name}」を ピヨたまに おしえて！`
          : `あれれ？「${quizItem.name}」って、この どうぶつ だよね？ちがうの？ほんとうの「${quizItem.name}」を ピヨたまに おしえて！`;
      speak(msg);
    }
  }, [mode, deck, quizIndex]);

  const handleSelectContinent = (cid) => {
    sfx.tap();
    setContinentId((prev) => (prev === cid ? 'all' : cid));
    setSpotlightIdx(0);
    const c = CONTINENT_MAP[cid];
    if (c) speak(`${c.name}！`);
  };

  const handleSpotNavigate = (delta) => {
    if (!filteredItems.length) return;
    sfx.tap();
    const nextIdx = (safeSpotIdx + delta + filteredItems.length) % filteredItems.length;
    setSpotlightIdx(nextIdx);
    const nextItem = filteredItems[nextIdx];
    earnStamp(deck, nextItem.id);
    speakCard(nextItem, deck, true);
  };

  const handlePinClick = (item) => {
    sfx.pop();
    earnStamp(deck, item.id);
    const idx = filteredItems.findIndex((x) => x.id === item.id);
    if (idx >= 0) {
      setSpotlightIdx(idx);
    } else {
      setContinentId('all');
      const allIdx = items.findIndex((x) => x.id === item.id);
      if (allIdx >= 0) setSpotlightIdx(allIdx);
    }
    if (exploreView === 'grid') {
      setModalItem({ deck, item });
    }
    speakCard(item, deck, true);
  };

  const handleQuizAnswer = (choice) => {
    if (quizFeedback === 'correct') return;
    setSelectedChoice(choice.id);
    if (choice.id === quizItem.id) {
      sfx.correct();
      setQuizFeedback('correct');
      earnStamp(deck, quizItem.id);
      const cont = CONTINENT_MAP[quizItem.continent];
      const placeEnding = deck === 'animals' ? 'に すんでいるんだね！' : 'に あるんだね！';
      const praise =
        mode === 'teach'
          ? `わあー！ほんとうだ！せんせい ありがとう！「${quizItem.name}」は ${cont?.name || ''} ${placeEnding}${quizItem.fact}`
          : `だいせいかい！「${quizItem.name}」！${quizItem.fact}`;
      speak(praise);
    } else {
      sfx.tryAgain();
      setQuizFeedback('wrong');
      speak(
        choice.id === piyoWrongItem?.id && mode === 'teach'
          ? `あれ？それは さっき ピヨたまが まちがえた「${choice.name}」だよ！もういちど えらんでね！`
          : `おしい！それは「${choice.name}」だよ！もういちど よーく みてみよう！`
      );
    }
  };

  const handleNextQuiz = () => {
    sfx.tap();
    setQuizIndex((i) => i + 1);
    setQuizFeedback(null);
    setSelectedChoice(null);
  };

  const totalStamps = (stamps.flags?.length || 0) + (stamps.animals?.length || 0);
  const visibleContinents = deck === 'animals' ? CONTINENTS : CONTINENTS.filter((c) => c.id !== 'antarctica');

  // 学習モード（quiz / teach）では画面高フィットにして下部余白ゼロ化
  const isFitStage = deck !== 'passport' && (mode === 'quiz' || mode === 'teach');

  // パスポート復習モーダルの前後移動
  const handleModalNav = (delta) => {
    if (!modalItem) return;
    sfx.tap();
    const list = modalItem.deck === 'animals' ? ANIMALS : FLAGS;
    const earned = stamps[modalItem.deck] || [];
    const navList = deck === 'passport' ? list.filter((x) => earned.includes(x.id)) : filteredItems;
    if (!navList.length) return;
    const idx = navList.findIndex((x) => x.id === modalItem.item.id);
    const next = navList[(idx + delta + navList.length) % navList.length];
    setModalItem({ deck: modalItem.deck, item: next });
    speakCard(next, modalItem.deck, true);
  };

  return (
    <div className={`stage-screen world-cards-screen ${isFitStage ? 'fit-viewport' : ''}`}>
      {/* ヘッダー */}
      <header className="stage-topbar">
        <button type="button" className="icon-pill-btn" onClick={handleGoHome}>
          <Icon5yo name="home" size={17} />
          <span>おうちへ</span>
        </button>
        <div className="flower-meter">
          <Icon5yo name="globe" size={20} />
          <span className="meter-title">せかいパスポート（{totalStamps} / 48）</span>
        </div>
        <span className="page-chip">p.2 カード学習</span>
      </header>

      {/* デッキ切替（国旗24 / 動物24 / パスポート） */}
      <div className="subtab-bar">
        <button
          type="button"
          className={`subtab-pill ${deck === 'flags' ? 'active' : ''}`}
          onClick={() => {
            sfx.tap();
            setDeck('flags');
            setContinentId('all');
            setSpotlightIdx(0);
            setQuizFeedback(null);
            setSelectedChoice(null);
          }}
        >
          こっき と くに（24）
        </button>
        <button
          type="button"
          className={`subtab-pill ${deck === 'animals' ? 'active' : ''}`}
          onClick={() => {
            sfx.tap();
            setDeck('animals');
            setContinentId('all');
            setSpotlightIdx(0);
            setQuizFeedback(null);
            setSelectedChoice(null);
          }}
        >
          せかいの どうぶつ（24）
        </button>
        <button
          type="button"
          className={`subtab-pill ${deck === 'passport' ? 'active' : ''}`}
          onClick={() => {
            sfx.tap();
            setDeck('passport');
            setLockedHintItem(null);
          }}
        >
          パスポート（{totalStamps}/48）
        </button>
      </div>

      {/* モンテッソーリ3段階モード切替（パスポート以外） */}
      {deck !== 'passport' && (
        <div className="world-mode-bar">
          <button
            type="button"
            className={`world-mode-btn ${mode === 'explore' ? 'active' : ''}`}
            onClick={() => {
              sfx.tap();
              setMode('explore');
            }}
          >
            ① ずかん（おぼえる）
          </button>
          <button
            type="button"
            className={`world-mode-btn ${mode === 'quiz' ? 'active' : ''}`}
            onClick={() => {
              sfx.tap();
              setMode('quiz');
              setQuizFeedback(null);
              setSelectedChoice(null);
            }}
          >
            ② クイズ（みつける）
          </button>
          <button
            type="button"
            className={`world-mode-btn teach ${mode === 'teach' ? 'active' : ''}`}
            onClick={() => {
              sfx.tap();
              setMode('teach');
              setQuizFeedback(null);
              setSelectedChoice(null);
            }}
          >
            ③ ピヨたまに おしえて！
          </button>
        </div>
      )}

      {/* ============ ① ずかん（リアル世界地図＋1枚集中フラッシュカード／一覧） ============ */}
      {deck !== 'passport' && mode === 'explore' && (
        <div className="world-explore-wrap">
          {/* 地域フィルタ＆表示切替バー */}
          <div className="world-toolbar-row">
            <div className="continent-pills">
              <button
                type="button"
                className={`cont-pill ${continentId === 'all' ? 'active' : ''}`}
                onClick={() => {
                  sfx.tap();
                  setContinentId('all');
                  setSpotlightIdx(0);
                }}
              >
                ぜんぶ（{items.length}）
              </button>
              {visibleContinents.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`cont-pill ${continentId === c.id ? 'active' : ''}`}
                  style={{ '--c-col': c.color }}
                  onClick={() => handleSelectContinent(c.id)}
                >
                  {c.name}
                </button>
              ))}
            </div>

            <div className="view-switch-pills">
              <button
                type="button"
                className={`view-switch-btn ${exploreView === 'spotlight' ? 'active' : ''}`}
                onClick={() => {
                  sfx.tap();
                  setExploreView('spotlight');
                }}
              >
                1まいずつ おぼえる
              </button>
              <button
                type="button"
                className={`view-switch-btn ${exploreView === 'grid' ? 'active' : ''}`}
                onClick={() => {
                  sfx.tap();
                  setExploreView('grid');
                }}
              >
                いちらんで みる
              </button>
            </div>
          </div>

          {/* 1まいずつ集中フラッシュカード（モンテッソーリ孤立化原則＋リアル世界地図連動） */}
          {exploreView === 'spotlight' && currentSpotItem && (
            <div className="spotlight-workspace">
              {/* 左：特大フラッシュカード（国旗または本物の野生動物写真） */}
              <div
                className="spotlight-card"
                style={{
                  '--c-col': CONTINENT_MAP[currentSpotItem.continent]?.color || '#0EA5E9',
                  '--c-bg': CONTINENT_MAP[currentSpotItem.continent]?.bg || '#E0F2FE',
                }}
              >
                <div className="spotlight-card-top">
                  <span className="spotlight-cont-badge">
                    {CONTINENT_MAP[currentSpotItem.continent]?.name}
                  </span>
                  <span className="spotlight-counter">
                    {safeSpotIdx + 1} / {filteredItems.length}
                  </span>
                </div>

                <div className="spotlight-visual">
                  {deck === 'flags' ? (
                    <FlagSVG id={currentSpotItem.id} maxWidth={300} />
                  ) : (
                    <AnimalPhoto id={currentSpotItem.id} name={currentSpotItem.name} maxWidth={360} />
                  )}
                </div>

                <h2 className="spotlight-name">{currentSpotItem.name}</h2>

                <div className="spotlight-sub-pill">
                  {deck === 'flags'
                    ? `あいさつ：「${currentSpotItem.greeting}」`
                    : `すんでいる ばしょ：${currentSpotItem.habitat}`}
                </div>

                <p className="spotlight-fact">
                  <PhraseText text={currentSpotItem.fact} />
                </p>

                <div className="spotlight-audio-row">
                  <button
                    type="button"
                    className="voice-btn big-voice"
                    onClick={() => {
                      earnStamp(deck, currentSpotItem.id);
                      speakCard(currentSpotItem, deck, true);
                    }}
                  >
                    <Icon5yo name="sound_on" size={18} />
                    <span>よみあげる</span>
                  </button>
                  <button
                    type="button"
                    className="hint-btn big-voice"
                    onClick={() => {
                      earnStamp(deck, currentSpotItem.id);
                      speakCard(currentSpotItem, deck, false);
                    }}
                  >
                    <Icon5yo name="sparkle" size={18} />
                    <span>{deck === 'flags' ? 'あいさつを きく' : 'なきごえを きく'}</span>
                  </button>
                </div>

                <div className="spotlight-nav-row">
                  <button
                    type="button"
                    className="btn-spot-nav"
                    onClick={() => handleSpotNavigate(-1)}
                  >
                    ◀ まえへ
                  </button>
                  <button
                    type="button"
                    className="btn-spot-nav primary"
                    onClick={() => handleSpotNavigate(1)}
                  >
                    つぎへ ▶
                  </button>
                </div>
              </div>

              {/* 右：本物の世界地図（選択中の国・動物のピンが光る！大陸・ピンもタップ可能） */}
              <div className="spotlight-map-panel">
                <div className="spotlight-map-head">
                  <strong>せかいちず で ばしょを みよう！</strong>
                  <span>ちいき や ピン を タッチしても えらべるよ</span>
                </div>
                <WorldMapSVG
                  activeContinent={continentId}
                  onSelectContinent={handleSelectContinent}
                  showAntarctica={deck === 'animals'}
                  pins={filteredItems}
                  activePinId={currentSpotItem.id}
                  stamps={stamps[deck] || []}
                  onPinClick={handlePinClick}
                />
                {/* クイックジャンプミニ帯（同地域のカードを手元で即切替） */}
                <div className="spotlight-strip">
                  {filteredItems.map((it, idx) => (
                    <button
                      key={it.id}
                      type="button"
                      className={`spot-strip-chip ${idx === safeSpotIdx ? 'active' : ''} ${(stamps[deck] || []).includes(it.id) ? 'got' : ''}`}
                      onClick={() => {
                        sfx.tap();
                        setSpotlightIdx(idx);
                        earnStamp(deck, it.id);
                        speakCard(it, deck, true);
                      }}
                    >
                      {it.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* いちらん表示（ゆったり4列PC / 3列タブレット / 2列スマホ・タップで大きく拡大！） */}
          {exploreView === 'grid' && (
            <>
              <div className="world-map-card">
                <WorldMapSVG
                  activeContinent={continentId}
                  onSelectContinent={handleSelectContinent}
                  showAntarctica={deck === 'animals'}
                  pins={filteredItems}
                  activePinId={modalItem?.item?.id || null}
                  stamps={stamps[deck] || []}
                  onPinClick={handlePinClick}
                />
              </div>

              <div className="world-cards-grid">
                {filteredItems.map((item) => {
                  const cont = CONTINENT_MAP[item.continent];
                  const hasStamp = (stamps[deck] || []).includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="world-flip-card"
                      style={{ '--c-col': cont?.color || '#3AA7E8', '--c-bg': cont?.bg || '#EFF6FF' }}
                      onClick={() => {
                        sfx.pop();
                        earnStamp(deck, item.id);
                        setModalItem({ deck, item });
                        speakCard(item, deck, true);
                      }}
                    >
                      <span className="wc-cont-tag">{cont?.name}</span>
                      {hasStamp && <span className="wc-stamp" aria-label="スタンプあり">★</span>}
                      <div className="wc-front">
                        {deck === 'flags' ? (
                          <FlagSVG id={item.id} maxWidth={184} />
                        ) : (
                          <AnimalPhoto id={item.id} name={item.name} maxWidth={220} />
                        )}
                        <strong className="wc-name">{item.name}</strong>
                        <span className="wc-tap-cue">タッチして おおきく みる</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* ============ ② クイズ ＆ ③ ピヨたまに おしえて！（2カラム・余白ゼロ・直感ビジュアル型） ============ */}
      {deck !== 'passport' && (mode === 'quiz' || mode === 'teach') && quizItem && (
        <div className="world-quiz-panel two-col-stage">
          {/* 左カラム：ピヨたまのお題ステージ */}
          <div className="world-stage-left">
            <div className={`world-quiz-prompt ${mode === 'teach' ? 'is-teach' : ''}`}>
              <Mascot
                mood={quizFeedback === 'correct' ? 'happy' : quizFeedback === 'wrong' ? 'thinking' : 'thinking'}
                size={112}
              />
              <div className="world-quiz-bubble">
                {mode === 'teach' ? (
                  <>
                    <span className="quiz-tag teach">あなたが せんせい！ピヨたまを たすけて！</span>
                    <p className="world-prompt-lead">
                      <PhraseText
                        text={
                          quizFeedback === 'correct'
                            ? `「わー！ほんとうだ！せんせい ありがとう！『${quizItem.name}』 よく わかったよ！」`
                            : deck === 'flags'
                              ? `「あれれ？『${quizItem.name}』の こっき って、これだよね？…ちがうの？ほんとうのを おしえて！」`
                              : `「あれれ？『${quizItem.name}』って、この どうぶつ だよね？…ちがうの？ほんとうのを おしえて！」`
                        }
                      />
                    </p>
                  </>
                ) : (
                  <>
                    <span className="quiz-tag">せかいクイズ（{quizIndex + 1}もんめ）</span>
                    <p className="world-prompt-lead">
                      <PhraseText
                        text={
                          deck === 'flags'
                            ? `「${quizItem.name}」の こっきは どれかな？`
                            : `「${quizItem.name}」は どれかな？`
                        }
                      />
                    </p>
                  </>
                )}

                <div className="world-prompt-actions">
                  <button
                    type="button"
                    className="voice-btn"
                    onClick={() =>
                      speak(
                        mode === 'teach'
                          ? `ほんとうの「${quizItem.name}」を ピヨたまに おしえてあげてね！`
                          : `「${quizItem.name}」は どれかな？`
                      )
                    }
                  >
                    <Icon5yo name="sound_on" size={16} />
                    <span>もういちど きく</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 先生モード：ピヨたまが勘違いして手に持っているカード（視覚で1秒理解！） */}
            {mode === 'teach' && piyoWrongItem && (
              <div className={`piyo-mistake-card ${quizFeedback === 'correct' ? 'fixed' : ''}`}>
                <span className="piyo-mistake-label">
                  {quizFeedback === 'correct'
                    ? `せいかい！「${quizItem.name}」は これだね！`
                    : 'ピヨたまの かんちがい（みぎから なおしてね！）'}
                </span>
                <div className="piyo-mistake-visual">
                  {deck === 'flags' ? (
                    <FlagSVG
                      id={quizFeedback === 'correct' ? quizItem.id : piyoWrongItem.id}
                      maxWidth={210}
                    />
                  ) : (
                    <AnimalPhoto
                      id={quizFeedback === 'correct' ? quizItem.id : piyoWrongItem.id}
                      name={quizFeedback === 'correct' ? quizItem.name : piyoWrongItem.name}
                      maxWidth={240}
                    />
                  )}
                </div>
              </div>
            )}

            {/* 正解時の豆知識＋つぎへバー */}
            {quizFeedback === 'correct' && (
              <div className="world-quiz-next">
                <p className="world-fact-reveal">
                  <strong>{quizItem.name}</strong>（{CONTINENT_MAP[quizItem.continent]?.name}）：
                  <PhraseText text={quizItem.fact} />
                </p>
                <button type="button" className="btn-giant-start compact" onClick={handleNextQuiz}>
                  つぎの カードへ →
                </button>
              </div>
            )}
          </div>

          {/* 右カラム：大きな3択ビジュアルカード＋リアル世界地図 */}
          <div className="world-stage-right">
            <div className="world-answer-header">
              {mode === 'teach'
                ? `ほんとうの「${quizItem.name}」を タッチして おしえよう！`
                : `「${quizItem.name}」を タッチしよう！`}
            </div>

            <div className="world-visual-choices-3">
              {quizChoices.map((c) => {
                const isPicked = selectedChoice === c.id;
                const isCorrect = quizFeedback === 'correct' && c.id === quizItem.id;
                const isWrong = quizFeedback === 'wrong' && isPicked;
                const isPiyoWrong = mode === 'teach' && c.id === piyoWrongItem?.id && quizFeedback !== 'correct';
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`world-big-choice ${isCorrect ? 'is-correct' : ''} ${isWrong ? 'is-wrong' : ''}`}
                    onClick={() => handleQuizAnswer(c)}
                  >
                    {isPiyoWrong && <span className="piyo-guess-pill">ピヨたまの よそう</span>}
                    {deck === 'flags' ? (
                      <FlagSVG id={c.id} maxWidth={200} />
                    ) : (
                      <AnimalPhoto id={c.id} name={c.name} maxWidth={220} />
                    )}
                    {quizFeedback === 'correct' && (
                      <span className="choice-reveal-name">{c.name}</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* 下段：リアル世界地図（正解すると国・動物のピンが光って「ここだよ！」を表示！） */}
            <div className="world-mini-map-box">
              <div className="world-mini-map-caption">
                {quizFeedback === 'correct'
                  ? `ちずの ここだよ！「${quizItem.name}」（${CONTINENT_MAP[quizItem.continent]?.name}）`
                  : 'せいかいすると、ちずの ばしょが ひかるよ！'}
              </div>
              <WorldMapSVG
                activeContinent={quizFeedback === 'correct' ? quizItem.continent : 'all'}
                showAntarctica={deck === 'animals'}
                pins={quizFeedback === 'correct' ? [quizItem] : []}
                activePinId={quizFeedback === 'correct' ? quizItem.id : null}
                showPins={quizFeedback === 'correct'}
                compact
              />
            </div>
          </div>
        </div>
      )}

      {/* ============ せかいパスポート（48スタンプ・改行バグゼロ＆タップ復習モーダル） ============ */}
      {deck === 'passport' && (
        <div className="world-passport-panel">
          <div className="passport-header-row">
            <div>
              <h2>わたしの せかい パスポート</h2>
              <p className="panel-lead">
                あつめた スタンプを タッチすると おおきく ふくしゅう できるよ！
              </p>
            </div>
            <div className="passport-score-pills">
              <span className="passport-pill flags">こっき {(stamps.flags || []).length} / 24</span>
              <span className="passport-pill animals">どうぶつ {(stamps.animals || []).length} / 24</span>
            </div>
          </div>

          {lockedHintItem && (
            <div className="passport-locked-banner">
              <span>
                まだ ひみつの カードだよ！『{CONTINENT_MAP[lockedHintItem.item.continent]?.name}』の ずかんで さがしてみよう！
              </span>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  sfx.tap();
                  setDeck(lockedHintItem.deck);
                  setMode('explore');
                  setExploreView('spotlight');
                  setContinentId(lockedHintItem.item.continent);
                  setSpotlightIdx(0);
                  setLockedHintItem(null);
                }}
              >
                ずかんで さがす →
              </button>
            </div>
          )}

          <h3>あつめた こっき（{(stamps.flags || []).length} / 24）</h3>
          <div className="passport-grid">
            {FLAGS.map((f) => {
              const got = (stamps.flags || []).includes(f.id);
              const cont = CONTINENT_MAP[f.continent];
              return (
                <button
                  key={f.id}
                  type="button"
                  className={`passport-tile ${got ? 'got' : 'locked'}`}
                  style={{ '--c-col': cont?.color || '#3AA7E8' }}
                  onClick={() => {
                    sfx.tap();
                    if (got) {
                      setLockedHintItem(null);
                      setModalItem({ deck: 'flags', item: f });
                      speakCard(f, 'flags', true);
                    } else {
                      setLockedHintItem({ deck: 'flags', item: f });
                      speak(`${cont?.name || ''} の ずかんで さがしてみよう！`);
                    }
                  }}
                >
                  {got && <span className="passport-star-mark">★</span>}
                  <FlagSVG id={f.id} maxWidth={104} />
                  <span className={`passport-tile-name ${f.name.length >= 7 ? 'is-long' : ''}`}>
                    {got ? formatPassportName(f.name) : '？？？'}
                  </span>
                </button>
              );
            })}
          </div>

          <h3>あつめた どうぶつ（{(stamps.animals || []).length} / 24）</h3>
          <div className="passport-grid">
            {ANIMALS.map((a) => {
              const got = (stamps.animals || []).includes(a.id);
              const cont = CONTINENT_MAP[a.continent];
              return (
                <button
                  key={a.id}
                  type="button"
                  className={`passport-tile ${got ? 'got' : 'locked'}`}
                  style={{ '--c-col': cont?.color || '#3AA7E8' }}
                  onClick={() => {
                    sfx.tap();
                    if (got) {
                      setLockedHintItem(null);
                      setModalItem({ deck: 'animals', item: a });
                      speakCard(a, 'animals', true);
                    } else {
                      setLockedHintItem({ deck: 'animals', item: a });
                      speak(`${cont?.name || ''} の ずかんで さがしてみよう！`);
                    }
                  }}
                >
                  {got && <span className="passport-star-mark">★</span>}
                  <AnimalPhoto id={a.id} name={a.name} maxWidth={112} className="passport-thumb" />
                  <span className={`passport-tile-name ${a.name.length >= 7 ? 'is-long' : ''}`}>
                    {got ? formatPassportName(a.name) : '？？？'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ============ 拡大スポットライト復習モーダル（一覧／パスポートタップ用） ============ */}
      {modalItem && (
        <div
          className="modal5-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalItem(null)}
        >
          <div className="world-review-modal" onClick={(e) => e.stopPropagation()}>
            <div className="world-review-head">
              <span
                className="spotlight-cont-badge"
                style={{
                  background: CONTINENT_MAP[modalItem.item.continent]?.bg || '#E0F2FE',
                  borderColor: CONTINENT_MAP[modalItem.item.continent]?.color || '#0EA5E9',
                }}
              >
                {CONTINENT_MAP[modalItem.item.continent]?.name}
              </span>
              <button
                type="button"
                className="modal5-close-btn"
                onClick={() => setModalItem(null)}
                aria-label="とじる"
              >
                ×
              </button>
            </div>

            <div className="world-review-body">
              <div className="world-review-left">
                {modalItem.deck === 'flags' ? (
                  <FlagSVG id={modalItem.item.id} maxWidth={280} />
                ) : (
                  <AnimalPhoto id={modalItem.item.id} name={modalItem.item.name} maxWidth={320} />
                )}
                <h2 className="spotlight-name">{modalItem.item.name}</h2>
                <div className="spotlight-sub-pill">
                  {modalItem.deck === 'flags'
                    ? `あいさつ：「${modalItem.item.greeting}」`
                    : `すんでいる ばしょ：${modalItem.item.habitat}`}
                </div>
              </div>

              <div className="world-review-right">
                <WorldMapSVG
                  activeContinent={modalItem.item.continent}
                  showAntarctica={modalItem.deck === 'animals'}
                  pins={[modalItem.item]}
                  activePinId={modalItem.item.id}
                  compact
                />
                <p className="spotlight-fact">
                  <PhraseText text={modalItem.item.fact} />
                </p>
              </div>
            </div>

            <div className="world-review-footer">
              <button type="button" className="btn-spot-nav" onClick={() => handleModalNav(-1)}>
                ◀ まえ
              </button>
              <button
                type="button"
                className="voice-btn big-voice"
                onClick={() => speakCard(modalItem.item, modalItem.deck, true)}
              >
                <Icon5yo name="sound_on" size={18} />
                <span>もういちど きく</span>
              </button>
              <button type="button" className="btn-spot-nav primary" onClick={() => handleModalNav(1)}>
                つぎ ▶
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
