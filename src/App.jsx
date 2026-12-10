import React, { useEffect, useMemo, useRef, useState } from 'react';
import curriculum from './data/curriculum.json';
import questions from './data/questions.json';
import Mascot from './components/Mascot';
import Icon5yo from './components/Icon5yo';
import PhraseText from './components/PhraseText';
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
    display: 'こんにちは！きょうも いっしょに あそびまなび しようね！',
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
    display: '「りんごは あかい」の「は」は「わ」って よむんだよ！',
    speech: 'りんごわ あかい の は わ、わ って よむんだよ！すごいでしょ？',
  },
];

const DOMAIN_ICON_MAP = {
  shape3d: 'cube3d',
  writing: 'crayon',
  exam_spatial: 'mirror',
  exam_logic: 'sparkle',
  katakana: 'words',
  particles: 'words',
  calc_chain: 'calc',
  calc_carry: 'calc',
  science_moon: 'moon',
};

/** 単元ごとのサブ切替タブ定義（全単元で「ぜんぶ」＋個別テーマを1タップ切替・件数切り捨てなし） */
const DOMAIN_SUBTABS = {
  shape3d: [
    { id: 'all', label: 'ぜんぶ', filter: () => true },
    { id: 'net3d', label: 'てんかいず', filter: (q) => q.type === 'net3d' },
    { id: 'blocks3d', label: 'つみき', filter: (q) => q.type === 'blocks3d' },
  ],
  writing: [
    { id: 'all', label: 'ぜんぶ', filter: () => true },
    { id: 'trace', label: 'もじなぞり', filter: (q) => q.type === 'trace' },
    { id: 'dotgrid', label: 'てんずけい', filter: (q) => q.type === 'dotgrid' },
  ],
  exam_spatial: [
    { id: 'all', label: 'ぜんぶ', filter: () => true },
    { id: 'mirror', label: 'かがみ', filter: (q) => q.type === 'mirror' },
    { id: 'overlap', label: 'かさねずけい', filter: (q) => q.type === 'overlap' },
    { id: 'pattern', label: 'きまり', filter: (q) => q.type === 'pattern' },
  ],
  exam_logic: [
    { id: 'all', label: 'ぜんぶ', filter: () => true },
    { id: 'initial_sound', label: 'おなじ おと', filter: (q) => q.type === 'initial_sound' },
    { id: 'season_multi', label: 'おなじ きせつ', filter: (q) => q.type === 'season_multi' },
  ],
};

function buildDailyMission(extraOffset = 0, monthFilter = 'all') {
  const source = monthFilter === 'all' ? questions : questions.filter((q) => q.month === monthFilter);
  const picks = [
    source.filter((q) => q.domain === 'shape3d'),
    source.filter((q) => q.domain === 'writing'),
    source.filter((q) => q.domain === 'exam_spatial'),
    source.filter((q) => q.domain === 'calc_carry' || q.domain === 'calc_chain'),
    source.filter((q) =>
      ['particles', 'katakana', 'exam_logic', 'science_moon'].includes(q.domain)
    ),
  ];
  return picks
    .map((pool, i) => (pool.length ? pool[(extraOffset + i) % pool.length] : null))
    .filter(Boolean);
}

/** 単元の全問題を取得（件数切り捨てなし・3Dは交互出題） */
function buildDomainQuestions(domainId, subTabId = null, monthFilter = 'all') {
  let pool = questions.filter(
    (q) => q.domain === domainId && (monthFilter === 'all' || q.month === monthFilter)
  );
  const tabs = DOMAIN_SUBTABS[domainId];
  if (tabs && subTabId) {
    const found = tabs.find((t) => t.id === subTabId);
    if (found) pool = pool.filter(found.filter);
  }
  if (domainId === 'shape3d' && (!subTabId || subTabId === 'all')) {
    const blocks = pool.filter((q) => q.type === 'blocks3d');
    const nets = pool.filter((q) => q.type === 'net3d');
    const mixed = [];
    for (let i = 0; i < Math.max(blocks.length, nets.length); i++) {
      if (nets[i]) mixed.push(nets[i]);
      if (blocks[i]) mixed.push(blocks[i]);
    }
    pool = mixed;
  }
  return pool;
}

export default function App() {
  const [screen, setScreen] = useState('home'); // 'home' | 'map' | 'play' | 'celebrate' | 'parent'
  const [progress, setProgress] = useState(() => loadProgress());
  const [mutedUi, setMutedUi] = useState(() => isMuted());
  const [greetingIdx, setGreetingIdx] = useState(0);
  const [hasSpokenFirstGreeting, setHasSpokenFirstGreeting] = useState(false);
  const [homeMood, setHomeMood] = useState('idle');
  const [homeSpeaking, setHomeSpeaking] = useState(false);

  // 月フィルタ（将来の10月・11月追加時にそのままタブが増える設計）
  const availableMonths = useMemo(() => {
    const set = new Set(questions.map((q) => q.month).filter(Boolean));
    return Array.from(set);
  }, []);
  const [selectedMonth, setSelectedMonth] = useState(() => availableMonths[0] || '9月');

  // ほし・スタンプちょうモーダル
  const [stampModalOpen, setStampModalOpen] = useState(false);

  // 保護者ボタン誤タップ防止（1.15秒ながおし＋キーボードEnter/Space対応）
  const [parentHolding, setParentHolding] = useState(false);
  const [parentHintToast, setParentHintToast] = useState(false);
  const holdTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const holdOpenedRef = useRef(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const [activeSession, setActiveSession] = useState({
    title: 'きょうの まなび',
    isDaily: true,
    domainId: null,
    subTabId: null,
    questions: [],
    extraRound: 0,
  });
  const [lastResult, setLastResult] = useState({ total: 5, correct: 5 });

  const dailyDone = Math.min(progress.todayCompletedCount, progress.todayTarget);
  const dailyComplete = progress.todayCompletedCount >= progress.todayTarget;
  const currentGreeting = PIYOTAMA_GREETINGS[greetingIdx];

  const handleMascotTap = () => {
    sfx.pop();
    const nextIdx = hasSpokenFirstGreeting
      ? (greetingIdx + 1) % PIYOTAMA_GREETINGS.length
      : greetingIdx;
    setHasSpokenFirstGreeting(true);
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

  const handleStarCounterTap = () => {
    sfx.pop();
    setStampModalOpen(true);
    speak(
      `ほしが ${progress.totalStars}こ あつまったよ！すごいね！`,
      `ほしが ${progress.totalStars}こ あつまったよ！すごいね！`
    );
  };

  const toggleMute = () => {
    const next = !mutedUi;
    setMuted(next);
    setMutedUi(next);
    if (!next) sfx.tap();
  };

  const openParentScreen = () => {
    sfx.tap();
    stopSpeaking();
    setScreen('parent');
  };

  const startParentHold = () => {
    holdOpenedRef.current = false;
    setParentHolding(true);
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    holdTimerRef.current = setTimeout(() => {
      holdTimerRef.current = null;
      holdOpenedRef.current = true;
      setParentHolding(false);
      openParentScreen();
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
      toastTimerRef.current = setTimeout(() => setParentHintToast(false), 2100);
    }
  };

  const startDaily = (extraRound = 0) => {
    sfx.tap();
    const list = buildDailyMission(extraRound, selectedMonth);
    setActiveSession({
      title: extraRound === 0 ? 'きょうの まなび' : `おかわり チャレンジ ${extraRound}`,
      isDaily: extraRound === 0,
      domainId: null,
      subTabId: null,
      questions: list,
      extraRound,
    });
    setScreen('play');
  };

  const startDomain = (domainId, preferredSubTab = null) => {
    sfx.tap();
    const dom = curriculum.domains.find((d) => d.id === domainId);
    const tabs = DOMAIN_SUBTABS[domainId];
    const subTabId = preferredSubTab || (tabs ? tabs[0].id : null);
    const list = buildDomainQuestions(domainId, subTabId, selectedMonth);
    setActiveSession({
      title: dom ? dom.shortName : 'れんしゅう',
      isDaily: false,
      domainId,
      subTabId,
      questions: list,
      extraRound: 0,
    });
    setScreen('play');
  };

  const switchSubTab = (subTabId) => {
    if (!activeSession.domainId) return;
    const list = buildDomainQuestions(activeSession.domainId, subTabId, selectedMonth);
    setActiveSession((prev) => ({
      ...prev,
      subTabId,
      questions: list,
    }));
  };

  /** にゅうし総合チャレンジ：毎回ランダム＆未挑戦・にがて優先で5問バランス出題 */
  const startExamMix = () => {
    sfx.tap();
    const exams = questions.filter((q) => q.isExam && q.month === selectedMonth);
    const answeredIds = new Set((progress.history || []).map((h) => h.questionId));
    const wrongIds = new Set((progress.history || []).filter((h) => !h.correct).map((h) => h.questionId));

    const scored = [...exams].sort((a, b) => {
      const score = (q) =>
        (wrongIds.has(q.id) ? 0 : answeredIds.has(q.id) ? 2 : 1) + Math.random() * 0.9;
      return score(a) - score(b);
    });

    const picked = [];
    const usedTypes = new Set();
    for (const q of scored) {
      if (picked.length >= 5) break;
      if (!usedTypes.has(q.type)) {
        picked.push(q);
        usedTypes.add(q.type);
      }
    }
    for (const q of scored) {
      if (picked.length >= 5) break;
      if (!picked.includes(q)) picked.push(q);
    }

    setActiveSession({
      title: 'にゅうし チャレンジ',
      isDaily: false,
      domainId: null,
      subTabId: null,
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
      if (q.month === selectedMonth) {
        map[q.domain] = (map[q.domain] || 0) + 1;
      }
    }
    return map;
  }, [selectedMonth]);

  const monthTotalQuestions = useMemo(
    () => questions.filter((q) => q.month === selectedMonth).length,
    [selectedMonth]
  );

  return (
    <div className="app-viewport">
      {/* === 1. ホーム画面（年長5〜6歳向け・スマホ〜タブレット〜PC 3段階レスポンシブ） === */}
      {screen === 'home' && (
        <div className="home-screen">
          <div className="sky-decor" aria-hidden="true">
            <div className="cloud c1" />
            <div className="cloud c2" />
            <div className="sun-glow" />
            <div className="meadow-hill" />
          </div>

          <header className="home-topbar">
            <div className="brand-pill">
              <span className="brand-leaf">
                <Icon5yo name="sprout" size={26} />
              </span>
              <div>
                <div className="brand-name">TKあそびまなび</div>
                <div className="brand-sub">5さい・{selectedMonth}</div>
              </div>
            </div>

            <div className="home-top-right">
              <button
                type="button"
                className="star-counter interactive"
                onClick={handleStarCounterTap}
                aria-label={`あつめた ほし ${progress.totalStars}こ・スタンプちょうを ひらく`}
              >
                <Icon5yo name="star" size={20} />
                <strong>{progress.totalStars}</strong>
              </button>
              <button
                type="button"
                className="icon-circle-btn"
                onClick={toggleMute}
                aria-label={mutedUi ? 'おとを オンにする' : 'おとを オフにする'}
                title={mutedUi ? '音声オン' : '音声オフ'}
              >
                <Icon5yo name={mutedUi ? 'sound_off' : 'sound_on'} size={20} />
              </button>
              <button
                type="button"
                className={`parent-entry-btn hold-guard ${parentHolding ? 'holding' : ''}`}
                onPointerDown={startParentHold}
                onPointerUp={() => cancelParentHold(true)}
                onPointerLeave={() => cancelParentHold(false)}
                onPointerCancel={() => cancelParentHold(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    setTimeout(() => openParentScreen(), 0);
                  }
                }}
                onContextMenu={(e) => e.preventDefault()}
                title="1びょう ながおし で 保護者画面をひらきます"
                aria-label="おうちのかた（1びょう ながおし で ひらく）"
              >
                <span className="hold-fill" aria-hidden="true" />
                <Icon5yo name="lock" size={14} />
                <span>おうちのかた</span>
              </button>
            </div>
          </header>

          {parentHintToast && (
            <div className="parent-hold-toast" role="status">
              おとなのひと：ボタンを 1びょう ながおし
            </div>
          )}

          <main className="home-hero">
            <div className="hero-mascot-col">
              <Mascot
                mood={homeMood}
                size={172}
                isSpeaking={homeSpeaking}
                speech={currentGreeting.display}
                onClick={handleMascotTap}
              />
              <button type="button" className="tap-mascot-hint interactive" onClick={handleMascotTap}>
                <Icon5yo name="sound_on" size={15} />
                <span>ピヨたまに タッチ！</span>
              </button>
            </div>

            <section className="daily-mission-card" aria-label="きょうのまなび">
              <div className="daily-card-head">
                <span className="daily-tag">
                  <Icon5yo name="sun" size={16} />
                  <span>きょうは 5もん！</span>
                </span>
                <span className="streak-tag">
                  <Icon5yo name="flame" size={16} />
                  <span>{progress.streakDays}にち れんぞく</span>
                </span>
              </div>

              <h1 className="daily-title">きょうの まなび</h1>

              <div className="daily-flower-track" aria-label={`きょうの しんちょく ${dailyDone} / ${progress.todayTarget}`}>
                {Array.from({ length: progress.todayTarget }).map((_, i) => (
                  <div key={i} className={`big-flower-slot flat-indicator ${i < dailyDone ? 'bloomed' : ''}`}>
                    <Icon5yo name={i < dailyDone ? 'flower' : 'sprout'} size={28} />
                    <span className="slot-num">{i + 1}</span>
                  </div>
                ))}
              </div>

              <p className="daily-sub-note">
                <PhraseText
                  text={
                    dailyComplete
                      ? 'きょうの 5もん クリア！おかわり チャレンジも できるよ！'
                      : `あと ${progress.todayTarget - dailyDone}もんで はなまるスタンプ！`
                  }
                />
              </p>

              <button
                type="button"
                className="btn-giant-start"
                onClick={() => startDaily(dailyComplete ? 1 : 0)}
              >
                <Icon5yo name={dailyComplete ? 'flame' : 'rocket'} size={28} />
                <PhraseText text={dailyComplete ? 'おかわり チャレンジ！' : 'きょうの まなびを はじめる！'} />
              </button>
            </section>
          </main>

          {/* 下部：4つのわくわくあそびアイランド（すべてひらがな・カタカナ＆統一SVGアイコン） */}
          <section className="home-islands cols-4" aria-label="あそびまなびエリア">
            <button type="button" className="island-card island-3d" onClick={() => startDomain('shape3d')}>
              <div className="island-badge">3Dたいけん</div>
              <div className="island-icon-wrap">
                <Icon5yo name="cube3d" size={44} />
              </div>
              <div className="island-title">3Dかたち</div>
              <div className="island-desc"><PhraseText text="てんかいず・つみき" /></div>
            </button>

            <button type="button" className="island-card island-write" onClick={() => startDomain('writing')}>
              <div className="island-badge">かく れんしゅう</div>
              <div className="island-icon-wrap">
                <Icon5yo name="crayon" size={44} />
              </div>
              <div className="island-title">かく ひろば</div>
              <div className="island-desc"><PhraseText text="もじなぞり・てんずけい" /></div>
            </button>

            <button type="button" className="island-card island-mirror" onClick={() => startDomain('exam_spatial')}>
              <div className="island-badge">かたち パズル</div>
              <div className="island-icon-wrap">
                <Icon5yo name="mirror" size={44} />
              </div>
              <div className="island-title">かがみ・かたち</div>
              <div className="island-desc"><PhraseText text="かがみ・かさね・きまり" /></div>
            </button>

            <button type="button" className="island-card island-map" onClick={() => { sfx.tap(); setScreen('map'); }}>
              <div className="island-badge">ぜんぶの しま</div>
              <div className="island-icon-wrap">
                <Icon5yo name="map" size={44} />
              </div>
              <div className="island-title">たんけんマップ</div>
              <div className="island-desc"><PhraseText text="すきなのを えらぼう！" /></div>
            </button>
          </section>

          {/* ほし・スタンプちょうモーダル */}
          {stampModalOpen && (
            <div className="modal5-backdrop" role="dialog" aria-modal="true" onClick={() => setStampModalOpen(false)}>
              <div className="modal5-card" onClick={(e) => e.stopPropagation()}>
                <div className="modal5-head">
                  <Icon5yo name="star" size={28} />
                  <h2>ほし・スタンプちょう</h2>
                </div>
                <p className="modal5-stat">
                  あつめた ほし：<strong>{progress.totalStars}こ</strong> ／ れんぞく：<strong>{progress.streakDays}にち</strong>
                </p>
                <div className="stamp-collection">
                  {Array.from({ length: Math.min(Math.max((progress.stamps || []).length, 3), 8) }).map((_, i) => (
                    <span key={i} className="stamp-bubble">
                      <Icon5yo name={i % 2 === 0 ? 'hanamaru' : 'flower'} size={28} />
                    </span>
                  ))}
                </div>
                <button type="button" className="btn-primary" onClick={() => setStampModalOpen(false)}>
                  とじる
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* === 2. たんけんマップ（月セレクタ対応・全単元アクセス） === */}
      {screen === 'map' && (
        <div className="map-screen">
          <header className="stage-topbar">
            <button type="button" className="icon-pill-btn" onClick={() => { sfx.tap(); setScreen('home'); }}>
              <Icon5yo name="home" size={18} />
              <span>おうちへ</span>
            </button>
            <div className="map-title-wrap">
              <strong>{selectedMonth} たんけんマップ</strong>
              <span><PhraseText text={`すきな しまを タッチしよう！（ぜんぶ ${monthTotalQuestions}もん）`} /></span>
            </div>
            <button type="button" className="btn-exam-shortcut" onClick={startExamMix}>
              <Icon5yo name="sparkle" size={16} />
              <span>にゅうし チャレンジ</span>
            </button>
          </header>

          {availableMonths.length > 0 && (
            <div className="month-pill-bar" role="tablist" aria-label="つきを えらぶ">
              {availableMonths.map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`month-pill ${selectedMonth === m ? 'active' : ''}`}
                  onClick={() => { sfx.tap(); setSelectedMonth(m); }}
                >
                  {m}
                </button>
              ))}
              <span className="month-pill upcoming">10月（じゅんびちゅう）</span>
            </div>
          )}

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
                  {d.isExam && <span className="tile-exam">にゅうし</span>}
                </div>
                <div className="tile-icon-box">
                  <Icon5yo name={DOMAIN_ICON_MAP[d.id] || 'book'} size={40} />
                </div>
                <div className="tile-name">{d.name}</div>
                <div className="tile-desc"><PhraseText text={d.description} /></div>
                <div className="tile-count">{domainQuestionCounts[d.id] || 0}もん</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* === 3. 学習ステージ === */}
      {screen === 'play' && (
        <QuestionStage
          questions={activeSession.questions}
          sessionTitle={activeSession.title}
          isDailyMission={activeSession.isDaily}
          subTabs={activeSession.domainId ? DOMAIN_SUBTABS[activeSession.domainId] : null}
          activeSubTab={activeSession.subTabId}
          onSelectSubTab={switchSubTab}
          onRecordAttempt={handleRecordAttempt}
          onFinishSession={handleFinishSession}
          onGoHome={() => setScreen('home')}
        />
      )}

      {/* === 4. クリアごほうび画面 === */}
      {screen === 'celebrate' && (
        <div className="celebrate-screen">
          <div className="celebrate-card">
            <Mascot mood="celebrate" size={146} speech="やったー！きょうも よく がんばったね！" />
            <div className="hanamaru-stamp">
              <Icon5yo name="hanamaru" size={30} />
              <span>はなまる！</span>
            </div>
            <h1>{activeSession.title} クリア！</h1>
            <p className="celebrate-sub">
              <PhraseText text={`${lastResult.total}もん チャレンジしたよ！ほしは ${progress.totalStars}こ に なったよ！`} />
            </p>
            <div className="stamp-collection">
              {Array.from({ length: Math.min(Math.max((progress.stamps || []).length, 3), 6) }).map((_, i) => (
                <span key={i} className="stamp-bubble">
                  <Icon5yo name={i % 2 === 0 ? 'flower' : 'star'} size={26} />
                </span>
              ))}
            </div>
            <div className="celebrate-actions">
              <button
                type="button"
                className="btn-giant-start"
                onClick={() => startDaily((activeSession.extraRound || 0) + 1)}
              >
                <Icon5yo name="flame" size={24} />
                <span>もっと あそぶ！（おかわり 5もん）</span>
              </button>
              <button
                type="button"
                className="btn-secondary big"
                onClick={() => { sfx.tap(); setScreen('home'); }}
              >
                <Icon5yo name="home" size={20} />
                <span>おうちに もどる</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === 5. 保護者向け 傾向確認画面 === */}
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
