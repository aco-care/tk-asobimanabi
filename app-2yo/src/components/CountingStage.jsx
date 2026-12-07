import React, { useEffect, useMemo, useState } from 'react';
import countingData from '../data/counting-2yo.json';
import Mascot2yo from './Mascot2yo';
import Icon2yo from './Icons2yo';
import BookArt2yo from './BookArt2yo';
import PhraseText from './PhraseText';
import { speak, stopSpeaking, sfx, isMuted, setMuted } from '../utils/speech2yo';

/**
 * いろんな かぞえかた 1〜3（テキスト p.27〜p.31 全12種・原文準拠）
 * - p.27〜28（どうぶつ・たべもの 6種・原文順）→ p.29〜31（しぜん・みぢか 6種・原文「さんそく」準拠）へ連続遷移
 * - テキストのねらい「声に出して繰り返し、いくつか読めるようにしましょう」に沿った「ききとりクイズ」モード付き
 */
export default function CountingStage({ onRecordDiscovery, onCompleteSession, onGoHome }) {
  const [tab, setTab] = useState('set_a'); // 'set_a' | 'set_b' | 'quiz'
  const [itemIdx, setItemIdx] = useState(0);
  const [count, setCount] = useState(0); // 0 -> 1 -> 2 -> 3
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizFound, setQuizFound] = useState(false);
  const [quizShakeId, setQuizShakeId] = useState(null);
  const [mutedUi, setMutedUi] = useState(() => isMuted());

  const [mascotMood, setMascotMood] = useState('idle');
  const [mascotSpeech, setMascotSpeech] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const items = useMemo(
    () => countingData.items.filter((it) => it.group === (tab === 'set_b' ? 'set_b' : 'set_a')),
    [tab]
  );
  const current = items[itemIdx % items.length];

  // 全12種から1問ずつ出題する「よみクイズ」（1〜3の助数詞を耳と絵で定着）
  const quizRounds = useMemo(() => {
    const all = countingData.items;
    return all.map((target, idx) => {
      const targetN = idx % 2 === 0 ? 1 : 3;
      const altItem = all[(idx + 3) % all.length];
      const altN = targetN === 1 ? 3 : 1;
      const targetChoice = {
        key: `${target.id}_${targetN}`,
        item: target,
        n: targetN,
        countInfo: target.counts[targetN - 1],
        isTarget: true,
      };
      const decoyChoice = {
        key: `${altItem.id}_${altN}`,
        item: altItem,
        n: altN,
        countInfo: altItem.counts[altN - 1],
        isTarget: false,
      };
      return {
        target: targetChoice,
        choices: idx % 2 === 0 ? [targetChoice, decoyChoice] : [decoyChoice, targetChoice],
      };
    });
  }, []);

  const currentQuiz = quizRounds[quizIdx % quizRounds.length];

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
    setCount(0);
    setQuizFound(false);
    setQuizShakeId(null);

    if (tab === 'quiz') {
      const t = currentQuiz.target;
      say(
        `「${t.item.name} ${t.countInfo.display}」は どれ？`,
        `${t.item.speechName}、${t.countInfo.display}！どっちかな？`,
        'talking',
        'idle'
      );
    } else if (current) {
      say(
        `${current.name}を かぞえよう！`,
        `${current.speechName}を数えてみよう！まんなかをぽんっと触ってね！`,
        'talking',
        'idle'
      );
    }
    return () => stopSpeaking();
  }, [tab, itemIdx, quizIdx]);

  const toggleMute = () => {
    const next = !mutedUi;
    setMuted(next);
    setMutedUi(next);
    if (!next) sfx.tap();
  };

  const handleAddOne = () => {
    const nextCount = count >= 3 ? 1 : count + 1;
    setCount(nextCount);
    sfx.chime(nextCount);
    if (nextCount === 3) {
      setTimeout(() => sfx.praise(), 280);
    }
    const info = current.counts[nextCount - 1];
    onRecordDiscovery({
      itemId: `count_${current.id}`,
      label: `${current.name}（${info.display}）`,
      rolls: true,
      mode: 'counting',
      pageRef: current.page,
      isRepeat: count >= 3,
    });
    say(
      `${current.name} ${info.display}！`,
      info.speech,
      nextCount === 3 ? 'happy' : 'talking',
      nextCount === 3 ? 'happy' : 'idle'
    );
  };

  const handleNext = () => {
    sfx.tap();
    stopSpeaking();
    if (tab === 'quiz') {
      if (quizIdx + 1 < quizRounds.length) {
        setQuizIdx((i) => i + 1);
      } else {
        onCompleteSession({
          activityId: 'counting_words',
          modeLabel: 'いろんな かぞえかた',
          icon: 'counting',
        });
      }
      return;
    }

    if (itemIdx + 1 < items.length) {
      setItemIdx((i) => i + 1);
    } else if (tab === 'set_a') {
      // p.27〜28 完了後は p.29〜31（しぜん・みぢか）へ自然につながる
      setTab('set_b');
      setItemIdx(0);
    } else {
      onCompleteSession({
        activityId: 'counting_words',
        modeLabel: 'いろんな かぞえかた',
        icon: 'counting',
      });
    }
  };

  const handleQuizTap = (choice) => {
    if (choice.isTarget) {
      setQuizFound(true);
      sfx.praise();
      onRecordDiscovery({
        itemId: `count_${choice.item.id}`,
        label: `${choice.item.name}（${choice.countInfo.display}）`,
        rolls: true,
        mode: 'counting',
        pageRef: choice.item.page,
      });
      say(
        `ピンポーン！${choice.item.name} ${choice.countInfo.display}！`,
        `やったー！${choice.countInfo.speech}`,
        'happy',
        'happy'
      );
    } else {
      sfx.plop();
      setQuizShakeId(choice.key);
      setTimeout(() => setQuizShakeId(null), 500);
      say(
        `こっちは ${choice.item.name} ${choice.countInfo.display}だよ！`,
        `こっちは、${choice.item.speechName}、${choice.countInfo.display}だよ！もう一つも見てみよう！`,
        'curious',
        'idle'
      );
    }
  };

  const currentCountObj = count > 0 ? current.counts[count - 1] : null;
  const nextLabel =
    tab === 'quiz'
      ? quizIdx + 1 < quizRounds.length
        ? 'つぎの クイズへ'
        : 'はなまるへ'
      : itemIdx + 1 < items.length
        ? 'つぎへ'
        : tab === 'set_a'
          ? 'しぜん・みぢかへ'
          : 'はなまるへ';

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

        <nav className="mode2-pills-inline" aria-label="かぞえかたを えらぶ">
          <button
            type="button"
            className={`mode2-pill-btn ${tab === 'set_a' ? 'active' : ''}`}
            onClick={() => { sfx.tap(); setTab('set_a'); setItemIdx(0); }}
          >
            どうぶつ
          </button>
          <button
            type="button"
            className={`mode2-pill-btn ${tab === 'set_b' ? 'active' : ''}`}
            onClick={() => { sfx.tap(); setTab('set_b'); setItemIdx(0); }}
          >
            しぜん
          </button>
          <button
            type="button"
            className={`mode2-pill-btn ${tab === 'quiz' ? 'active' : ''}`}
            onClick={() => { sfx.tap(); setTab('quiz'); setQuizIdx(0); }}
          >
            よみクイズ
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
          size={60}
          compact
          isSpeaking={isSpeaking}
          speech={mascotSpeech}
          onClick={() => {
            sfx.boing();
            if (tab === 'quiz') {
              const t = currentQuiz.target;
              say(
                `「${t.item.name} ${t.countInfo.display}」は どれ？`,
                `${t.item.speechName}、${t.countInfo.display}！どっちかな？`
              );
            } else if (currentCountObj) {
              say(`${current.name} ${currentCountObj.display}！`, currentCountObj.speech, 'happy', 'idle');
            } else {
              say(`${current.name}を かぞえよう！`, `${current.speechName}を数えてみよう！`);
            }
          }}
        />
        <div className="round2-mini-dots">
          {tab === 'quiz' ? (
            <span className="p2-pill-stat">
              {quizIdx + 1} / {quizRounds.length}
            </span>
          ) : (
            items.map((it, i) => (
              <span key={it.id} className="mini-dot-icon">
                <Icon2yo
                  name={i < itemIdx || (i === itemIdx && count === 3) ? 'flower' : i === itemIdx ? 'bud' : 'sprout'}
                  size={19}
                />
              </span>
            ))
          )}
        </div>
      </section>

      <main className="stage2-oneview">
        {tab !== 'quiz' ? (
          <>
            <button
              type="button"
              className={`counting-meadow-stage ${count > 0 ? 'has-items' : ''}`}
              onClick={handleAddOne}
              aria-label={`${current.name}を ふやして かぞえる`}
            >
              <div className="counting-header-badge">
                <span className="counting-item-name">{current.name}</span>
                {currentCountObj && (
                  <strong className="counting-word-pill">{currentCountObj.display}</strong>
                )}
              </div>

              <div className="counting-slots-row">
                {[1, 2, 3].map((slot) => (
                  <div key={slot} className={`counting-slot ${slot <= count ? 'filled' : 'empty'}`}>
                    {slot <= count ? (
                      <div className="counting-pop-art">
                        <BookArt2yo kind={current.id} size={90} />
                      </div>
                    ) : (
                      <span className="counting-empty-num">{slot}</span>
                    )}
                  </div>
                ))}
              </div>

              <span className="counting-tap-cue">
                <PhraseText
                  text={
                    count === 0
                      ? 'ここを ぽんっと タッチしてね！'
                      : count < 3
                        ? 'もう いっかい タッチして ふやそう！'
                        : '3つ そろったよ！タッチで もういっかい！'
                  }
                />
              </span>
            </button>

            <div className="stage2-after-actions">
              <button type="button" className="btn2-replay" onClick={handleAddOne}>
                <Icon2yo name="sparkle" size={20} />
                <span>{count < 3 ? 'ひとつ ふやす' : 'もういっかい'}</span>
              </button>
              <button
                type="button"
                className={`btn2-giant-next ${count >= 1 ? 'ready' : 'warming'}`}
                onClick={handleNext}
              >
                <span>{nextLabel}</span>
                <Icon2yo name="next" size={20} />
              </button>
            </div>
          </>
        ) : (
          /* よみクイズ：聞いて正しい個数・助数詞の絵を選ぶ（答え文字はタップ前非表示） */
          <div className="word-find-wrap">
            <div className="word-find-prompt">
              <strong className="word-find-target-text">
                {currentQuiz.target.item.name}・{currentQuiz.target.countInfo.display}
              </strong>
            </div>

            <div className="word-find-choices">
              {currentQuiz.choices.map((c) => {
                const isRightDone = quizFound && c.isTarget;
                const isShaking = quizShakeId === c.key;
                return (
                  <button
                    key={c.key}
                    type="button"
                    className={`word-choice-card word-pic-only-card count-quiz-card ${isRightDone ? 'found' : ''} ${isShaking ? 'wobble' : ''}`}
                    onClick={() => handleQuizTap(c)}
                    aria-label="かぞえかたの 絵をえらぶ"
                  >
                    {isRightDone && (
                      <span className="found-pill">
                        <Icon2yo name="hanamaru" size={18} />
                        <span>みつけた！</span>
                      </span>
                    )}
                    <div className={`count-quiz-cluster n-${c.n}`}>
                      {Array.from({ length: c.n }).map((_, idx) => (
                        <BookArt2yo key={idx} kind={c.item.id} size={c.n === 1 ? 102 : 60} />
                      ))}
                    </div>
                    {isRightDone && (
                      <strong className="word-choice-label revealed-word">
                        {c.countInfo.display}
                      </strong>
                    )}
                  </button>
                );
              })}
            </div>

            {quizFound && (
              <div className="stage2-after-actions">
                <button type="button" className="btn2-giant-next ready full-width" onClick={handleNext}>
                  <span>{nextLabel}</span>
                  <Icon2yo name="next" size={22} />
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
