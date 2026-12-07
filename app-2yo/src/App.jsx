import React, { useEffect, useState } from 'react';
import curriculum from './data/curriculum-2yo.json';
import Mascot2yo from './components/Mascot2yo';
import Icon2yo from './components/Icons2yo';
import PhraseText from './components/PhraseText';
import RollingStage from './components/RollingStage';
import WordPlayStage from './components/WordPlayStage';
import CountingStage from './components/CountingStage';
import TraceStage from './components/TraceStage';
import VehicleStage from './components/VehicleStage';
import ChopsticksStage from './components/ChopsticksStage';
import ParentReflection from './components/ParentReflection';
import {
  loadProgress2yo,
  recordDiscovery,
  recordSessionComplete,
  resetProgress2yo,
  restoreDemoProgress2yo,
} from './utils/storage2yo';
import { speak, stopSpeaking, sfx, isMuted, setMuted } from './utils/speech2yo';

const HOME_GREETINGS = [
  {
    display: 'こんにちは！いっしょに あそぼうね！',
    speech: 'こんにちわ！ピヨたまと一緒に楽しくあそぼうねー！',
  },
  {
    display: 'えへへ、くすぐったいよ！タッチ じょうずだね！',
    speech: 'えへへ、くすぐったいよー！タッチじょうずだねー！',
  },
  {
    display: 'きょうは どの あそびを しようかな？',
    speech: 'きょうは、どのあそびをしようかな？すきな絵を触ってね！',
  },
  {
    display: 'スイカや ボールが ころころ うごくよ！',
    speech: '丸いスイカやボールを触ると、ころころ転がるよ！',
  },
];

const NEXT_ACTIVITY_ORDER = [
  'shape_roll',
  'hiragana_ha_ma',
  'counting_words',
  'trace_4_5',
  'vehicle_cards',
  'chopsticks_life',
];

export default function App() {
  const [screen, setScreen] = useState('home'); // 'home' | 'play' | 'celebrate' | 'parent'
  const [activeActivityId, setActiveActivityId] = useState('shape_roll');
  const [rollingStartMode, setRollingStartMode] = useState('everyday');
  const [progress, setProgress] = useState(() => loadProgress2yo());
  const [mutedUi, setMutedUi] = useState(() => isMuted());

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen, activeActivityId]);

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

  const handleMascotTap = () => {
    sfx.boing();
    const nextIdx = (greetingIdx + 1) % HOME_GREETINGS.length;
    setGreetingIdx(nextIdx);
    const g = HOME_GREETINGS[nextIdx];
    setHomeSpeech(g.display);
    setHomeMood('happy');
    speak(g.display, g.speech, {
      onStart: () => setHomeSpeaking(true),
      onEnd: () => {
        setHomeSpeaking(false);
        setHomeMood('idle');
      },
    });
  };

  const toggleMute = () => {
    const next = !mutedUi;
    setMuted(next);
    setMutedUi(next);
    if (!next) sfx.tap();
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
    NEXT_ACTIVITY_ORDER[(NEXT_ACTIVITY_ORDER.indexOf(lastSession.activityId || 'shape_roll') + 1) % NEXT_ACTIVITY_ORDER.length];
  const nextRecommendedAct =
    curriculum.activities.find((a) => a.id === nextRecommendedId) || curriculum.activities[0];

  const todayRecommendedAct =
    curriculum.activities[dailyDone % curriculum.activities.length] || curriculum.activities[0];

  return (
    <div className="app2-viewport">
      {/* === 1. ホーム画面（統一絵本アイコン＆自然な文節改行） === */}
      {screen === 'home' && (
        <div className="home2-screen">
          <div className="meadow2-decor" aria-hidden="true">
            <div className="sun2-glow" />
            <div className="cloud2 c1" />
            <div className="cloud2 c2" />
            <div className="hill2-bg" />
            <div className="hill2-fg" />
          </div>

          <header className="home2-topbar">
            <div className="brand2-pill">
              <span className="brand2-icon">
                <Icon2yo name="sun" size={30} />
              </span>
              <div>
                <div className="brand2-name">TKあそびまなび 2さい</div>
                <div className="brand2-sub">TKチルドレンズファーム 後期（9月）</div>
              </div>
            </div>

            <div className="home2-top-right">
              <div className="flower2-counter" title="あつめた おはな">
                <Icon2yo name="flower" size={22} />
                <strong>{progress.totalFlowers}</strong>
              </div>
              <button
                type="button"
                className="icon2-circle-btn"
                onClick={toggleMute}
                aria-label={mutedUi ? 'おとを オンにする' : 'おとを オフにする'}
              >
                <Icon2yo name={mutedUi ? 'sound_off' : 'sound_on'} size={24} />
              </button>
              <button
                type="button"
                className="parent2-entry-btn"
                onClick={() => {
                  sfx.tap();
                  stopSpeaking();
                  setScreen('parent');
                }}
              >
                <Icon2yo name="lock" size={16} />
                <span>おうちのかた</span>
              </button>
            </div>
          </header>

          {/* ヒーロー：ピヨたま ＋ きょうのまなび（5〜10分目安） */}
          <main className="home2-hero">
            <div className="hero2-mascot-col">
              <Mascot2yo
                mood={homeMood}
                size={184}
                isSpeaking={homeSpeaking}
                speech={homeSpeech}
                onClick={handleMascotTap}
              />
              <span className="tap2-mascot-hint">
                <PhraseText text="ピヨたまに タッチしてみてね" />
              </span>
            </div>

            <section className="daily2-card" aria-label="きょうのまなび">
              <div className="daily2-head">
                <span className="daily2-badge">
                  <Icon2yo name="sun" size={16} />
                  <span>きょうの めやす（5〜10ぷん）</span>
                </span>
                <span className="daily2-streak">
                  <Icon2yo name="flower" size={16} />
                  <span>{progress.streakDays}にちめ</span>
                </span>
              </div>

              <h1 className="daily2-title">きょうの まなび</h1>

              <div className="daily2-flowers" aria-label={`きょうの たっせい ${dailyDone} / ${progress.todayTarget}`}>
                {Array.from({ length: progress.todayTarget }).map((_, i) => (
                  <div key={i} className={`daily2-slot ${i < dailyDone ? 'bloomed' : ''}`}>
                    <Icon2yo name={i < dailyDone ? 'flower' : 'sprout'} size={36} />
                    <span className="daily2-slot-text">{i < dailyDone ? 'できた！' : `${i + 1}`}</span>
                  </div>
                ))}
              </div>

              <p className="daily2-note">
                <PhraseText
                  text={
                    dailyComplete
                      ? 'きょうの おはなが まんかいだよ！'
                      : `あと ${progress.todayTarget - dailyDone}かい あそぶと おはな まんかい！`
                  }
                />
              </p>

              <button
                type="button"
                className="btn2-giant-start"
                onClick={() => openActivity(todayRecommendedAct.id)}
              >
                <Icon2yo name={todayRecommendedAct.icon} size={32} />
                <span className="btn2-start-label">
                  <PhraseText text={`${todayRecommendedAct.shortName}を はじめる！`} />
                </span>
              </button>
            </section>
          </main>

          {/* 9月テキスト 全6単元（すべてプレイ可能・統一SVGアイコン） */}
          <section className="home2-section" aria-label="9月テキスト ぜんぶの あそび">
            <div className="section2-heading">
              <Icon2yo name="book" size={20} />
              <span>9月テキストの あそび（ぜんぶ 6つ）</span>
            </div>
            <div className="units2-grid">
              {curriculum.activities.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  className="unit2-card"
                  style={{
                    '--u-color': act.color,
                    '--u-dark': act.colorDark,
                    '--u-soft': act.bgSoft,
                  }}
                  onClick={() => openActivity(act.id)}
                >
                  <div className="unit2-icon-wrap">
                    <Icon2yo name={act.icon} size={46} />
                  </div>
                  <div className="unit2-text">
                    <span className="unit2-pages">{act.pages}</span>
                    <strong className="unit2-title">{act.shortName}</strong>
                    <span className="unit2-desc">
                      <PhraseText text={act.childDesc} />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* === 2. 各あそび体験ステージ（全6単元すべて稼働！） === */}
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

      {screen === 'play' && activeActivityId === 'chopsticks_life' && (
        <ChopsticksStage
          onRecordDiscovery={handleRecordDiscovery}
          onCompleteSession={handleCompleteSession}
          onGoHome={() => setScreen('home')}
        />
      )}

      {/* === 3. おしまい・はなまる お祝い画面 === */}
      {screen === 'celebrate' && (
        <div className="celebrate2-screen">
          <div className="bubbles2-bg" aria-hidden="true">
            <span className="bub b1"><Icon2yo name="flower" size={44} /></span>
            <span className="bub b2"><Icon2yo name="sparkle" size={38} /></span>
            <span className="bub b3"><Icon2yo name="flower" size={42} /></span>
            <span className="bub b4"><Icon2yo name="sparkle" size={36} /></span>
          </div>

          <div className="celebrate2-card">
            <Mascot2yo
              mood="celebrate"
              size={168}
              speech="やったー！たくさん あそんだね！"
              onClick={() => {
                sfx.boing();
                speak('すごいねー！はなまる どうぞ！', 'すごいねー！はなまるをどうぞ！');
              }}
            />

            <div className="hanamaru2-stamp">
              <Icon2yo name="hanamaru" size={34} />
              <span>はなまる！</span>
            </div>

            <h1 className="celebrate2-title">
              <PhraseText text={`${lastSession.modeLabel} できたよ！`} />
            </h1>

            <div className="sticker2-tray" aria-label="あつめた おはな">
              {Array.from({ length: Math.min(Math.max(progress.totalFlowers, 1), 6) }).map((_, idx) => (
                <span key={idx} className="sticker2-bubble">
                  <Icon2yo name={idx % 2 === 0 ? 'flower' : 'sparkle'} size={30} />
                </span>
              ))}
            </div>

            <div className="celebrate2-actions">
              <button
                type="button"
                className="btn2-giant-start"
                onClick={() => openActivity(nextRecommendedAct.id)}
              >
                <Icon2yo name={nextRecommendedAct.icon} size={30} />
                <span className="btn2-start-label">
                  <PhraseText text={`つぎは「${nextRecommendedAct.shortName}」で あそぶ`} />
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
                <Icon2yo name="home" size={24} />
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
          onResetProgress={() => setProgress(resetProgress2yo())}
          onRestoreDemo={() => setProgress(restoreDemoProgress2yo())}
        />
      )}
    </div>
  );
}
