import React, { useEffect, useState } from 'react';
import Mascot from './Mascot';
import Icon5yo from './Icon5yo';
import PhraseText from './PhraseText';
import Scene3DBlocks from './Scene3DBlocks';
import Scene3DNet from './Scene3DNet';
import LineMatchBoard from './LineMatchBoard';
import CompositionBoard from './CompositionBoard';
import { TraceWritingBoard, DotGridBoard } from './WritingCanvas';
import {
  TopViewBlocksSVG,
  Net2DPreview,
  OverlapCardSVG,
  MirrorSceneSVG,
  PatternSymbolSVG,
  MoonPhaseSVG,
  ItemIllustration,
} from './Illustrations';
import { speak, stopSpeaking, sfx } from '../utils/speech';

/**
 * 5歳児 学習ステージ（全35ページ完全準拠・ラーニングピラミッド実践＆教える体験対応）
 * - p.13 誤文1文字タップ修正（particle_fix）＋「ピヨたまに おしえて！」
 * - p.18〜19 作文ボード（composition）
 * - p.24〜25 繰り上がる計算の段階分解式（1空欄→2空欄→答え）＋10のたまごパック連動
 * - p.28 4択細部鏡像・p.29 全6問4択重ね図形・p.30/p.35 5対5線結び・p.31 6×8曲線点図形
 * - p.33 5択頭音一致・p.34 6択季節2つ選択
 */
export default function QuestionStage({
  questions,
  sessionTitle,
  isDailyMission = false,
  subTabs = null,
  activeSubTab = null,
  onSelectSubTab = null,
  onRecordAttempt,
  onFinishSession,
  onGoHome,
}) {
  const [idx, setIdx] = useState(0);
  const [status, setStatus] = useState('answering'); // 'answering' | 'wrong' | 'correct'
  const [selectedIds, setSelectedIds] = useState([]);
  const [mascotMood, setMascotMood] = useState('idle');
  const [mascotSpeech, setMascotSpeech] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [examMode, setExamMode] = useState(false);
  const [carryGrouped, setCarryGrouped] = useState(false);
  const [carryFill1, setCarryFill1] = useState(null); // p.25 第1空欄 (makeTen)
  const [carryFill2, setCarryFill2] = useState(null); // p.24/25 第2空欄 (rem)
  const [overlapMerged, setOverlapMerged] = useState(false);
  const [mirrorFlipped, setMirrorFlipped] = useState(false);
  const [sessionCorrectCount, setSessionCorrectCount] = useState(0);

  useEffect(() => {
    setIdx(0);
    setStatus('answering');
    setSelectedIds([]);
    setCarryGrouped(false);
    setCarryFill1(null);
    setCarryFill2(null);
    setOverlapMerged(false);
    setMirrorFlipped(false);
  }, [questions]);

  const q = questions[idx];

  useEffect(() => {
    if (!q) return;
    setStatus('answering');
    setSelectedIds([]);
    setMascotMood('idle');
    setMascotSpeech(q.promptDisplay);
    setCarryGrouped(false);
    setCarryFill1(null);
    setCarryFill2(null);
    setOverlapMerged(false);
    setMirrorFlipped(false);

    const timer = setTimeout(() => {
      speak(q.promptDisplay, q.promptSpeech, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    }, 220);

    return () => {
      clearTimeout(timer);
      stopSpeaking();
    };
  }, [idx, q?.id]);

  if (!q) return null;

  const replayVoice = () => {
    sfx.tap();
    speak(q.promptDisplay, q.promptSpeech, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const askHint = () => {
    sfx.pop();
    setMascotMood('talking');
    setMascotSpeech(q.characterHint);
    speak(q.characterHint, null, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handleCorrect = (customSpeech) => {
    sfx.correct();
    setStatus('correct');
    setMascotMood('happy');
    setSessionCorrectCount((c) => c + 1);
    onRecordAttempt({ question: q, correct: true });

    let defaultMsg = ['すごーい！だいせいかい！', 'やったね！ばっちり できたよ！', 'さすが！きらきら せいかい！'][idx % 3];
    if (q.type === 'initial_sound') {
      const ansChoice = q.choices.find((c) => c.id === q.answerId);
      defaultMsg = `だいせいかい！「${q.targetItem.name}」と「${ansChoice?.name}」、どちらも「${q.targetItem.initial}」だね！`;
    } else if (q.type === 'particle_fix') {
      defaultMsg = `ピヨたまに おしえてくれて ありがとう！「${q.sentenceBefore}${q.rightChar} ${q.sentenceAfter}」だね！`;
    }
    const msg = customSpeech || defaultMsg;
    setMascotSpeech(msg);
    speak(msg, customSpeech || null, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });

    if (q.type === 'calc_carry') setCarryGrouped(true);
    if (q.type === 'overlap') setOverlapMerged(true);
    if (q.type === 'mirror') setMirrorFlipped(true);
  };

  const handleWrong = (customTip) => {
    sfx.tryAgain();
    setStatus('wrong');
    setMascotMood('thinking');
    onRecordAttempt({ question: q, correct: false });
    const msg = customTip || `おしい！もういっかい かんがえてみよう！ ${q.characterHint}`;
    setMascotSpeech(msg);
    speak(msg, null, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handleSingleChoice = (choiceId) => {
    if (status === 'correct') return;
    setSelectedIds([choiceId]);
    const isRight = String(choiceId) === String(q.answerId ?? q.answer);
    if (isRight) {
      handleCorrect(q.correctSpeech);
    } else {
      handleWrong();
    }
  };

  const handleMultiChoice = (choiceId) => {
    if (status === 'correct') return;
    sfx.tap();
    const already = selectedIds.includes(choiceId);
    const next = already
      ? selectedIds.filter((x) => x !== choiceId)
      : [...selectedIds, choiceId].slice(-2);
    setSelectedIds(next);

    if (next.length === (q.answerIds?.length || 2)) {
      const ok = q.answerIds.every((id) => next.includes(id));
      if (ok) {
        handleCorrect(`だいせいかい！どちらも「${q.targetSeason}」の ものだね！`);
      } else {
        handleWrong(`おしい！2つとも「${q.targetSeason}」の ものを えらんでみよう！`);
        setTimeout(() => setSelectedIds([]), 700);
      }
    }
  };

  const goToIndex = (nextIdx) => {
    sfx.tap();
    setStatus('answering');
    setSelectedIds([]);
    setCarryGrouped(false);
    setCarryFill1(null);
    setCarryFill2(null);
    setOverlapMerged(false);
    setMirrorFlipped(false);
    setIdx(nextIdx);
  };

  const handleNext = () => {
    if (idx + 1 < questions.length) {
      goToIndex(idx + 1);
    } else {
      sfx.fanfare();
      onFinishSession({ total: questions.length, correct: sessionCorrectCount });
    }
  };

  const isRevealed = status === 'correct';
  const makeTenVal = q.makeTen ?? q.makeTenNeed ?? (10 - (q.a || 0));
  const remVal = q.rem ?? q.remainder ?? ((q.b || 0) - makeTenVal);
  const carryStep = q.carryStep ?? 3; // 0:お手本, 1:残り1空欄(p.24), 2:2空欄(p.25), 3:自力(p.26)
  const needsBlank1 = carryStep === 2 && carryFill1 !== makeTenVal;
  const needsBlank2 = (carryStep === 1 || (carryStep === 2 && !needsBlank1)) && carryFill2 !== remVal;

  const handleCarryBlankTap = (num) => {
    if (needsBlank1) {
      if (num === makeTenVal) {
        sfx.pop();
        setCarryFill1(num);
        setCarryGrouped(true);
        const msg = `ぴったり！${q.a} ＋ ${num} ＝ 10！のこり は いくつかな？`;
        setMascotSpeech(msg);
        speak(msg);
      } else {
        sfx.tryAgain();
        speak(`おしい！${q.a} に いくつ たすと 10 に なるかな？`);
      }
    } else if (needsBlank2) {
      if (num === remVal) {
        sfx.pop();
        setCarryFill2(num);
        setCarryGrouped(true);
        const msg = `ばっちり！${q.b} は ${makeTenVal} と ${remVal} だね！さいごに こたえを えらぼう！`;
        setMascotSpeech(msg);
        speak(msg);
      } else {
        sfx.tryAgain();
        speak(`おしい！${q.b} から ${makeTenVal} を わけると、のこりは いくつかな？`);
      }
    }
  };

  const isFitStage = q.type !== 'composition';

  return (
    <div className={`stage-screen ${isFitStage ? 'fit-viewport' : ''} ${isRevealed ? 'has-next-bar' : ''}`}>
      {/* 上部ナビ＆進捗メーター */}
      <header className="stage-topbar">
        <button type="button" className="icon-pill-btn" onClick={() => { sfx.tap(); stopSpeaking(); onGoHome(); }}>
          <Icon5yo name="home" size={18} />
          <span>もどる</span>
        </button>

        <div className="flower-meter" aria-label={`もんだい ${idx + 1} / ${questions.length}`}>
          <span className="meter-title">{isDailyMission ? 'きょうのまなび' : sessionTitle}</span>
          {questions.length <= 10 ? (
            <div className="flower-dots">
              {questions.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  className={`flower-dot ${i < idx ? 'done' : i === idx ? (isRevealed ? 'bloom' : 'current') : ''}`}
                  onClick={() => !isDailyMission && goToIndex(i)}
                  disabled={isDailyMission}
                  title={!isDailyMission ? `${i + 1}もんめへ` : undefined}
                >
                  <Icon5yo
                    name={i < idx || (i === idx && isRevealed) ? 'flower' : i === idx ? 'sprout' : 'star'}
                    size={20}
                  />
                </button>
              ))}
            </div>
          ) : (
            <div className="compact-pager">
              <button type="button" className="pager-mini-btn" disabled={idx === 0} onClick={() => goToIndex(idx - 1)}>
                ◀
              </button>
              <strong className="pager-count">{idx + 1} / {questions.length}</strong>
              <button
                type="button"
                className="pager-mini-btn"
                disabled={idx + 1 >= questions.length}
                onClick={() => goToIndex(idx + 1)}
              >
                ▶
              </button>
            </div>
          )}
        </div>

        <div className="stage-top-actions">
          {q.isExam && <span className="exam-chip">にゅうし</span>}
          <span className="page-chip">{q.pageRef}</span>
        </div>
      </header>

      {/* 単元内サブ切替（ページ切替・モード切替） */}
      {subTabs && subTabs.length > 1 && (
        <div className="subtab-bar" role="tablist">
          {subTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeSubTab === tab.id}
              className={`subtab-pill ${activeSubTab === tab.id ? 'active' : ''}`}
              onClick={() => { sfx.tap(); onSelectSubTab?.(tab.id); }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* メイン：キャラクター＋問題文＋音声ボタン */}
      <section className="stage-prompt-row">
        <Mascot mood={mascotMood} size={88} isSpeaking={isSpeaking} onClick={askHint} />
        <div className="prompt-card">
          <p className="prompt-text">
            <PhraseText text={q.promptDisplay} />
          </p>
          <div className="prompt-voice-row">
            <button type="button" className="voice-btn" onClick={replayVoice}>
              <Icon5yo name="sound_on" size={16} />
              <span>もういちど きく</span>
            </button>
            <button type="button" className="hint-btn" onClick={askHint}>
              <Icon5yo name="sparkle" size={16} />
              <span>ピヨたまヒント</span>
            </button>
            {q.type === 'blocks3d' && (
              <button
                type="button"
                className={`mode-toggle-btn ${examMode ? 'active' : ''}`}
                onClick={() => { sfx.tap(); setExamMode((v) => !v); }}
              >
                {examMode ? 'にゅうしモードON' : 'れんしゅうモード'}
              </button>
            )}
          </div>
          {mascotSpeech && mascotSpeech !== q.promptDisplay && (
            <div className={`inline-feedback ${status}`}>
              <PhraseText text={mascotSpeech} />
            </div>
          )}
        </div>
      </section>

      {/* 問題ボディ */}
      <main className="stage-question-body">
        {/* === 0. 5対5 線結び（p.30 展開図・p.35 月の満ち欠け） === */}
        {(q.type === 'line_match_net' || q.type === 'line_match_moon') && (
          <LineMatchBoard
            key={q.id}
            question={q}
            onComplete={(ok) => ok && handleCorrect('すごーい！5つ ぜんぶ せんで むすべたね！はなまる！')}
          />
        )}

        {/* === 1. 3D展開図 (p.30 個別3D) === */}
        {q.type === 'net3d' && (
          <div className="q-layout-stack">
            <Scene3DNet key={q.id} solidType={q.solidType} revealed={isRevealed} />
            <div className="choices-grid cols-3">
              {q.choices.map((c, ci) => (
                <button
                  key={c.id}
                  type="button"
                  className={`choice-card ${selectedIds.includes(c.id) ? (c.id === q.answerId ? 'is-correct' : 'is-wrong') : ''}`}
                  onClick={() => handleSingleChoice(c.id)}
                >
                  <span className="choice-num-badge">{ci + 1}</span>
                  <Net2DPreview kind={c.netKind} size={108} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* === 2. 3D積み木 上から見た図 (p.32 全5問) === */}
        {q.type === 'blocks3d' && (
          <div className="q-layout-stack">
            <Scene3DBlocks key={q.id} blocks={q.blocks} examMode={examMode} revealed={isRevealed} />
            <div className="choices-grid cols-3">
              {q.choices.map((c, ci) => (
                <button
                  key={c.id}
                  type="button"
                  className={`choice-card ${selectedIds.includes(c.id) ? (c.id === q.answerId ? 'is-correct' : 'is-wrong') : ''}`}
                  onClick={() => handleSingleChoice(c.id)}
                >
                  <span className="choice-num-badge">{ci + 1}</span>
                  <TopViewBlocksSVG blocks={c.blocks} size={118} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* === 3. 書く練習（旧単字トレース互換） === */}
        {q.type === 'trace' && (
          <TraceWritingBoard
            key={q.id}
            question={q}
            onComplete={(ok) => (ok ? handleCorrect('とっても じょうずに かけたね！はなまる！') : handleWrong())}
          />
        )}

        {/* === 4. 書く練習（点図形 p.31 全4問 6×8・曲線対応） === */}
        {q.type === 'dotgrid' && (
          <DotGridBoard
            key={q.id}
            question={q}
            onComplete={(ok) =>
              ok
                ? handleCorrect('ぴったんこ！おてほんと おなじ かたちに かけたよ！')
                : handleWrong('おしい！ひだりの おてほんと せんの ばしょや カーブの むきを くらべてみよう！')
            }
          />
        )}

        {/* === 5. カタカナまちがいなおし (p.11-12 全16問) === */}
        {q.type === 'katakana_fix' && (
          <div className="q-layout-stack">
            <div className="visual-hero-card">
              <ItemIllustration name={q.illustration} size={106} />
              <div className="wrong-word-sign">
                <span className="strike-word">{q.wrongWord}</span>
                <span className="arrow-right">→</span>
                <span className="mystery-word">{isRevealed ? q.choices.find((c) => c.id === q.answerId)?.label : '？？？'}</span>
              </div>
            </div>
            <div className="choices-grid cols-3">
              {q.choices.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`choice-card big-text-choice ${selectedIds.includes(c.id) ? (c.id === q.answerId ? 'is-correct' : 'is-wrong') : ''}`}
                  onClick={() => handleSingleChoice(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* === 6A. p.13 誤文タップ修正（ピヨたまに おしえて！定着90%） === */}
        {q.type === 'particle_fix' && (
          <div className="q-layout-stack">
            <div className="visual-hero-card">
              {q.teachPrompt && <span className="teach-badge">ピヨたまに おしえて！</span>}
              <ItemIllustration name={q.illustration} size={98} />
              <div className="sentence-blank-box">
                <span>{q.sentenceBefore}</span>
                <span className={`blank-slot ${isRevealed ? 'filled' : 'wrong-spot'}`}>
                  {isRevealed ? q.rightChar : q.wrongChar}
                </span>
                <span>{q.sentenceAfter}</span>
              </div>
            </div>
            <div className="choices-grid cols-3">
              {q.choices.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`choice-card huge-kana-choice ${selectedIds.includes(c.id) ? (c.id === q.answerId ? 'is-correct' : 'is-wrong') : ''}`}
                  onClick={() => handleSingleChoice(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* === 6B. 助詞・助動詞 穴埋め (p.14-17 全48問) === */}
        {q.type === 'particle_choice' && (
          <div className="q-layout-stack">
            <div className="visual-hero-card">
              <ItemIllustration name={q.illustration} size={100} />
              <div className="sentence-blank-box">
                <span>{q.sentenceBefore}</span>
                <span className={`blank-slot ${isRevealed ? 'filled' : ''}`}>
                  {isRevealed ? q.choices.find((c) => c.id === q.answerId)?.label : '？'}
                </span>
                <span>{q.sentenceAfter}</span>
              </div>
            </div>
            <div className="choices-grid cols-2">
              {q.choices.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`choice-card huge-kana-choice ${selectedIds.includes(c.id) ? (c.id === q.answerId ? 'is-correct' : 'is-wrong') : ''}`}
                  onClick={() => handleSingleChoice(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* === 6C. 助動詞 作文 (p.18「らしい」・p.19「られる」) === */}
        {q.type === 'composition' && (
          <CompositionBoard
            key={q.id}
            question={q}
            onComplete={(ok) => ok && handleCorrect(`「${q.targetWord}」の すてきな ぶんしょうが できたね！`)}
          />
        )}

        {/* === 7. 続いた計算 (p.20-23 全40問) === */}
        {q.type === 'calc_chain' && (
          <div className="q-layout-stack">
            <div className="visual-hero-card calc-card">
              <div className="equation-big">
                <span>{q.steps[0]}</span>
                <span className="eq-op">{q.ops[0] === '+' ? '＋' : '−'}</span>
                <span>{q.steps[1]}</span>
                <span className="eq-op">{q.ops[1] === '+' ? '＋' : '−'}</span>
                <span>{q.steps[2]}</span>
                <span className="eq-op">＝</span>
                <span className={`blank-slot ${isRevealed ? 'filled' : ''}`}>
                  {isRevealed ? q.answer : '？'}
                </span>
              </div>
              <div className="apple-visual-strip" aria-hidden="true">
                {Array.from({ length: q.steps[0] }).map((_, i) => (
                  <span key={`a-${i}`} className="vis-dot red" />
                ))}
                <span className="vis-sep">{q.ops[0] === '+' ? '＋' : '−'}</span>
                {Array.from({ length: q.steps[1] }).map((_, i) => (
                  <span key={`b-${i}`} className={`vis-dot ${q.ops[0] === '-' ? 'faded' : 'green'}`} />
                ))}
                <span className="vis-sep">{q.ops[1] === '+' ? '＋' : '−'}</span>
                {q.steps[2] === 0 ? (
                  <span className="vis-zero-tag">0</span>
                ) : (
                  Array.from({ length: q.steps[2] }).map((_, i) => (
                    <span key={`c-${i}`} className={`vis-dot ${q.ops[1] === '-' ? 'faded' : 'gold'}`} />
                  ))
                )}
              </div>
            </div>
            <div className="choices-grid cols-3">
              {q.choices.map((num) => (
                <button
                  key={num}
                  type="button"
                  className={`choice-card huge-kana-choice ${selectedIds.includes(num) ? (num === q.answer ? 'is-correct' : 'is-wrong') : ''}`}
                  onClick={() => handleSingleChoice(num)}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* === 8. 繰り上がる計算 (p.24 1空欄分解 / p.25 2空欄分解 / p.26 自力 全20問) === */}
        {q.type === 'calc_carry' && (
          <div className="q-layout-stack">
            <div className="visual-hero-card calc-card">
              <div className="equation-big carry-eq">
                <span>{q.a} ＋ {q.b} ＝</span>
                {carryStep <= 2 && (
                  <span className="decomp-expr">
                    {q.a} ＋{' '}
                    <span className={`mini-blank ${needsBlank1 ? 'active' : 'filled'}`}>
                      {carryStep === 2 ? (carryFill1 ?? '？') : makeTenVal}
                    </span>
                    {' ＋ '}
                    <span className={`mini-blank ${needsBlank2 ? 'active' : carryStep === 0 || carryFill2 !== null ? 'filled' : ''}`}>
                      {carryStep === 0 ? remVal : (carryFill2 ?? '？')}
                    </span>
                    {' ＝ '}
                  </span>
                )}
                <span className={`blank-slot ${isRevealed ? 'filled' : ''}`}>
                  {isRevealed ? q.answer : '？'}
                </span>
              </div>

              <div className="ten-frame-demo">
                <div className={`ten-pack ${carryGrouped ? 'full-glow' : ''}`}>
                  <div className="pack-label">10の たまごパック</div>
                  <div className="ten-grid">
                    {Array.from({ length: 10 }).map((_, i) => {
                      const isA = i < q.a;
                      const isFilledB = carryGrouped && i >= q.a && i < 10;
                      return (
                        <div key={i} className={`egg-slot ${isA ? 'egg-a' : isFilledB ? 'egg-b-moved' : ''}`}>
                          {isA ? <span className="egg-dot a" /> : isFilledB ? <span className="egg-dot b" /> : ''}
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="remainder-tray">
                  <div className="pack-label">{carryGrouped ? `のこり ${remVal}こ！` : `たす ${q.b}こ`}</div>
                  <div className="rem-eggs">
                    {Array.from({ length: carryGrouped ? remVal : q.b }).map((_, i) => (
                      <span key={i} className="egg-dot b" />
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="pill-btn active"
                onClick={() => { sfx.pop(); setCarryGrouped((v) => !v); }}
              >
                {carryGrouped
                  ? `${q.a} ＋ ${makeTenVal} ＝ 10！あと ${remVal}こ！（もどす）`
                  : '10の かたまりを つくってみる！'}
              </button>
            </div>

            {/* ステップ1/2：分解空欄を埋める数字パッド → 完了したら最終答え3択 */}
            {needsBlank1 || needsBlank2 ? (
              <div className="carry-step-pad">
                <div className="carry-step-prompt">
                  {needsBlank1
                    ? `① ${q.a} に いくつ たすと 10 に なるかな？`
                    : `② ${q.b} から ${makeTenVal} を わけると、のこりは いくつかな？`}
                </div>
                <div className="carry-numpad">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <button key={n} type="button" className="choice-card numpad-btn" onClick={() => handleCarryBlankTap(n)}>
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="choices-grid cols-3">
                {q.choices.map((num) => (
                  <button
                    key={num}
                    type="button"
                    className={`choice-card huge-kana-choice ${selectedIds.includes(num) ? (num === q.answer ? 'is-correct' : 'is-wrong') : ''}`}
                    onClick={() => handleSingleChoice(num)}
                  >
                    {num}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* === 9. 規則性 (p.27 全3列) === */}
        {q.type === 'pattern' && (
          <div className="q-layout-stack">
            <div className="visual-hero-card">
              <div className="pattern-strip">
                {q.sequence.map((sym, si) => (
                  <div key={si} className={`pattern-cell ${sym === '?' ? 'mystery' : ''}`}>
                    <PatternSymbolSVG symbol={sym === '?' && isRevealed ? q.answerId : sym} size={44} />
                  </div>
                ))}
              </div>
            </div>
            <div className="choices-grid cols-3">
              {q.choices.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`choice-card ${selectedIds.includes(c.id) ? (c.id === q.answerId ? 'is-correct' : 'is-wrong') : ''}`}
                  onClick={() => handleSingleChoice(c.id)}
                >
                  <PatternSymbolSVG symbol={c.symbol || c.id} size={56} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* === 10. 鏡映像 (p.28 原本準拠4択細部判定) === */}
        {q.type === 'mirror' && (
          <div className="q-layout-stack">
            <div className="visual-hero-card mirror-hero">
              <div className="mirror-pair">
                <div className="mirror-box">
                  <span className="mini-tag">もとの え</span>
                  <MirrorSceneSVG scene={q.scene} variant="original" size={160} />
                </div>
                <div className="mirror-divider"><span>かがみ</span></div>
                <div className={`mirror-box mirror-preview ${mirrorFlipped ? 'flipped-show' : ''}`}>
                  <span className="mini-tag">かがみの なか</span>
                  {mirrorFlipped ? (
                    <MirrorSceneSVG scene={q.scene} variant="correct_mirror" size={160} />
                  ) : (
                    <div className="mirror-mystery-box">？</div>
                  )}
                </div>
              </div>
            </div>
            <div className="choices-grid cols-2">
              {q.choices.map((c, ci) => (
                <button
                  key={c.id}
                  type="button"
                  className={`choice-card ${selectedIds.includes(c.id) ? (c.id === q.answerId ? 'is-correct' : 'is-wrong') : ''}`}
                  onClick={() => handleSingleChoice(c.id)}
                >
                  <span className="choice-num-badge">{ci + 1}</span>
                  <MirrorSceneSVG scene={q.scene} variant={c.variant} transform={c.transform} size={156} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* === 11. 重ね図形 (p.29 全6問・各4択) === */}
        {q.type === 'overlap' && (
          <div className="q-layout-stack">
            <div className="visual-hero-card overlap-hero">
              <div className={`overlap-anim-row ${overlapMerged ? 'merged' : ''}`}>
                <div className="overlap-card card-a">
                  <OverlapCardSVG card={q.cardA} size={96} />
                </div>
                <span className="overlap-plus">＋</span>
                <div className="overlap-card card-b">
                  <OverlapCardSVG card={q.cardB} size={96} />
                </div>
              </div>
              {isRevealed && (
                <button type="button" className="pill-btn active" onClick={() => { sfx.pop(); setOverlapMerged((v) => !v); }}>
                  {overlapMerged ? '2まいを はなす' : 'スーッと かさねてみる！'}
                </button>
              )}
            </div>
            <div className="choices-grid cols-2">
              {q.choices.map((c, ci) => (
                <button
                  key={c.id}
                  type="button"
                  className={`choice-card ${selectedIds.includes(c.id) ? (c.id === q.answerId ? 'is-correct' : 'is-wrong') : ''}`}
                  onClick={() => handleSingleChoice(c.id)}
                >
                  <span className="choice-num-badge">{ci + 1}</span>
                  <OverlapCardSVG card={c.card} layers={c.layers} size={96} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* === 12. 頭音一致 (p.33 全9問・各5択・解答前は名前非表示・実写写真カード) === */}
        {q.type === 'initial_sound' && (
          <div className="q-layout-stack">
            <div className="visual-hero-card photo-hero-card">
              <div className="target-badge-box photo-target-box">
                <ItemIllustration
                  name={q.targetItem.illustration || q.targetItem.id}
                  photoCard
                  alt={isRevealed ? q.targetItem.name : 'もんだいの しゃしん'}
                />
                {isRevealed && (
                  <div className="target-word-pill">{q.targetItem.name}（「{q.targetItem.initial}」）</div>
                )}
              </div>
            </div>
            <div className="choices-grid cols-3 five-choice-grid photo-choices-grid">
              {q.choices.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-label={isRevealed ? c.name : 'しゃしんの せんたくし'}
                  className={`choice-card photo-choice-card ${selectedIds.includes(c.id) ? (c.id === q.answerId ? 'is-correct' : 'is-wrong') : ''}`}
                  onClick={() => handleSingleChoice(c.id)}
                >
                  <ItemIllustration
                    name={c.illustration || c.id}
                    photoCard
                    alt={isRevealed ? c.name : 'せんたくしの しゃしん'}
                  />
                  {isRevealed && <span className="choice-caption">{c.name}</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* === 13. 季節の仲間分け 2つ選ぶ (p.34 全9問・各6択・解答前は名前非表示・実写写真カード) === */}
        {q.type === 'season_multi' && (
          <div className="q-layout-stack">
            <div className="visual-hero-card photo-hero-card">
              <div className="target-badge-box photo-target-box">
                <ItemIllustration
                  name={q.targetItem.illustration || q.targetItem.id}
                  photoCard
                  alt={isRevealed ? q.targetItem.name : 'もんだいの しゃしん'}
                />
                {isRevealed && (
                  <div className="target-word-pill">{q.targetItem.name}（{q.targetSeason}）</div>
                )}
              </div>
            </div>
            <div className="choices-grid cols-3 photo-choices-grid">
              {q.choices.map((c) => {
                const isPicked = selectedIds.includes(c.id);
                const isRight = isRevealed && q.answerIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-label={isRevealed ? c.name : 'きせつの しゃしん'}
                    className={`choice-card photo-choice-card ${isRight ? 'is-correct' : isPicked ? 'is-selected' : ''}`}
                    onClick={() => handleMultiChoice(c.id)}
                  >
                    {isPicked && <span className="check-ribbon">○</span>}
                    <ItemIllustration
                      name={c.illustration || c.id}
                      photoCard
                      alt={isRevealed ? c.name : 'きせつの しゃしん'}
                    />
                    {isRevealed && <span className="choice-caption">{c.name}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* === 14. 月の満ち欠け (p.35 個別3択) === */}
        {q.type === 'moon_phase' && (
          <div className="q-layout-stack">
            <div className="visual-hero-card moon-hero">
              <MoonPhaseSVG phase={q.phase} size={136} />
              {isRevealed && (
                <div className="moon-cycle-mini">
                  {['new', 'crescent', 'first_quarter', 'full', 'last_quarter'].map((p) => (
                    <div key={p} className={`moon-mini-item ${p === q.phase ? 'active' : ''}`}>
                      <MoonPhaseSVG phase={p} size={42} />
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="choices-grid cols-3">
              {q.choices.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`choice-card big-text-choice ${selectedIds.includes(c.id) ? (c.id === q.answerId ? 'is-correct' : 'is-wrong') : ''}`}
                  onClick={() => handleSingleChoice(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* 正解オーバーレイバー */}
      {isRevealed && (
        <div className="next-action-bar">
          <button type="button" className="btn-next-giant" onClick={handleNext}>
            {idx + 1 < questions.length ? 'つぎの もんだいへ →' : 'ごほうびスタンプを もらう！'}
          </button>
        </div>
      )}
    </div>
  );
}
