import React, { useEffect, useMemo, useState } from 'react';
import wordsData from '../data/words-2yo.json';
import Mascot2yo from './Mascot2yo';
import Icon2yo from './Icons2yo';
import BookArt2yo from './BookArt2yo';
import PhraseText from './PhraseText';
import { speak, stopSpeaking, sfx, isMuted, setMuted } from '../utils/speech2yo';

/**
 * は行・ま行 の ことば（テキスト p.4〜p.20）
 * 1画面にすっきり収まる3モード：
 * - おとあそび（絵カードをタッチして言葉を聴く）
 * - えさがし（ピヨたまが言った絵をタッチする：p.8〜10・16〜18）
 * - おなじもじ（はひふへほ／まみむめも の同じ文字タッチ：p.11〜12・19〜20）
 */
export default function WordPlayStage({ onRecordDiscovery, onCompleteSession, onGoHome }) {
  const [rowGroup, setRowGroup] = useState('ha'); // 'ha' | 'ma'
  const [subMode, setSubMode] = useState('find'); // 'cards' | 'find' | 'match'
  const [mutedUi, setMutedUi] = useState(() => isMuted());
  const [pageIdx, setPageIdx] = useState(0);
  const [roundIdx, setRoundIdx] = useState(0);
  const [foundHit, setFoundHit] = useState(false);
  const [activeCardId, setActiveCardId] = useState(null);

  const [mascotMood, setMascotMood] = useState('idle');
  const [mascotSpeech, setMascotSpeech] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const list = rowGroup === 'ha' ? wordsData.haRow : wordsData.maRow;
  const chars = rowGroup === 'ha' ? wordsData.haChars : wordsData.maChars;

  // おとあそびは6枚ずつページ送り（1画面に収まる！）
  const pageSize = 6;
  const totalPages = Math.ceil(list.length / pageSize);
  const cardPageItems = list.slice(pageIdx * pageSize, (pageIdx + 1) * pageSize);

  // えさがし（4ラウンド：各ラウンド2択の大きなカード）
  const findRounds = useMemo(() => {
    const picked = [0, 3, 6, 10, 15].map((idx) => list[idx % list.length]);
    return picked.slice(0, 4).map((target, i) => {
      const other = list[(i * 4 + 2) % list.length];
      const pair = i % 2 === 0 ? [target, other] : [other, target];
      return { target, choices: pair };
    });
  }, [list]);

  // おなじもじ（5文字から4ラウンド）
  const matchRounds = useMemo(() => {
    return chars.slice(0, 4).map((ch, i) => {
      const other = chars[(i + 2) % chars.length];
      const pair = i % 2 === 0 ? [ch, other] : [other, ch];
      return { target: ch, choices: pair };
    });
  }, [chars]);

  const currentFind = findRounds[roundIdx % findRounds.length];
  const currentMatch = matchRounds[roundIdx % matchRounds.length];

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
    setFoundHit(false);
    setActiveCardId(null);
    if (subMode === 'cards') {
      const label = rowGroup === 'ha' ? 'は行' : 'ま行';
      say(
        'すきな 絵を ぽんっと さわろう！',
        `${label}のことばだよ！好きな絵をぽんっと触って聞いてみよう！`,
        'talking',
        'idle'
      );
    } else if (subMode === 'find' && currentFind) {
      say(
        `「${currentFind.target.word}」は どれかな？`,
        `${currentFind.target.word}は、どれかな？触ってみよう！`,
        'talking',
        'idle'
      );
    } else if (subMode === 'match' && currentMatch) {
      say(
        `「${currentMatch.target}」と おなじ もじは どっち？`,
        `${currentMatch.target}と、同じ文字はどっちかな？`,
        'talking',
        'idle'
      );
    }
    return () => stopSpeaking();
  }, [rowGroup, subMode, roundIdx]);

  const toggleMute = () => {
    const next = !mutedUi;
    setMuted(next);
    setMutedUi(next);
    if (!next) sfx.tap();
  };

  const handleCardTap = (item) => {
    sfx.chime(item.word.length);
    setActiveCardId(item.id);
    onRecordDiscovery({
      itemId: `word_${item.id}`,
      label: item.word,
      rolls: true,
      mode: 'words',
      pageRef: item.page,
    });
    say(`「${item.kana}」の ${item.word}！`, item.speech, 'happy', 'idle');
  };

  const handleFindTap = (choice) => {
    setActiveCardId(choice.id);
    if (choice.id === currentFind.target.id) {
      sfx.praise();
      setFoundHit(true);
      onRecordDiscovery({
        itemId: `word_${choice.id}`,
        label: choice.word,
        rolls: true,
        mode: 'words_find',
        pageRef: choice.page,
      });
      say(`ピンポーン！「${choice.word}」みつけたね！`, `わぁーい！${choice.word}、よく見つけたね！すごいねー！`, 'happy', 'happy');
    } else {
      sfx.plop();
      onRecordDiscovery({
        itemId: `word_${choice.id}`,
        label: choice.word,
        rolls: false,
        mode: 'words_find',
        pageRef: choice.page,
      });
      say(
        `これは「${choice.word}」だよ！「${currentFind.target.word}」は どっちかな？`,
        `これは${choice.word}だよ！${currentFind.target.word}は、もう一つかな？触ってみよう！`,
        'curious',
        'idle'
      );
    }
  };

  const handleMatchTap = (ch) => {
    setActiveCardId(ch);
    if (ch === currentMatch.target) {
      sfx.praise();
      setFoundHit(true);
      onRecordDiscovery({
        itemId: `kana_${ch}`,
        label: `もじ「${ch}」`,
        rolls: true,
        mode: 'words_match',
        pageRef: rowGroup === 'ha' ? 'p.11・12' : 'p.19・20',
      });
      say(`おなじ「${ch}」だね！すごいねー！`, `やったー！同じ、${ch}、見つけたね！じょうずだねー！`, 'happy', 'happy');
    } else {
      sfx.plop();
      say(
        `これは「${ch}」だよ！「${currentMatch.target}」は どっちかな？`,
        `これは、${ch}、だよ！${currentMatch.target}は、もう一つかな？`,
        'curious',
        'idle'
      );
    }
  };

  const handleNextRound = () => {
    sfx.tap();
    stopSpeaking();
    const total = subMode === 'find' ? findRounds.length : matchRounds.length;
    if (roundIdx + 1 < total) {
      setRoundIdx((i) => i + 1);
    } else {
      onCompleteSession({
        activityId: 'hiragana_ha_ma',
        modeLabel: rowGroup === 'ha' ? 'は行のことば' : 'ま行のことば',
        icon: 'words_hama',
      });
    }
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

        <nav className="mode2-pills-inline" aria-label="あそびを えらぶ">
          <button
            type="button"
            className={`mode2-pill-btn ${subMode === 'find' ? 'active' : ''}`}
            onClick={() => { sfx.tap(); setSubMode('find'); setRoundIdx(0); }}
          >
            えさがし
          </button>
          <button
            type="button"
            className={`mode2-pill-btn ${subMode === 'cards' ? 'active' : ''}`}
            onClick={() => { sfx.tap(); setSubMode('cards'); setPageIdx(0); }}
          >
            ことば
          </button>
          <button
            type="button"
            className={`mode2-pill-btn ${subMode === 'match' ? 'active' : ''}`}
            onClick={() => { sfx.tap(); setSubMode('match'); setRoundIdx(0); }}
          >
            もじ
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

      {/* は行／ま行 切替スイッチ */}
      <div className="row-switch-bar">
        <button
          type="button"
          className={`row-switch-btn ${rowGroup === 'ha' ? 'active' : ''}`}
          onClick={() => { sfx.tap(); setRowGroup('ha'); setPageIdx(0); setRoundIdx(0); }}
        >
          は・ひ・ふ・へ・ほ
        </button>
        <button
          type="button"
          className={`row-switch-btn ${rowGroup === 'ma' ? 'active' : ''}`}
          onClick={() => { sfx.tap(); setRowGroup('ma'); setPageIdx(0); setRoundIdx(0); }}
        >
          ま・み・む・め・も
        </button>
      </div>

      <section className="stage2-mascot-strip">
        <Mascot2yo
          mood={mascotMood}
          size={62}
          compact
          isSpeaking={isSpeaking}
          speech={mascotSpeech}
          onClick={() => {
            sfx.boing();
            if (subMode === 'find' && currentFind) {
              say(`「${currentFind.target.word}」は どれかな？`, `${currentFind.target.word}は、どれかな？`);
            } else if (subMode === 'match' && currentMatch) {
              say(`「${currentMatch.target}」は どっち？`, `${currentMatch.target}は、どっちかな？`);
            } else {
              say('すきな 絵を ぽんっと さわろう！', '好きな絵をぽんっと触って聞いてみよう！');
            }
          }}
        />
      </section>

      {/* === モード1：えさがし（2択の大きな絵カード） === */}
      {subMode === 'find' && currentFind && (
        <main className="stage2-oneview">
          <div className="word-target-banner">
            <span className="word-target-kana">{currentFind.target.kana}</span>
            <strong className="word-target-word">{currentFind.target.word}</strong>
          </div>

          <div className="choice2-grid">
            {currentFind.choices.map((c) => {
              const isHit = foundHit && c.id === currentFind.target.id;
              const isOtherTapped = activeCardId === c.id && c.id !== currentFind.target.id;
              const revealed = isHit || isOtherTapped;
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`choice2-card word-pic-only-card ${isHit ? 'is-rolled' : ''} ${isOtherTapped ? 'is-plopped anim-plop' : ''}`}
                  onClick={() => handleFindTap(c)}
                  aria-label="絵をえらぶ"
                >
                  {isHit && <span className="choice2-reaction-pill pill-roll">みつけた！</span>}
                  {isOtherTapped && <span className="choice2-reaction-pill pill-plop">これは「{c.word}」</span>}
                  <BookArt2yo kind={c.id} size={136} />
                  {revealed && <span className="choice2-label revealed-word">{c.word}</span>}
                </button>
              );
            })}
          </div>

          {foundHit && (
            <div className="stage2-after-actions single-btn">
              <button type="button" className="btn2-giant-next ready" onClick={handleNextRound}>
                <PhraseText text={roundIdx + 1 < findRounds.length ? 'つぎの ことばへ' : 'はなまるへ すすむ'} />
                <Icon2yo name="next" size={20} />
              </button>
            </div>
          )}
        </main>
      )}

      {/* === モード2：おとあそび（全37語を6枚ずつ1画面でタッチ） === */}
      {subMode === 'cards' && (
        <main className="stage2-oneview">
          <div className="word-cards-grid">
            {cardPageItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`word-mini-card ${activeCardId === item.id ? 'active' : ''}`}
                onClick={() => handleCardTap(item)}
              >
                <span className="word-mini-kana">{item.kana}</span>
                <BookArt2yo kind={item.id} size={74} />
                <strong className="word-mini-label">{item.word}</strong>
              </button>
            ))}
          </div>

          <div className="word-pager">
            <button
              type="button"
              className="btn2-replay"
              onClick={() => { sfx.tap(); setPageIdx((p) => (p - 1 + totalPages) % totalPages); }}
            >
              まえの ページ
            </button>
            <span className="word-page-num">{pageIdx + 1} / {totalPages}</span>
            <button
              type="button"
              className="btn2-giant-next ready"
              onClick={() => { sfx.tap(); setPageIdx((p) => (p + 1) % totalPages); }}
            >
              つぎの ページ
            </button>
          </div>
        </main>
      )}

      {/* === モード3：おなじ もじ どっち？（p.11〜12・19〜20） === */}
      {subMode === 'match' && currentMatch && (
        <main className="stage2-oneview">
          <div className="kana-target-box">
            <span className="kana-target-hint">おなじ もじは どっち？</span>
            <div className="kana-giant-sample">{currentMatch.target}</div>
          </div>

          <div className="choice2-grid">
            {currentMatch.choices.map((ch) => {
              const isHit = foundHit && ch === currentMatch.target;
              const isOther = activeCardId === ch && ch !== currentMatch.target;
              return (
                <button
                  key={ch}
                  type="button"
                  className={`choice2-card kana-choice-card ${isHit ? 'is-rolled' : ''} ${isOther ? 'is-plopped anim-plop' : ''}`}
                  onClick={() => handleMatchTap(ch)}
                >
                  {isHit && <span className="choice2-reaction-pill pill-roll">おなじ！</span>}
                  <span className="kana-choice-char">{ch}</span>
                </button>
              );
            })}
          </div>

          {foundHit && (
            <div className="stage2-after-actions single-btn">
              <button type="button" className="btn2-giant-next ready" onClick={handleNextRound}>
                <PhraseText text={roundIdx + 1 < matchRounds.length ? 'つぎの もじへ' : 'はなまるへ すすむ'} />
                <Icon2yo name="next" size={20} />
              </button>
            </div>
          )}
        </main>
      )}
    </div>
  );
}
