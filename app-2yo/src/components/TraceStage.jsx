import React, { useEffect, useRef, useState } from 'react';
import Mascot2yo from './Mascot2yo';
import Icon2yo from './Icons2yo';
import PhraseText from './PhraseText';
import { speak, stopSpeaking, sfx, isMuted, setMuted } from '../utils/speech2yo';

/**
 * 4 と 5 を ゆびで なぞろう（テキスト p.21〜p.26 準拠）
 * - テキストの書き順（4：斜め横→縦、5：縦丸み→上横）に沿った太いガイド道
 * - 2歳児向け：厳しい採点や失敗はなし！道に沿って指でなぞると虹色ライン＆お花が咲きます
 */
const TRACE_NUMS = {
  '4': {
    label: '4',
    speechIntro: 'すうじの、よん！いちの道から、指でなぞってみよう！',
    speechStroke2: 'じょうずだねー！つぎは、にの縦の道をなぞってみよう！',
    speechDone: 'わぁーい！よん、きれいに なぞれたねー！すごいすごい！',
    strokes: [
      {
        num: 1,
        pathD: 'M 178 44 L 84 184 L 222 184',
        checkpoints: [
          [178, 44],
          [146, 92],
          [114, 140],
          [84, 184],
          [132, 184],
          [178, 184],
          [222, 184],
        ],
      },
      {
        num: 2,
        pathD: 'M 176 92 L 176 244',
        checkpoints: [
          [176, 92],
          [176, 142],
          [176, 192],
          [176, 244],
        ],
      },
    ],
  },
  '5': {
    label: '5',
    speechIntro: 'すうじの、ご！いちの道から、くるーんと指でなぞってみよう！',
    speechStroke2: 'じょうずだねー！つぎは、にの横のぼうをなぞってみよう！',
    speechDone: 'わぁーい！ご、とっても上手に なぞれたねー！やったー！',
    strokes: [
      {
        num: 1,
        pathD: 'M 112 56 L 106 132 C 138 108, 212 122, 212 178 C 212 228, 146 250, 100 220',
        checkpoints: [
          [112, 56],
          [108, 100],
          [114, 128],
          [166, 124],
          [208, 162],
          [198, 212],
          [148, 236],
          [100, 220],
        ],
      },
      {
        num: 2,
        pathD: 'M 112 56 L 208 56',
        checkpoints: [
          [112, 56],
          [144, 56],
          [176, 56],
          [208, 56],
        ],
      },
    ],
  },
};

export default function TraceStage({ onRecordDiscovery, onCompleteSession, onGoHome }) {
  const [numKey, setNumKey] = useState('4'); // '4' | '5'
  const [strokeIdx, setStrokeIdx] = useState(0);
  const [hitPoints, setHitPoints] = useState([]);
  const [completedStrokes, setCompletedStrokes] = useState([]);
  const [trail, setTrail] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [mutedUi, setMutedUi] = useState(() => isMuted());

  const [mascotMood, setMascotMood] = useState('idle');
  const [mascotSpeech, setMascotSpeech] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const svgRef = useRef(null);
  const cfg = TRACE_NUMS[numKey];
  const currentStroke = cfg.strokes[strokeIdx];
  const isAllDone = completedStrokes.length >= cfg.strokes.length;

  const say = (display, speechText, moodDuring = 'talking', moodAfter = 'idle') => {
    setMascotSpeech(display);
    setMascotMood(moodDuring);
    speak(display, speechText, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => {
        setIsSpeaking(false);
        setMascotMood(moodAfter);
      },
    });
  };

  const resetTrace = (targetNum = numKey) => {
    setStrokeIdx(0);
    setHitPoints([]);
    setCompletedStrokes([]);
    setTrail([]);
    setIsDrawing(false);
    const c = TRACE_NUMS[targetNum];
    say(`「${c.label}」を ゆびで なぞろう！`, c.speechIntro, 'talking', 'idle');
  };

  useEffect(() => {
    resetTrace(numKey);
    return () => stopSpeaking();
  }, [numKey]);

  const toggleMute = () => {
    const next = !mutedUi;
    setMuted(next);
    setMutedUi(next);
    if (!next) sfx.tap();
  };

  const getSvgCoords = (e) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 300;
    const y = ((e.clientY - rect.top) / rect.height) * 280;
    return [x, y];
  };

  const checkTouch = (pt) => {
    if (!pt || isAllDone || !currentStroke) return;
    const [x, y] = pt;
    setTrail((prev) => [...prev.slice(-90), pt]);

    const cps = currentStroke.checkpoints;
    const nextHits = [...hitPoints];
    let changed = false;

    cps.forEach(([cx, cy], idx) => {
      if (!nextHits.includes(idx)) {
        const dist = Math.hypot(x - cx, y - cy);
        // 2歳児の指でもおおらかに反応する広い当たり判定（46px）
        if (dist <= 46) {
          nextHits.push(idx);
          changed = true;
          sfx.chime(nextHits.length);
        }
      }
    });

    if (changed) {
      setHitPoints(nextHits);
      // 75%以上のポイントを通過したら1画クリア！
      if (nextHits.length >= Math.ceil(cps.length * 0.78)) {
        const nextCompleted = [...completedStrokes, strokeIdx];
        setCompletedStrokes(nextCompleted);
        setHitPoints([]);
        setTrail([]);
        setIsDrawing(false);

        if (strokeIdx + 1 < cfg.strokes.length) {
          setStrokeIdx(strokeIdx + 1);
          sfx.praise();
          say('じょうず！つぎは「2」を なぞろう！', cfg.speechStroke2, 'happy', 'idle');
        } else {
          sfx.fanfare();
          onRecordDiscovery({
            itemId: `trace_${numKey}`,
            label: `すうじ「${numKey}」なぞり`,
            rolls: true,
            mode: 'trace',
            pageRef: numKey === '4' ? 'p.21〜23' : 'p.24〜26',
          });
          say(`「${numKey}」なぞれたね！すごーい！`, cfg.speechDone, 'happy', 'happy');
        }
      }
    }
  };

  const handlePointerDown = (e) => {
    if (isAllDone) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDrawing(true);
    setTrail([]);
    checkTouch(getSvgCoords(e));
  };

  const handlePointerMove = (e) => {
    if (!isDrawing || isAllDone) return;
    checkTouch(getSvgCoords(e));
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
  };

  const nextCheckPt = !isAllDone && currentStroke
    ? currentStroke.checkpoints.find((_, idx) => !hitPoints.includes(idx)) || currentStroke.checkpoints[0]
    : null;

  return (
    <div className="rolling-stage-screen single-screen-lock">
      <header className="stage2-topbar">
        <button
          type="button"
          className="icon2-circle-btn sm"
          onClick={() => { sfx.tap(); stopSpeaking(); onGoHome(); }}
          aria-label="おうちへ もどる"
        >
          <Icon2yo name="home" size={24} />
        </button>

        <nav className="mode2-pills-inline two-cols" aria-label="すうじを えらぶ">
          <button
            type="button"
            className={`mode2-pill-btn ${numKey === '4' ? 'active' : ''}`}
            onClick={() => { sfx.tap(); setNumKey('4'); }}
          >
            すうじの 4
          </button>
          <button
            type="button"
            className={`mode2-pill-btn ${numKey === '5' ? 'active' : ''}`}
            onClick={() => { sfx.tap(); setNumKey('5'); }}
          >
            すうじの 5
          </button>
        </nav>

        <button
          type="button"
          className="icon2-circle-btn sm"
          onClick={toggleMute}
          aria-label={mutedUi ? 'おとを オンにする' : 'おとを オフにする'}
        >
          <Icon2yo name={mutedUi ? 'sound_off' : 'sound_on'} size={24} />
        </button>
      </header>

      <section className="stage2-mascot-strip">
        <Mascot2yo
          mood={mascotMood}
          size={62}
          compact
          isSpeaking={isSpeaking}
          speech={mascotSpeech}
          onClick={() => {
            sfx.boing();
            say(`「${numKey}」を ゆびで なぞろう！`, cfg.speechIntro);
          }}
        />
      </section>

      <main className="stage2-oneview">
        <div className={`trace-board ${isAllDone ? 'done' : ''}`}>
          <svg
            ref={svgRef}
            viewBox="0 0 300 280"
            className="trace-svg"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            {/* やわらかいマス目 */}
            <rect x="26" y="16" width="248" height="248" rx="28" fill="#FFFDF8" stroke="#FFE0BE" strokeWidth="4" />
            <line x1="150" y1="24" x2="150" y2="256" stroke="#F3E5D8" strokeWidth="2.5" strokeDasharray="8 8" />
            <line x1="34" y1="140" x2="266" y2="140" stroke="#F3E5D8" strokeWidth="2.5" strokeDasharray="8 8" />

            {/* 下地の太いおてほん道路 */}
            {cfg.strokes.map((st, idx) => (
              <g key={st.num}>
                <path
                  d={st.pathD}
                  fill="none"
                  stroke={completedStrokes.includes(idx) ? '#FF9457' : '#EFE4DC'}
                  strokeWidth="36"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={st.pathD}
                  fill="none"
                  stroke={completedStrokes.includes(idx) ? '#FFD166' : '#C8B8AC'}
                  strokeWidth="5"
                  strokeDasharray="10 10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            ))}

            {/* 子どもがなぞった虹の軌跡 */}
            {trail.length > 1 && (
              <polyline
                points={trail.map((p) => p.join(',')).join(' ')}
                fill="none"
                stroke="#FF758F"
                strokeWidth="22"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.72"
              />
            )}

            {/* 通過したお花マーク */}
            {!isAllDone && currentStroke && hitPoints.map((idx) => {
              const [cx, cy] = currentStroke.checkpoints[idx];
              return <circle key={idx} cx={cx} cy={cy} r="12" fill="#FFD166" stroke="#FF758F" strokeWidth="4" />;
            })}

            {/* 次になぞる場所をやさしく光らせるガイド玉 */}
            {nextCheckPt && (
              <g className="trace-guide-dot">
                <circle cx={nextCheckPt[0]} cy={nextCheckPt[1]} r="22" fill="rgba(255, 117, 143, 0.25)" />
                <circle cx={nextCheckPt[0]} cy={nextCheckPt[1]} r="14" fill="#FF758F" stroke="#FFFFFF" strokeWidth="3.5" />
                <text x={nextCheckPt[0]} y={nextCheckPt[1] + 5} textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900">
                  {currentStroke.num}
                </text>
              </g>
            )}
          </svg>
        </div>

        <div className="stage2-after-actions">
          <button type="button" className="btn2-replay" onClick={() => { sfx.tap(); resetTrace(numKey); }}>
            <Icon2yo name="replay" size={20} />
            <span>もういっかい</span>
          </button>
          <button
            type="button"
            className={`btn2-giant-next ${isAllDone ? 'ready' : 'warming'}`}
            onClick={() => {
              sfx.tap();
              stopSpeaking();
              if (numKey === '4') {
                setNumKey('5');
              } else {
                onCompleteSession({
                  activityId: 'trace_4_5',
                  modeLabel: '4と5の ゆびなぞり',
                  icon: 'trace_45',
                });
              }
            }}
          >
            <span>{numKey === '4' ? 'つぎは 5へ' : 'はなまるへ'}</span>
            <Icon2yo name="next" size={20} />
          </button>
        </div>
      </main>
    </div>
  );
}
