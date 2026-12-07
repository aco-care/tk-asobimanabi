import React, { useEffect, useState } from 'react';
import curriculum from './data/curriculum-2yo.json';
import Mascot2yo from './components/Mascot2yo';
import PhraseText from './components/PhraseText';
import RollingStage from './components/RollingStage';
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
    display: 'こんにちは！ピヨたま と いっしょに ころころ あそぼうね！',
    speech: 'こんにちわ！ピヨたまと いっしょに ころころ あそぼうねー！',
  },
  {
    display: 'えへへ、くすぐったいよ〜！タッチ じょうずだねー！',
    speech: 'えへへ、くすぐったいよー！タッチ じょうずだねー！',
  },
  {
    display: 'まるい スイカ や ボール を さわると、ころころ ころがるよ！',
    speech: 'まるい スイカや ボールお さわると、ころころ ころがるよ！',
  },
  {
    display: 'きょうも げんき いっぱいだね！どの あそびを しようかな？',
    speech: 'きょうも げんき いっぱいだね！どの あそびお しようかな？',
  },
];

export default function App() {
  const [screen, setScreen] = useState('home'); // 'home' | 'play' | 'celebrate' | 'parent'
  const [progress, setProgress] = useState(() => loadProgress2yo());
  const [mutedUi, setMutedUi] = useState(() => isMuted());

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  const [greetingIdx, setGreetingIdx] = useState(0);
  const [homeMood, setHomeMood] = useState('idle');
  const [homeSpeech, setHomeSpeech] = useState(HOME_GREETINGS[0].display);
  const [homeSpeaking, setHomeSpeaking] = useState(false);

  const [playMode, setPlayMode] = useState('everyday'); // 'everyday' | 'shapes' | 'playground'
  const [lastSession, setLastSession] = useState({
    mode: 'everyday',
    modeLabel: '🍉 みぢかな もの',
    sticker: '🍉',
    roundsCount: 6,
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

  const startRolling = (mode = 'everyday') => {
    sfx.tap();
    stopSpeaking();
    setPlayMode(mode);
    setScreen('play');
  };

  const handleComingSoonTap = (act) => {
    sfx.plop();
    const disp = `「${act.shortName}」は つぎに できるよ！まずは ころころ かたちあそび で あそぼうね！`;
    const sp = `${act.shortName}わ、つぎに あそべるように なるよ！まずは ころころ かたちあそびで あそぼうねー！`;
    setHomeSpeech(disp);
    setHomeMood('curious');
    speak(disp, sp, {
      onStart: () => setHomeSpeaking(true),
      onEnd: () => {
        setHomeSpeaking(false);
        setHomeMood('idle');
      },
    });
  };

  const handleRecordDiscovery = (payload) => {
    setProgress((prev) => recordDiscovery(prev, payload));
  };

  const handleCompleteSession = (sessionInfo) => {
    setLastSession(sessionInfo);
    setProgress((prev) =>
      recordSessionComplete(prev, {
        modeLabel: sessionInfo.modeLabel,
        sticker: sessionInfo.sticker,
      })
    );
    setScreen('celebrate');
    sfx.fanfare();
    const msg = 'わぁーい！たくさん ころころ あそんだね！すごいねー！はなまるを どうぞ！';
    speak(msg, 'わぁーい！たくさん ころころ あそんだね！すごいねー！はなまるお どうぞ！');
  };

  const comingSoonActivities = curriculum.activities.filter((a) => a.status !== 'ready');

  return (
    <div className="app2-viewport">
      {/* === 1. ホーム画面（2歳児向け・大きなタップ・キャラクター主役） === */}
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
              <span className="brand2-icon">🐣</span>
              <div>
                <div className="brand2-name">TKあそびまなび 2さい</div>
                <div className="brand2-sub">TKチルドレンズファーム 後期（9月）</div>
              </div>
            </div>

            <div className="home2-top-right">
              <div className="flower2-counter" title="あつめた おはな">
                <span>🌸</span>
                <strong>{progress.totalFlowers}</strong>
              </div>
              <button
                type="button"
                className="icon2-circle-btn"
                onClick={toggleMute}
                aria-label={mutedUi ? 'おとを オンにする' : 'おとを オフにする'}
              >
                {mutedUi ? '🔇' : '🔊'}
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
                🔒 おうちのかた
              </button>
            </div>
          </header>

          {/* ヒーロー：ピヨたま ＋ きょうのまなび（5〜10分目安） */}
          <main className="home2-hero">
            <div className="hero2-mascot-col">
              <Mascot2yo
                mood={homeMood}
                size={196}
                isSpeaking={homeSpeaking}
                speech={homeSpeech}
                onClick={handleMascotTap}
              />
              <span className="tap2-mascot-hint">
                👆 ピヨたまに ぽんっと タッチ！
              </span>
            </div>

            <section className="daily2-card" aria-label="きょうのまなび">
              <div className="daily2-head">
                <span className="daily2-badge">☀️ きょうの めやす（5〜10ぷん）</span>
                <span className="daily2-streak">🌸 {progress.streakDays}にちめ</span>
              </div>

              <h1 className="daily2-title">きょうの まなび</h1>

              <div className="daily2-flowers" aria-label={`きょうの たっせい ${dailyDone} / ${progress.todayTarget}`}>
                {Array.from({ length: progress.todayTarget }).map((_, i) => (
                  <div key={i} className={`daily2-slot ${i < dailyDone ? 'bloomed' : ''}`}>
                    <span className="daily2-slot-icon">{i < dailyDone ? '🌸' : '🌱'}</span>
                    <span className="daily2-slot-text">{i < dailyDone ? 'できた！' : `${i + 1}`}</span>
                  </div>
                ))}
              </div>

              <p className="daily2-note">
                <PhraseText
                  text={
                    dailyComplete
                      ? 'きょうの おはな まんかい！すきな あそびで もっと あそべるよ！'
                      : `あと ${progress.todayTarget - dailyDone}かい あそぶと おはな まんかい！`
                  }
                />
              </p>

              <button
                type="button"
                className="btn2-giant-start"
                onClick={() => startRolling(dailyDone % 2 === 0 ? 'everyday' : 'shapes')}
              >
                <span className="btn2-start-emoji">🍉</span>
                <span className="btn2-start-label">
                  ころころ かたちあそび を はじめる！
                </span>
              </button>
            </section>
          </main>

          {/* いますぐ あそべる 3つの大きなあそびカード（p.32〜35 ころがる のは どっち？） */}
          <section className="home2-section" aria-label="いますぐ あそべる かたちあそび">
            <div className="section2-heading">
              <span>✨ いま あそべるよ（テキスト p.32〜35）</span>
            </div>
            <div className="play2-cards-grid">
              <button
                type="button"
                className="play2-card card-everyday"
                onClick={() => startRolling('everyday')}
              >
                <span className="play2-pill">p.32〜33・6あそび</span>
                <span className="play2-emoji">🍉</span>
                <div className="play2-text">
                  <strong className="play2-title">みぢかな もの</strong>
                  <span className="play2-desc">スイカ・ボール・びん</span>
                </div>
              </button>

              <button
                type="button"
                className="play2-card card-shapes"
                onClick={() => startRolling('shapes')}
              >
                <span className="play2-pill">p.34〜35・4あそび</span>
                <span className="play2-emoji">🔵</span>
                <div className="play2-text">
                  <strong className="play2-title">いろんな かたち</strong>
                  <span className="play2-desc">まる・しかく・つつ</span>
                </div>
              </button>

              <button
                type="button"
                className="play2-card card-free"
                onClick={() => startRolling('playground')}
              >
                <span className="play2-pill">じゆうあそび</span>
                <span className="play2-emoji">🌈</span>
                <div className="play2-text">
                  <strong className="play2-title">ころころ ひろば</strong>
                  <span className="play2-desc">すきなだけ ころがそう！</span>
                </div>
              </button>
            </div>
          </section>

          {/* 9月テキストのこれからのあそび（全体像が見えるやさしいプレビュー） */}
          <section className="home2-upcoming" aria-label="これから ふえる 9月の あそび">
            <div className="section2-heading soft">
              <span>📚 9月テキストの ほかの あそび（これから ふえるよ！）</span>
            </div>
            <div className="upcoming2-strip">
              {comingSoonActivities.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  className="upcoming2-chip"
                  style={{ '--chip-bg': act.bgSoft }}
                  onClick={() => handleComingSoonTap(act)}
                >
                  <span className="up2-emoji">{act.emoji}</span>
                  <div className="up2-meta">
                    <strong>{act.shortName}</strong>
                    <div className="up2-subrow">
                      <span>{act.pages}</span>
                      <span className="up2-soon">じゅんびちゅう</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* === 2. かたちあそび「ころがる のは どっち？」体験ステージ === */}
      {screen === 'play' && (
        <RollingStage
          initialMode={playMode}
          onRecordDiscovery={handleRecordDiscovery}
          onCompleteSession={handleCompleteSession}
          onGoHome={() => setScreen('home')}
        />
      )}

      {/* === 3. おしまい・はなまる お祝い画面 === */}
      {screen === 'celebrate' && (
        <div className="celebrate2-screen">
          <div className="bubbles2-bg" aria-hidden="true">
            <span className="bub b1">🫧</span>
            <span className="bub b2">🌸</span>
            <span className="bub b3">⭐</span>
            <span className="bub b4">🫧</span>
            <span className="bub b5">🌼</span>
          </div>

          <div className="celebrate2-card">
            <Mascot2yo
              mood="celebrate"
              size={180}
              speech="やったー！たくさん ころころ あそんだね！すごいねー！"
              onClick={() => {
                sfx.boing();
                speak('すごいねー！はなまる どうぞ！', 'すごいねー！はなまる どうぞ！');
              }}
            />

            <div className="hanamaru2-stamp">💮 はなまる！</div>
            <h1 className="celebrate2-title">{lastSession.modeLabel} できたよ！</h1>

            <div className="sticker2-tray" aria-label="あつめた シール">
              {(progress.stickers || ['🌸', '🍉', '⭐']).slice(-6).map((st, idx) => (
                <span key={idx} className="sticker2-bubble">{st}</span>
              ))}
            </div>

            <div className="celebrate2-actions">
              <button
                type="button"
                className="btn2-giant-start"
                onClick={() =>
                  startRolling(lastSession.mode === 'everyday' ? 'shapes' : 'playground')
                }
              >
                <span className="btn2-start-emoji">
                  {lastSession.mode === 'everyday' ? '🔵' : '🌈'}
                </span>
                <span className="btn2-start-label">
                  {lastSession.mode === 'everyday'
                    ? 'つぎは「いろんな かたち」で あそぶ！'
                    : '「ころころ ひろば」で じゆうに あそぶ！'}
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
                🏠 おうちに もどる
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
