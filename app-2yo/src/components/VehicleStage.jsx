import React, { useEffect, useState } from 'react';
import vehiclesData from '../data/vehicles-2yo.json';
import Mascot2yo from './Mascot2yo';
import Icon2yo from './Icons2yo';
import BookArt2yo from './BookArt2yo';
import PhraseText from './PhraseText';
import { speak, stopSpeaking, sfx, isMuted, setMuted } from '../utils/speech2yo';

/**
 * のりもの カード（9月カード学習）
 * 大きなカードをタップすると、合成効果音＋走る・飛ぶ・波を進むアニメーション＋やさしい読み上げ！
 */
export default function VehicleStage({ onRecordDiscovery, onCompleteSession, onGoHome }) {
  const [activeVehicle, setActiveVehicle] = useState(null);
  const [animKey, setAnimKey] = useState(0);
  const [playedIds, setPlayedIds] = useState([]);
  const [mutedUi, setMutedUi] = useState(() => isMuted());

  const [mascotMood, setMascotMood] = useState('idle');
  const [mascotSpeech, setMascotSpeech] = useState('すきな のりものを さわろう！');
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
    say('すきな のりものを さわろう！', 'のりものカードだよ！好きな乗り物をぽんっと触ってみてね！');
    return () => stopSpeaking();
  }, []);

  const toggleMute = () => {
    const next = !mutedUi;
    setMuted(next);
    setMutedUi(next);
    if (!next) sfx.tap();
  };

  const handleVehicleTap = (v) => {
    setActiveVehicle(v);
    setAnimKey((k) => k + 1);
    if (sfx[v.sfx]) sfx[v.sfx]();
    else sfx.horn();

    const isRepeat = playedIds.includes(v.id);
    if (!isRepeat) {
      setPlayedIds((prev) => [...prev, v.id]);
    }

    onRecordDiscovery({
      itemId: `veh_${v.id}`,
      label: v.name,
      rolls: true,
      mode: 'vehicles',
      pageRef: '9月カード学習',
      isRepeat,
    });

    say(`${v.soundText} ${v.name}！`, v.speech, 'happy', 'idle');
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

        <div className="stage2-title-pill sm">のりもの カード</div>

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
            if (activeVehicle) {
              say(`${activeVehicle.soundText} ${activeVehicle.name}！`, activeVehicle.speech, 'happy', 'idle');
            } else {
              say('すきな のりものを さわろう！', '好きな乗り物をぽんっと触ってね！');
            }
          }}
        />
      </section>

      <main className="stage2-oneview">
        {/* 走行・飛行・航海ステージ */}
        <section className={`vehicle-stage-track motion-bg-${activeVehicle?.motion || 'drive'}`}>
          {activeVehicle ? (
            <button
              key={animKey}
              type="button"
              className={`vehicle-actor motion-${activeVehicle.motion}`}
              onClick={() => handleVehicleTap(activeVehicle)}
              aria-label="もういっかい うごかす"
            >
              <BookArt2yo kind={activeVehicle.id} size={96} />
            </button>
          ) : (
            <span className="hill2-wait-hint">
              <PhraseText text="下の のりものを タッチすると はしるよ！" />
            </span>
          )}
          {activeVehicle && (
            <span className="vehicle-sound-badge">{activeVehicle.soundText} {activeVehicle.name}</span>
          )}
        </section>

        {/* 8台ののりものグリッド（1画面にすっきり収まる 4×2 / 2×4） */}
        <div className="vehicle-cards-grid">
          {vehiclesData.vehicles.map((v) => (
            <button
              key={v.id}
              type="button"
              className={`vehicle-tile ${activeVehicle?.id === v.id ? 'active' : ''}`}
              onClick={() => handleVehicleTap(v)}
            >
              <BookArt2yo kind={v.id} size={58} />
              <span>{v.name}</span>
            </button>
          ))}
        </div>

        {playedIds.length >= 2 && (
          <div className="stage2-after-actions single-btn">
            <button
              type="button"
              className="btn2-giant-next ready"
              onClick={() => {
                sfx.tap();
                stopSpeaking();
                onCompleteSession({
                  activityId: 'vehicle_cards',
                  modeLabel: 'のりもの カード',
                  icon: 'vehicles',
                });
              }}
            >
              <span>たくさん あそんだね！はなまるへ</span>
              <Icon2yo name="next" size={20} />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
