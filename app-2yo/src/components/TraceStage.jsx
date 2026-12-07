import React, { useEffect, useRef, useState } from 'react';
import Mascot2yo from './Mascot2yo';
import Icon2yo from './Icons2yo';
import { speak, stopSpeaking, sfx, isMuted, setMuted } from '../utils/speech2yo';

/**
 * 4 と 5 を ゆびで なぞろう（テキスト p.21〜p.26 準拠）
 * - 最初に「おてほんアニメ」を最後まで自動再生し、書き順と完成イメージを2歳児に視覚的に見せる
 *   （おてほん再生中は画面タッチでは中断せず、必ず最後まで見せてからなぞりモードへ移行）
 * - テキストの書き順（4：斜め横→縦、5：縦丸み→上横）に沿った太いガイド道
 * - 書き順どおりに先頭から最後の点までしっかりなぞると1画クリア
 */
const TRACE_NUMS = {
  '4': {
    label: '4',
    speechDemo: 'すうじの、よん！まずは おてほんを みててね！いち、に、って かくよ！',
    speechIntro: 'こんどは きみの ばんだよ！いちの道から、指でなぞってみよう！',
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
    speechDemo: 'すうじの、ご！まずは おてほんを みててね！いち、に、って かくよ！',
    speechIntro: 'こんどは きみの ばんだよ！いちの道から、くるーんと指でなぞってみよう！',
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

function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export default function TraceStage({ onRecordDiscovery, onCompleteSession, onGoHome }) {
  const [numKey, setNumKey] = useState('4'); // '4' | '5'
  const [strokeIdx, setStrokeIdx] = useState(0);
  const [hitPoints, setHitPoints] = useState([]);
  const [completedStrokes, setCompletedStrokes] = useState([]);
  const [trail, setTrail] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [mutedUi, setMutedUi] = useState(() => isMuted());

  // おてほんアニメ状態（再生中は画面タッチを無視して最後まで見せきる）
  const [isDemo, setIsDemo] = useState(true);
  const [demoRunId, setDemoRunId] = useState(0);
  const [demoState, setDemoState] = useState({
    progress: [0, 0],
    fingerX: 178,
    fingerY: 44,
    fingerLifted: false,
    showFinger: true,
    showSparkle: false,
    activeStroke: 0,
  });

  const [mascotMood, setMascotMood] = useState('idle');
  const [mascotSpeech, setMascotSpeech] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const svgRef = useRef(null);
  const strokePathRefs = useRef([]);
  const hitPointsRef = useRef([]);
  const strokeLockRef = useRef(false);
  const finishTimerRef = useRef(null);
  const demoRafRef = useRef(null);

  const cfg = TRACE_NUMS[numKey];
  const currentStroke = cfg.strokes[strokeIdx];
  const isAllDone = completedStrokes.length >= cfg.strokes.length;

  const clearFinishTimer = () => {
    if (finishTimerRef.current) {
      clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }
  };

  const cancelDemoAnim = () => {
    if (demoRafRef.current) {
      cancelAnimationFrame(demoRafRef.current);
      demoRafRef.current = null;
    }
  };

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

  const clearTraceProgress = () => {
    clearFinishTimer();
    strokeLockRef.current = false;
    hitPointsRef.current = [];
    setStrokeIdx(0);
    setHitPoints([]);
    setCompletedStrokes([]);
    setTrail([]);
    setIsDrawing(false);
  };

  const startDemo = (targetNum = numKey) => {
    cancelDemoAnim();
    clearTraceProgress();
    const c = TRACE_NUMS[targetNum];
    const [sx, sy] = c.strokes[0].checkpoints[0];
    setDemoState({
      progress: c.strokes.map(() => 0),
      fingerX: sx,
      fingerY: sy,
      fingerLifted: false,
      showFinger: true,
      showSparkle: false,
      activeStroke: 0,
    });
    setIsDemo(true);
    setDemoRunId((id) => id + 1);
    say(`おてほんを みててね！`, c.speechDemo, 'talking', 'idle');
  };

  const resetTraceOnly = (targetNum = numKey) => {
    if (isDemo) return;
    clearTraceProgress();
    const c = TRACE_NUMS[targetNum];
    say(`「${c.label}」を ゆびで なぞろう！`, c.speechIntro, 'talking', 'idle');
  };

  // 数字を切り替えたら最初におてほんを自動再生
  useEffect(() => {
    startDemo(numKey);
    return () => {
      cancelDemoAnim();
      clearFinishTimer();
      stopSpeaking();
    };
  }, [numKey]);

  // おてほんアニメーション（SVG実パスに沿って1画目→移動→2画目→完成キラキラ）
  useEffect(() => {
    if (!isDemo) return undefined;

    const c = TRACE_NUMS[numKey];
    const p0 = strokePathRefs.current[0];
    const p1 = strokePathRefs.current[1];
    if (!p0 || !p1) return undefined;

    const len0 = p0.getTotalLength();
    const len1 = p1.getTotalLength();
    const end0 = p0.getPointAtLength(len0);
    const start1 = p1.getPointAtLength(0);

    // 2歳児が目でしっかり追えるゆったりテンポ（合計 3.7秒）
    const T_HOLD_START = 380;
    const T_STROKE_1 = 1350;
    const T_HOP = 440;
    const T_STROKE_2 = 880;
    const T_HOLD_DONE = 680;

    const t1End = T_HOLD_START + T_STROKE_1;
    const tHopEnd = t1End + T_HOP;
    const t2End = tHopEnd + T_STROKE_2;
    const tTotal = t2End + T_HOLD_DONE;

    let startTs = null;
    let sparkChimed = false;

    const step = (ts) => {
      if (startTs === null) startTs = ts;
      const elapsed = ts - startTs;

      if (elapsed < T_HOLD_START) {
        const pt = p0.getPointAtLength(0);
        setDemoState({
          progress: [0, 0],
          fingerX: pt.x,
          fingerY: pt.y,
          fingerLifted: false,
          showFinger: true,
          showSparkle: false,
          activeStroke: 0,
        });
      } else if (elapsed < t1End) {
        const raw = (elapsed - T_HOLD_START) / T_STROKE_1;
        const p = easeInOutQuad(Math.min(1, Math.max(0, raw)));
        const pt = p0.getPointAtLength(p * len0);
        setDemoState({
          progress: [p, 0],
          fingerX: pt.x,
          fingerY: pt.y,
          fingerLifted: false,
          showFinger: true,
          showSparkle: false,
          activeStroke: 0,
        });
      } else if (elapsed < tHopEnd) {
        const raw = (elapsed - t1End) / T_HOP;
        const p = easeInOutQuad(Math.min(1, Math.max(0, raw)));
        const fx = end0.x + (start1.x - end0.x) * p;
        const fy = end0.y + (start1.y - end0.y) * p - Math.sin(p * Math.PI) * 22;
        setDemoState({
          progress: [1, 0],
          fingerX: fx,
          fingerY: fy,
          fingerLifted: true,
          showFinger: true,
          showSparkle: false,
          activeStroke: 1,
        });
      } else if (elapsed < t2End) {
        const raw = (elapsed - tHopEnd) / T_STROKE_2;
        const p = easeInOutQuad(Math.min(1, Math.max(0, raw)));
        const pt = p1.getPointAtLength(p * len1);
        setDemoState({
          progress: [1, p],
          fingerX: pt.x,
          fingerY: pt.y,
          fingerLifted: false,
          showFinger: true,
          showSparkle: false,
          activeStroke: 1,
        });
      } else if (elapsed < tTotal) {
        if (!sparkChimed) {
          sparkChimed = true;
          sfx.chime(5);
        }
        setDemoState((prev) => ({
          ...prev,
          progress: [1, 1],
          showFinger: false,
          showSparkle: true,
          activeStroke: 1,
        }));
      } else {
        demoRafRef.current = null;
        setIsDemo(false);
        say(`こんどは きみの ばん！「${c.label}」を なぞろう！`, c.speechIntro, 'happy', 'idle');
        return;
      }

      demoRafRef.current = requestAnimationFrame(step);
    };

    demoRafRef.current = requestAnimationFrame(step);
    return () => cancelDemoAnim();
  }, [isDemo, demoRunId, numKey]);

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
    if (!pt || isDemo || isAllDone || !currentStroke || strokeLockRef.current) return;
    const [x, y] = pt;
    setTrail((prev) => [...prev.slice(-110), pt]);

    const cps = currentStroke.checkpoints;
    const lastIdx = cps.length - 1;
    const nextHits = [...hitPointsRef.current];
    let changed = false;

    // 書き順どおりに先頭から順番に通過させる（最後の点にしっかり届くまで終わらない）
    while (nextHits.length < cps.length) {
      const targetIdx = nextHits.length;
      const isFinalPoint = targetIdx === lastIdx;
      const [cx, cy] = cps[targetIdx];
      const dist = Math.hypot(x - cx, y - cy);

      // 途中点は2歳児の指にやさしい28px、最後の点は早すぎ終了を防ぐため20px
      const hitRadius = isFinalPoint ? 20 : 28;

      if (dist <= hitRadius) {
        nextHits.push(targetIdx);
        changed = true;
        sfx.chime(nextHits.length);
        continue;
      }

      // 素早く指を動かしたときの1点飛び救済（ただし最後の点は飛び越し不可）
      if (!isFinalPoint && targetIdx + 1 < lastIdx) {
        const [nx, ny] = cps[targetIdx + 1];
        if (Math.hypot(x - nx, y - ny) <= 24) {
          nextHits.push(targetIdx, targetIdx + 1);
          changed = true;
          sfx.chime(nextHits.length);
          continue;
        }
      }
      break;
    }

    if (changed) {
      hitPointsRef.current = nextHits;
      setHitPoints(nextHits);

      // 最後の点まで全部なぞり終えたときだけ1画クリア！
      if (nextHits.length >= cps.length) {
        strokeLockRef.current = true;
        setIsDrawing(false);

        const finishedIdx = strokeIdx;
        const activeNum = numKey;
        const activeCfg = cfg;

        clearFinishTimer();
        finishTimerRef.current = setTimeout(() => {
          finishTimerRef.current = null;
          hitPointsRef.current = [];
          setCompletedStrokes((prev) => (prev.includes(finishedIdx) ? prev : [...prev, finishedIdx]));
          setHitPoints([]);
          setTrail([]);
          strokeLockRef.current = false;

          if (finishedIdx + 1 < activeCfg.strokes.length) {
            setStrokeIdx(finishedIdx + 1);
            sfx.praise();
            say('じょうず！つぎは「2」を なぞろう！', activeCfg.speechStroke2, 'happy', 'idle');
          } else {
            sfx.fanfare();
            onRecordDiscovery({
              itemId: `trace_${activeNum}`,
              label: `すうじ「${activeNum}」なぞり`,
              rolls: true,
              mode: 'trace',
              pageRef: activeNum === '4' ? 'p.21〜23' : 'p.24〜26',
            });
            say(`「${activeNum}」なぞれたね！すごーい！`, activeCfg.speechDone, 'happy', 'happy');
          }
        }, 180);
      }
    }
  };

  const handlePointerDown = (e) => {
    // おてほん再生中は触っても中断せず最後まで見せきる
    if (isDemo || isAllDone || strokeLockRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDrawing(true);
    setTrail([]);
    checkTouch(getSvgCoords(e));
  };

  const handlePointerMove = (e) => {
    if (isDemo || !isDrawing || isAllDone || strokeLockRef.current) return;
    checkTouch(getSvgCoords(e));
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
  };

  const nextCheckPt = !isDemo && !isAllDone && currentStroke && hitPoints.length < currentStroke.checkpoints.length
    ? currentStroke.checkpoints[hitPoints.length]
    : null;

  return (
    <div className="rolling-stage-screen single-screen-lock">
      <header className="stage2-topbar">
        <button
          type="button"
          className="icon2-circle-btn sm"
          onClick={() => { sfx.tap(); cancelDemoAnim(); stopSpeaking(); onGoHome(); }}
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
            if (isDemo) return;
            sfx.boing();
            say(`「${numKey}」を ゆびで なぞろう！`, cfg.speechIntro);
          }}
        />
      </section>

      <main className="stage2-oneview">
        <div className={`trace-board ${isDemo ? 'demo' : ''} ${isAllDone ? 'done' : ''}`}>
          {/* おてほん中バッジ / いつでも見直せる「おてほん」ボタン */}
          <div className="trace-board-bar">
            {isDemo ? (
              <div className="trace-demo-pill" role="status" aria-live="polite">
                <Icon2yo name="sparkle" size={18} />
                <span>おてほん みててね！</span>
              </div>
            ) : (
              <button
                type="button"
                className="trace-demo-replay-btn"
                onClick={() => { sfx.tap(); startDemo(numKey); }}
              >
                <Icon2yo name="sparkle" size={17} />
                <span>おてほんを みる</span>
              </button>
            )}
          </div>

          <svg
            ref={svgRef}
            viewBox="0 0 300 280"
            className={`trace-svg ${isDemo ? 'demo-locked' : ''}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <defs>
              <linearGradient id="trace-finger-skin" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFE4C8" />
                <stop offset="100%" stopColor="#F5BD94" />
              </linearGradient>
            </defs>

            {/* やわらかいマス目 */}
            <rect x="26" y="16" width="248" height="248" rx="28" fill="#FFFDF8" stroke="#FFE0BE" strokeWidth="4" />
            <line x1="150" y1="24" x2="150" y2="256" stroke="#F3E5D8" strokeWidth="2.5" strokeDasharray="8 8" />
            <line x1="34" y1="140" x2="266" y2="140" stroke="#F3E5D8" strokeWidth="2.5" strokeDasharray="8 8" />

            {/* 下地の太いおてほん道路（getTotalLength計測用 ref 付き） */}
            {cfg.strokes.map((st, idx) => (
              <g key={st.num}>
                <path
                  ref={(el) => { strokePathRefs.current[idx] = el; }}
                  d={st.pathD}
                  fill="none"
                  stroke={!isDemo && completedStrokes.includes(idx) ? '#FF9457' : '#EFE4DC'}
                  strokeWidth="36"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={st.pathD}
                  fill="none"
                  stroke={!isDemo && completedStrokes.includes(idx) ? '#FFD166' : '#C8B8AC'}
                  strokeWidth="5"
                  strokeDasharray="10 10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            ))}

            {/* おてほんアニメ：書き順どおりに伸びて完成するオレンジの線 */}
            {isDemo && cfg.strokes.map((st, idx) => {
              const prog = demoState.progress[idx] || 0;
              if (prog <= 0.001) return null;
              return (
                <g key={`demo-${st.num}`}>
                  <path
                    d={st.pathD}
                    pathLength="100"
                    fill="none"
                    stroke="#FF9457"
                    strokeWidth="36"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="100"
                    strokeDashoffset={100 - prog * 100}
                  />
                  <path
                    d={st.pathD}
                    pathLength="100"
                    fill="none"
                    stroke="#FFD166"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="100"
                    strokeDashoffset={100 - prog * 100}
                  />
                </g>
              );
            })}

            {/* おてほんアニメ：完成時のキラキラ演出 */}
            {isDemo && demoState.showSparkle && (
              <g className="trace-demo-sparkles">
                <path d="M58 58 L62 46 L66 58 L78 62 L66 66 L62 78 L58 66 L46 62 Z" fill="#FFD166" stroke="#FF9457" strokeWidth="2.5" />
                <path d="M236 66 L240 56 L244 66 L254 70 L244 74 L240 84 L236 74 L226 70 Z" fill="#FF758F" stroke="#FFFFFF" strokeWidth="2" />
                <path d="M230 226 L234 214 L238 226 L250 230 L238 234 L234 246 L230 234 L218 230 Z" fill="#FFD166" stroke="#FF9457" strokeWidth="2.5" />
              </g>
            )}

            {/* おてほんアニメ：パスに沿ってなぞるかわいい子どもの指アイコン */}
            {isDemo && demoState.showFinger && (
              <g
                transform={`translate(${demoState.fingerX}, ${demoState.fingerY}) scale(${demoState.fingerLifted ? 1.08 : 1})`}
                pointerEvents="none"
              >
                {/* 指先のふんわりタッチ光 */}
                {!demoState.fingerLifted && (
                  <circle cx="0" cy="0" r="18" fill="rgba(255, 117, 143, 0.32)" />
                )}
                {/* 画数バッジ（1 / 2） */}
                <circle cx="-18" cy="-14" r="12" fill="#FF758F" stroke="#FFFFFF" strokeWidth="2.8" />
                <text x="-18" y="-9.5" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900">
                  {demoState.activeStroke + 1}
                </text>
                {/* 人差し指を伸ばした子どもの手（指先がちょうど原点(0,0)に一致・下端も枠内に収まるコンパクト比率） */}
                <g transform="translate(0, 1) scale(0.62)">
                  <path
                    d="M-6 2 C-6 -4 6 -4 6 2 L8 24 C14 23 19 26 20 31 C24 31 28 35 28 41 L26 52 C25 60 17 65 8 65 L-4 65 C-14 65 -20 57 -20 47 L-20 34 C-20 27 -14 24 -8 26 L-6 2 Z"
                    fill="url(#trace-finger-skin)"
                    stroke="#4A3735"
                    strokeWidth="4.8"
                    strokeLinejoin="round"
                  />
                  {/* 指先のつめ */}
                  <ellipse cx="0" cy="3" rx="3.4" ry="2.6" fill="#FFF4EC" opacity="0.85" />
                  {/* まるい握り指の線 */}
                  <path d="M8 28 L8 38 M16 31 L16 40" stroke="#4A3735" strokeWidth="3.2" strokeLinecap="round" opacity="0.55" />
                </g>
              </g>
            )}

            {/* 子どもがなぞった虹の軌跡 */}
            {!isDemo && trail.length > 1 && (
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

            {/* 現在の画のゴール位置（ここまでなぞる目印） */}
            {!isDemo && !isAllDone && currentStroke && hitPoints.length < currentStroke.checkpoints.length - 1 && (() => {
              const [gx, gy] = currentStroke.checkpoints[currentStroke.checkpoints.length - 1];
              return (
                <circle
                  cx={gx}
                  cy={gy}
                  r="11"
                  fill="#FFF7FA"
                  stroke="#FF9BB0"
                  strokeWidth="3"
                  strokeDasharray="4 3"
                />
              );
            })()}

            {/* 通過したお花マーク */}
            {!isDemo && !isAllDone && currentStroke && hitPoints.map((idx) => {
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
          <button
            type="button"
            className="btn2-replay"
            disabled={isDemo}
            onClick={() => { sfx.tap(); resetTraceOnly(numKey); }}
          >
            <Icon2yo name="replay" size={20} />
            <span>もういっかい</span>
          </button>
          <button
            type="button"
            className={`btn2-giant-next ${isAllDone ? 'ready' : 'warming'}`}
            disabled={isDemo}
            onClick={() => {
              sfx.tap();
              cancelDemoAnim();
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
