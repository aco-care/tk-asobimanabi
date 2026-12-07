import React, { useEffect, useMemo, useRef, useState } from 'react';
import rollingData from '../data/rolling-activity.json';
import Mascot2yo from './Mascot2yo';
import PhraseText from './PhraseText';
import { RollingIllustration } from './Illustrations2yo';
import { speak, stopSpeaking, sfx, isMuted, setMuted } from '../utils/speech2yo';

const NUDGE_MESSAGES = [
  {
    display: 'どっちが ころがるかな？すきな ほうを ぽんって さわって みようね〜！',
    speech: 'どっちが ころがるかな？すきな ほうお ぽんって さわって みようねー！',
  },
  {
    display: 'ゆっくりで いいよ〜！さわると ぴょんって うごくよ！',
    speech: 'ゆっくりで いいよー！さわると ぴょんって うごくよ！',
  },
];

export default function RollingStage({
  initialMode = 'everyday',
  onRecordDiscovery,
  onCompleteSession,
  onGoHome,
}) {
  const [mode, setMode] = useState(initialMode); // 'everyday' | 'shapes' | 'playground'
  const [roundIdx, setRoundIdx] = useState(0);
  const [mutedUi, setMutedUi] = useState(() => isMuted());

  // ラウンド内状態
  const [ploppedIds, setPloppedIds] = useState([]); // ころがらない物を触った履歴
  const [plopAnimId, setPlopAnimId] = useState(null);
  const [rolledChoice, setRolledChoice] = useState(null); // 転がしたアイテム
  const [rollAnimKey, setRollAnimKey] = useState(0); // もういっかい転がすための再アニメキー
  const [nextReady, setNextReady] = useState(false); // 連打誤タップ防止（少し待ってから次へ有効化）

  // じゆうあそび広場用
  const [pgActiveItem, setPgActiveItem] = useState(null);
  const [pgAnimKey, setPgAnimKey] = useState(0);

  // ピヨたまの状態
  const [mascotMood, setMascotMood] = useState('idle');
  const [mascotSpeech, setMascotSpeech] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const nudgeTimerRef = useRef(null);
  const lockTapRef = useRef(false);

  const rounds = useMemo(
    () => rollingData.rounds.filter((r) => r.mode === mode),
    [mode]
  );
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

  // ラウンド切り替え時のやさしい読み上げ＆初期化
  useEffect(() => {
    if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);
    setPloppedIds([]);
    setPlopAnimId(null);
    setRolledChoice(null);
    setNextReady(false);
    lockTapRef.current = false;

    if (mode === 'playground') {
      const msg = 'すきな ものを ぽんって さわって ころころ しよう！';
      say(msg, 'すきな ものお ぽんって さわって ころころ しよう！', 'happy', 'idle');
      return () => stopSpeaking();
    }

    if (currentRound) {
      say(currentRound.promptDisplay, currentRound.promptSpeech, 'talking', 'idle');
      // 9秒反応がなければピヨたまがやさしく声かけ
      nudgeTimerRef.current = setTimeout(() => {
        const nudge = NUDGE_MESSAGES[roundIdx % NUDGE_MESSAGES.length];
        say(nudge.display, nudge.speech, 'talking', 'idle');
      }, 9500);
    }

    return () => {
      if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);
      stopSpeaking();
    };
  }, [mode, roundIdx]);

  const handleModeSwitch = (nextMode) => {
    sfx.tap();
    stopSpeaking();
    setMode(nextMode);
    setRoundIdx(0);
    setPgActiveItem(null);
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
      say('えへへ！すきな ものを どんどん ころがしてね！', 'えへへ！すきな ものお どんどん ころがしてね！', 'happy', 'idle');
      return;
    }
    if (rolledChoice) {
      say(rolledChoice.repeatSpeech || rolledChoice.reactionDisplay, rolledChoice.repeatSpeech || rolledChoice.reactionSpeech, 'happy', 'happy');
    } else if (currentRound) {
      say(currentRound.promptDisplay, currentRound.promptSpeech, 'talking', 'idle');
    }
  };

  const handleChoiceTap = (choice) => {
    if (lockTapRef.current) return;
    if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);

    if (!choice.rolls) {
      // ころがらない物：ブザーは絶対に出さず、「ぺたっ・ごとん」の楽しい発見体験！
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

    // ころがる物：ころころ坂道アニメ＋きらきら音＋たっぷり褒め！
    const isRepeat = Boolean(rolledChoice && rolledChoice.id === choice.id);
    sfx.roll();
    setTimeout(() => sfx.praise(), 520);

    setRolledChoice(choice);
    setRollAnimKey((k) => k + 1);

    if (!isRepeat) {
      // 誤連打で即次画面へ行かないよう 600ms だけガード
      lockTapRef.current = true;
      setNextReady(false);
      setTimeout(() => {
        lockTapRef.current = false;
        setNextReady(true);
      }, 650);
    }

    onRecordDiscovery({
      itemId: choice.id,
      label: choice.label,
      rolls: true,
      mode,
      pageRef: currentRound?.pageRef || 'p.32〜35',
      isRepeat,
    });

    const d = isRepeat ? (choice.repeatSpeech || choice.reactionDisplay) : choice.reactionDisplay;
    const sp = isRepeat ? (choice.repeatSpeech || choice.reactionSpeech) : choice.reactionSpeech;
    say(d, sp, 'happy', 'happy');
  };

  const handleReplayRoll = () => {
    if (!rolledChoice) return;
    sfx.roll();
    setRollAnimKey((k) => k + 1);
    onRecordDiscovery({
      itemId: rolledChoice.id,
      label: rolledChoice.label,
      rolls: true,
      mode,
      pageRef: currentRound?.pageRef || 'p.32〜35',
      isRepeat: true,
    });
    const sp = rolledChoice.repeatSpeech || rolledChoice.reactionSpeech;
    say(sp, sp, 'happy', 'happy');
  };

  const handleNext = () => {
    if (!nextReady) return;
    sfx.tap();
    stopSpeaking();
    if (roundIdx + 1 < rounds.length) {
      setRoundIdx((i) => i + 1);
    } else {
      const modeObj = rollingData.modes.find((m) => m.id === mode);
      onCompleteSession({
        mode,
        modeLabel: modeObj ? `${modeObj.emoji} ${modeObj.shortLabel}` : 'ころころ かたち',
        sticker: mode === 'shapes' ? '🔵' : '🍉',
        roundsCount: rounds.length,
      });
    }
  };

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
    say(item.speech, item.speech, item.rolls ? 'happy' : 'curious', 'idle');
  };

  return (
    <div className="rolling-stage-screen">
      {/* 上部バー：大きめで安心なナビゲーション */}
      <header className="stage2-topbar">
        <button
          type="button"
          className="btn2-back"
          onClick={() => {
            sfx.tap();
            stopSpeaking();
            onGoHome();
          }}
          aria-label="おうちへ もどる"
        >
          🏠 おうち
        </button>

        <div className="stage2-title-pill">
          <span>{rollingData.title}</span>
        </div>

        <button
          type="button"
          className="icon2-circle-btn"
          onClick={toggleMute}
          aria-label={mutedUi ? 'おとを オンにする' : 'おとを オフにする'}
        >
          {mutedUi ? '🔇' : '🔊'}
        </button>
      </header>

      {/* 3つのあそびモード切替タブ（身近なもの / かたち / 自由あそび） */}
      <nav className="mode2-tabs" aria-label="あそびを えらぶ">
        {rollingData.modes.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`mode2-tab ${mode === m.id ? 'active' : ''}`}
            onClick={() => handleModeSwitch(m.id)}
          >
            <span className="mode2-tab-emoji">{m.emoji}</span>
            <span className="mode2-tab-text">{m.shortLabel}</span>
          </button>
        ))}
      </nav>

      {/* ピヨたま声かけバー（タップするといつでも優しく読み直し） */}
      <section className="stage2-mascot-bar">
        <Mascot2yo
          mood={mascotMood}
          size={104}
          compact
          isSpeaking={isSpeaking}
          speech={mascotSpeech}
          onClick={handleMascotTap}
        />
      </section>

      {/* === モードA・B：ころがる のは どっち？（p.32〜35 全ペア体験） === */}
      {mode !== 'playground' && currentRound && (
        <main className="stage2-play-area">
          {/* お花プログレス */}
          <div className="round2-progress" aria-label={`${roundIdx + 1}ばんめ / ぜんぶで ${rounds.length}こ`}>
            {rounds.map((r, i) => {
              const done = i < roundIdx || (i === roundIdx && Boolean(rolledChoice));
              const active = i === roundIdx;
              return (
                <div key={r.id} className={`flower-dot ${done ? 'done' : ''} ${active ? 'active' : ''}`}>
                  {done ? '🌸' : active ? '🌼' : '🌱'}
                </div>
              );
            })}
            <span className="page2-badge">{currentRound.pageRef}</span>
          </div>

          {/* 2つの超大型・押しやすいカード */}
          <div className="choice2-grid">
            {currentRound.choices.map((choice) => {
              const isPlopped = ploppedIds.includes(choice.id);
              const isPlopAnimating = plopAnimId === choice.id;
              const isRolled = rolledChoice?.id === choice.id;
              const gentlyNudge = ploppedIds.length > 0 && choice.rolls && !rolledChoice;

              return (
                <button
                  key={choice.id}
                  type="button"
                  className={[
                    'choice2-card',
                    isPlopped ? 'is-plopped' : '',
                    isPlopAnimating ? 'anim-plop' : '',
                    isRolled ? 'is-rolled' : '',
                    gentlyNudge ? 'gentle-glow' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => handleChoiceTap(choice)}
                  aria-label={`${choice.label} を さわる`}
                >
                  {isPlopped && !isRolled && (
                    <span className="choice2-reaction-pill pill-plop">💨 ぺたっ！とまるね</span>
                  )}
                  {isRolled && (
                    <span className="choice2-reaction-pill pill-roll">✨ ころころ〜！</span>
                  )}
                  <div className="choice2-illu-wrap">
                    <RollingIllustration kind={choice.illustration} size={146} />
                  </div>
                  <div className="choice2-label">{choice.label}</div>
                </button>
              );
            })}
          </div>

          {/* ころころ 草原の坂道トラック（実際に転がって見える感覚ステージ！） */}
          <section
            className={`hill2-track ${rolledChoice ? 'has-rolling' : ''}`}
            aria-live="polite"
            aria-label="ころころ たいけん ステージ"
          >
            <div className="hill2-sky-sparkles" aria-hidden="true">
              {rolledChoice && (
                <>
                  <span className="spark s1">✨</span>
                  <span className="spark s2">🌸</span>
                  <span className="spark s3">⭐</span>
                  <span className="spark s4">🎵</span>
                </>
              )}
            </div>

            {rolledChoice ? (
              <div className="hill2-active-stage">
                <button
                  key={rollAnimKey}
                  type="button"
                  className={`rolling-actor style-${rolledChoice.rollStyle || 'sphere'}`}
                  onClick={handleReplayRoll}
                  aria-label="もういっかい ころがす"
                >
                  <RollingIllustration kind={rolledChoice.illustration} size={96} />
                </button>
                <div className="hill2-ground" aria-hidden="true">
                  <span className="grass-tuft g1">🌱</span>
                  <span className="grass-tuft g2">🌼</span>
                  <span className="grass-tuft g3">🍀</span>
                </div>
              </div>
            ) : (
              <div className="hill2-waiting">
                <span className="hill2-wait-hint">
                  <PhraseText text="👆 すきな 絵を ぽんって タッチしてね！" />
                </span>
                <div className="hill2-ground" aria-hidden="true">
                  <span className="grass-tuft g1">🌱</span>
                  <span className="grass-tuft g2">🌼</span>
                  <span className="grass-tuft g3">🍀</span>
                </div>
              </div>
            )}
          </section>

          {/* 転がした後のアクションバー：もういっかい ころころ！ ＆ 超大きな「つぎへ」 */}
          {rolledChoice && (
            <div className="stage2-after-actions">
              <button
                type="button"
                className="btn2-replay"
                onClick={handleReplayRoll}
              >
                🔄 もういっかい ころころ！
              </button>
              <button
                type="button"
                className={`btn2-giant-next ${nextReady ? 'ready' : 'warming'}`}
                onClick={handleNext}
                disabled={!nextReady}
              >
                {roundIdx + 1 < rounds.length ? 'つぎへ ▶' : 'できたよ！はなまるへ 💮'}
              </button>
            </div>
          )}
        </main>
      )}

      {/* === モードC：じゆうに ころころ ひろば（感覚あそびフリープレイ） === */}
      {mode === 'playground' && (
        <main className="stage2-play-area">
          <section className={`hill2-track playground-hill ${pgActiveItem ? 'has-rolling' : ''}`}>
            {pgActiveItem ? (
              <div className="hill2-active-stage">
                <div
                  key={pgAnimKey}
                  className={
                    pgActiveItem.rolls
                      ? `rolling-actor style-${pgActiveItem.rollStyle || 'sphere'}`
                      : 'plopping-actor'
                  }
                >
                  <RollingIllustration kind={pgActiveItem.illustration} size={102} />
                </div>
                <div className="pg-status-chip">
                  {pgActiveItem.rolls ? `✨ ${pgActiveItem.label} ころころ〜！` : `💨 ${pgActiveItem.label} ごとん！`}
                </div>
                <div className="hill2-ground" aria-hidden="true">
                  <span className="grass-tuft g1">🌱</span>
                  <span className="grass-tuft g2">🌼</span>
                  <span className="grass-tuft g3">🍀</span>
                </div>
              </div>
            ) : (
              <div className="hill2-waiting">
                <span className="hill2-wait-hint">
                  <PhraseText text="🌈 下の 絵を さわると ここで ころころ うごくよ！" />
                </span>
                <div className="hill2-ground" aria-hidden="true">
                  <span className="grass-tuft g1">🌱</span>
                  <span className="grass-tuft g2">🌼</span>
                  <span className="grass-tuft g3">🍀</span>
                </div>
              </div>
            )}
          </section>

          <div className="playground2-grid">
            {rollingData.playgroundItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`pg2-tile ${pgActiveItem?.id === item.id ? 'active' : ''}`}
                onClick={() => handlePlaygroundTap(item)}
              >
                <RollingIllustration kind={item.illustration} size={82} />
                <span className="pg2-label">{item.label}</span>
              </button>
            ))}
          </div>
        </main>
      )}
    </div>
  );
}
