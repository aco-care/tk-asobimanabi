import React, { useEffect, useState } from 'react';
import Icon5yo from './Icon5yo';
import { sfx, speak } from '../utils/speech';

const STORAGE_PREFIX = 'tk_asobimanabi_comp_';

/**
 * p.18「らしい」・p.19「られる」 作文ボード（全5枠 じぶんのぶんしょうちょう）
 * - Step 1: ことばブロックを組み合わせて楽しく文を作成＆音声再生
 * - Step 2: 親子でオリジナル文も入力して5枠へ保存
 * - ラーニングピラミッド90%「ピヨたまに きかせる！」読み上げ体験つき
 */
export default function CompositionBoard({ question, onComplete }) {
  const storageKey = `${STORAGE_PREFIX}${question.id}`;
  const [whenIdx, setWhenIdx] = useState(0);
  const [whatIdx, setWhatIdx] = useState(0);
  const [customText, setCustomText] = useState('');
  const [savedList, setSavedList] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [completedOnce, setCompletedOnce] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(savedList));
    } catch {
      // ignore storage errors
    }
  }, [savedList, storageKey]);

  const whenList = question.blocks?.when || [];
  const whatList = question.blocks?.what || [];
  const builtSentence = `${whenList[whenIdx] || ''} ${whatList[whatIdx] || ''}${question.targetWord}。`;

  const addSentence = (text) => {
    const clean = text.trim();
    if (!clean) return;
    const spokenBody = clean.replace(/。$/, '');
    if (savedList.includes(clean)) {
      sfx.pop();
      speak(`「${spokenBody}」は もう はいっているよ！べつの ぶんしょうも つくってみよう！`);
      return;
    }
    const next = [...savedList, clean].slice(0, 5);
    setSavedList(next);
    sfx.correct();
    speak(`${spokenBody}！すてきな ぶんしょうだね！`);
    if (next.length >= 2 && !completedOnce) {
      setCompletedOnce(true);
      onComplete(true);
    }
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    if (!customText.trim()) return;
    let txt = customText.trim();
    if (!txt.includes(question.targetWord)) {
      txt = `${txt}${question.targetWord}。`;
    }
    addSentence(txt);
    setCustomText('');
  };

  const removeSentence = (idx) => {
    sfx.tap();
    setSavedList((prev) => prev.filter((_, i) => i !== idx));
  };

  const teachPiyotamaAll = () => {
    if (savedList.length === 0) {
      speak(`まだ ぶんしょうが ないよ！カードを えらんで「${question.targetWord}」の ぶんしょうを つくってね！`);
      return;
    }
    sfx.fanfare();
    const joined = savedList.join('　');
    speak(`ピヨたまに おしえてくれて ありがとう！ ${joined} どれも とっても じょうずだね！`);
    if (!completedOnce) {
      setCompletedOnce(true);
      onComplete(true);
    }
  };

  return (
    <div className="comp-wrap">
      {/* 原本のれいぶん */}
      <div className="comp-example-bar">
        <span className="comp-ex-tag">おてほん</span>
        <strong className="comp-ex-text">{question.exampleSentence}</strong>
        <button
          type="button"
          className="btn-secondary-sm"
          onClick={() => {
            sfx.tap();
            speak(question.exampleSentence);
          }}
        >
          <Icon5yo name="sound_on" size={15} />
          <span>きく</span>
        </button>
      </div>

      {/* Step 1: ことばブロックでつくる */}
      <div className="comp-builder-card">
        <div className="comp-preview-box">
          <span className="comp-preview-sentence">{builtSentence}</span>
          <button
            type="button"
            className="btn-primary"
            disabled={savedList.length >= 5}
            onClick={() => addSentence(builtSentence)}
          >
            {savedList.length >= 5 ? '5つ いっぱい！' : 'この ぶんしょうを いれる！'}
          </button>
        </div>

        <div className="comp-block-groups">
          <div className="comp-group">
            <span className="comp-group-label">① いつ・だれ</span>
            <div className="comp-chips">
              {whenList.map((w, i) => (
                <button
                  key={w}
                  type="button"
                  className={`comp-chip ${whenIdx === i ? 'active' : ''}`}
                  onClick={() => {
                    sfx.tap();
                    setWhenIdx(i);
                  }}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          <div className="comp-group">
            <span className="comp-group-label">② どうする ＋「{question.targetWord}」</span>
            <div className="comp-chips">
              {whatList.map((w, i) => (
                <button
                  key={w}
                  type="button"
                  className={`comp-chip ${whatIdx === i ? 'active' : ''}`}
                  onClick={() => {
                    sfx.tap();
                    setWhatIdx(i);
                  }}
                >
                  {w}<strong>{question.targetWord}</strong>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Step 2: おやこでオリジナルぶんしょう入力 */}
        <form onSubmit={handleAddCustom} className="comp-custom-form">
          <input
            type="text"
            className="comp-custom-input"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder={`じぶんの ことばでも かけるよ（例：${question.exampleSentence}）`}
            disabled={savedList.length >= 5}
          />
          <button type="submit" className="btn-secondary-sm" disabled={savedList.length >= 5 || !customText.trim()}>
            ついか
          </button>
        </form>
      </div>

      {/* 5枠の じぶんの ぶんしょうちょう（p.18/p.19 原本5行に完全対応） */}
      <div className="comp-notebook">
        <div className="comp-notebook-head">
          <strong>じぶんの ぶんしょうちょう（{savedList.length} / 5）</strong>
          <button type="button" className="btn-teach-piyo" onClick={teachPiyotamaAll}>
            <Icon5yo name="sparkle" size={16} />
            <span>ピヨたまに きかせる！</span>
          </button>
        </div>
        <ol className="comp-slots">
          {Array.from({ length: 5 }).map((_, i) => {
            const line = savedList[i];
            return (
              <li key={i} className={`comp-slot ${line ? 'filled' : ''}`}>
                <span className="comp-slot-num">{i + 1}</span>
                {line ? (
                  <>
                    <button
                      type="button"
                      className="comp-slot-text"
                      onClick={() => {
                        sfx.tap();
                        speak(line);
                      }}
                    >
                      {line}
                    </button>
                    <button
                      type="button"
                      className="comp-slot-del"
                      onClick={() => removeSentence(i)}
                      aria-label="けす"
                    >
                      ×
                    </button>
                  </>
                ) : (
                  <span className="comp-slot-placeholder">「{question.targetWord}」の ぶんしょうを つくろう</span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
