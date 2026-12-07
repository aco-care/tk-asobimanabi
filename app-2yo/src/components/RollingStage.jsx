import React, { useEffect, useMemo, useRef, useState } from 'react';
import rollingData from '../data/rolling-activity.json';
import Mascot2yo from './Mascot2yo';
import Icon2yo from './Icons2yo';
import PhraseText from './PhraseText';
import Rolling3DStage from './Rolling3DStage';
import Item3DThumb from './Item3DThumb';
import { speak, stopSpeaking, sfx, isMuted, setMuted } from '../utils/speech2yo';

const NUDGE_MESSAGES = [
  {
    display: 'すきな ほうを ぽんっと さわってね！',
    speech: 'どっちが転がるかな？好きな方をぽんっと触ってみようねー！',
  },
  {
    display: 'ゆっくりで いいよ〜！さわって みよう！',
    speech: 'ゆっくりでいいよー！触るとぴょんって動くよ！',
  },
];

export default function RollingStage({
  initialMode = 'everyday',
  onRecordDiscovery,
  onCompleteSession,
  onGoHome,
}) {
  const [mode, setMode] = useState(initialMode); // 'everyday' | 'shapes' | 'playground'
  const [pageIdx, setPageIdx] = useState(0); // 0: p.32/p.34, 1: p.33/p.35
  const [roundIdx, setRoundIdx] = useState(0);
  const [mutedUi, setMutedUi] = useState(() => isMuted());

  const [ploppedIds, setPloppedIds] = useState([]);
  const [plopAnimId, setPlopAnimId] = useState(null);
  const [activePreview, setActivePreview] = useState(null);
  const [stageAnimKey, setStageAnimKey] = useState(0);
  const [hasFoundRoller, setHasFoundRoller] = useState(false);
  const [nextReady, setNextReady] = useState(false);

  // じゆうあそび広場用
  const [pgActiveItem, setPgActiveItem] = useState(null);
  const [pgAnimKey, setPgAnimKey] = useState(0);

  // ピヨたまの状態
  const [mascotMood, setMascotMood] = useState('idle');
  const [mascotSpeech, setMascotSpeech] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const nudgeTimerRef = useRef(null);
  const lockTapRef = useRef(false);

  const roundMap = useMemo(() => {
    const m = {};
    for (const r of rollingData.rounds) m[r.id] = r;
    return m;
  }, []);

  const pagesForMode = useMemo(
    () => (mode === 'playground' ? [] : rollingData.textbookPages?.[mode] || []),
    [mode]
  );

  const currentPageObj = pagesForMode[pageIdx] || pagesForMode[0] || null;

  // テキスト原典（p.32/33/34/35 各9問・左右配置も完全一致）のラウンド列を生成
  const rounds = useMemo(() => {
    if (mode === 'playground' || !currentPageObj) return [];
    return currentPageObj.questions
      .map((q, qIdx) => {
        const base = roundMap[q.roundId];
        if (!base) return null;
        const choices = q.flip ? [base.choices[1], base.choices[0]] : [base.choices[0], base.choices[1]];
        const promptSpeech = `${choices[0].speechLabel}と、${choices[1].speechLabel}！ころころ転がるのは、どっちかな？`;
        return {
          ...base,
          instanceId: `${currentPageObj.page}-q${qIdx + 1}-${q.roundId}`,
          pageRef: currentPageObj.page,
          choices,
          promptSpeech,
        };
      })
      .filter(Boolean);
  }, [mode, currentPageObj, roundMap]);

  const currentRound = mode === 'playground' ? null : rounds[roundIdx] || rounds[0];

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

  useEffect(() => {
    if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);
    setPloppedIds([]);
    setPlopAnimId(null);
    setActivePreview(null);
    setHasFoundRoller(false);
    setNextReady(false);
    lockTapRef.current = false;

    if (mode === 'playground') {
      say(
        'すきな 絵を ぽんっと さわろう！',
        '好きな絵をぽんっと触って、ころころ遊ぼう！',
        'happy',
        'idle'
      );
      return () => stopSpeaking();
    }

    if (currentRound) {
      say(currentRound.promptDisplay, currentRound.promptSpeech, 'talking', 'idle');
      nudgeTimerRef.current = setTimeout(() => {
        const nudge = NUDGE_MESSAGES[roundIdx % NUDGE_MESSAGES.length];
        say(nudge.display, nudge.speech, 'talking', 'idle');
      }, 9500);
    }

    return () => {
      if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);
      stopSpeaking();
    };
  }, [mode, pageIdx, roundIdx]);

  const handleModeSwitch = (nextMode) => {
    sfx.tap();
    stopSpeaking();
    setMode(nextMode);
    setPageIdx(0);
    setRoundIdx(0);
    setPgActiveItem(null);
  };

  const handlePageSwitch = (nextPageIdx) => {
    sfx.tap();
    stopSpeaking();
    setPageIdx(nextPageIdx);
    setRoundIdx(0);
  };

  const toggleMute = () => {
    const next = !mutedUi;
    setMuted(next);
    setMutedUi(next);
    if (!next) sfx.tap();
  };

  const handleMascotTap = () => {
    sfx.boing();
    if (mode === 'playground') {
      say('すきな 絵を さわってね！', 'えへへ！好きなものをどんどん転がしてね！', 'happy', 'idle');
      return;
    }
    if (activePreview) {
      const d = activePreview.rolls
        ? activePreview.repeatDisplay || activePreview.reactionDisplay
        : activePreview.reactionDisplay;
      const sp = activePreview.rolls
        ? activePreview.repeatSpeech || activePreview.reactionSpeech
        : activePreview.reactionSpeech;
      say(d, sp, activePreview.rolls ? 'happy' : 'curious', 'idle');
    } else if (currentRound) {
      say(currentRound.promptDisplay, currentRound.promptSpeech, 'talking', 'idle');
    }
  };

  const handleChoiceTap = (choice) => {
    if (lockTapRef.current) return;
    if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);

    // どの順番で押しても、いま押したアイテムの動きを必ず3Dステージで実演！
    setActivePreview(choice);
    setStageAnimKey((k) => k + 1);

    if (!choice.rolls) {
      // ころがらない物：転がる物を押した後であっても必ず「ごとん！ぺたっ！」の3D動作を表示！
      sfx.plop();
      setPlopAnimId(null);
      requestAnimationFrame(() => setPlopAnimId(choice.id));
      if (!ploppedIds.includes(choice.id)) {
        setPloppedIds((prev) => [...prev, choice.id]);
      }
      onRecordDiscovery({
        itemId: choice.id,
        label: choice.label,
        rolls: false,
        mode,
        pageRef: currentRound?.pageRef || 'p.32〜35',
        isRepeat: false,
      });
      say(choice.reactionDisplay, choice.reactionSpeech, 'curious', 'idle');
      return;
    }

    // ころがる物：リアル3D物理で転がる！
    const isRepeat = hasFoundRoller;
    sfx.roll();
    setTimeout(() => sfx.praise(), 520);

    if (!hasFoundRoller) {
      setHasFoundRoller(true);
      lockTapRef.current = true;
      setNextReady(false);
      setTimeout(() => {
        lockTapRef.current = false;
        setNextReady(true);
      }, 600);
    }

    onRecordDiscovery({
      itemId: choice.id,
      label: choice.label,
      rolls: true,
      mode,
      pageRef: currentRound?.pageRef || 'p.32〜35',
      isRepeat,
    });

    const d = isRepeat ? (choice.repeatDisplay || choice.reactionDisplay) : choice.reactionDisplay;
    const sp = isRepeat ? (choice.repeatSpeech || choice.reactionSpeech) : choice.reactionSpeech;
    say(d, sp, 'happy', 'happy');
  };

  const handleReplayPreview = () => {
    if (!activePreview) return;
    setStageAnimKey((k) => k + 1);
    if (activePreview.rolls) {
      sfx.roll();
    } else {
      sfx.plop();
    }
    onRecordDiscovery({
      itemId: activePreview.id,
      label: activePreview.label,
      rolls: activePreview.rolls,
      mode,
      pageRef: currentRound?.pageRef || 'p.32〜35',
      isRepeat: true,
    });
    const d = activePreview.rolls
      ? activePreview.repeatDisplay || activePreview.reactionDisplay
      : activePreview.reactionDisplay;
    const sp = activePreview.rolls
      ? activePreview.repeatSpeech || activePreview.reactionSpeech
      : activePreview.reactionSpeech;
    say(d, sp, activePreview.rolls ? 'happy' : 'curious', 'idle');
  };

  const handleNext = () => {
    if (!nextReady) return;
    sfx.tap();
    stopSpeaking();
    if (roundIdx + 1 < rounds.length) {
      setRoundIdx((i) => i + 1);
    } else if (pageIdx + 1 < pagesForMode.length) {
      setPageIdx((p) => p + 1);
      setRoundIdx(0);
    } else if (mode === 'everyday') {
      setMode('shapes');
      setPageIdx(0);
      setRoundIdx(0);
    } else {
      const modeObj = rollingData.modes.find((m) => m.id === mode);
      onCompleteSession({
        activityId: 'shape_roll',
        mode,
        modeLabel: modeObj ? modeObj.shortLabel : 'ころころ かたち',
        sticker: 'shape_roll',
        roundsCount: rounds.length,
      });
    }
  };

  const nextActionLabel =
    roundIdx + 1 < rounds.length
      ? 'つぎへ'
      : pageIdx + 1 < pagesForMode.length
        ? `${pagesForMode[pageIdx + 1].page} へ`
        : mode === 'everyday'
          ? 'かたち（p.34）へ'
          : 'はなまるへ';

  const handlePlaygroundTap = (item) => {
    setPgActiveItem(item);
    setPgAnimKey((k) => k + 1);
    if (item.rolls) {
      sfx.roll();
    } else {
      sfx.plop();
    }
    onRecordDiscovery({
      itemId: item.id,
      label: item.label,
      rolls: item.rolls,
      mode: 'playground',
      pageRef: 'p.32〜35',
      isRepeat: pgActiveItem?.id === item.id,
    });
    say(item.display || item.label, item.speech, item.rolls ? 'happy' : 'curious', 'idle');
  };

  return (
    <div className="rolling-stage-screen single-screen-lock">
      {/* 1行目：超コンパクトな統合トップバー */}
      <header className="stage2-topbar">
        <button
          type="button"
          className="icon2-circle-btn sm"
          onClick={() => {
            sfx.tap();
            stopSpeaking();
            onGoHome();
          }}
          aria-label="おうちへ もどる"
        >
          <Icon2yo name="home" size={24} />
        </button>

        <nav className="mode2-pills-inline" aria-label="あそびを えらぶ">
          {rollingData.modes.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`mode2-pill-btn ${mode === m.id ? 'active' : ''}`}
              onClick={() => handleModeSwitch(m.id)}
            >
              <Icon2yo
                name={m.id === 'everyday' ? 'shape_roll' : m.id === 'shapes' ? 'shapes' : 'playground'}
                size={18}
              />
              <span>{m.id === 'everyday' ? 'もの' : m.id === 'shapes' ? 'かたち' : 'じゆう'}</span>
            </button>
          ))}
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

      {/* 2行目：ピヨたま声かけ ＋ ページ切替＆お花プログレス（全9問） */}
      <section className="stage2-mascot-strip">
        <Mascot2yo
          mood={mascotMood}
          size={58}
          compact
          isSpeaking={isSpeaking}
          speech={mascotSpeech}
          onClick={handleMascotTap}
        />
        {mode !== 'playground' && currentRound && (
          <div className="rolling-progress-row">
            <div className="word-page-pills">
              {pagesForMode.map((pg, idx) => (
                <button
                  key={pg.page}
                  type="button"
                  className={`page-pill-mini ${pageIdx === idx ? 'active' : ''}`}
                  onClick={() => handlePageSwitch(idx)}
                >
                  {pg.page}
                </button>
              ))}
            </div>
            <div className="round2-mini-dots" aria-label={`${roundIdx + 1}ばんめ / ぜんぶで ${rounds.length}こ`}>
              {rounds.map((r, i) => {
                const done = i < roundIdx || (i === roundIdx && hasFoundRoller);
                const active = i === roundIdx;
                return (
                  <span key={r.instanceId} className="mini-dot-icon">
                    <Icon2yo name={done ? 'flower' : active ? 'bud' : 'sprout'} size={16} />
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* === モードA・B：スクロール不要！選択＋リアル3Dころころ体験 === */}
      {mode !== 'playground' && currentRound && (
        <main className={`stage2-oneview ${hasFoundRoller ? 'state-rolled' : 'state-choosing'}`}>
          <div className={`choice2-grid ${hasFoundRoller ? 'compact-after-roll' : ''}`}>
            {currentRound.choices.map((choice) => {
              const isPlopped = ploppedIds.includes(choice.id);
              const isPlopAnimating = plopAnimId === choice.id;
              const isActiveOnStage = activePreview?.id === choice.id;
              const isRollerFound = hasFoundRoller && choice.rolls;
              const gentlyNudge = ploppedIds.length > 0 && choice.rolls && !hasFoundRoller;

              return (
                <button
                  key={`${currentRound.instanceId}-${choice.id}`}
                  type="button"
                  className={[
                    'choice2-card',
                    isPlopped ? 'is-plopped' : '',
                    isPlopAnimating ? 'anim-plop' : '',
                    isRollerFound ? 'is-rolled' : '',
                    isActiveOnStage ? 'is-stage-selected' : '',
                    gentlyNudge ? 'gentle-glow' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => handleChoiceTap(choice)}
                  aria-label={`${choice.label} を さわる`}
                >
                  {isPlopped && !choice.rolls && (
                    <span className="choice2-reaction-pill pill-plop">ぺたっ！</span>
                  )}
                  {isRollerFound && (
                    <>
                      <span className="choice2-reaction-pill pill-roll">ころころ！</span>
                      {/* テキスト「ころがる ほうに まるを つけましょう」の赤い大きな ○ スタンプ */}
                      <span className="choice2-red-circle" aria-hidden="true" />
                    </>
                  )}
                  <div className="choice2-illu-wrap">
                    <Item3DThumb kind={choice.illustration} size={hasFoundRoller ? 62 : 124} alt={choice.label} />
                  </div>
                  <div className="choice2-label">{choice.label}</div>
                </button>
              );
            })}
          </div>

          <section
            className={`hill2-track ${activePreview?.rolls ? 'has-rolling' : ''} ${hasFoundRoller ? 'expanded' : ''} ${activePreview && !activePreview.rolls ? 'has-plop' : ''}`}
            aria-live="polite"
            aria-label="ころころ たいけん ステージ"
          >
            {activePreview ? (
              <Rolling3DStage
                item={activePreview}
                animKey={stageAnimKey}
                onReplay={handleReplayPreview}
              />
            ) : (
              <div className="hill2-waiting">
                <span className="hill2-wait-hint">
                  <PhraseText text="うえの 絵を タッチすると ここで うごくよ！" />
                </span>
              </div>
            )}
          </section>

          {hasFoundRoller && (
            <div className="stage2-after-actions">
              <button
                type="button"
                className="btn2-replay"
                onClick={handleReplayPreview}
              >
                <Icon2yo name="replay" size={20} />
                <span>もういっかい</span>
              </button>
              <button
                type="button"
                className={`btn2-giant-next ${nextReady ? 'ready' : 'warming'}`}
                onClick={handleNext}
                disabled={!nextReady}
              >
                <span>{nextActionLabel}</span>
                <Icon2yo name={nextActionLabel === 'はなまるへ' ? 'hanamaru' : 'next'} size={20} />
              </button>
            </div>
          )}
        </main>
      )}

      {/* === モードC：じゆうに ころころ ひろば（1画面完結・全10個すべて動かしながら見える！） === */}
      {mode === 'playground' && (
        <main className="stage2-oneview playground-oneview">
          <section className={`hill2-track playground-hill ${pgActiveItem?.rolls ? 'has-rolling' : ''} ${pgActiveItem && !pgActiveItem.rolls ? 'has-plop' : ''}`}>
            {pgActiveItem ? (
              <Rolling3DStage
                item={pgActiveItem}
                animKey={pgAnimKey}
                onReplay={() => handlePlaygroundTap(pgActiveItem)}
              />
            ) : (
              <div className="hill2-waiting">
                <span className="hill2-wait-hint">
                  <PhraseText text="下の 絵を タッチして 3Dで あそぼう！" />
                </span>
              </div>
            )}
          </section>

          <div className="playground2-grid oneview-grid">
            {rollingData.playgroundItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`pg2-tile ${pgActiveItem?.id === item.id ? 'active' : ''}`}
                onClick={() => handlePlaygroundTap(item)}
              >
                <Item3DThumb kind={item.illustration} size={48} alt={item.label} />
                <span className="pg2-label">{item.label}</span>
              </button>
            ))}
          </div>
        </main>
      )}
    </div>
  );
}
