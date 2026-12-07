import React, { useEffect, useMemo, useRef, useState } from 'react';
import rollingData from '../data/rolling-activity.json';
import Mascot2yo from './Mascot2yo';
import PhraseText from './PhraseText';
import { RollingIllustration } from './Illustrations2yo';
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

/**
 * とんがり（円すい）のリアルな転がりアニメーション
 * 現実の円すいと同じく「とがった先（頂点）を中心に固定し、丸い底面がぐるっと円を描いて転がる」動きを表現します。
 */
function ConePivotRollScene({ animKey, onReplay }) {
  return (
    <button
      key={animKey}
      type="button"
      className="cone-pivot-scene"
      onClick={onReplay}
      aria-label="もういっかい とんがりを ころがす"
    >
      <svg viewBox="0 0 340 150" className="cone-pivot-svg" role="img" aria-label="さきっぽを中心に丸く転がる円すい">
        {/* 草のひろば（少し上から見た遠近感のある丸い広場） */}
        <ellipse cx="170" cy="84" rx="146" ry="58" fill="#A6EDB9" opacity="0.65" />

        {/* ころがる円形の点線トラック */}
        <ellipse
          cx="170"
          cy="82"
          rx="86"
          ry="44"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="4.5"
          strokeDasharray="10 8"
          opacity="0.92"
        />

        {/* 頂点（さきっぽ）の固定中心マーカー */}
        <circle cx="170" cy="82" r="9" fill="#FF758F" stroke="#FFFFFF" strokeWidth="3" />

        {/* 遠近感（縦を少し圧縮）の中で、頂点(170, 82)を軸に360度ぐるっと旋回して転がる円すい */}
        <g transform="translate(170, 82) scale(1, 0.56)">
          <g className="cone-orbit-rotator">
            {/* 底面が転がる軌跡のきらめき */}
            <circle cx="0" cy="0" r="84" fill="none" stroke="#FFD166" strokeWidth="7" strokeDasharray="90 450" strokeLinecap="round" opacity="0.7" />
            {/* 横倒しになった円すい本体：頂点が原点(0,0)に固定され、丸い底面が外側(x=84)で転がる */}
            <g className="cone-body-horizontal">
              {/* 地面のやわらかい影 */}
              <polygon points="0,4 82,-22 82,30" fill="rgba(45, 92, 62, 0.16)" />
              {/* 円すいの側面（頂点0,0から右へ広がる） */}
              <path
                d="M0 0 L80 -34 A16 34 0 0 1 80 34 Z"
                fill="#FFD166"
                stroke="#3A2E2E"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              {/* 側面のつや */}
              <line x1="16" y1="-4" x2="72" y2="-18" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.6" />
              {/* 丸い底面（ここが地面をぐるっと転がる！） */}
              <ellipse
                cx="80"
                cy="0"
                rx="16"
                ry="34"
                fill="#FFE699"
                stroke="#3A2E2E"
                strokeWidth="4.5"
              />
              {/* 底面が回転しているのがわかる模様ドット */}
              <circle cx="80" cy="-16" r="5" fill="#FF9457" />
              <circle cx="80" cy="16" r="5" fill="#FF9457" />
              {/* 頂点のぽんぽん */}
              <circle cx="0" cy="0" r="9" fill="#FF758F" stroke="#3A2E2E" strokeWidth="3.5" />
            </g>
          </g>
        </g>

        {/* やさしいガイドラベル */}
        <text x="170" y="142" textAnchor="middle" fill="#2E6B47" fontSize="13" fontWeight="900">
          さきっぽを ちゅうしんに くる〜ん！
        </text>
      </svg>
    </button>
  );
}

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
  const [ploppedIds, setPloppedIds] = useState([]);
  const [plopAnimId, setPlopAnimId] = useState(null);
  const [lastPloppedChoice, setLastPloppedChoice] = useState(null);
  const [plopStageKey, setPlopStageKey] = useState(0);

  const [rolledChoice, setRolledChoice] = useState(null);
  const [rollAnimKey, setRollAnimKey] = useState(0);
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

  useEffect(() => {
    if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);
    setPloppedIds([]);
    setPlopAnimId(null);
    setLastPloppedChoice(null);
    setRolledChoice(null);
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
      say('すきな 絵を さわってね！', 'えへへ！好きなものをどんどん転がしてね！', 'happy', 'idle');
      return;
    }
    if (rolledChoice) {
      say(
        rolledChoice.repeatDisplay || rolledChoice.reactionDisplay,
        rolledChoice.repeatSpeech || rolledChoice.reactionSpeech,
        'happy',
        'happy'
      );
    } else if (currentRound) {
      say(currentRound.promptDisplay, currentRound.promptSpeech, 'talking', 'idle');
    }
  };

  const handleChoiceTap = (choice) => {
    if (lockTapRef.current) return;
    if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);

    if (!choice.rolls) {
      // ころがらない物：下の草原でも「ごとん！ぺたっ！」と止まる様子をそのまま見せる
      sfx.plop();
      setPlopAnimId(null);
      requestAnimationFrame(() => setPlopAnimId(choice.id));
      if (!ploppedIds.includes(choice.id)) {
        setPloppedIds((prev) => [...prev, choice.id]);
      }
      if (!rolledChoice) {
        setLastPloppedChoice(choice);
        setPlopStageKey((k) => k + 1);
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

    // ころがる物：同じ画面の草原ステージで大きく転がる！
    const isRepeat = Boolean(rolledChoice && rolledChoice.id === choice.id);
    sfx.roll();
    setTimeout(() => sfx.praise(), 520);

    setLastPloppedChoice(null);
    setRolledChoice(choice);
    setRollAnimKey((k) => k + 1);

    if (!isRepeat) {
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
    const d = rolledChoice.repeatDisplay || rolledChoice.reactionDisplay;
    const sp = rolledChoice.repeatSpeech || rolledChoice.reactionSpeech;
    say(d, sp, 'happy', 'happy');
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
    say(item.display || item.label, item.speech, item.rolls ? 'happy' : 'curious', 'idle');
  };

  return (
    <div className={`rolling-stage-screen ${mode !== 'playground' ? 'single-screen-lock' : ''}`}>
      {/* 1行目：超コンパクトな統合トップバー（ホーム・モード切替・おと） */}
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
          🏠
        </button>

        <nav className="mode2-pills-inline" aria-label="あそびを えらぶ">
          {rollingData.modes.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`mode2-pill-btn ${mode === m.id ? 'active' : ''}`}
              onClick={() => handleModeSwitch(m.id)}
            >
              <span>{m.emoji}</span>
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
          {mutedUi ? '🔇' : '🔊'}
        </button>
      </header>

      {/* 2行目：ピヨたま声かけ ＋ お花プログレス（1画面に収まるスリム設計） */}
      <section className="stage2-mascot-strip">
        <Mascot2yo
          mood={mascotMood}
          size={68}
          compact
          isSpeaking={isSpeaking}
          speech={mascotSpeech}
          onClick={handleMascotTap}
        />
        {mode !== 'playground' && currentRound && (
          <div className="round2-mini-dots" aria-label={`${roundIdx + 1}ばんめ / ぜんぶで ${rounds.length}こ`}>
            {rounds.map((r, i) => {
              const done = i < roundIdx || (i === roundIdx && Boolean(rolledChoice));
              const active = i === roundIdx;
              return (
                <span key={r.id} className={`mini-dot ${done ? 'done' : ''} ${active ? 'active' : ''}`}>
                  {done ? '🌸' : active ? '🌼' : '🌱'}
                </span>
              );
            })}
          </div>
        )}
      </section>

      {/* === モードA・B：スクロール不要！選択＋ころころ体験が1画面に収まる === */}
      {mode !== 'playground' && currentRound && (
        <main className={`stage2-oneview ${rolledChoice ? 'state-rolled' : 'state-choosing'}`}>
          {/* 上段：2つの大きなイラストカード（転がし中はスリムに収まって下の体験を主役に！） */}
          <div className={`choice2-grid ${rolledChoice ? 'compact-after-roll' : ''}`}>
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
                    <span className="choice2-reaction-pill pill-plop">💨 ぺたっ！</span>
                  )}
                  {isRolled && (
                    <span className="choice2-reaction-pill pill-roll">✨ ころころ！</span>
                  )}
                  <div className="choice2-illu-wrap">
                    <RollingIllustration kind={choice.illustration} size={rolledChoice ? 74 : 122} />
                  </div>
                  <div className="choice2-label">{choice.label}</div>
                </button>
              );
            })}
          </div>

          {/* 中段：同じ画面内に常に大きく見える「ころころ草原ステージ」 */}
          <section
            className={`hill2-track ${rolledChoice ? 'has-rolling expanded' : ''} ${lastPloppedChoice ? 'has-plop' : ''}`}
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
              rolledChoice.rollStyle === 'cone' ? (
                <ConePivotRollScene animKey={rollAnimKey} onReplay={handleReplayRoll} />
              ) : (
                <div className="hill2-active-stage">
                  {/* 円柱（びん・缶・えんぴつ・つつ）用のころころ風すじライン */}
                  {rolledChoice.rollStyle === 'cylinder' && (
                    <div key={`trail-${rollAnimKey}`} className="cylinder-roll-trail" aria-hidden="true" />
                  )}
                  <button
                    key={rollAnimKey}
                    type="button"
                    className={`rolling-actor style-${rolledChoice.rollStyle || 'sphere'}`}
                    onClick={handleReplayRoll}
                    aria-label="もういっかい ころがす"
                  >
                    <RollingIllustration kind={rolledChoice.illustration} size={94} />
                  </button>
                  <div className="hill2-ground" aria-hidden="true">
                    <span>🌱</span>
                    <span>🌼</span>
                    <span>🍀</span>
                  </div>
                </div>
              )
            ) : lastPloppedChoice ? (
              <div className="hill2-active-stage">
                <div key={plopStageKey} className="plopping-actor">
                  <RollingIllustration kind={lastPloppedChoice.illustration} size={86} />
                </div>
                <div className="pg-status-chip plop-chip">💨 ぺたっ！とまるね〜</div>
                <div className="hill2-ground" aria-hidden="true">
                  <span>🌱</span>
                  <span>🌼</span>
                  <span>🍀</span>
                </div>
              </div>
            ) : (
              <div className="hill2-waiting">
                <span className="hill2-wait-hint">
                  <PhraseText text="👆 うえの 絵を さわると ここで ころころ！" />
                </span>
                <div className="hill2-ground" aria-hidden="true">
                  <span>🌱</span>
                  <span>🌼</span>
                  <span>🍀</span>
                </div>
              </div>
            )}
          </section>

          {/* 下段：転がしたらすぐ押せる2つの大型ボタン（スマホでも1画面内にぴったり収まる） */}
          {rolledChoice && (
            <div className="stage2-after-actions">
              <button
                type="button"
                className="btn2-replay"
                onClick={handleReplayRoll}
              >
                🔄 もういっかい
              </button>
              <button
                type="button"
                className={`btn2-giant-next ${nextReady ? 'ready' : 'warming'}`}
                onClick={handleNext}
                disabled={!nextReady}
              >
                {roundIdx + 1 < rounds.length ? 'つぎへ ▶' : '💮 はなまるへ'}
              </button>
            </div>
          )}
        </main>
      )}

      {/* === モードC：じゆうに ころころ ひろば === */}
      {mode === 'playground' && (
        <main className="stage2-play-area playground-layout">
          <section className={`hill2-track playground-hill ${pgActiveItem ? 'has-rolling' : ''}`}>
            {pgActiveItem ? (
              pgActiveItem.rollStyle === 'cone' ? (
                <ConePivotRollScene
                  animKey={pgAnimKey}
                  onReplay={() => handlePlaygroundTap(pgActiveItem)}
                />
              ) : (
                <div className="hill2-active-stage">
                  {pgActiveItem.rollStyle === 'cylinder' && (
                    <div key={`pg-trail-${pgAnimKey}`} className="cylinder-roll-trail" aria-hidden="true" />
                  )}
                  <div
                    key={pgAnimKey}
                    className={
                      pgActiveItem.rolls
                        ? `rolling-actor style-${pgActiveItem.rollStyle || 'sphere'}`
                        : 'plopping-actor'
                    }
                  >
                    <RollingIllustration kind={pgActiveItem.illustration} size={92} />
                  </div>
                  <div className="pg-status-chip">
                    {pgActiveItem.rolls ? `✨ ${pgActiveItem.label} ころころ〜！` : `💨 ${pgActiveItem.label} ごとん！`}
                  </div>
                  <div className="hill2-ground" aria-hidden="true">
                    <span>🌱</span>
                    <span>🌼</span>
                    <span>🍀</span>
                  </div>
                </div>
              )
            ) : (
              <div className="hill2-waiting">
                <span className="hill2-wait-hint">
                  <PhraseText text="🌈 下の 絵を さわって ころころ あそぼう！" />
                </span>
                <div className="hill2-ground" aria-hidden="true">
                  <span>🌱</span>
                  <span>🌼</span>
                  <span>🍀</span>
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
                <RollingIllustration kind={item.illustration} size={74} />
                <span className="pg2-label">{item.label}</span>
              </button>
            ))}
          </div>
        </main>
      )}
    </div>
  );
}
