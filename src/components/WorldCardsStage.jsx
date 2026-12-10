import React, { useEffect, useMemo, useState } from 'react';
import worldData from '../data/world-cards.json';
import Mascot from './Mascot';
import Icon5yo from './Icon5yo';
import { getArtAsset } from '../utils/assetOverrides';
import { sfx, speak, stopSpeaking } from '../utils/speech';

const PASSPORT_KEY = 'tk_asobimanabi_world_passport_v1';

/** 24か国の正確なベクター国旗SVG（src/assets/art/flag_<id>.png 等で差し替えも可能） */
export function FlagSVG({ flag, width = 128, height = 84 }) {
  const custom = getArtAsset(`flag_${flag.id}`);
  if (custom) {
    return <img src={custom} alt={flag.country} width={width} height={height} style={{ objectFit: 'cover', borderRadius: 10 }} />;
  }
  const s = flag.flagSpec || {};
  return (
    <svg width={width} height={height} viewBox="0 0 120 80" className="flag-svg" aria-label={flag.country}>
      <defs>
        <clipPath id={`fc-${flag.id}`}>
          <rect x="1" y="1" width="118" height="78" rx="8" />
        </clipPath>
      </defs>
      <g clipPath={`url(#fc-${flag.id})`}>
        {s.type === 'circle' && (
          <>
            <rect width="120" height="80" fill={s.bg} />
            <circle cx="60" cy="40" r="22" fill={s.circle} />
          </>
        )}
        {s.type === 'h2' && (
          <>
            <rect y="0" width="120" height="40" fill={s.colors[0]} />
            <rect y="40" width="120" height="40" fill={s.colors[1]} />
          </>
        )}
        {s.type === 'h3' && (
          <>
            <rect y="0" width="120" height="27" fill={s.colors[0]} />
            <rect y="26.5" width="120" height="27" fill={s.colors[1]} />
            <rect y="53" width="120" height="27" fill={s.colors[2]} />
          </>
        )}
        {s.type === 'v3' && (
          <>
            <rect x="0" width="40.5" height="80" fill={s.colors[0]} />
            <rect x="40" width="40.5" height="80" fill={s.colors[1]} />
            <rect x="80" width="40" height="80" fill={s.colors[2]} />
          </>
        )}
        {s.type === 'h5' && (() => {
          const total = s.weights.reduce((a, b) => a + b, 0);
          let y = 0;
          return s.colors.map((c, i) => {
            const h = (80 * s.weights[i]) / total;
            const el = <rect key={i} y={y} width="120" height={h + 0.5} fill={c} />;
            y += h;
            return el;
          });
        })()}
        {s.type === 'nordic' && (
          <>
            <rect width="120" height="80" fill={s.bg} />
            <rect x="34" y="0" width="14" height="80" fill={s.cross} />
            <rect x="0" y="33" width="120" height="14" fill={s.cross} />
          </>
        )}
        {s.type === 'ch' && (
          <>
            <rect width="120" height="80" fill="#D52B1E" />
            <rect x="51" y="18" width="18" height="44" fill="#FFFFFF" rx="2" />
            <rect x="38" y="31" width="44" height="18" fill="#FFFFFF" rx="2" />
          </>
        )}
        {s.type === 'kr' && (
          <>
            <rect width="120" height="80" fill="#FFFFFF" />
            <circle cx="60" cy="40" r="19" fill="#0047A0" />
            <path d="M41,40 A19,19 0 0,1 79,40 A9.5,9.5 0 0,1 60,40 A9.5,9.5 0 0,0 41,40 Z" fill="#CD2E3A" />
            <g stroke="#111" strokeWidth="2.8">
              <line x1="20" y1="16" x2="32" y2="26" /><line x1="24" y1="12" x2="36" y2="22" />
              <line x1="88" y1="26" x2="100" y2="16" /><line x1="84" y1="22" x2="96" y2="12" />
              <line x1="20" y1="64" x2="32" y2="54" /><line x1="24" y1="68" x2="36" y2="58" />
              <line x1="88" y1="54" x2="100" y2="64" /><line x1="84" y1="58" x2="96" y2="68" />
            </g>
          </>
        )}
        {s.type === 'cn' && (
          <>
            <rect width="120" height="80" fill="#DE2910" />
            <polygon points="22,12 25,21 34,21 27,26 30,35 22,30 14,35 17,26 10,21 19,21" fill="#FFDE00" />
            {[[40,12],[45,19],[45,28],[40,35]].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="3.2" fill="#FFDE00" />
            ))}
          </>
        )}
        {s.type === 'in' && (
          <>
            <rect y="0" width="120" height="27" fill="#FF9933" />
            <rect y="26.5" width="120" height="27" fill="#FFFFFF" />
            <rect y="53" width="120" height="27" fill="#138808" />
            <circle cx="60" cy="40" r="10" fill="none" stroke="#000080" strokeWidth="2" />
            <circle cx="60" cy="40" r="2.2" fill="#000080" />
          </>
        )}
        {s.type === 'gb' && (
          <>
            <rect width="120" height="80" fill="#012169" />
            <path d="M0,0 L120,80 M120,0 L0,80" stroke="#FFFFFF" strokeWidth="14" />
            <path d="M0,0 L120,80 M120,0 L0,80" stroke="#C8102E" strokeWidth="6" />
            <path d="M60,0 V80 M0,40 H120" stroke="#FFFFFF" strokeWidth="20" />
            <path d="M60,0 V80 M0,40 H120" stroke="#C8102E" strokeWidth="11" />
          </>
        )}
        {s.type === 'eg' && (
          <>
            <rect y="0" width="120" height="27" fill="#CE1126" />
            <rect y="26.5" width="120" height="27" fill="#FFFFFF" />
            <rect y="53" width="120" height="27" fill="#111111" />
            <polygon points="60,31 66,40 60,49 54,40" fill="#C09300" />
          </>
        )}
        {s.type === 'ke' && (
          <>
            <rect y="0" width="120" height="24" fill="#111111" />
            <rect y="24" width="120" height="4" fill="#FFFFFF" />
            <rect y="28" width="120" height="24" fill="#BB0000" />
            <rect y="52" width="120" height="4" fill="#FFFFFF" />
            <rect y="56" width="120" height="24" fill="#006600" />
            <ellipse cx="60" cy="40" rx="10" ry="18" fill="#BB0000" stroke="#FFFFFF" strokeWidth="2" />
            <line x1="60" y1="24" x2="60" y2="56" stroke="#111111" strokeWidth="3" />
          </>
        )}
        {s.type === 'za' && (
          <>
            <rect y="0" width="120" height="40" fill="#DE3831" />
            <rect y="40" width="120" height="40" fill="#002395" />
            <path d="M0,0 L56,40 L0,80" fill="none" stroke="#FFFFFF" strokeWidth="20" />
            <line x1="50" y1="40" x2="120" y2="40" stroke="#FFFFFF" strokeWidth="20" />
            <path d="M0,0 L56,40 L0,80" fill="none" stroke="#007A4D" strokeWidth="12" />
            <line x1="50" y1="40" x2="120" y2="40" stroke="#007A4D" strokeWidth="12" />
            <polygon points="0,12 36,40 0,68" fill="#FFB612" />
            <polygon points="0,19 26,40 0,61" fill="#111111" />
          </>
        )}
        {s.type === 'gh' && (
          <>
            <rect y="0" width="120" height="27" fill="#CF0921" />
            <rect y="26.5" width="120" height="27" fill="#FCD20F" />
            <rect y="53" width="120" height="27" fill="#006B3F" />
            <polygon points="60,29 63,37 71,37 65,42 67,50 60,45 53,50 55,42 49,37 57,37" fill="#111111" />
          </>
        )}
        {s.type === 'us' && (
          <>
            <rect width="120" height="80" fill="#FFFFFF" />
            {[0, 2, 4, 6, 8, 10, 12].map((i) => (
              <rect key={i} y={(80 / 13) * i} width="120" height={80 / 13 + 0.4} fill="#B22234" />
            ))}
            <rect width="52" height="43" fill="#3C3B6E" />
            {[10, 22, 34, 44].map((x) =>
              [10, 21, 33].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill="#FFFFFF" />)
            )}
          </>
        )}
        {s.type === 'ca' && (
          <>
            <rect x="0" width="30" height="80" fill="#D80621" />
            <rect x="30" width="60" height="80" fill="#FFFFFF" />
            <rect x="90" width="30" height="80" fill="#D80621" />
            <path d="M60,18 L64,32 L76,28 L71,40 L78,44 L66,48 L67,56 L61,54 L61,64 L59,64 L59,54 L53,56 L54,48 L42,44 L49,40 L44,28 L56,32 Z" fill="#D80621" />
          </>
        )}
        {s.type === 'mx' && (
          <>
            <rect x="0" width="40.5" height="80" fill="#006847" />
            <rect x="40" width="40.5" height="80" fill="#FFFFFF" />
            <rect x="80" width="40" height="80" fill="#CE1126" />
            <circle cx="60" cy="40" r="10" fill="#8D5B2B" />
            <path d="M52,44 Q60,52 68,44" fill="none" stroke="#006847" strokeWidth="3" />
          </>
        )}
        {s.type === 'br' && (
          <>
            <rect width="120" height="80" fill="#009C3B" />
            <polygon points="60,10 108,40 60,70 12,40" fill="#FFDF00" />
            <circle cx="60" cy="40" r="16" fill="#002776" />
            <path d="M45,38 Q60,32 75,42" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          </>
        )}
        {s.type === 'ar' && (
          <>
            <rect y="0" width="120" height="27" fill="#74ACDF" />
            <rect y="26.5" width="120" height="27" fill="#FFFFFF" />
            <rect y="53" width="120" height="27" fill="#74ACDF" />
            <circle cx="60" cy="40" r="9" fill="#F6B40E" />
          </>
        )}
        {(s.type === 'au' || s.type === 'nz') && (
          <>
            <rect width="120" height="80" fill="#012169" />
            {/* ミニ ユニオンジャック */}
            <g transform="scale(0.48)">
              <rect width="120" height="80" fill="#012169" />
              <path d="M0,0 L120,80 M120,0 L0,80" stroke="#FFFFFF" strokeWidth="14" />
              <path d="M0,0 L120,80 M120,0 L0,80" stroke="#C8102E" strokeWidth="6" />
              <path d="M60,0 V80 M0,40 H120" stroke="#FFFFFF" strokeWidth="20" />
              <path d="M60,0 V80 M0,40 H120" stroke="#C8102E" strokeWidth="11" />
            </g>
            {s.type === 'au' ? (
              <>
                <circle cx="30" cy="60" r="6" fill="#FFFFFF" />
                {[[90,20],[103,34],[78,38],[92,62],[98,47]].map(([cx, cy], i) => (
                  <circle key={i} cx={cx} cy={cy} r={i === 4 ? 2.4 : 3.8} fill="#FFFFFF" />
                ))}
              </>
            ) : (
              [[90,18],[104,34],[78,38],[90,62]].map(([cx, cy], i) => (
                <circle key={i} cx={cx} cy={cy} r="4.2" fill="#CC142B" stroke="#FFFFFF" strokeWidth="1.6" />
              ))
            )}
          </>
        )}
      </g>
      <rect x="1" y="1" width="118" height="78" rx="8" fill="none" stroke="#CBD5E1" strokeWidth="2" />
    </svg>
  );
}

/** 世界の動物24種の絵本風カスタムイラストSVG（src/assets/art/animal_<id>.png 等で差し替え可能） */
export function WorldAnimalSVG({ animal, size = 86 }) {
  const custom = getArtAsset(`animal_${animal.id}`);
  if (custom) {
    return <img src={custom} alt={animal.name} width={size} height={size} style={{ objectFit: 'contain' }} />;
  }
  const id = animal.id;
  const palettes = {
    panda: ['#FFF', '#2D3142', '#FFE4E6'],
    tiger: ['#FFA726', '#2D3142', '#FFF3E0'],
    asian_elephant: ['#90A4AE', '#546E7A', '#ECEFF1'],
    snow_monkey: ['#C49A6C', '#EF5350', '#FFF3E0'],
    brown_bear: ['#8D5B3E', '#5D3A24', '#F5E6DC'],
    reindeer: ['#B07D56', '#6D4C41', '#E3F2FD'],
    hedgehog: ['#A1887F', '#5D4037', '#F3E5F5'],
    red_fox: ['#FF7043', '#FFFFFF', '#FFF3E0'],
    lion: ['#FFB74D', '#D87A16', '#FFF8E1'],
    giraffe: ['#FFD54F', '#A16207', '#FFFDE7'],
    zebra: ['#FFFFFF', '#2D3142', '#F1F5F9'],
    gorilla: ['#4B5563', '#1F2937', '#E8F5E9'],
    polar_bear: ['#FFFFFF', '#64B5F6', '#E1F5FE'],
    bison: ['#6D4C41', '#3E2723', '#EFEBE9'],
    bald_eagle: ['#FFFFFF', '#5D4037', '#E3F2FD'],
    raccoon: ['#94A3B8', '#1E293B', '#F1F5F9'],
    alpaca: ['#FFF8E7', '#D4A373', '#FDF2F8'],
    toucan: ['#1E293B', '#FF8F00', '#E8F5E9'],
    sloth: ['#BCAAA4', '#6D4C41', '#E8F5E9'],
    capybara: ['#A17449', '#5D4037', '#E0F7FA'],
    kangaroo: ['#D98A4E', '#8D4E21', '#FFF3E0'],
    koala: ['#9CA3AF', '#374151', '#E8F5E9'],
    kiwi: ['#8D6E63', '#D4A373', '#E8F5E9'],
    penguin: ['#1E293B', '#FFFFFF', '#E0F2FE'],
  };
  const [body, acc, bg] = palettes[id] || ['#93C5FD', '#2D3142', '#EFF6FF'];

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-label={animal.name}>
      <circle cx="50" cy="50" r="45" fill={bg} stroke="#E2E8F0" strokeWidth="2.5" />
      {/* 特徴パーツ */}
      {id === 'lion' && <circle cx="50" cy="52" r="32" fill={acc} stroke="#2D3142" strokeWidth="2.5" />}
      {id === 'reindeer' && (
        <g stroke={acc} strokeWidth="4" strokeLinecap="round" fill="none">
          <path d="M36,28 L26,12 M29,18 L20,18 M64,28 L74,12 M71,18 L80,18" />
        </g>
      )}
      {id === 'giraffe' && (
        <g stroke="#2D3142" strokeWidth="2">
          <line x1="40" y1="24" x2="38" y2="12" strokeWidth="3.5" />
          <line x1="60" y1="24" x2="62" y2="12" strokeWidth="3.5" />
          <circle cx="38" cy="11" r="3.5" fill={acc} />
          <circle cx="62" cy="11" r="3.5" fill={acc} />
        </g>
      )}
      {id === 'kangaroo' && (
        <g fill={body} stroke="#2D3142" strokeWidth="2.5">
          <ellipse cx="36" cy="24" rx="7" ry="16" transform="rotate(-14 36 24)" />
          <ellipse cx="64" cy="24" rx="7" ry="16" transform="rotate(14 64 24)" />
        </g>
      )}
      {id === 'asian_elephant' && (
        <g fill={body} stroke="#2D3142" strokeWidth="2.5">
          <ellipse cx="20" cy="50" rx="12" ry="18" />
          <ellipse cx="80" cy="50" rx="12" ry="18" />
        </g>
      )}
      {(id === 'koala' || id === 'panda' || id === 'brown_bear' || id === 'polar_bear') && (
        <g fill={id === 'panda' ? '#2D3142' : body} stroke="#2D3142" strokeWidth="2.5">
          <circle cx="27" cy="30" r="11" />
          <circle cx="73" cy="30" r="11" />
        </g>
      )}
      {(id === 'tiger' || id === 'red_fox' || id === 'raccoon' || id === 'alpaca') && (
        <g fill={body} stroke="#2D3142" strokeWidth="2.5">
          <polygon points="24,38 30,16 44,30" />
          <polygon points="76,38 70,16 56,30" />
        </g>
      )}
      {id === 'hedgehog' && (
        <g fill={acc}>
          {[18, 28, 40, 50, 60, 72, 82].map((x, i) => (
            <polygon key={i} points={`${x},26 ${x - 6},42 ${x + 6},42`} />
          ))}
        </g>
      )}

      {/* 顔・からだベース */}
      <circle cx="50" cy="53" r="26" fill={body} stroke="#2D3142" strokeWidth="2.8" />

      {/* 模様 */}
      {id === 'panda' && (
        <>
          <ellipse cx="39" cy="50" rx="7" ry="5.5" fill="#2D3142" transform="rotate(-18 39 50)" />
          <ellipse cx="61" cy="50" rx="7" ry="5.5" fill="#2D3142" transform="rotate(18 61 50)" />
        </>
      )}
      {id === 'raccoon' && (
        <path d="M27,48 Q50,54 73,48 L71,56 Q50,60 29,56 Z" fill="#1E293B" />
      )}
      {(id === 'tiger' || id === 'zebra') && (
        <g stroke="#2D3142" strokeWidth="3" strokeLinecap="round">
          <line x1="45" y1="30" x2="45" y2="39" />
          <line x1="50" y1="28" x2="50" y2="41" />
          <line x1="55" y1="30" x2="55" y2="39" />
        </g>
      )}
      {id === 'giraffe' && (
        <g fill={acc} opacity="0.85">
          <circle cx="34" cy="40" r="3.5" /><circle cx="65" cy="42" r="4" /><circle cx="50" cy="34" r="3" />
        </g>
      )}
      {id === 'penguin' && <ellipse cx="50" cy="60" rx="18" ry="17" fill="#FFFFFF" />}
      {id === 'snow_monkey' && <ellipse cx="50" cy="55" rx="18" ry="15" fill="#FF8A80" />}

      {/* 目 */}
      <circle cx="40" cy="50" r="3.4" fill={id === 'panda' || id === 'raccoon' || id === 'gorilla' ? '#FFFFFF' : '#2D3142'} />
      <circle cx="60" cy="50" r="3.4" fill={id === 'panda' || id === 'raccoon' || id === 'gorilla' ? '#FFFFFF' : '#2D3142'} />
      {(id === 'panda' || id === 'raccoon') && (
        <>
          <circle cx="40" cy="50" r="1.5" fill="#111" />
          <circle cx="60" cy="50" r="1.5" fill="#111" />
        </>
      )}

      {/* くちばし・鼻 */}
      {id === 'toucan' ? (
        <path d="M50,52 Q78,50 82,64 Q64,66 50,61 Z" fill="#FF8F00" stroke="#2D3142" strokeWidth="2.2" />
      ) : id === 'bald_eagle' || id === 'penguin' || id === 'kiwi' ? (
        <polygon points={id === 'kiwi' ? '50,54 80,62 50,62' : '44,56 56,56 50,65'} fill="#FFB300" stroke="#2D3142" strokeWidth="2" />
      ) : id === 'asian_elephant' ? (
        <path d="M50,54 Q52,72 60,74 Q64,74 62,68" fill="none" stroke="#546E7A" strokeWidth="7" strokeLinecap="round" />
      ) : (
        <>
          <ellipse cx="50" cy="58" rx={id === 'koala' ? 6.5 : 4.5} ry={id === 'koala' ? 8 : 3.5} fill="#2D3142" />
          <path d="M44,64 Q50,69 56,64" fill="none" stroke="#2D3142" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/**
 * モンテッソーリ式 せかいの こっき（24かこく）＆ せかいの どうぶつ（24しゅ）カードステージ
 * - 対話式6大陸＋南極 SVG世界地図（タップで地域フィルタ）
 * - 3モード：①ずかん（めくるカード） / ②クイズ（実践75%） / ③ピヨたまに おしえて！（定着90%）
 * - せかいパスポート（スタンプ帳）でコレクション意欲と継続学習を促進
 */
export default function WorldCardsStage({ onGoHome, onRecordMastery }) {
  const [deck, setDeck] = useState('flags'); // 'flags' | 'animals' | 'passport'
  const [mode, setMode] = useState('explore'); // 'explore' | 'quiz' | 'teach'
  const [continentId, setContinentId] = useState('all');
  const [flippedId, setFlippedId] = useState(null);

  const [passport, setPassport] = useState(() => {
    try {
      const raw = localStorage.getItem(PASSPORT_KEY);
      return raw ? JSON.parse(raw) : { flags: [], animals: [] };
    } catch {
      return { flags: [], animals: [] };
    }
  });

  // Quiz & Teach state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizStatus, setQuizStatus] = useState('idle'); // 'idle' | 'correct' | 'wrong'
  const [selectedChoice, setSelectedChoice] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(PASSPORT_KEY, JSON.stringify(passport));
    } catch {
      // ignore
    }
  }, [passport]);

  useEffect(() => () => stopSpeaking(), []);

  const items = useMemo(() => {
    const src = deck === 'animals' ? worldData.animals : worldData.flags;
    if (continentId === 'all') return src;
    return src.filter((x) => x.continent === continentId);
  }, [deck, continentId]);

  const continentMap = useMemo(
    () => Object.fromEntries(worldData.continents.map((c) => [c.id, c])),
    []
  );

  const stampItem = (targetDeck, id) => {
    setPassport((prev) => {
      const list = prev[targetDeck] || [];
      if (list.includes(id)) return prev;
      onRecordMastery?.(`world_${targetDeck}_${id}`);
      return { ...prev, [targetDeck]: [...list, id] };
    });
  };

  // Quiz question builder
  const activePool = deck === 'animals' ? worldData.animals : worldData.flags;
  const currentTarget = activePool[quizIdx % activePool.length];
  const quizChoices = useMemo(() => {
    if (!currentTarget) return [];
    const others = activePool.filter((x) => x.id !== currentTarget.id);
    // Deterministic spread based on quizIdx so choices don't jitter during render
    const picked = [currentTarget];
    for (let k = 1; k <= 3; k += 1) {
      picked.push(others[(quizIdx * 5 + k * 7) % others.length]);
    }
    return picked.sort((a, b) => a.id.localeCompare(b.id));
  }, [activePool, currentTarget, quizIdx]);

  const handleCardFlip = (it) => {
    sfx.pop();
    const isNowOpen = flippedId !== it.id;
    setFlippedId(isNowOpen ? it.id : null);
    const contName = continentMap[it.continent]?.name || '';
    if (deck === 'flags') {
      stampItem('flags', it.id);
      speak(`${it.country}！${contName}の くにだよ！あいさつは「${it.greeting}」 ${it.fact}`);
    } else {
      stampItem('animals', it.id);
      speak(`${it.name}！${it.habitat} に すんでいるよ！${it.fact}`);
    }
  };

  const handleQuizAnswer = (choiceId) => {
    if (quizStatus === 'correct') return;
    setSelectedChoice(choiceId);
    const isRight = mode === 'teach'
      ? choiceId === currentTarget.continent
      : choiceId === currentTarget.id;

    if (isRight) {
      sfx.correct();
      setQuizStatus('correct');
      stampItem(deck === 'animals' ? 'animals' : 'flags', currentTarget.id);
      const cont = continentMap[currentTarget.continent]?.name || '';
      if (mode === 'teach') {
        speak(`なるほどー！${deck === 'animals' ? currentTarget.name : currentTarget.country} は「${cont}」なんだね！おしえてくれて ありがとう！`);
      } else {
        speak(`だいせいかい！${deck === 'animals' ? currentTarget.name : currentTarget.country} だよ！`);
      }
    } else {
      sfx.tryAgain();
      setQuizStatus('wrong');
      speak(mode === 'teach'
        ? 'あれれ？もういちど ちずの ばしょを みて ピヨたまに おしえてね！'
        : 'おしい！もういちど よーく みて えらんでみよう！');
    }
  };

  const nextQuiz = () => {
    sfx.tap();
    setQuizIdx((i) => (i + 1) % activePool.length);
    setQuizStatus('idle');
    setSelectedChoice(null);
  };

  const totalCollected = (passport.flags?.length || 0) + (passport.animals?.length || 0);

  return (
    <div className="stage-screen world-stage">
      <header className="stage-topbar">
        <button type="button" className="icon-pill-btn" onClick={() => { sfx.tap(); stopSpeaking(); onGoHome(); }}>
          <Icon5yo name="home" size={18} />
          <span>おうちへ</span>
        </button>

        <div className="flower-meter">
          <Icon5yo name="globe" size={20} />
          <span className="meter-title">せかいパスポート（{totalCollected} / 48）</span>
        </div>

        <span className="page-chip">p.2 カード学習</span>
      </header>

      {/* デッキ切替：こっき / どうぶつ / せかいパスポート */}
      <div className="subtab-bar" role="tablist">
        <button
          type="button"
          className={`subtab-pill ${deck === 'flags' ? 'active' : ''}`}
          onClick={() => { sfx.tap(); setDeck('flags'); setContinentId('all'); setQuizStatus('idle'); }}
        >
          こっき と くに（24）
        </button>
        <button
          type="button"
          className={`subtab-pill ${deck === 'animals' ? 'active' : ''}`}
          onClick={() => { sfx.tap(); setDeck('animals'); setContinentId('all'); setQuizStatus('idle'); }}
        >
          せかいの どうぶつ（24）
        </button>
        <button
          type="button"
          className={`subtab-pill ${deck === 'passport' ? 'active' : ''}`}
          onClick={() => { sfx.tap(); setDeck('passport'); }}
        >
          パスポート（{totalCollected}/48）
        </button>
      </div>

      {/* パスポート画面 */}
      {deck === 'passport' ? (
        <div className="world-passport-panel">
          <h2>わたしの せかい パスポート</h2>
          <p className="panel-lead">カードを めくったり、ピヨたまに おしえてあげると スタンプが どんどん たまるよ！</p>

          <h3>あつめた こっき（{passport.flags?.length || 0} / 24）</h3>
          <div className="passport-grid">
            {worldData.flags.map((f) => {
              const got = passport.flags?.includes(f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  className={`passport-tile ${got ? 'got' : 'locked'}`}
                  onClick={() => {
                    sfx.tap();
                    speak(got ? `${f.country}！${f.greeting}` : 'まだ はっけんしてないよ！ずかんで みてみよう！');
                  }}
                >
                  <FlagSVG flag={f} width={74} height={48} />
                  <span>{got ? f.country : '？？？'}</span>
                </button>
              );
            })}
          </div>

          <h3>あつめた どうぶつ（{passport.animals?.length || 0} / 24）</h3>
          <div className="passport-grid">
            {worldData.animals.map((a) => {
              const got = passport.animals?.includes(a.id);
              return (
                <button
                  key={a.id}
                  type="button"
                  className={`passport-tile ${got ? 'got' : 'locked'}`}
                  onClick={() => {
                    sfx.tap();
                    speak(got ? `${a.name}！${a.habitat}` : 'まだ はっけんしてないよ！');
                  }}
                >
                  <WorldAnimalSVG animal={a} size={52} />
                  <span>{got ? a.name : '？？？'}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          {/* 3つの学習モード（ラーニングピラミッド対応：図鑑 → クイズ75% → 教える90%） */}
          <div className="world-mode-bar">
            <button
              type="button"
              className={`world-mode-btn ${mode === 'explore' ? 'active' : ''}`}
              onClick={() => { sfx.tap(); setMode('explore'); }}
            >
              ① ずかん（めくる）
            </button>
            <button
              type="button"
              className={`world-mode-btn ${mode === 'quiz' ? 'active' : ''}`}
              onClick={() => { sfx.tap(); setMode('quiz'); setQuizStatus('idle'); setSelectedChoice(null); }}
            >
              ② クイズ
            </button>
            <button
              type="button"
              className={`world-mode-btn teach ${mode === 'teach' ? 'active' : ''}`}
              onClick={() => { sfx.tap(); setMode('teach'); setQuizStatus('idle'); setSelectedChoice(null); }}
            >
              ③ ピヨたまに おしえて！
            </button>
          </div>

          {/* モード①：モンテッソーリ式 対話世界地図＋めくるカード図鑑 */}
          {mode === 'explore' && (
            <div className="world-explore-wrap">
              {/* インタラクティブ世界地図 */}
              <div className="world-map-card">
                <svg viewBox="0 0 600 260" className="world-map-svg" aria-label="せかいちず">
                  <rect width="600" height="260" rx="22" fill="#DFF4FF" />
                  {/* 簡略化した温かみのある大陸シルエット */}
                  <g className="continent-shapes">
                    <path
                      d="M42,52 Q95,30 155,48 Q168,85 130,115 Q92,125 68,100 Z"
                      fill={continentId === 'north_america' ? '#EF5350' : '#FCA5A5'}
                      stroke="#FFF" strokeWidth="3"
                      onClick={() => { sfx.tap(); setContinentId('north_america'); speak('きたアメリカ！'); }}
                    />
                    <path
                      d="M128,132 Q165,126 192,158 Q185,205 152,226 Q130,210 124,168 Z"
                      fill={continentId === 'south_america' ? '#AB47BC' : '#D8B4FE'}
                      stroke="#FFF" strokeWidth="3"
                      onClick={() => { sfx.tap(); setContinentId('south_america'); speak('みなみアメリカ！'); }}
                    />
                    <path
                      d="M258,42 Q315,28 355,48 Q352,82 308,92 Q264,88 258,42 Z"
                      fill={continentId === 'europe' ? '#42A5F5' : '#93C5FD'}
                      stroke="#FFF" strokeWidth="3"
                      onClick={() => { sfx.tap(); setContinentId('europe'); speak('ヨーロッパ！'); }}
                    />
                    <path
                      d="M262,102 Q325,95 352,135 Q340,192 305,202 Q272,188 258,142 Z"
                      fill={continentId === 'africa' ? '#66BB6A' : '#86EFAC'}
                      stroke="#FFF" strokeWidth="3"
                      onClick={() => { sfx.tap(); setContinentId('africa'); speak('アフリカ！'); }}
                    />
                    <path
                      d="M358,46 Q465,30 520,76 Q518,125 450,136 Q388,132 356,96 Z"
                      fill={continentId === 'asia' ? '#FF9800' : '#FDBA74'}
                      stroke="#FFF" strokeWidth="3"
                      onClick={() => { sfx.tap(); setContinentId('asia'); speak('アジア！'); }}
                    />
                    <path
                      d="M448,158 Q505,152 536,184 Q528,214 480,214 Q444,202 448,158 Z"
                      fill={continentId === 'oceania' ? '#26A69A' : '#5EEAD4'}
                      stroke="#FFF" strokeWidth="3"
                      onClick={() => { sfx.tap(); setContinentId('oceania'); speak('オセアニア！'); }}
                    />
                    {deck === 'animals' && (
                      <path
                        d="M170,236 Q300,224 430,236 L445,255 L155,255 Z"
                        fill={continentId === 'antarctica' ? '#5C6BC0' : '#C7D2FE'}
                        stroke="#FFF" strokeWidth="3"
                        onClick={() => { sfx.tap(); setContinentId('antarctica'); speak('なんきょく！'); }}
                      />
                    )}
                  </g>
                  <g fontSize="13" fontWeight="900" fill="#1E293B" textAnchor="middle" pointerEvents="none">
                    <text x="108" y="84">きたアメリカ</text>
                    <text x="158" y="178">みなみアメリカ</text>
                    <text x="306" y="68">ヨーロッパ</text>
                    <text x="305" y="152">アフリカ</text>
                    <text x="440" y="92">アジア</text>
                    <text x="492" y="190">オセアニア</text>
                    {deck === 'animals' && <text x="300" y="249">なんきょく</text>}
                  </g>
                </svg>

                <div className="continent-pills">
                  <button
                    type="button"
                    className={`cont-pill ${continentId === 'all' ? 'active' : ''}`}
                    onClick={() => { sfx.tap(); setContinentId('all'); }}
                  >
                    ぜんぶ
                  </button>
                  {worldData.continents
                    .filter((c) => deck === 'animals' || c.id !== 'antarctica')
                    .map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        className={`cont-pill ${continentId === c.id ? 'active' : ''}`}
                        style={{ '--c-col': c.color }}
                        onClick={() => { sfx.tap(); setContinentId(c.id); speak(c.name); }}
                      >
                        {c.name}
                      </button>
                    ))}
                </div>
              </div>

              {/* カード一覧（タップでめくって音声解説＆スタンプ獲得！） */}
              <div className="world-cards-grid">
                {items.map((it) => {
                  const open = flippedId === it.id;
                  const cont = continentMap[it.continent];
                  const stamped = (passport[deck] || []).includes(it.id);
                  return (
                    <button
                      key={it.id}
                      type="button"
                      className={`world-flip-card ${open ? 'open' : ''} ${stamped ? 'stamped' : ''}`}
                      style={{ '--c-col': cont?.color || '#3AA7E8', '--c-bg': cont?.bg || '#EFF6FF' }}
                      onClick={() => handleCardFlip(it)}
                    >
                      <span className="wc-cont-tag">{cont?.name}</span>
                      {stamped && <span className="wc-stamp">★</span>}
                      {!open ? (
                        <div className="wc-front">
                          {deck === 'flags' ? (
                            <FlagSVG flag={it} width={118} height={78} />
                          ) : (
                            <WorldAnimalSVG animal={it} size={82} />
                          )}
                          <strong className="wc-name">{deck === 'flags' ? it.country : it.name}</strong>
                          <span className="wc-tap-cue">タッチで めくる！</span>
                        </div>
                      ) : (
                        <div className="wc-back">
                          <strong>{deck === 'flags' ? it.country : it.name}</strong>
                          <span className="wc-sub-pill">
                            {deck === 'flags' ? `あいさつ：${it.greeting}` : it.habitat}
                          </span>
                          <p className="wc-fact">{it.fact}</p>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* モード②：クイズ（実践75%）＆ モード③：ピヨたまに おしえて！（定着90%） */}
          {(mode === 'quiz' || mode === 'teach') && currentTarget && (
            <div className="world-quiz-panel">
              <div className="world-quiz-prompt">
                <Mascot
                  mood={quizStatus === 'correct' ? 'happy' : quizStatus === 'wrong' ? 'thinking' : 'talking'}
                  size={86}
                />
                <div className="world-quiz-bubble">
                  {mode === 'quiz' ? (
                    <>
                      <span className="quiz-tag">せかいクイズ（{quizIdx + 1} / {activePool.length}）</span>
                      <p>
                        {deck === 'flags'
                          ? `「${currentTarget.country}」の こっきは どれかな？`
                          : `「${currentTarget.name}」は どれかな？（ヒント：${currentTarget.habitat}）`}
                      </p>
                      <button
                        type="button"
                        className="voice-btn"
                        onClick={() =>
                          speak(
                            deck === 'flags'
                              ? `${currentTarget.country} の こっきは どれかな？ヒント。${currentTarget.fact}`
                              : `${currentTarget.name} は どれかな？${currentTarget.habitat} に すんでいるよ！`
                          )
                        }
                      >
                        <Icon5yo name="sound_on" size={16} />
                        <span>ヒントを きく</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="quiz-tag teach">ピヨたまに おしえて！（せんせいモード）</span>
                      <p>
                        ピヨたま「あれれ？ <strong>{deck === 'flags' ? currentTarget.country : currentTarget.name}</strong> って、{currentTarget.teachTrap} ほんとうは <strong>どの ちいき</strong> にあるのか ピヨたまに おしえて！」
                      </p>
                      <div className="teach-target-preview">
                        {deck === 'flags' ? (
                          <FlagSVG flag={currentTarget} width={114} height={74} />
                        ) : (
                          <WorldAnimalSVG animal={currentTarget} size={82} />
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>

              {mode === 'quiz' ? (
                <div className="choices-grid cols-2">
                  {quizChoices.map((c) => {
                    const isPicked = selectedChoice === c.id;
                    const cls = isPicked ? (c.id === currentTarget.id ? 'is-correct' : 'is-wrong') : '';
                    return (
                      <button
                        key={c.id}
                        type="button"
                        className={`choice-card ${cls}`}
                        onClick={() => handleQuizAnswer(c.id)}
                      >
                        {deck === 'flags' ? (
                          <FlagSVG flag={c} width={120} height={78} />
                        ) : (
                          <WorldAnimalSVG animal={c} size={84} />
                        )}
                        {quizStatus === 'correct' && c.id === currentTarget.id && (
                          <span className="choice-caption">{deck === 'flags' ? c.country : c.name}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="teach-continents-grid">
                  {worldData.continents
                    .filter((c) => deck === 'animals' || c.id !== 'antarctica')
                    .map((c) => {
                      const isPicked = selectedChoice === c.id;
                      const cls = isPicked ? (c.id === currentTarget.continent ? 'is-correct' : 'is-wrong') : '';
                      return (
                        <button
                          key={c.id}
                          type="button"
                          className={`choice-card teach-cont-btn ${cls}`}
                          style={{ borderColor: isPicked ? undefined : c.color, background: isPicked ? undefined : c.bg }}
                          onClick={() => handleQuizAnswer(c.id)}
                        >
                          <strong>{c.name}</strong>
                        </button>
                      );
                    })}
                </div>
              )}

              {quizStatus === 'correct' && (
                <div className="world-quiz-next">
                  <p className="world-fact-reveal">💡 {currentTarget.fact}</p>
                  <button type="button" className="btn-giant-start compact" onClick={nextQuiz}>
                    <span>つぎの カードへ！</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
