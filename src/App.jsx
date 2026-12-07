import React, { useMemo, useState } from 'react';
import curriculum from './data/curriculum.json';
import questions from './data/questions.json';
import Mascot from './components/Mascot';
import QuestionStage from './components/QuestionStage';
import ParentView from './components/ParentView';
import {
  loadProgress,
  recordAttempt,
  resetProgress,
  restoreDemoProgress,
} from './utils/storage';
import { speak, stopSpeaking, sfx, isMuted, setMuted } from './utils/speech';

const PIYOTAMA_GREETINGS = [
  {
    display: 'こんにちは！きょうも ピヨたまと いっしょに「あそびまなび」しようね！',
    speech: 'こんにちわ！きょうも ピヨたまと いっしょに あそびまなび しようね！',
  },
  {
    display: '3Dの つみきや てんかいずを くるくる まわして あそべるよ！',
    speech: 'すりーでぃーの つみきや てんかいずお くるくる まわして あそべるよ！',
  },
  {
    display: 'えへへ、くすぐったいよ！きょうの 5もんに チャレンジしよう！',
    speech: 'えへへ、くすぐったいよ！きょうの ごもんに チャレンジしよう！',
  },
  {
    display: '「りんごは あかい」の「は」は「わ」って よむんだよ！すごいでしょ？',
    speech: 'りんごわ あかい の は わ、わ って よむんだよ！すごいでしょ？',
  },
];

/**
 * 「きょうのまなび」（テキスト約2ページ分＝5問）をバランスよく構成する
 */
function buildDailyMission(extraOffset = 0) {
  const picks = [
    questions.filter((q) => q.domain === 'shape3d'),
    questions.filter((q) => q.domain === 'writing'),
    questions.filter((q) => q.domain === 'particles' || q.domain === 'katakana'),
    questions.filter((q) => q.domain === 'calc_carry' || q.domain === 'calc_chain'),
    questions.filter((q) => q.domain === 'exam_logic' || q.domain === 'science_moon'),
  ];
  return picks.map((pool, i) => pool[(extraOffset + i) % pool.length]).filter(Boolean);
}

export default function App() {
  const [screen, setScreen] = useState('home'); // 'home' | 'map' | 'play' | 'celebrate' | 'parent'
  const [progress, setProgress] = useState(() => loadProgress());
  const [mutedUi, setMutedUi] = useState(() => isMuted());
  const [greetingIdx, setGreetingIdx] = useState(0);
  const [homeMood, setHomeMood] = useState('idle');
  const [homeSpeaking, setHomeSpeaking] = useState(false);

  // 学習セッション状態
  const [activeSession, setActiveSession] = useState({
    title: 'きょうのまなび',
    isDaily: true,
    questions: [],
    extraRound: 0,
  });
  const [lastResult, setLastResult] = useState({ total: 5, correct: 5 });

  const dailyDone = Math.min(progress.todayCompletedCount, progress.todayTarget);
  const dailyComplete = progress.todayCompletedCount >= progress.todayTarget;

  const currentGreeting = PIYOTAMA_GREETINGS[greetingIdx];

  const handleMascotTap = () => {
    sfx.pop();
    const nextIdx = (greetingIdx + 1) % PIYOTAMA_GREETINGS.length;
    setGreetingIdx(nextIdx);
    setHomeMood('happy');
    const g = PIYOTAMA_GREETINGS[nextIdx];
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

  const startDaily = (extraRound = 0) => {
    sfx.tap();
    const list = buildDailyMission(extraRound);
    setActiveSession({
      title: extraRound === 0 ? 'きょうのまなび' : `おかわりチャレンジ ${extraRound}`,
      isDaily: extraRound === 0,
      questions: list,
      extraRound,
    });
    setScreen('play');
  };

  const startDomain = (domainId) => {
    sfx.tap();
    const dom = curriculum.domains.find((d) => d.id === domainId);
    let pool = questions.filter((q) => q.domain === domainId);
    if (domainId === 'shape3d') {
      const blocks = pool.filter((q) => q.type === 'blocks3d');
      const nets = pool.filter((q) => q.type === 'net3d');
      const mixed = [];
      for (let i = 0; i < Math.max(blocks.length, nets.length); i++) {
        if (nets[i]) mixed.push(nets[i]);
        if (blocks[i]) mixed.push(blocks[i]);
      }
      pool = mixed;
    }
    setActiveSession({
      title: dom ? `${dom.emoji} ${dom.shortName}` : 'れんしゅう',
      isDaily: false,
      questions: pool.slice(0, 5),
      extraRound: 0,
    });
    setScreen('play');
  };

  const startExamMix = () => {
    sfx.tap();
    const exams = questions.filter((q) => q.isExam);
    // 3D展開図・3D積み木・規則性・重ね図形・季節からバランスよく5問
    const picked = [
      exams.find((q) => q.type === 'net3d'),
      exams.find((q) => q.type === 'blocks3d'),
      exams.find((q) => q.type === 'overlap'),
      exams.find((q) => q.type === 'mirror'),
      exams.find((q) => q.type === 'season_multi'),
    ].filter(Boolean);
    setActiveSession({
      title: '🎯 にゅうし そうごうチャレンジ',
      isDaily: false,
      questions: picked,
      extraRound: 0,
    });
    setScreen('play');
  };

  const handleRecordAttempt = ({ question, correct }) => {
    setProgress((prev) => recordAttempt(prev, { question, correct }));
  };

  const handleFinishSession = (res) => {
    setLastResult(res);
    setScreen('celebrate');
    const msg = 'わあーい！ぜんぶ クリアしたよ！すごいね！はなまるスタンプを どうぞ！';
    speak(msg, 'わあーい！ぜんぶ クリアしたよ！すごいね！はなまるスタンプお どうぞ！');
  };

  const domainQuestionCounts = useMemo(() => {
    const map = {};
    for (const q of questions) {
      map[q.domain] = (map[q.domain] || 0) + 1;
    }
    return map;
  }, []);

  return (
    <div className="app-viewport">
      {/* === 1. ホーム画面（キャラクター主役・リストなし！） === */}
      {screen === 'home' && (
        <div className="home-screen">
          {/* やさしい空と雲の背景装飾 */}
          <div className="sky-decor" aria-hidden="true">
            <div className="cloud c1" />
            <div className="cloud c2" />
            <div className="sun-glow" />
            <div className="meadow-hill" />
          </div>

          {/* 上部バー */}
          <header className="home-topbar">
            <div className="brand-pill">
              <span className="brand-leaf">🌱</span>
              <div>
                <div className="brand-name">TKあそびまなび</div>
                <div className="brand-sub">TKチルドレンズファーム 5才・後期（9月）</div>
              </div>
            </div>

            <div className="home-top-right">
              <div className="star-counter" title="あつめた ほし">
                <span>⭐</span>
                <strong>{progress.totalStars}</strong>
              </div>
              <button
                type="button"
                className="icon-circle-btn"
                onClick={toggleMute}
                aria-label={mutedUi ? 'おとを オンにする' : 'おとを オフにする'}
                title={mutedUi ? '音声オン' : '音声オフ'}
              >
                {mutedUi ? '🔇' : '🔊'}
              </button>
              <button
                type="button"
                className="parent-entry-btn"
                onClick={() => { sfx.tap(); stopSpeaking(); setScreen('parent'); }}
              >
                🔒 おうちのかた
              </button>
            </div>
          </header>

          {/* 中央主役：ピヨたま ＋「きょうのまなび」カード */}
          <main className="home-hero">
            <div className="hero-mascot-col">
              <Mascot
                mood={homeMood}
                size={186}
                isSpeaking={homeSpeaking}
                speech={currentGreeting.display}
                onClick={handleMascotTap}
              />
              <span className="tap-mascot-hint">👆 ピヨたまに タッチしてみてね！</span>
            </div>

            <section className="daily-mission-card" aria-label="きょうのまなび">
              <div className="daily-card-head">
                <span className="daily-tag">☀️ きょうの めやす（テキスト約2ページ分）</span>
                <span className="streak-tag">🔥 {progress.streakDays}にち れんぞく！</span>
              </div>

              <h1 className="daily-title">きょうの まなび</h1>

              {/* 5つのお花進捗ビジュアル */}
              <div className="daily-flower-track">
                {Array.from({ length: progress.todayTarget }).map((_, i) => (
                  <div key={i} className={`big-flower-slot ${i < dailyDone ? 'bloomed' : ''}`}>
                    <span className="slot-icon">{i < dailyDone ? '🌸' : '🌱'}</span>
                    <span className="slot-num">{i + 1}</span>
                  </div>
                ))}
              </div>

              <p className="daily-sub-note">
                {dailyComplete
                  ? 'きょうの 5もん クリアずみ！おかわりチャレンジも できるよ！'
                  : `あと ${progress.todayTarget - dailyDone}もん で はなまるスタンプ！`}
              </p>

              <button
                type="button"
                className="btn-giant-start"
                onClick={() => startDaily(dailyComplete ? 1 : 0)}
              >
                <span className="btn-start-icon">{dailyComplete ? '🔥' : '🚀'}</span>
                <span>{dailyComplete ? 'おかわり チャレンジを する！' : 'きょうの まなびを はじめる！'}</span>
              </button>
            </section>
          </main>

          {/* 下部：わくわく3大あそびアイランド（長いリストなし！） */}
          <section className="home-islands" aria-label="あそびまなびエリア">
            <button type="button" className="island-card island-3d" onClick={() => startDomain('shape3d')}>
              <div className="island-badge">✨ 紙ではできない3D！</div>
              <div className="island-emoji">🧊</div>
              <div className="island-title">3Dかたちランド</div>
              <div className="island-desc">てんかいず＆つみきを ぐるぐる！</div>
            </button>

            <button type="button" className="island-card island-write" onClick={() => startDomain('writing')}>
              <div className="island-badge">✏️ ゆびで なぞろう</div>
              <div className="island-emoji">🖍️</div>
              <div className="island-title">かいてみよう広場</div>
              <div className="island-desc">カタカナ・はへを・てんずけい</div>
            </button>

            <button type="button" className="island-card island-map" onClick={() => { sfx.tap(); setScreen('map'); }}>
              <div className="island-badge">📚 9月テキスト全単元</div>
              <div className="island-emoji">🗺️</div>
              <div className="island-title">たんけんマップ</div>
              <div className="island-desc">8つの島＋にゅうし総合問題</div>
            </button>
          </section>
        </div>
      )}

      {/* === 2. 9月テキスト たんけんマップ（絵地図スタイルで全単元へ！） === */}
      {screen === 'map' && (
        <div className="map-screen">
          <header className="stage-topbar">
            <button type="button" className="icon-pill-btn" onClick={() => { sfx.tap(); setScreen('home'); }}>
              🏠 おうちへ
            </button>
            <div className="map-title-wrap">
              <strong>🗺️ 9月テキスト たんけんマップ</strong>
              <span>すきな しまを タッチして あそぼう！（全{questions.length}もん）</span>
            </div>
            <button type="button" className="btn-exam-shortcut" onClick={startExamMix}>
              🎯 にゅうし総合
            </button>
          </header>

          <div className="island-map-grid">
            {curriculum.domains.map((d) => (
              <button
                key={d.id}
                type="button"
                className="map-island-tile"
                style={{ '--tile-color': d.color, '--tile-dark': d.colorDark, '--tile-bg': d.bgSoft }}
                onClick={() => startDomain(d.id)}
              >
                <div className="tile-top">
                  <span className="tile-page">{d.pages}</span>
                  {d.isExam && <span className="tile-exam">🎯 にゅうし</span>}
                </div>
                <div className="tile-emoji">{d.emoji}</div>
                <div className="tile-name">{d.name}</div>
                <div className="tile-desc">{d.description}</div>
                <div className="tile-count">{domainQuestionCounts[d.id] || 0}もん</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* === 3. 学習ステージ（1問ずつ大きく！） === */}
      {screen === 'play' && (
        <QuestionStage
          questions={activeSession.questions}
          sessionTitle={activeSession.title}
          isDailyMission={activeSession.isDaily}
          onRecordAttempt={handleRecordAttempt}
          onFinishSession={handleFinishSession}
          onGoHome={() => setScreen('home')}
        />
      )}

      {/* === 4. クリアごほうび画面（＋ペースの早い子向け「おかわりチャレンジ」！） === */}
      {screen === 'celebrate' && (
        <div className="celebrate-screen">
          <div className="celebrate-card">
            <div className="celebrate-confetti" aria-hidden="true">🎊 🌸 ⭐ 🎉 ✨</div>
            <Mascot mood="celebrate" size={170} speech="やったー！きょうも よく がんばったね！" />
            <div className="hanamaru-stamp">💮 はなまる！</div>
            <h1>{activeSession.title} クリア！</h1>
            <p className="celebrate-sub">
              {lastResult.total}もん チャレンジしたよ！あつめた ほしは <strong>⭐ {progress.totalStars}こ</strong> になったよ！
            </p>
            <div className="stamp-collection">
              {(progress.stamps || ['🌟', '🌸', '💮']).slice(-6).map((st, i) => (
                <span key={i} className="stamp-bubble">{st}</span>
              ))}
            </div>
            <div className="celebrate-actions">
              <button
                type="button"
                className="btn-giant-start"
                onClick={() => startDaily((activeSession.extraRound || 0) + 1)}
              >
                🔥 もっと あそぶ！（おかわり 5もん）
              </button>
              <button
                type="button"
                className="btn-secondary big"
                onClick={() => { sfx.tap(); setScreen('home'); }}
              >
                🏠 おうちに もどる
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === 5. 保護者向け 傾向確認画面（ペアレンタルゲート付き） === */}
      {screen === 'parent' && (
        <ParentView
          progress={progress}
          onClose={() => setScreen('home')}
          onStartWeaknessDrill={(domainId) => startDomain(domainId)}
          onResetProgress={() => setProgress(resetProgress())}
          onRestoreDemo={() => setProgress(restoreDemoProgress())}
        />
      )}
    </div>
  );
}
