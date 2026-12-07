import React, { useEffect, useMemo, useState } from 'react';
import countingData from '../data/counting-2yo.json';
import Mascot2yo from './Mascot2yo';
import Icon2yo from './Icons2yo';
import BookArt2yo from './BookArt2yo';
import PhraseText from './PhraseText';
import { speak, stopSpeaking, sfx, isMuted, setMuted } from '../utils/speech2yo';

/**
 * いろんな かぞえかた 1〜3（テキスト p.27〜p.31 全12種収録）
 * タッチするたびに 1→2→3 とイラストがぴょんっと増え、
 * 「いちわ！」「にわ！」「さんわ！」と日本語の豊かな助数詞をリズムよく体験できます。
 */
export default function CountingStage({ onRecordDiscovery, onCompleteSession, onGoHome }) {
  const [groupId, setGroupId] = useState('set_a'); // 'set_a' | 'set_b'
  const [itemIdx, setItemIdx] = useState(0);
  const [count, setCount] = useState(0); // 0 -> 1 -> 2 -> 3
  const [mutedUi, setMutedUi] = useState(() => isMuted());

  const [mascotMood, setMascotMood] = useState('idle');
  const [mascotSpeech, setMascotSpeech] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const items = useMemo(
    () => countingData.items.filter((it) => it.group === groupId),
    [groupId]
  );
  const current = items[itemIdx % items.length];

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
    if (current) {
      say(
        `${current.name}を かぞえよう！`,
        `${current.speechName}を数えてみよう！まんなかをぽんっと触ってね！`,
        'talking',
        'idle'
      );
    }
    return () => stopSpeaking();
  }, [groupId, itemIdx]);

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
    if (itemIdx + 1 < items.length) {
      setItemIdx((i) => i + 1);
    } else {
      onCompleteSession({
        activityId: 'counting_words',
        modeLabel: 'いろんな かぞえかた',
        icon: 'counting',
      });
    }
  };

  const currentCountObj = count > 0 ? current.counts[count - 1] : null;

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

        <nav className="mode2-pills-inline two-cols" aria-label="グループを えらぶ">
          <button
            type="button"
            className={`mode2-pill-btn ${groupId === 'set_a' ? 'active' : ''}`}
            onClick={() => { sfx.tap(); setGroupId('set_a'); setItemIdx(0); }}
          >
            どうぶつ・たべもの
          </button>
          <button
            type="button"
            className={`mode2-pill-btn ${groupId === 'set_b' ? 'active' : ''}`}
            onClick={() => { sfx.tap(); setGroupId('set_b'); setItemIdx(0); }}
          >
            しぜん・みぢか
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
            sfx.boing();
            if (currentCountObj) {
              say(`${current.name} ${currentCountObj.display}！`, currentCountObj.speech, 'happy', 'idle');
            } else {
              say(`${current.name}を かぞえよう！`, `${current.speechName}を数えてみよう！`);
            }
          }}
        />
        <div className="round2-mini-dots">
          {items.map((it, i) => (
            <span key={it.id} className="mini-dot-icon">
              <Icon2yo name={i < itemIdx || (i === itemIdx && count === 3) ? 'flower' : i === itemIdx ? 'bud' : 'sprout'} size={20} />
            </span>
          ))}
        </div>
      </section>

      <main className="stage2-oneview">
        {/* 中央の大きなタッチ草原（タップするたびに 1→2→3 と増える！） */}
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
                    <BookArt2yo kind={current.id} size={92} />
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

        {/* 下部アクションバー */}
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
            <span>{itemIdx + 1 < items.length ? 'つぎへ' : 'はなまるへ'}</span>
            <Icon2yo name="next" size={20} />
          </button>
        </div>
      </main>
    </div>
  );
}
