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
            <svg viewBox="0 0 260 116" width="240" height="106">
              {/* かわいいお皿 */}
              <ellipse cx="192" cy="96" rx="54" ry="14" fill="#E8F6FF" stroke="#4A3735" strokeWidth="3.5" />
              <ellipse cx="192" cy="94" rx="38" ry="8" fill="#FFFFFF" opacity="0.8" />
              {/* 下のおはし（先が細く自然な木のお箸） */}
              <path d="M22 68 L188 70 C193 70 193 76 188 76 L22 80 Z" fill="#C27428" stroke="#4A3735" strokeWidth="3" strokeLinejoin="round" />
              {/* 上のおはし（ぱくぱく動く！） */}
              <path
                d={pinching ? 'M22 36 L188 56 C193 57 192 63 187 62 L22 48 Z' : 'M22 24 L188 40 C193 41 192 47 187 46 L22 36 Z'}
                fill="#E39B4B"
                stroke="#4A3735"
                strokeWidth="3"
                strokeLinejoin="round"
                className="chop-top"
              />
              {/* お箸をやさしく持つかわいい子どもの手 */}
              <path
                d="M16 42 C34 26 68 24 84 40 C92 48 86 68 72 78 C54 90 26 88 16 74 Z"
                fill="#FFD9B8"
                stroke="#4A3735"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              {/* 親指・人差し指の丸み */}
              <ellipse cx="76" cy="40" rx="18" ry="9" transform="rotate(8 76 40)" fill="#FFE3C9" stroke="#4A3735" strokeWidth="3" />
              <ellipse cx="64" cy="60" rx="16" ry="8" transform="rotate(-8 64 60)" fill="#FFD9B8" stroke="#4A3735" strokeWidth="3" />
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
