import React, { useEffect, useMemo, useRef, useState } from 'react';
import wordsData from '../data/words-2yo.json';
import Mascot2yo from './Mascot2yo';
import Icon2yo from './Icons2yo';
import BookArt2yo from './BookArt2yo';
import { speak, stopSpeaking, sfx, isMuted, setMuted } from '../utils/speech2yo';

const LINE_COLORS = ['#FF758F', '#FF9457', '#48C78E', '#58B4F5', '#9B7BF7'];

/**
 * は行・ま行 の ことば（テキスト p.4〜p.20 完全準拠）
 * 1. 50おん（p.4）：全46文字のひらがな50音表（縦並び右→左・タッチ読み上げ＋ぜんぶよむ）
 * 2. ことば（p.5〜7 / p.13〜15）：テキスト通りのページ別6語カード
 * 3. せんむすび（p.8〜10 / p.16〜18）：全30問（5問×6ページ）・絵だけの左列と言葉の右列を線で結ぶ
 * 4. おなじもじ（p.11〜12 / p.19〜20）：全40ペア（3列×5文字×4ページ・「ほ」「も」完備）を線で結ぶ
 */
export default function WordPlayStage({ onRecordDiscovery, onCompleteSession, onGoHome }) {
  const [subMode, setSubMode] = useState('senmusubi'); // 'gojuon' | 'cards' | 'senmusubi' | 'kana'
  const [rowKey, setRowKey] = useState('ha'); // 'ha' | 'ma'
  const [cardPage, setCardPage] = useState(0); // 0..2 (p.5/6/7 or p.13/14/15)
  const [matchPageIdx, setMatchPageIdx] = useState(0); // 0..2 (p.8/9/10 or p.16/17/18)
  const [kanaPageIdx, setKanaPageIdx] = useState(0); // 0..1 (p.11/12 or p.19/20)
  const [mutedUi, setMutedUi] = useState(() => isMuted());

  // 50音表（p.4）状態
  const [activeGojuonChar, setActiveGojuonChar] = useState('');
  const [readingAllGojuon, setReadingAllGojuon] = useState(false);
  const readAllTimerRef = useRef(null);

  // ことばカード（p.5〜7 / p.13〜15）状態
  const [activeCardId, setActiveCardId] = useState(null);

  // 言葉と絵の線結び（p.8〜10 / p.16〜18）状態
  const [selectedWordId, setSelectedWordId] = useState(null);
  const [matchedWordIds, setMatchedWordIds] = useState([]);
  const [shakePicId, setShakePicId] = useState(null);

  // 同じ文字の3列線結び（p.11〜12 / p.19〜20）状態
  // step 0: 右→中（5本）、step 1: 中→左（5本）
  const [kanaStep, setKanaStep] = useState(0);
  const [selectedKana, setSelectedKana] = useState(null);
  const [matchedRM, setMatchedRM] = useState([]); // 右↔中で結んだ文字配列
  const [matchedML, setMatchedML] = useState([]); // 中↔左で結んだ文字配列
  const [shakeKanaKey, setShakeKanaKey] = useState(null);

  // ピヨたま状態
  const [mascotMood, setMascotMood] = useState('idle');
  const [mascotSpeech, setMascotSpeech] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  // 全単語辞書
  const wordMap = useMemo(() => {
    const m = {};
    for (const w of [...wordsData.haRow, ...wordsData.maRow]) m[w.id] = w;
    return m;
  }, []);

  // テキスト通りの6語×3ページ（へやはp.9線結び登場のためカード一覧から分離し端数1枚ページを解消）
  const cardWordsAll = useMemo(
    () => (rowKey === 'ha' ? wordsData.haRow : wordsData.maRow).filter((w) => !w.cardHidden),
    [rowKey]
  );
  const cardPagesCount = Math.ceil(cardWordsAll.length / 6); // ちょうど3ページ
  const pageWords = cardWordsAll.slice(cardPage * 6, cardPage * 6 + 6);
  const cardPageLabels = rowKey === 'ha' ? ['p.5', 'p.6', 'p.7'] : ['p.13', 'p.14', 'p.15'];

  // 線結びページデータ
  const matchPages = wordsData.wordMatchPages[rowKey];
  const currentMatchPage = matchPages[matchPageIdx] || matchPages[0];
  const allWordsMatched = matchedWordIds.length >= currentMatchPage.rightWords.length;

  // 3列同じ文字線結びページデータ
  const kanaPages = wordsData.kanaMatchPages[rowKey];
  const currentKanaPage = kanaPages[kanaPageIdx] || kanaPages[0];
  const allKanaPageDone = matchedRM.length >= 5 && matchedML.length >= 5;

  const stopReadAll = () => {
    if (readAllTimerRef.current) {
      clearTimeout(readAllTimerRef.current);
      readAllTimerRef.current = null;
    }
    setReadingAllGojuon(false);
  };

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

  // モード・行・ページ切り替え時の初期化と声かけ
  useEffect(() => {
    stopReadAll();
    setActiveCardId(null);
    setShakePicId(null);
    setShakeKanaKey(null);

    if (subMode === 'gojuon') {
      say('すきな もじを ぽんっと さわろう！', 'あいうえおの表だよ！好きな文字をぽんっと触ってみよう！');
    } else if (subMode === 'cards') {
      const label = rowKey === 'ha' ? 'は・ひ・ふ・へ・ほ' : 'ま・み・む・め・も';
      say(`${label}を さわって きこう！`, `${label}の言葉だよ！好きな絵をぽんっと触ってみよう！`);
    } else if (subMode === 'senmusubi') {
      setMatchedWordIds([]);
      const firstId = currentMatchPage.rightWords[0];
      setSelectedWordId(firstId);
      const firstWord = wordMap[firstId];
      say(
        `「${firstWord.word}」の えと むすぼう！`,
        `${firstWord.word}！同じ絵をぽんっと触って、線で結ぼう！`
      );
    } else if (subMode === 'kana') {
      setKanaStep(0);
      setMatchedRM([]);
      setMatchedML([]);
      const firstCh = currentKanaPage.right[0];
      setSelectedKana(firstCh);
      say(
        `おなじ「${firstCh}」を むすぼう！`,
        `同じ文字、「${firstCh}」を見つけて線で結ぼう！`
      );
    }
    return () => {
      stopReadAll();
      stopSpeaking();
    };
  }, [subMode, rowKey, cardPage, matchPageIdx, kanaPageIdx]);

  const toggleMute = () => {
    const next = !mutedUi;
    setMuted(next);
    setMutedUi(next);
    if (!next) sfx.tap();
  };

  // === 1. 50音表（p.4 全46文字） ===
  const handleGojuonTap = (ch) => {
    if (!ch) return;
    stopReadAll();
    sfx.chime(2);
    setActiveGojuonChar(ch);
    onRecordDiscovery({
      itemId: `kana_${ch}`,
      label: `50おん「${ch}」`,
      rolls: true,
      mode: 'words',
      pageRef: 'p.4',
    });
    say(`「${ch}」！`, `${ch}！`, 'happy', 'idle');
  };

  const handleReadAllGojuon = () => {
    if (readingAllGojuon) {
      stopReadAll();
      stopSpeaking();
      return;
    }
    const flat = wordsData.gojuonColumns.flatMap((col) => col.chars.filter(Boolean));
    setReadingAllGojuon(true);
    let idx = 0;

    const nextChar = () => {
      if (idx >= flat.length) {
        setReadingAllGojuon(false);
        sfx.praise();
        say('あいうえお ぜんぶ よめたね！', 'あいうえお、全部聞けたねー！すごいすごい！', 'happy', 'happy');
        return;
      }
      const ch = flat[idx];
      idx += 1;
      setActiveGojuonChar(ch);
      setMascotSpeech(`「${ch}」`);
      setMascotMood('talking');
      speak(ch, ch, {
        onEnd: () => {
          readAllTimerRef.current = setTimeout(nextChar, 180);
        },
      });
    };
    nextChar();
  };

  // === 2. ことばカード（p.5〜7 / p.13〜15） ===
  const handleCardTap = (w) => {
    sfx.chime(2);
    setActiveCardId(w.id);
    onRecordDiscovery({
      itemId: `word_${w.id}`,
      label: w.word,
      rolls: true,
      mode: 'words',
      pageRef: w.page,
    });
    say(`${w.kana}・${w.word}！`, w.speech, 'happy', 'idle');
  };

  // === 3. 言葉と絵の線結び（p.8〜10 / p.16〜18 全30問） ===
  const handleSelectMatchWord = (wId) => {
    if (matchedWordIds.includes(wId)) {
      const w = wordMap[wId];
      sfx.tap();
      say(`${w.word}！`, w.speech, 'happy', 'idle');
      return;
    }
    sfx.tap();
    setSelectedWordId(wId);
    const w = wordMap[wId];
    say(`「${w.word}」の えは どれ？`, `${w.word}！同じ絵をぽんっと触ってね！`);
  };

  const handleTapMatchPic = (picId) => {
    if (matchedWordIds.includes(picId)) {
      const w = wordMap[picId];
      sfx.tap();
      say(`${w.word}！`, w.speech, 'happy', 'idle');
      return;
    }

    const activeTarget =
      selectedWordId && !matchedWordIds.includes(selectedWordId)
        ? selectedWordId
        : currentMatchPage.rightWords.find((id) => !matchedWordIds.includes(id));

    if (!activeTarget) return;

    if (picId === activeTarget) {
      const nextMatched = [...matchedWordIds, picId];
      setMatchedWordIds(nextMatched);
      sfx.chime(nextMatched.length);
      const w = wordMap[picId];
      onRecordDiscovery({
        itemId: `word_${w.id}`,
        label: w.word,
        rolls: true,
        mode: 'words_find',
        pageRef: currentMatchPage.page,
      });

      const nextUnmatched = currentMatchPage.rightWords.find((id) => !nextMatched.includes(id));
      if (nextUnmatched) {
        setSelectedWordId(nextUnmatched);
        const nw = wordMap[nextUnmatched];
        say(
          `${w.word} むすべた！つぎは「${nw.word}」`,
          `ピンポーン！${w.word}！つぎは、${nw.word}の絵を探してみよう！`,
          'happy',
          'idle'
        );
      } else {
        setSelectedWordId(null);
        setTimeout(() => sfx.praise(), 240);
        say(
          `${currentMatchPage.page} ぜんぶ むすべたよ！すごい！`,
          `やったー！${w.word}！5つ全部、線で結べたねー！すごーい！`,
          'happy',
          'happy'
        );
      }
    } else {
      sfx.plop();
      setShakePicId(picId);
      setTimeout(() => setShakePicId(null), 460);
      const picked = wordMap[picId];
      const target = wordMap[activeTarget];
      say(
        `これは「${picked.word}」！「${target.word}」は どれかな？`,
        `これは${picked.word}だよ！${target.word}の絵はどれかな？`,
        'curious',
        'idle'
      );
    }
  };

  // === 4. 同じ文字の3列線結び（p.11〜12 / p.19〜20 全40ペア） ===
  const handleSelectKanaSource = (ch, colType) => {
    // colType === 'right' (step 0) or 'mid' (step 1)
    if (colType === 'right' && kanaStep === 0 && !matchedRM.includes(ch)) {
      sfx.tap();
      setSelectedKana(ch);
      say(`おなじ「${ch}」を むすぼう！`, `「${ch}」！まんなかの「${ch}」を触ってね！`);
    } else if (colType === 'mid' && kanaStep === 1 && !matchedML.includes(ch)) {
      sfx.tap();
      setSelectedKana(ch);
      say(`おなじ「${ch}」を むすぼう！`, `「${ch}」！ひだりの「${ch}」を触ってね！`);
    }
  };

  const handleTapKanaTarget = (ch, colType) => {
    if (kanaStep === 0 && colType === 'mid') {
      if (matchedRM.includes(ch)) return;
      const targetCh =
        selectedKana && !matchedRM.includes(selectedKana)
          ? selectedKana
          : currentKanaPage.right.find((c) => !matchedRM.includes(c));
      if (!targetCh) return;

      if (ch === targetCh) {
        const nextRM = [...matchedRM, ch];
        setMatchedRM(nextRM);
        sfx.chime(nextRM.length);
        onRecordDiscovery({
          itemId: `kana_${ch}`,
          label: `もじ「${ch}」`,
          rolls: true,
          mode: 'words_match',
          pageRef: currentKanaPage.page,
        });

        const remain = currentKanaPage.right.find((c) => !nextRM.includes(c));
        if (remain) {
          setSelectedKana(remain);
          say(`「${ch}」できた！つぎは「${remain}」`, `ピンポーン！${ch}！つぎは、${remain}を結ぼう！`, 'happy', 'idle');
        } else {
          // 右→中 5本完了！そのまま中→左 5本へ
          setKanaStep(1);
          const firstMid = currentKanaPage.mid[0];
          setSelectedKana(firstMid);
          setTimeout(() => sfx.praise(), 220);
          say(
            `すごい！こんどは ひだりの「${firstMid}」と むすぼう！`,
            `やったー！こんどは左の列の「${firstMid}」と結んでみよう！`,
            'happy',
            'idle'
          );
        }
      } else {
        sfx.plop();
        setShakeKanaKey(`mid-${ch}`);
        setTimeout(() => setShakeKanaKey(null), 460);
        say(`これは「${ch}」！「${targetCh}」は どれかな？`, `これは${ch}だよ！${targetCh}はどこかな？`, 'curious', 'idle');
      }
    } else if (kanaStep === 1 && colType === 'left') {
      if (matchedML.includes(ch)) return;
      const targetCh =
        selectedKana && !matchedML.includes(selectedKana)
          ? selectedKana
          : currentKanaPage.mid.find((c) => !matchedML.includes(c));
      if (!targetCh) return;

      if (ch === targetCh) {
        const nextML = [...matchedML, ch];
        setMatchedML(nextML);
        sfx.chime(nextML.length);
        onRecordDiscovery({
          itemId: `kana_${ch}`,
          label: `もじ「${ch}」`,
          rolls: true,
          mode: 'words_match',
          pageRef: currentKanaPage.page,
        });

        const remain = currentKanaPage.mid.find((c) => !nextML.includes(c));
        if (remain) {
          setSelectedKana(remain);
          say(`「${ch}」できた！つぎは「${remain}」`, `ピンポーン！${ch}！つぎは、${remain}を結ぼう！`, 'happy', 'idle');
        } else {
          setSelectedKana(null);
          setTimeout(() => sfx.fanfare(), 220);
          say(
            `${currentKanaPage.page} ぜんぶ むすべたよ！すごーい！`,
            `わぁーい！全部同じ文字で結べたねー！すごーい！`,
            'happy',
            'happy'
          );
        }
      } else {
        sfx.plop();
        setShakeKanaKey(`left-${ch}`);
        setTimeout(() => setShakeKanaKey(null), 460);
        say(`これは「${ch}」！「${targetCh}」は どれかな？`, `これは${ch}だよ！${targetCh}はどこかな？`, 'curious', 'idle');
      }
    }
  };

  // === 次ページ／完了導線 ===
  const handleNextMatchPage = () => {
    sfx.tap();
    stopSpeaking();
    if (matchPageIdx + 1 < matchPages.length) {
      setMatchPageIdx((p) => p + 1);
    } else if (rowKey === 'ha') {
      setRowKey('ma');
      setMatchPageIdx(0);
    } else {
      onCompleteSession({
        activityId: 'hiragana_ha_ma',
        modeLabel: 'は行・ま行 の ことば',
        icon: 'words_hama',
      });
    }
  };

  const handleNextKanaPage = () => {
    sfx.tap();
    stopSpeaking();
    if (kanaPageIdx + 1 < kanaPages.length) {
      setKanaPageIdx((p) => p + 1);
    } else if (rowKey === 'ha') {
      setRowKey('ma');
      setKanaPageIdx(0);
    } else {
      onCompleteSession({
        activityId: 'hiragana_ha_ma',
        modeLabel: 'は行・ま行 の おなじもじ',
        icon: 'words_hama',
      });
    }
  };

  // 5行レイアウトのSVG Y座標（0..100のビューボックス上で各行の中心：10, 30, 50, 70, 90）
  const rowCenterY = (idx) => 10 + idx * 20;

  return (
    <div className="rolling-stage-screen single-screen-lock">
      {/* トップバー：4モード（50おん / ことば / せんむすび / おなじもじ） */}
      <header className="stage2-topbar">
        <button
          type="button"
          className="icon2-circle-btn sm"
          onClick={() => { sfx.tap(); stopReadAll(); stopSpeaking(); onGoHome(); }}
          aria-label="おうちへ もどる"
        >
          <Icon2yo name="home" size={24} />
        </button>

        <nav className="mode2-pills-inline four-cols" aria-label="あそびかたを えらぶ">
          <button
            type="button"
            className={`mode2-pill-btn ${subMode === 'gojuon' ? 'active' : ''}`}
            onClick={() => { sfx.tap(); setSubMode('gojuon'); }}
          >
            50おん
          </button>
          <button
            type="button"
            className={`mode2-pill-btn ${subMode === 'cards' ? 'active' : ''}`}
            onClick={() => { sfx.tap(); setSubMode('cards'); setCardPage(0); }}
          >
            ことば
          </button>
          <button
            type="button"
            className={`mode2-pill-btn ${subMode === 'senmusubi' ? 'active' : ''}`}
            onClick={() => { sfx.tap(); setSubMode('senmusubi'); setMatchPageIdx(0); }}
          >
            せんむすび
          </button>
          <button
            type="button"
            className={`mode2-pill-btn ${subMode === 'kana' ? 'active' : ''}`}
            onClick={() => { sfx.tap(); setSubMode('kana'); setKanaPageIdx(0); }}
          >
            おなじもじ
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

      {/* は行／ま行 ＋ テキストページ切替バー（50音表以外のモードで表示） */}
      {subMode !== 'gojuon' && (
        <div className="word-subbar-row">
          <div className="word-row-toggle compact" role="tablist" aria-label="ぎょうを えらぶ">
            <button
              type="button"
              className={`row-chip ${rowKey === 'ha' ? 'active' : ''}`}
              onClick={() => {
                sfx.tap();
                setRowKey('ha');
                setCardPage(0);
                setMatchPageIdx(0);
                setKanaPageIdx(0);
              }}
            >
              は行
            </button>
            <button
              type="button"
              className={`row-chip ${rowKey === 'ma' ? 'active' : ''}`}
              onClick={() => {
                sfx.tap();
                setRowKey('ma');
                setCardPage(0);
                setMatchPageIdx(0);
                setKanaPageIdx(0);
              }}
            >
              ま行
            </button>
          </div>

          <div className="word-page-pills" aria-label="テキストページ">
            {subMode === 'cards' &&
              cardPageLabels.map((lbl, i) => (
                <button
                  key={lbl}
                  type="button"
                  className={`page-pill-mini ${cardPage === i ? 'active' : ''}`}
                  onClick={() => { sfx.tap(); setCardPage(i); }}
                >
                  {lbl}
                </button>
              ))}
            {subMode === 'senmusubi' &&
              matchPages.map((pg, i) => (
                <button
                  key={pg.page}
                  type="button"
                  className={`page-pill-mini ${matchPageIdx === i ? 'active' : ''}`}
                  onClick={() => { sfx.tap(); setMatchPageIdx(i); }}
                >
                  {pg.page}
                </button>
              ))}
            {subMode === 'kana' &&
              kanaPages.map((pg, i) => (
                <button
                  key={pg.page}
                  type="button"
                  className={`page-pill-mini ${kanaPageIdx === i ? 'active' : ''}`}
                  onClick={() => { sfx.tap(); setKanaPageIdx(i); }}
                >
                  {pg.page}
                </button>
              ))}
          </div>
        </div>
      )}

      {/* ピヨたま声かけ */}
      <section className="stage2-mascot-strip compact-strip">
        <Mascot2yo
          mood={mascotMood}
          size={54}
          compact
          isSpeaking={isSpeaking}
          speech={mascotSpeech}
          onClick={() => {
            sfx.boing();
            if (subMode === 'senmusubi' && selectedWordId && wordMap[selectedWordId]) {
              const w = wordMap[selectedWordId];
              say(`「${w.word}」の えは どれ？`, `${w.word}！同じ絵を触ってね！`);
            } else if (subMode === 'kana' && selectedKana) {
              say(`おなじ「${selectedKana}」を むすぼう！`, `同じ文字「${selectedKana}」を結ぼう！`);
            } else {
              say(mascotSpeech || 'タッチして あそぼう！', mascotSpeech || 'タッチして遊ぼう！');
            }
          }}
        />
      </section>

      <main className="stage2-oneview">
        {/* === 1. p.4 ひらがな50音表（全46文字・伝統的な右→左たて並び） === */}
        {subMode === 'gojuon' && (
          <div className="gojuon-wrap">
            <div className="gojuon-top-bar">
              <span className="gojuon-page-tag">テキスト p.4（ぜんぶ 46もじ）</span>
              <button
                type="button"
                className={`gojuon-readall-btn ${readingAllGojuon ? 'active' : ''}`}
                onClick={handleReadAllGojuon}
              >
                <Icon2yo name="sound_on" size={16} />
                <span>{readingAllGojuon ? 'とめる' : 'ぜんぶ よむ'}</span>
              </button>
            </div>

            <div className="gojuon-grid" role="grid" aria-label="ひらがな50音表">
              {wordsData.gojuonColumns.map((col) => (
                <div
                  key={col.rowName}
                  className={`gojuon-col ${col.highlight ? 'is-focus-row' : ''}`}
                >
                  {col.chars.map((ch, rIdx) =>
                    ch ? (
                      <button
                        key={ch}
                        type="button"
                        className={`gojuon-cell ${activeGojuonChar === ch ? 'active' : ''}`}
                        onClick={() => handleGojuonTap(ch)}
                      >
                        {ch}
                      </button>
                    ) : (
                      <span key={`empty-${col.rowName}-${rIdx}`} className="gojuon-cell empty" aria-hidden="true" />
                    )
                  )}
                </div>
              ))}
            </div>

            <div className="gojuon-legend">
              <span className="gojuon-legend-dot" />
              <span>ピンクの列が 9月の「は行・ま行」だよ！</span>
            </div>
          </div>
        )}

        {/* === 2. p.5〜7 / p.13〜15 ことば絵カード（厳密6語/ページ） === */}
        {subMode === 'cards' && (
          <div className="word-cards-wrap">
            <div className="word-cards-grid">
              {pageWords.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  className={`word-art-card ${activeCardId === w.id ? 'active' : ''}`}
                  onClick={() => handleCardTap(w)}
                >
                  <span className="word-kana-badge">{w.kana}</span>
                  <BookArt2yo kind={w.id} size={74} />
                  <strong className="word-art-label">{w.word}</strong>
                </button>
              ))}
            </div>

            <div className="word-pager-row">
              <button
                type="button"
                className="btn2-replay sm"
                onClick={() => {
                  sfx.tap();
                  setCardPage((p) => (p - 1 + cardPagesCount) % cardPagesCount);
                }}
              >
                ◀ まえ
              </button>
              <span className="word-page-indicator">
                {cardPageLabels[cardPage]}（{cardPage + 1}/{cardPagesCount}）
              </span>
              <button
                type="button"
                className="btn2-giant-next ready sm"
                onClick={() => {
                  sfx.tap();
                  if (cardPage + 1 < cardPagesCount) {
                    setCardPage((p) => p + 1);
                  } else {
                    setSubMode('senmusubi');
                    setMatchPageIdx(0);
                  }
                }}
              >
                <span>{cardPage + 1 < cardPagesCount ? 'つぎ ▶' : 'せんむすびへ ▶'}</span>
              </button>
            </div>
          </div>
        )}

        {/* === 3. p.8〜10 / p.16〜18 言葉と絵の線結び（全30問・左=絵のみ／右=言葉） === */}
        {subMode === 'senmusubi' && (
          <div className="senmusubi-wrap">
            <div className="senmusubi-board">
              {/* 左列：テキストと同じ「絵だけ」カード（答え文字は事前非表示！） */}
              <div className="senmusubi-col left-pics">
                {currentMatchPage.leftPics.map((picId, idx) => {
                  const isMatched = matchedWordIds.includes(picId);
                  const colorIdx = currentMatchPage.rightWords.indexOf(picId);
                  const lineColor = LINE_COLORS[colorIdx % LINE_COLORS.length];
                  return (
                    <button
                      key={`pic-${picId}`}
                      type="button"
                      className={`sen-pic-card ${isMatched ? 'matched' : ''} ${shakePicId === picId ? 'wobble' : ''}`}
                      style={isMatched ? { borderColor: lineColor, background: `${lineColor}14` } : undefined}
                      onClick={() => handleTapMatchPic(picId)}
                      aria-label={`ひだりの絵 ${idx + 1}`}
                    >
                      <BookArt2yo kind={picId} size={48} />
                      <span
                        className="sen-dot dot-right"
                        style={{ background: isMatched ? lineColor : '#E0D2C8' }}
                      />
                    </button>
                  );
                })}
              </div>

              {/* 中央：結んだ線を描くSVGレイヤー */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="senmusubi-lines-svg"
                aria-hidden="true"
              >
                {matchedWordIds.map((id) => {
                  const lIdx = currentMatchPage.leftPics.indexOf(id);
                  const rIdx = currentMatchPage.rightWords.indexOf(id);
                  if (lIdx < 0 || rIdx < 0) return null;
                  const y1 = rowCenterY(lIdx);
                  const y2 = rowCenterY(rIdx);
                  const color = LINE_COLORS[rIdx % LINE_COLORS.length];
                  return (
                    <path
                      key={`line-${id}`}
                      d={`M 2 ${y1} C 38 ${y1}, 62 ${y2}, 98 ${y2}`}
                      fill="none"
                      stroke={color}
                      strokeWidth="5"
                      vectorEffect="non-scaling-stroke"
                      strokeLinecap="round"
                    />
                  );
                })}
              </svg>

              {/* 右列：言葉カード（タッチで読み上げ＆選択） */}
              <div className="senmusubi-col right-words">
                {currentMatchPage.rightWords.map((wId, idx) => {
                  const w = wordMap[wId];
                  const isMatched = matchedWordIds.includes(wId);
                  const isSelected = !isMatched && selectedWordId === wId;
                  const lineColor = LINE_COLORS[idx % LINE_COLORS.length];
                  return (
                    <button
                      key={`word-${wId}`}
                      type="button"
                      className={`sen-word-card ${isMatched ? 'matched' : ''} ${isSelected ? 'selected' : ''}`}
                      style={
                        isMatched
                          ? { borderColor: lineColor, background: `${lineColor}18` }
                          : undefined
                      }
                      onClick={() => handleSelectMatchWord(wId)}
                    >
                      <span
                        className="sen-dot dot-left"
                        style={{ background: isMatched ? lineColor : isSelected ? '#FF758F' : '#E0D2C8' }}
                      />
                      <strong className="sen-word-text">{w?.word}</strong>
                    </button>
                  );
                })}
              </div>
            </div>

            {allWordsMatched && (
              <div className="stage2-after-actions compact-actions">
                <button type="button" className="btn2-giant-next ready full-width" onClick={handleNextMatchPage}>
                  <span>
                    {matchPageIdx + 1 < matchPages.length
                      ? `つぎの ページ（${matchPages[matchPageIdx + 1].page}）へ`
                      : rowKey === 'ha'
                        ? 'ま行の せんむすび（p.16）へ'
                        : 'ぜんぶ できた！はなまるへ'}
                  </span>
                  <Icon2yo name="next" size={20} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* === 4. p.11〜12 / p.19〜20 同じ文字の3列線結び（全40ペア・「ほ」「も」完備） === */}
        {subMode === 'kana' && (
          <div className="senmusubi-wrap">
            <div className="kana3-step-hint">
              {allKanaPageDone
                ? `${currentKanaPage.page} ぜんぶ むすべたよ！`
                : kanaStep === 0
                  ? '① みぎの もじ → まんなかの おなじもじ を むすぼう！'
                  : '② まんなか → ひだりの おなじもじ を むすぼう！'}
            </div>

            <div className="kana3-board">
              {/* 左列 */}
              <div className="kana3-col">
                {currentKanaPage.left.map((ch) => {
                  const isDone = matchedML.includes(ch);
                  const cIdx = currentKanaPage.right.indexOf(ch);
                  const colColor = LINE_COLORS[Math.max(0, cIdx) % LINE_COLORS.length];
                  return (
                    <button
                      key={`L-${ch}`}
                      type="button"
                      className={`kana3-tile ${isDone ? 'matched' : ''} ${kanaStep === 1 && !isDone ? 'target-active' : ''} ${shakeKanaKey === `left-${ch}` ? 'wobble' : ''}`}
                      style={isDone ? { borderColor: colColor, background: `${colColor}18` } : undefined}
                      onClick={() => handleTapKanaTarget(ch, 'left')}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>

              {/* 左↔中 SVGライン */}
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="kana3-svg" aria-hidden="true">
                {matchedML.map((ch) => {
                  const lIdx = currentKanaPage.left.indexOf(ch);
                  const mIdx = currentKanaPage.mid.indexOf(ch);
                  const cIdx = currentKanaPage.right.indexOf(ch);
                  if (lIdx < 0 || mIdx < 0) return null;
                  const y1 = rowCenterY(lIdx);
                  const y2 = rowCenterY(mIdx);
                  return (
                    <path
                      key={`ml-${ch}`}
                      d={`M 2 ${y1} C 38 ${y1}, 62 ${y2}, 98 ${y2}`}
                      fill="none"
                      stroke={LINE_COLORS[Math.max(0, cIdx) % LINE_COLORS.length]}
                      strokeWidth="5"
                      vectorEffect="non-scaling-stroke"
                      strokeLinecap="round"
                    />
                  );
                })}
              </svg>

              {/* 中列 */}
              <div className="kana3-col">
                {currentKanaPage.mid.map((ch) => {
                  const isDoneRM = matchedRM.includes(ch);
                  const isDoneML = matchedML.includes(ch);
                  const isSelected = kanaStep === 1 && !isDoneML && selectedKana === ch;
                  const cIdx = currentKanaPage.right.indexOf(ch);
                  const colColor = LINE_COLORS[Math.max(0, cIdx) % LINE_COLORS.length];
                  return (
                    <button
                      key={`M-${ch}`}
                      type="button"
                      className={`kana3-tile ${isDoneML ? 'matched' : isDoneRM ? 'half-matched' : ''} ${isSelected ? 'selected' : ''} ${kanaStep === 0 && !isDoneRM ? 'target-active' : ''} ${shakeKanaKey === `mid-${ch}` ? 'wobble' : ''}`}
                      style={isDoneRM ? { borderColor: colColor, background: `${colColor}16` } : undefined}
                      onClick={() =>
                        kanaStep === 0
                          ? handleTapKanaTarget(ch, 'mid')
                          : handleSelectKanaSource(ch, 'mid')
                      }
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>

              {/* 中↔右 SVGライン */}
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="kana3-svg" aria-hidden="true">
                {matchedRM.map((ch) => {
                  const mIdx = currentKanaPage.mid.indexOf(ch);
                  const rIdx = currentKanaPage.right.indexOf(ch);
                  if (mIdx < 0 || rIdx < 0) return null;
                  const y1 = rowCenterY(mIdx);
                  const y2 = rowCenterY(rIdx);
                  return (
                    <path
                      key={`rm-${ch}`}
                      d={`M 2 ${y1} C 38 ${y1}, 62 ${y2}, 98 ${y2}`}
                      fill="none"
                      stroke={LINE_COLORS[rIdx % LINE_COLORS.length]}
                      strokeWidth="5"
                      vectorEffect="non-scaling-stroke"
                      strokeLinecap="round"
                    />
                  );
                })}
              </svg>

              {/* 右列 */}
              <div className="kana3-col">
                {currentKanaPage.right.map((ch, idx) => {
                  const isDone = matchedRM.includes(ch);
                  const isSelected = kanaStep === 0 && !isDone && selectedKana === ch;
                  const colColor = LINE_COLORS[idx % LINE_COLORS.length];
                  return (
                    <button
                      key={`R-${ch}`}
                      type="button"
                      className={`kana3-tile ${isDone ? 'matched' : ''} ${isSelected ? 'selected' : ''}`}
                      style={isDone ? { borderColor: colColor, background: `${colColor}18` } : undefined}
                      onClick={() => handleSelectKanaSource(ch, 'right')}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>
            </div>

            {allKanaPageDone && (
              <div className="stage2-after-actions compact-actions">
                <button type="button" className="btn2-giant-next ready full-width" onClick={handleNextKanaPage}>
                  <span>
                    {kanaPageIdx + 1 < kanaPages.length
                      ? `つぎの ページ（${kanaPages[kanaPageIdx + 1].page}）へ`
                      : rowKey === 'ha'
                        ? 'ま行の おなじもじ（p.19）へ'
                        : 'ぜんぶ できた！はなまるへ'}
                  </span>
                  <Icon2yo name="next" size={20} />
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
