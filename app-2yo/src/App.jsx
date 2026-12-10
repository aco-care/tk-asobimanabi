import React, { useEffect, useRef, useState } from 'react';
import curriculum from './data/curriculum-2yo.json';
import Mascot2yo from './components/Mascot2yo';
import Icon2yo from './components/Icons2yo';
import PhraseText from './components/PhraseText';
import RollingStage from './components/RollingStage';
import WordPlayStage from './components/WordPlayStage';
import CountingStage from './components/CountingStage';
import TraceStage from './components/TraceStage';
import VehicleStage from './components/VehicleStage';
import ParentReflection from './components/ParentReflection';
import {
  loadProgress2yo,
  recordDiscovery,
  recordSessionComplete,
  saveP36Memo,
  resetProgress2yo,
  restoreDemoProgress2yo,
} from './utils/storage2yo';
import { speak, stopSpeaking, sfx, isMuted, setMuted } from './utils/speech2yo';

const HOME_GREETINGS = [
  {
    display: 'いっしょに あそぼう！',
    speech: 'こんにちわ！ピヨたまと一緒に楽しくあそぼうねー！',
  },
  {
    display: 'えへへ、タッチ じょうず！',
    speech: 'えへへ、くすぐったいよー！タッチじょうずだねー！',
  },
  {
    display: 'どの えを タッチする？',
    speech: 'きょうは、どのあそびをしようかな？すきな絵を触ってね！',
  },
  {
    display: 'スイカ ころころ うごくよ！',
    speech: '丸いスイカやボールを触ると、ころころ転がるよ！',
  },
];

const NEXT_ACTIVITY_ORDER = curriculum.activities.map((a) => a.id);

export default function App() {
  const [screen, setScreen] = useState('home'); // 'home' | 'play' | 'celebrate' | 'parent'
  const [activeActivityId, setActiveActivityId] = useState('shape_roll');
  const [rollingStartMode, setRollingStartMode] = useState('everyday');
  const [progress, setProgress] = useState(() => loadProgress2yo());
  const [mutedUi, setMutedUi] = useState(() => isMuted());

  // 保護者ボタン誤タップ防止（1.2秒ながおし）
  const [parentHolding, setParentHolding] = useState(false);
  const [parentHintToast, setParentHintToast] = useState(false);
  const holdTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const holdOpenedRef = useRef(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen, activeActivityId]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const [greetingIdx, setGreetingIdx] = useState(0);
  const [homeMood, setHomeMood] = useState('idle');
  const [homeSpeech, setHomeSpeech] = useState(HOME_GREETINGS[0].display);
  const [homeSpeaking, setHomeSpeaking] = useState(false);

  const [lastSession, setLastSession] = useState({
    activityId: 'shape_roll',
    modeLabel: 'ころころ かたち',
    icon: 'shape_roll',
  });

  const dailyDone = Math.min(progress.todayPlays, progress.todayTarget);
  const dailyComplete = progress.todayPlays >= progress.todayTarget;

  const sayHome = (display, speech, mood = 'happy') => {
    setHomeSpeech(display);
    setHomeMood(mood);
    speak(display, speech, {
      onStart: () => setHomeSpeaking(true),
      onEnd: () => {
        setHomeSpeaking(false);
        setHomeMood('idle');
      },
    });
  };

  const handleMascotTap = () => {
    sfx.boing();
    const nextIdx = (greetingIdx + 1) % HOME_GREETINGS.length;
    setGreetingIdx(nextIdx);
    const g = HOME_GREETINGS[nextIdx];
    sayHome(g.display, g.speech, 'happy');
  };

  const handleFlowerGoalTap = () => {
    sfx.chime(Math.max(1, dailyDone));
    if (dailyComplete) {
      sayHome('おはな まんかい！すごいね！', 'きょうのお花が満開だよ！たくさん遊んでえらいねー！', 'celebrate');
    } else {
      const left = progress.todayTarget - dailyDone;
      sayHome(`あと ${left}つで まんかいだよ！`, `あと${left}回あそぶと、お花が満開になるよ！あそぼうねー！`, 'happy');
    }
  };

  const toggleMute = () => {
    const next = !mutedUi;
    setMuted(next);
    setMutedUi(next);
    if (!next) sfx.tap();
  };

  // おうちのかたボタン：1.2秒ながおしでのみ開く（2歳児の誤タップ防止）
  const startParentHold = () => {
    holdOpenedRef.current = false;
    setParentHolding(true);
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    holdTimerRef.current = setTimeout(() => {
      holdTimerRef.current = null;
      holdOpenedRef.current = true;
      setParentHolding(false);
      sfx.tap();
      stopSpeaking();
      setScreen('parent');
    }, 1150);
  };

  const cancelParentHold = (showHint = false) => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setParentHolding(false);
    if (showHint && !holdOpenedRef.current) {
      setParentHintToast(true);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setParentHintToast(false), 2000);
    }
  };

  const openActivity = (activityId, rollMode = 'everyday') => {
    sfx.tap();
    stopSpeaking();
    setActiveActivityId(activityId);
    if (activityId === 'shape_roll') {
      setRollingStartMode(rollMode);
    }
    setScreen('play');
  };

  const handleRecordDiscovery = (payload) => {
    setProgress((prev) => recordDiscovery(prev, payload));
  };

  const handleCompleteSession = (sessionInfo) => {
    setLastSession(sessionInfo);
    setProgress((prev) =>
      recordSessionComplete(prev, {
        activityId: sessionInfo.activityId || 'shape_roll',
        modeLabel: sessionInfo.modeLabel,
        sticker: sessionInfo.icon || 'flower',
      })
    );
    setScreen('celebrate');
    sfx.fanfare();
    const msg = 'わぁーい！たくさん あそんだね！はなまるを どうぞ！';
    speak(msg, 'わぁーい！たくさん遊んだね！すごいねー！はなまるをどうぞ！');
  };

  const nextRecommendedId =
    NEXT_ACTIVITY_ORDER[
      (NEXT_ACTIVITY_ORDER.indexOf(lastSession.activityId || 'shape_roll') + 1) % NEXT_ACTIVITY_ORDER.length
    ];
  const nextRecommendedAct =
    curriculum.activities.find((a) => a.id === nextRecommendedId) || curriculum.activities[0];

  const todayRecommendedAct =
    curriculum.activities[dailyDone % curriculum.activities.length] || curriculum.activities[0];

  return (
    <div className="app2-viewport">
      {/* === 1. ホーム画面（2〜3歳児向け 1画面プレイマット・スマホ/タブレット/PC 3段階対応） === */}
      {screen === 'home' && (
        <div className="home2-screen home2-playmat">
          <div className="meadow2-decor" aria-hidden="true">
            <div className="sun2-glow" />
            <div className="cloud2 c1" />
            <div className="cloud2 c2" />
            <div className="hill2-bg" />
            <div className="hill2-fg" />
          </div>

          <div className="home2-inner">
            {/* 1行固定コンパクトバー（大人向け要素は控えめに右上へ集約） */}
            <header className="home2-topbar compact">
              <div className="brand2-group">
                <div className="brand2-mini">
                  <Icon2yo name="sun" size={22} />
                  <span>あそびまなび</span>
                </div>
                <span className="month2-pill">{curriculum.month || '9月'}</span>
              </div>

              <div className="home2-top-right compact">
                <button
                  type="button"
                  className="ghost2-sound-btn"
                  onClick={toggleMute}
                  aria-label={mutedUi ? 'おとを オンにする' : 'おとを オフにする'}
                >
                  <Icon2yo name={mutedUi ? 'sound_off' : 'sound_on'} size={18} />
                </button>
                <button
                  type="button"
                  className={`parent2-hold-btn ${parentHolding ? 'holding' : ''}`}
                  onPointerDown={startParentHold}
                  onPointerUp={() => cancelParentHold(true)}
                  onPointerLeave={() => cancelParentHold(false)}
                  onPointerCancel={() => cancelParentHold(false)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      sfx.tap();
                      stopSpeaking();
                      setScreen('parent');
                    }
                  }}
                  onContextMenu={(e) => e.preventDefault()}
                  title="1びょう ながおし で 保護者ノートをひらきます"
                  aria-label="おうちのかた（1びょう ながおしで ひらく）"
                >
                  <span className="hold2-fill" aria-hidden="true" />
                  <Icon2yo name="lock" size={13} />
                  <span>おうちのかた</span>
                </button>
              </div>
            </header>

            {parentHintToast && (
              <div className="parent2-hold-toast" role="status">
                おとなのひと：ボタンを 1びょう ながおし
              </div>
            )}

            <div className="home2-main-grid">
              <div className="home2-left-pane">
                {/* 横並びヒーロー帯：ピヨたま（左）＋ 吹き出し＆タップで喋る3つのおはな（右） */}
                <section className="home2-hero-band" aria-label="ピヨたまと きょうのおはな">
                  <div className="hero2-mascot-left">
                    <Mascot2yo
                      mood={homeMood}
                      size={104}
                      isSpeaking={homeSpeaking}
                      onClick={handleMascotTap}
                    />
                  </div>

                  <div className="hero2-right-col">
                    <button
                      type="button"
                      className="hero2-speech-pill"
                      onClick={handleMascotTap}
                    >
                      <Icon2yo name="sound_on" size={16} />
                      <span>{homeSpeech}</span>
                    </button>

                    <button
                      type="button"
                      className={`daily2-flower-bar ${dailyComplete ? 'complete' : ''}`}
                      onClick={handleFlowerGoalTap}
                      aria-label={`きょうのおはな ${dailyDone} / ${progress.todayTarget}`}
                    >
                      <div className="daily2-flower-icons">
                        {Array.from({ length: progress.todayTarget }).map((_, i) => (
                          <span key={i} className={`flower2-pip ${i < dailyDone ? 'bloomed' : ''}`}>
                            <Icon2yo name={i < dailyDone ? 'flower' : 'sprout'} size={28} />
                          </span>
                        ))}
                      </div>
                      <span className="daily2-goal-mini">5〜10ぷん</span>
                    </button>
                  </div>
                </section>

                {/* 脈動する超巨大「あそぶ！」ヒーローCTA（文字が読めなくても一目で分かる主役ボタン） */}
                <button
                  type="button"
                  className="btn2-hero-play"
                  onClick={() => openActivity(todayRecommendedAct.id)}
                >
                  <span className="hero-play-icon">
                    <Icon2yo name={todayRecommendedAct.icon} size={38} />
                  </span>
                  <span className="hero-play-text">
                    <strong>あそぶ！</strong>
                    <small>{todayRecommendedAct.shortName}</small>
                  </span>
                  <span className="hero-play-arrow" aria-hidden="true">
                    <Icon2yo name="next" size={24} />
                  </span>
                </button>
              </div>

              {/* 絵が主役のトイブロック（5単元完結＆将来6単元以上に増えても自動調整） */}
              <main
                className={`toys2-grid ${curriculum.activities.length > 5 ? 'many-units' : ''}`}
                aria-label="あそびを えらぶ"
              >
                {curriculum.activities.map((act, idx) => {
                  const isRec = act.id === todayRecommendedAct.id;
                  return (
                    <button
                      key={act.id}
                      type="button"
                      className={`toy2-card ${idx < 2 ? 'toy2-wide' : 'toy2-compact'} ${isRec ? 'recommended' : ''}`}
                      style={{
                        '--u-color': act.color,
                        '--u-dark': act.colorDark,
                        '--u-soft': act.bgSoft,
                      }}
                      onClick={() => openActivity(act.id)}
                    >
                      {isRec && (
                        <span className="toy2-rec-star" aria-hidden="true">
                          <Icon2yo name="sparkle" size={18} />
                        </span>
                      )}
                      <span className="toy2-art">
                        <Icon2yo name={act.icon} size={idx < 2 ? 58 : 50} />
                      </span>
                      <strong className="toy2-title">{act.shortName}</strong>
                    </button>
                  );
                })}
              </main>
            </div>
          </div>
        </div>
      )}

      {/* === 2. 各あそび体験ステージ（全5単元すべて稼働！） === */}
      {screen === 'play' && activeActivityId === 'shape_roll' && (
        <RollingStage
          initialMode={rollingStartMode}
          onRecordDiscovery={handleRecordDiscovery}
          onCompleteSession={(info) => handleCompleteSession({ ...info, activityId: 'shape_roll', icon: 'shape_roll' })}
          onGoHome={() => setScreen('home')}
        />
      )}

      {screen === 'play' && activeActivityId === 'hiragana_ha_ma' && (
        <WordPlayStage
          onRecordDiscovery={handleRecordDiscovery}
          onCompleteSession={handleCompleteSession}
          onGoHome={() => setScreen('home')}
        />
      )}

      {screen === 'play' && activeActivityId === 'counting_words' && (
        <CountingStage
          onRecordDiscovery={handleRecordDiscovery}
          onCompleteSession={handleCompleteSession}
          onGoHome={() => setScreen('home')}
        />
      )}

      {screen === 'play' && activeActivityId === 'trace_4_5' && (
        <TraceStage
          onRecordDiscovery={handleRecordDiscovery}
          onCompleteSession={handleCompleteSession}
          onGoHome={() => setScreen('home')}
        />
      )}

      {screen === 'play' && activeActivityId === 'vehicle_cards' && (
        <VehicleStage
          onRecordDiscovery={handleRecordDiscovery}
          onCompleteSession={handleCompleteSession}
          onGoHome={() => setScreen('home')}
        />
      )}

      {/* === 3. おしまい・はなまる お祝い画面 === */}
      {screen === 'celebrate' && (
        <div className="celebrate2-screen">
          <div className="celebrate2-card">
            <Mascot2yo
              mood="celebrate"
              size={132}
              speech="やったー！たくさん あそんだね！"
              onClick={() => {
                sfx.boing();
                speak('すごいねー！はなまる どうぞ！', 'すごいねー！はなまるをどうぞ！');
              }}
            />

            <div className="hanamaru2-stamp">
              <Icon2yo name="hanamaru" size={30} />
              <span>はなまる！</span>
            </div>

            <h1 className="celebrate2-title">
              <PhraseText text={`${lastSession.modeLabel} できたよ！`} />
            </h1>

            <div className="sticker2-tray" aria-label="あつめた おはな">
              {Array.from({ length: Math.min(Math.max(progress.totalFlowers, 1), 6) }).map((_, idx) => (
                <span key={idx} className="sticker2-bubble">
                  <Icon2yo name={idx % 2 === 0 ? 'flower' : 'sparkle'} size={26} />
                </span>
              ))}
            </div>

            <div className="celebrate2-actions">
              <button
                type="button"
                className="btn2-giant-start"
                onClick={() => openActivity(nextRecommendedAct.id)}
              >
                <Icon2yo name={nextRecommendedAct.icon} size={28} />
                <span className="btn2-start-label">
                  <PhraseText text={`つぎは ${nextRecommendedAct.shortName}で あそぶ`} />
                </span>
              </button>

              <button
                type="button"
                className="btn2-home-big"
                onClick={() => {
                  sfx.tap();
                  stopSpeaking();
                  setScreen('home');
                }}
              >
                <Icon2yo name="home" size={22} />
                <span>おうちに もどる</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === 4. 保護者向け ふりかえり画面 === */}
      {screen === 'parent' && (
        <ParentReflection
          progress={progress}
          onClose={() => setScreen('home')}
          onSaveP36Memo={(memo) => setProgress((prev) => saveP36Memo(prev, memo))}
          onResetProgress={() => setProgress(resetProgress2yo())}
          onRestoreDemo={() => setProgress(restoreDemoProgress2yo())}
        />
      )}
    </div>
  );
}
