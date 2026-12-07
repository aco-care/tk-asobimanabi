import React, { useEffect, useState } from 'react';
import Mascot from './Mascot';
import Scene3DBlocks from './Scene3DBlocks';
import Scene3DNet from './Scene3DNet';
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
 * 1問ずつ大きく表示し、キャラクター「ピヨたま」と一緒に楽しく進める学習ステージ。
 * リスト表示は一切使わず、子どもが直感的にタッチしたくなる設計です。
 */
export default function QuestionStage({
  questions,
  sessionTitle,
  isDailyMission = false,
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
  const [overlapMerged, setOverlapMerged] = useState(false);
  const [mirrorFlipped, setMirrorFlipped] = useState(false);
  const [sessionCorrectCount, setSessionCorrectCount] = useState(0);

  const q = questions[idx];

  // 新しい問題に切り替わったら状態をリセットして自動音声読み上げ！
  useEffect(() => {
    if (!q) return;
    setStatus('answering');
    setSelectedIds([]);
    setMascotMood('idle');
    setMascotSpeech(q.promptDisplay);
    setCarryGrouped(false);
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

    const praises = [
      'すごーい！だいせいかい！✨',
      'やったね！ばっちり できたよ！🌟',
      'さすが！きらきら せいかい！💮',
    ];
    const msg = customSpeech || praises[idx % praises.length];
    setMascotSpeech(msg);
    speak(msg, customSpeech || null, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });

    // 紙ではできない答え合わせアニメーションを自動トリガー！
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

  const handleNext = () => {
    sfx.tap();
    if (idx + 1 < questions.length) {
      setIdx(idx + 1);
    } else {
      sfx.fanfare();
      onFinishSession({ total: questions.length, correct: sessionCorrectCount });
    }
  };

  const isRevealed = status === 'correct';

  return (
    <div className="stage-screen">
      {/* 上部ナビ＆「きょうのおはなメーター」 */}
      <header className="stage-topbar">
        <button type="button" className="icon-pill-btn" onClick={() => { sfx.tap(); stopSpeaking(); onGoHome(); }}>
          🏠 もどる
        </button>

        <div className="flower-meter" aria-label={`もんだい ${idx + 1} / ${questions.length}`}>
          <span className="meter-title">{isDailyMission ? 'きょうのまなび' : sessionTitle}</span>
          <div className="flower-dots">
            {questions.map((item, i) => (
              <span
                key={item.id}
                className={`flower-dot ${i < idx ? 'done' : i === idx ? (isRevealed ? 'bloom' : 'current') : ''}`}
              >
                {i < idx || (i === idx && isRevealed) ? '🌸' : i === idx ? '🌱' : '⚪'}
              </span>
            ))}
          </div>
        </div>

        <div className="stage-top-actions">
          {q.isExam && <span className="exam-chip">🎯 にゅうし</span>}
          <span className="page-chip">{q.pageRef}</span>
        </div>
      </header>

      {/* メイン：キャラクター＋問題文＋音声ボタン */}
      <section className="stage-prompt-row">
        <Mascot
          mood={mascotMood}
          size={92}
          isSpeaking={isSpeaking}
          onClick={askHint}
        />
        <div className="prompt-card">
          <p className="prompt-text">{q.promptDisplay}</p>
          <div className="prompt-voice-row">
            <button type="button" className="voice-btn" onClick={replayVoice}>
              🔊 もういちど きく
            </button>
            <button type="button" className="hint-btn" onClick={askHint}>
              💡 ピヨたまヒント
            </button>
            {q.type === 'blocks3d' && (
              <button
                type="button"
                className={`mode-toggle-btn ${examMode ? 'active' : ''}`}
                onClick={() => { sfx.tap(); setExamMode((v) => !v); }}
              >
                {examMode ? '🎯 にゅうしモードON' : '🧸 れんしゅうモード'}
              </button>
            )}
          </div>
          {mascotSpeech && mascotSpeech !== q.promptDisplay && (
            <div className={`inline-feedback ${status}`}>{mascotSpeech}</div>
          )}
        </div>
      </section>

      {/* 問題ボディ（1問を大きく表示！） */}
      <main className="stage-question-body">
        {/* === 1. 3D展開図 (p.30) === */}
        {q.type === 'net3d' && (
          <div className="q-layout-stack">
            <Scene3DNet solidType={q.solidType} revealed={isRevealed} />
            <div className="choices-grid cols-3">
              {q.choices.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`choice-card ${selectedIds.includes(c.id) ? (c.id === q.answerId ? 'is-correct' : 'is-wrong') : ''}`}
                  onClick={() => handleSingleChoice(c.id)}
                >
                  <Net2DPreview kind={c.netKind} size={108} />
                  <span className="choice-caption">{c.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* === 2. 3D積み木 上から見た図 (p.32) === */}
        {q.type === 'blocks3d' && (
          <div className="q-layout-stack">
            <Scene3DBlocks blocks={q.blocks} examMode={examMode} revealed={isRevealed} />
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

        {/* === 3. 書く練習（カタカナ・助詞） === */}
        {q.type === 'trace' && (
          <TraceWritingBoard
            question={q}
            onComplete={(ok) => (ok ? handleCorrect('とっても じょうずに かけたね！はなまる！💮') : handleWrong())}
          />
        )}

        {/* === 4. 書く練習（点図形 p.31） === */}
        {q.type === 'dotgrid' && (
          <DotGridBoard
            question={q}
            onComplete={(ok) =>
              ok
                ? handleCorrect('ぴったんこ！おてほんと おなじ かたちに かけたよ！✨')
                : handleWrong('おしい！ひだりの おてほんと せんの かずや ばしょを くらべてみよう！')
            }
          />
        )}

        {/* === 5. カタカナまちがいなおし (p.11-12) === */}
        {q.type === 'katakana_fix' && (
          <div className="q-layout-stack">
            <div className="visual-hero-card">
              <ItemIllustration name={q.illustration} size={106} />
              <div className="wrong-word-sign">
                <span className="strike-word">{q.wrongWord}</span>
                <span className="arrow-right">➡️</span>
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

        {/* === 6. 助詞・助動詞 (p.13-19) === */}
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

        {/* === 7. 続いた計算 (p.20-23) === */}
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
                  <span key={`a-${i}`} className="vis-token red">🍎</span>
                ))}
                <span className="vis-sep">{q.ops[0] === '+' ? '＋' : '−'}</span>
                {Array.from({ length: q.steps[1] }).map((_, i) => (
                  <span key={`b-${i}`} className={`vis-token ${q.ops[0] === '-' ? 'faded' : 'green'}`}>🍏</span>
                ))}
                {q.steps[2] > 0 && (
                  <>
                    <span className="vis-sep">{q.ops[1] === '+' ? '＋' : '−'}</span>
                    {Array.from({ length: q.steps[2] }).map((_, i) => (
                      <span key={`c-${i}`} className={`vis-token ${q.ops[1] === '-' ? 'faded' : 'gold'}`}>🍊</span>
                    ))}
                  </>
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

        {/* === 8. 繰り上がる足し算・10のかたまり (p.24-26) === */}
        {q.type === 'calc_carry' && (
          <div className="q-layout-stack">
            <div className="visual-hero-card calc-card">
              <div className="equation-big">
                <span>{q.a}</span>
                <span className="eq-op">＋</span>
                <span>{q.b}</span>
                <span className="eq-op">＝</span>
                <span className={`blank-slot ${isRevealed ? 'filled' : ''}`}>
                  {isRevealed ? q.answer : '？'}
                </span>
              </div>

              {/* 10のたまごパック可視化（紙ではできないアニメーション体験！） */}
              <div className="ten-frame-demo">
                <div className={`ten-pack ${carryGrouped ? 'full-glow' : ''}`}>
                  <div className="pack-label">10の たまごパック</div>
                  <div className="ten-grid">
                    {Array.from({ length: 10 }).map((_, i) => {
                      const isA = i < q.a;
                      const isFilledB = carryGrouped && i >= q.a && i < 10;
                      return (
                        <div key={i} className={`egg-slot ${isA ? 'egg-a' : isFilledB ? 'egg-b-moved' : ''}`}>
                          {isA ? '🥚' : isFilledB ? '🟡' : ''}
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="remainder-tray">
                  <div className="pack-label">{carryGrouped ? `のこり ${q.remainder}こ！` : `たす ${q.b}こ`}</div>
                  <div className="rem-eggs">
                    {Array.from({ length: carryGrouped ? q.remainder : q.b }).map((_, i) => (
                      <span key={i} className="egg-pill">🟡</span>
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
                  ? `✨ ${q.a} ＋ ${q.makeTenNeed} ＝ 10！ あと ${q.remainder}こ！（もどす）`
                  : `🥚 10の かたまりを つくってみる！`}
              </button>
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

        {/* === 9. 規則性 (p.27) === */}
        {q.type === 'pattern' && (
          <div className="q-layout-stack">
            <div className="visual-hero-card">
              <div className="pattern-strip">
                {q.sequence.map((sym, si) => (
                  <div key={si} className={`pattern-cell ${sym === '?' ? 'mystery' : ''}`}>
                    <PatternSymbolSVG symbol={sym === '?' && isRevealed ? q.answerId : sym} size={46} />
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
                  <PatternSymbolSVG symbol={c.id} size={58} />
                  <span className="choice-caption">{c.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* === 10. 鏡映像 (p.28) === */}
        {q.type === 'mirror' && (
          <div className="q-layout-stack">
            <div className="visual-hero-card mirror-hero">
              <div className="mirror-pair">
                <div className="mirror-box">
                  <span className="mini-tag">もとの え</span>
                  <MirrorSceneSVG transform="none" size={146} />
                </div>
                <div className="mirror-divider">🪞<span>かがみ</span></div>
                <div className={`mirror-box mirror-preview ${mirrorFlipped ? 'flipped-show' : ''}`}>
                  <span className="mini-tag">かがみの なか</span>
                  {mirrorFlipped ? (
                    <MirrorSceneSVG transform="flipX" size={146} />
                  ) : (
                    <div className="mirror-mystery-box">？</div>
                  )}
                </div>
              </div>
              {isRevealed && (
                <button type="button" className="pill-btn active" onClick={() => { sfx.pop(); setMirrorFlipped((v) => !v); }}>
                  🪞 パタンと うつしてみる！
                </button>
              )}
            </div>
            <div className="choices-grid cols-3">
              {q.choices.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`choice-card ${selectedIds.includes(c.id) ? (c.id === q.answerId ? 'is-correct' : 'is-wrong') : ''}`}
                  onClick={() => handleSingleChoice(c.id)}
                >
                  <MirrorSceneSVG transform={c.transform} size={126} />
                  <span className="choice-caption">{c.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* === 11. 重ね図形 (p.29) === */}
        {q.type === 'overlap' && (
          <div className="q-layout-stack">
            <div className="visual-hero-card overlap-hero">
              <div className={`overlap-anim-row ${overlapMerged ? 'merged' : ''}`}>
                <div className="overlap-card card-a">
                  <OverlapCardSVG layers={[q.cardA]} size={96} />
                </div>
                <span className="overlap-plus">＋</span>
                <div className="overlap-card card-b">
                  <OverlapCardSVG layers={[q.cardB]} size={96} />
                </div>
              </div>
              {isRevealed && (
                <button type="button" className="pill-btn active" onClick={() => { sfx.pop(); setOverlapMerged((v) => !v); }}>
                  {overlapMerged ? '↔️ 2まいを はなす' : '✨ スーッと かさねてみる！'}
                </button>
              )}
            </div>
            <div className="choices-grid cols-3">
              {q.choices.map((c, ci) => (
                <button
                  key={c.id}
                  type="button"
                  className={`choice-card ${selectedIds.includes(c.id) ? (c.id === q.answerId ? 'is-correct' : 'is-wrong') : ''}`}
                  onClick={() => handleSingleChoice(c.id)}
                >
                  <span className="choice-num-badge">{ci + 1}</span>
                  <OverlapCardSVG layers={c.layers} size={96} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* === 12. 頭音一致 (p.33) === */}
        {q.type === 'initial_sound' && (
          <div className="q-layout-stack">
            <div className="visual-hero-card">
              <div className="target-badge-box">
                <ItemIllustration name={q.targetItem.id} size={98} />
                <div className="target-word-pill">{q.targetItem.name}</div>
              </div>
            </div>
            <div className="choices-grid cols-2">
              {q.choices.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`choice-card ${selectedIds.includes(c.id) ? (c.id === q.answerId ? 'is-correct' : 'is-wrong') : ''}`}
                  onClick={() => handleSingleChoice(c.id)}
                >
                  <ItemIllustration name={c.id} size={82} />
                  <span className="choice-caption">{c.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* === 13. 季節の仲間分け 2つ選ぶ (p.34) === */}
        {q.type === 'season_multi' && (
          <div className="q-layout-stack">
            <div className="visual-hero-card">
              <div className="target-badge-box">
                <ItemIllustration name={q.targetItem.id} size={96} />
                <div className="target-word-pill">{q.targetItem.name} と おなじ きせつを 2つ！</div>
              </div>
            </div>
            <div className="choices-grid cols-2">
              {q.choices.map((c) => {
                const isPicked = selectedIds.includes(c.id);
                const isRight = isRevealed && q.answerIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`choice-card ${isRight ? 'is-correct' : isPicked ? 'is-selected' : ''}`}
                    onClick={() => handleMultiChoice(c.id)}
                  >
                    {isPicked && <span className="check-ribbon">⭕</span>}
                    <ItemIllustration name={c.id} size={82} />
                    <span className="choice-caption">{c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* === 14. 月の満ち欠け (p.35) === */}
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

      {/* 正解オーバーレイバー（大きな「つぎへ」ボタン＋紙吹雪） */}
      {isRevealed && (
        <div className="next-action-bar">
          <div className="confetti-burst" aria-hidden="true">🎉 ✨ 🌸 ⭐ 🎊</div>
          <button type="button" className="btn-next-giant" onClick={handleNext}>
            {idx + 1 < questions.length ? 'つぎの もんだいへ ➡️' : 'ごほうびスタンプを もらう！ 🎁'}
          </button>
        </div>
      )}
    </div>
  );
}
