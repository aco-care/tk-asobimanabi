import React, { useEffect, useState } from 'react';
import Mascot2yo from './Mascot2yo';
import Icon2yo from './Icons2yo';
import BookArt2yo from './BookArt2yo';
import PhraseText from './PhraseText';
import { speak, stopSpeaking, sfx, isMuted, setMuted } from '../utils/speech2yo';

const FOODS = [
  { id: 'onigiri', name: 'おにぎり', speech: 'ぱくっ！おにぎり、おいしいねー！ありがとう！' },
  { id: 'mini_tomato', name: 'トマト', speech: 'ぱくっ！あまいトマト、おいしいねー！' },
  { id: 'broccoli', name: 'ブロッコリー', speech: 'ぱくっ！ブロッコリーも上手につまめたね！' },
];

/**
 * おはし の つかいかた（9月体験学習）
 * - たべものをタップすると、お箸がぱくぱく動いてピヨたまへ「あーん！」と食べさせてあげられる感覚あそび
 * - おうちのごはん時間で押せる「きょう おはし できたよ！」親子チャレンジボタン付き
 */
export default function ChopsticksStage({ onRecordDiscovery, onCompleteSession, onGoHome }) {
  const [pinching, setPinching] = useState(false);
  const [fedFood, setFedFood] = useState(null);
  const [fedCount, setFedCount] = useState(0);
  const [mutedUi, setMutedUi] = useState(() => isMuted());

  const [mascotMood, setMascotMood] = useState('idle');
  const [mascotSpeech, setMascotSpeech] = useState('おはしで ピヨたまに あーん！');
  const [isSpeaking, setIsSpeaking] = useState(false);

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
    say(
      'おはしで ピヨたまに あーん！',
      'お箸のあそびだよ！好きな食べ物をぽんっと触って、ピヨたまにあーんしてあげよう！'
    );
    return () => stopSpeaking();
  }, []);

  const toggleMute = () => {
    const next = !mutedUi;
    setMuted(next);
    setMutedUi(next);
    if (!next) sfx.tap();
  };

  const handleFeed = (food) => {
    setFedFood(food);
    setPinching(true);
    sfx.chomp();
    setTimeout(() => setPinching(false), 750);
    setFedCount((c) => c + 1);

    onRecordDiscovery({
      itemId: `chop_${food.id}`,
      label: `おはし（${food.name}）`,
      rolls: true,
      mode: 'chopsticks',
      pageRef: '9月体験学習',
    });

    say(`ぱくっ！${food.name} おいしいねー！`, food.speech, 'happy', 'happy');
  };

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

        <div className="stage2-title-pill sm">おはし たいけん</div>

        <button
          type="button"
          className="icon2-circle-btn sm"
          onClick={toggleMute}
          aria-label={mutedUi ? 'おとを オンにする' : 'おとを オフにする'}
        >
          <Icon2yo name={mutedUi ? 'sound_off' : 'sound_on'} size={24} />
        </button>
      </header>

      <main className="stage2-oneview">
        {/* 中央：ピヨたま＋ぱくぱく動くお箸ステージ */}
        <section className="chopstick-play-stage">
          <Mascot2yo
            mood={mascotMood}
            size={112}
            isSpeaking={isSpeaking}
            speech={mascotSpeech}
            onClick={() => {
              sfx.boing();
              say('あーん！どれを たべさせて くれる？', 'あーん！どの食べ物を食べさせてくれるかな？');
            }}
          />

          <div className={`chopstick-visual ${pinching ? 'pinching' : ''}`} aria-hidden="true">
            <svg viewBox="0 0 220 90" width="200" height="80">
              <line x1="20" y1="22" x2="188" y2={pinching ? 44 : 32} stroke="#D48A3B" strokeWidth="10" strokeLinecap="round" className="chop-top" />
              <line x1="20" y1="62" x2="188" y2={pinching ? 52 : 60} stroke="#B86B22" strokeWidth="10" strokeLinecap="round" className="chop-bot" />
            </svg>
            {fedFood && pinching && (
              <div className="chopstick-food-bite">
                <BookArt2yo kind={fedFood.id} size={52} />
              </div>
            )}
          </div>

          <p className="chopstick-parent-tip">
            <PhraseText text="おうちでも うえのおはしを ぱくぱく うごかしてみよう！" />
          </p>
        </section>

        {/* 3つの食べものカード */}
        <div className="chopstick-foods-row">
          {FOODS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`chopstick-food-btn ${fedFood?.id === f.id ? 'active' : ''}`}
              onClick={() => handleFeed(f)}
            >
              <BookArt2yo kind={f.id} size={66} />
              <span>{f.name}</span>
            </button>
          ))}
        </div>

        {/* おうちでできたよスタンプボタン */}
        <div className="stage2-after-actions single-btn">
          <button
            type="button"
            className="btn2-giant-next ready"
            onClick={() => {
              sfx.fanfare();
              stopSpeaking();
              onCompleteSession({
                activityId: 'chopsticks_life',
                modeLabel: 'おはし チャレンジ',
                icon: 'chopsticks',
              });
            }}
          >
            <Icon2yo name="hanamaru" size={24} />
            <span>{fedCount > 0 ? 'おはし できたよ！はなまるへ' : 'きょう おはし できたよ！'}</span>
          </button>
        </div>
      </main>
    </div>
  );
}
