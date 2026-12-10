import React, { useEffect, useMemo, useState } from 'react';
import curriculum from '../data/curriculum.json';
import questions from '../data/questions.json';
import Icon5yo from './Icon5yo';
import { computeDomainStats } from '../utils/storage';
import { sfx, speak, getAudioDiagnostics } from '../utils/speech';

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** 大人向けランダム計算問題（年長児が学んでいる7+6等の固定式を廃止・答えヒントなし） */
function generateGateChallenge(prevExpr = '') {
  for (let tries = 0; tries < 12; tries += 1) {
    const kind = randInt(0, 2);
    let expr = '';
    let ans = 0;
    if (kind === 0) {
      const a = randInt(6, 9);
      const b = randInt(4, 9);
      expr = `${a} × ${b}`;
      ans = a * b;
    } else if (kind === 1) {
      const a = randInt(14, 49);
      const b = randInt(13, 39);
      if ((a % 10) + (b % 10) < 10) continue;
      expr = `${a} ＋ ${b}`;
      ans = a + b;
    } else {
      const a = randInt(32, 68);
      const b = randInt(13, 29);
      if (a % 10 >= b % 10) continue;
      expr = `${a} − ${b}`;
      ans = a - b;
    }
    if (expr !== prevExpr) return { expr, ans };
  }
  return { expr: '8 × 7', ans: 56 };
}

function generateResetChallenge(prevExpr = '') {
  for (let tries = 0; tries < 10; tries += 1) {
    const a = randInt(6, 9);
    const b = randInt(6, 9);
    const expr = `${a} × ${b}`;
    if (expr !== prevExpr) return { expr, ans: a * b };
  }
  return { expr: '9 × 8', ans: 72 };
}

/**
 * 5歳児 保護者・先生向け 学習傾向・声かけダッシュボード
 * - 毎回ランダムな大人向け計算ゲート（答えヒントなし・3回誤答クールダウン）
 * - データリセットは別のランダム掛け算確認モーダル必須（1タップ誤消去防止）
 * - 3タブ構成：学習レポート / カリキュラム / おと診断・せってい
 */
export default function ParentView({
  progress,
  onClose,
  onStartWeaknessDrill,
  onResetProgress,
  onRestoreDemo,
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [gateProblem, setGateProblem] = useState(() => generateGateChallenge());
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState('');
  const [gateShake, setGateShake] = useState(false);
  const [missCount, setMissCount] = useState(0);
  const [cooldownSec, setCooldownSec] = useState(0);

  const [activeTab, setActiveTab] = useState('insights'); // 'insights' | 'curriculum' | 'settings'
  const [expandedTipId, setExpandedTipId] = useState(null);
  const [devToolsOpen, setDevToolsOpen] = useState(false);
  const [diag, setDiag] = useState(() => getAudioDiagnostics());

  // 2段階リセット保護モーダル
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetProblem, setResetProblem] = useState(() => generateResetChallenge());
  const [resetInput, setResetInput] = useState('');
  const [resetError, setResetError] = useState('');

  useEffect(() => {
    if (cooldownSec <= 0) return undefined;
    const t = setTimeout(() => setCooldownSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldownSec]);

  const stats = useMemo(
    () => computeDomainStats(progress.history, curriculum.domains),
    [progress.history]
  );

  const weakDomains = useMemo(() => {
    return [...stats]
      .filter((s) => s.total > 0)
      .sort((a, b) => (a.accuracy ?? 100) - (b.accuracy ?? 100));
  }, [stats]);

  const recentMistakes = useMemo(
    () => (progress.history || []).filter((h) => !h.correct).slice(0, 4),
    [progress.history]
  );

  const totalAnswered = (progress.history || []).length;
  const totalCorrect = (progress.history || []).filter((h) => h.correct).length;
  const overallAcc = totalAnswered ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const tryUnlock = (e) => {
    e.preventDefault();
    if (cooldownSec > 0 || gateInput.trim() === '') return;
    if (Number(gateInput.trim()) === gateProblem.ans) {
      sfx.tap();
      setUnlocked(true);
      setGateError('');
      setMissCount(0);
    } else {
      sfx.tryAgain();
      const nextMiss = missCount + 1;
      setMissCount(nextMiss);
      setGateInput('');
      setGateProblem((prev) => generateGateChallenge(prev.expr));
      setGateShake(true);
      setTimeout(() => setGateShake(false), 380);
      if (nextMiss >= 3) {
        setCooldownSec(3);
        setMissCount(0);
        setGateError('3回間違えました。少し待ってから新しい問題でお試しください。');
      } else {
        setGateError('答えが違います。新しい問題でお試しください。');
      }
    }
  };

  const openResetModal = () => {
    sfx.tap();
    setResetProblem((prev) => generateResetChallenge(prev.expr));
    setResetInput('');
    setResetError('');
    setResetModalOpen(true);
  };

  const confirmReset = (e) => {
    e.preventDefault();
    if (resetInput.trim() !== '' && Number(resetInput.trim()) === resetProblem.ans) {
      sfx.tap();
      onResetProgress();
      setResetModalOpen(false);
      setResetInput('');
      setResetError('');
    } else {
      sfx.tryAgain();
      setResetInput('');
      setResetProblem((prev) => generateResetChallenge(prev.expr));
      setResetError('答えが違います。新しい問題でお試しください。');
    }
  };

  if (!unlocked) {
    return (
      <div className="parent-gate-backdrop">
        <div className={`parent-gate-card ${gateShake ? 'shake' : ''}`}>
          <div className="gate-badge">
            <Icon5yo name="lock" size={16} />
            <span>おうちのかた・せんせい専用</span>
          </div>
          <h2>保護者メニューをひらく</h2>
          <p className="gate-desc">
            お子さまの誤操作・データ消去を防ぐため、下の計算の答えを入力してください。
          </p>
          <form onSubmit={tryUnlock} className="gate-form">
            <div className="gate-eq">
              <span className="gate-expr">{gateProblem.expr} ＝</span>
              <input
                type="number"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                value={gateInput}
                disabled={cooldownSec > 0}
                onChange={(e) => setGateInput(e.target.value)}
                placeholder="?"
                className="gate-input"
                autoFocus
                aria-label="けいさんの こたえ"
              />
            </div>
            {gateError && (
              <div className="gate-err" role="alert">
                {cooldownSec > 0 ? `しばらくお待ちください（あと ${cooldownSec} 秒）` : gateError}
              </div>
            )}
            <div className="gate-btns">
              <button type="button" className="btn-secondary" onClick={onClose}>
                もどる
              </button>
              <button type="submit" className="btn-primary" disabled={cooldownSec > 0}>
                ひらく
              </button>
            </div>
          </form>
          <p className="privacy-footnote">
            <Icon5yo name="shield" size={16} />
            <span>個人情報は一切収集・外部送信しません。すべての学習記録はこの端末内だけに保存されます。</span>
          </p>
        </div>
      </div>
    );
  }

  const weakest = weakDomains[0];
  const weakestCount = weakest
    ? questions.filter((q) => q.domain === weakest.id).length
    : questions.filter((q) => q.domain === 'shape3d').length;

  return (
    <div className="parent-screen">
      <header className="parent-header">
        <div>
          <span className="parent-eyebrow">TKチルドレンズファーム 5才・年長｜保護者サポート</span>
          <h1>学習傾向・声かけダッシュボード</h1>
        </div>
        <button type="button" className="btn-secondary" onClick={() => { sfx.tap(); onClose(); }}>
          <Icon5yo name="home" size={18} />
          <span>子ども画面にもどる</span>
        </button>
      </header>

      <nav className="parent-tabs seg-3">
        <button
          type="button"
          className={`parent-tab ${activeTab === 'insights' ? 'active' : ''}`}
          onClick={() => setActiveTab('insights')}
        >
          <Icon5yo name="chart" size={16} />
          <span>学習レポート</span>
        </button>
        <button
          type="button"
          className={`parent-tab ${activeTab === 'curriculum' ? 'active' : ''}`}
          onClick={() => setActiveTab('curriculum')}
        >
          <Icon5yo name="book" size={16} />
          <span>カリキュラム</span>
        </button>
        <button
          type="button"
          className={`parent-tab ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('settings');
            setDiag(getAudioDiagnostics());
          }}
        >
          <Icon5yo name="settings" size={16} />
          <span>おと診断・せってい</span>
        </button>
      </nav>

      {activeTab === 'insights' && (
        <div className="parent-content">
          <div className="kpi-grid">
            <div className="kpi-card">
              <span className="kpi-label">きょうのまなび</span>
              <strong className="kpi-val">
                {Math.min(progress.todayCompletedCount, progress.todayTarget)} / {progress.todayTarget} 問
              </strong>
              <span className="kpi-sub">1日5問目安</span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">全体の正答率</span>
              <strong className="kpi-val">{overallAcc}%</strong>
              <span className="kpi-sub">
                {totalCorrect}問せいかい / {totalAnswered}回
              </span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">れんぞく学習</span>
              <strong className="kpi-val">{progress.streakDays} 日</strong>
              <span className="kpi-sub">ほし：{progress.totalStars}こ</span>
            </div>
            <div className="kpi-card highlight">
              <span className="kpi-label">おすすめの反復練習</span>
              <strong className="kpi-val">
                {weakest ? weakest.shortName : 'バランス良好！'}
              </strong>
              <button
                type="button"
                className="btn-drill"
                onClick={() => {
                  sfx.tap();
                  onStartWeaknessDrill(weakest ? weakest.id : 'shape3d');
                }}
              >
                {weakest ? `${weakest.shortName}（${weakestCount}問）を始める` : '3Dかたちを始める'}
              </button>
            </div>
          </div>

          <div className="parent-two-col">
            <section className="parent-panel">
              <h2>分野別の正答率（9月・全9単元）</h2>
              <div className="domain-bars">
                {stats.map((s) => {
                  const isWarn = s.accuracy !== null && s.accuracy < 70;
                  const isTipOpen = expandedTipId === s.id || isWarn;
                  return (
                    <div key={s.id} className="domain-bar-row">
                      <div className="domain-bar-head">
                        <span className="domain-bar-title">
                          <strong>{s.name}</strong> <small>({s.pages})</small>
                        </span>
                        <div className="domain-bar-right">
                          <span className={`acc-badge ${isWarn ? 'warn' : ''}`}>
                            {s.accuracy !== null ? `${s.accuracy}% (${s.correct}/${s.total})` : '未挑戦'}
                          </span>
                          <button
                            type="button"
                            className="btn-mini-practice"
                            onClick={() => {
                              sfx.tap();
                              onStartWeaknessDrill(s.id);
                            }}
                          >
                            練習
                          </button>
                        </div>
                      </div>
                      <div
                        className="bar-track clickable"
                        onClick={() => setExpandedTipId((prev) => (prev === s.id ? null : s.id))}
                        title="タップで声かけポイントを表示"
                      >
                        <div
                          className="bar-fill"
                          style={{
                            width: `${s.accuracy ?? 0}%`,
                            background: isWarn ? '#F56A4D' : s.color,
                          }}
                        />
                      </div>
                      {isTipOpen && <p className="domain-bar-tip">{s.parentTip}</p>}
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="parent-panel">
              <h2>「どうしてそう思ったの？」対話ガイド</h2>
              <p className="panel-lead">
                間違えた問題ほど思考力が伸びるチャンスです。答えをすぐ教えず、下の問いかけでお子さまの考え方を引き出してみてください。
              </p>
              {recentMistakes.length === 0 ? (
                <div className="empty-coach">
                  直近の間違いはありません。「どの問題が一番おもしろかった？」と聞いて自信を育ててあげましょう。
                </div>
              ) : (
                <div className="coach-cards">
                  {recentMistakes.map((m, i) => (
                    <article key={`${m.questionId}-${i}`} className="coach-card">
                      <div className="coach-meta">
                        <span className="coach-page">{m.pageRef}</span>
                        <strong>{m.title}</strong>
                      </div>
                      <p className="coach-quote">{m.parentQuestion}</p>
                    </article>
                  ))}
                </div>
              )}

              <div className="parent-util-row">
                <button type="button" className="btn-secondary-sm danger" onClick={openResetModal}>
                  <Icon5yo name="lock" size={14} />
                  <span>学習記録をリセット</span>
                </button>
              </div>
            </section>
          </div>
        </div>
      )}

      {activeTab === 'curriculum' && (
        <div className="parent-content">
          <div className="parent-panel">
            <h2>前期・後期・年間カリキュラム構成（5才・年長）</h2>
            <div className="term-cards">
              {curriculum.terms.map((t) => (
                <div key={t.id} className="term-card">
                  <div className="term-head">
                    <strong>{t.label}</strong>
                    <span className="term-status">{t.status}</span>
                  </div>
                  <p>{t.focus}</p>
                </div>
              ))}
            </div>
            <h3 style={{ marginTop: 20 }}>現在の収録状況（9月テキスト全35ページ＋カード学習／計 {questions.length + 90 + 48} 項目）</h3>
            <p className="panel-lead">
              原本p.3〜p.35の全問題（カタカナ書き・単語 <strong>90項目</strong>、まちがいなおし・助詞・助動詞・作文・計算・小学校入試・月の満ち欠け <strong>{questions.length}問</strong>）に加え、p.2カード学習「世界の国旗（24か国）」「世界の地域の動物（24種）」を完全収録しています。
            </p>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="parent-content">
          <div className="parent-panel">
            <h2>おと・音声読み上げチェック（端末診断）</h2>
            <p className="panel-lead">
              音が出ない場合はマナーモード解除を確認のうえ、下のボタンで効果音と読み上げを個別にテストできます。
            </p>
            <div className="audio-test-row">
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  sfx.correct();
                  setTimeout(() => setDiag(getAudioDiagnostics()), 120);
                }}
              >
                効果音をテスト再生
              </button>
              <button
                type="button"
                className="btn-primary sky"
                onClick={() => {
                  speak('こんにちは！りんごは あかい です。', 'こんにちわ！りんごわ あかい です。');
                  setTimeout(() => setDiag(getAudioDiagnostics()), 250);
                }}
              >
                読み上げをテスト再生
              </button>
            </div>
            {diag && (
              <ul className="diag-list">
                <li>ブラウザ環境：{diag.isInAppWebView ? 'アプリ内ブラウザ（Chrome/Safari推奨）' : diag.isSamsungBrowser ? 'Samsung Internet（Chrome推奨）' : '標準ブラウザ'}</li>
                <li>日本語音声：{diag.jaVoicesCount > 0 ? `${diag.jaVoicesCount}件検出（${diag.jaVoiceNames.join(' / ')}）` : '0件（端末のテキスト読み上げ設定をご確認ください）'}</li>
                <li>効果音エンジン（Web Audio）：{diag.audioCtxState}</li>
                {diag.lastSpeechError && <li>直近の音声エラー：{diag.lastSpeechError}</li>}
              </ul>
            )}

            <div className="policy-box">
              <strong>プライバシー・ポリシー準拠状況</strong>
              <ul>
                <li>個人情報（氏名・年齢入力・連絡先・位置情報・広告ID）を一切収集しません</li>
                <li>外部広告・課金リンク・SNS遷移なし（Google Play Families Policy / Apple Kids Category準拠）</li>
                <li>記録はこの端末内だけに保存されます</li>
              </ul>
            </div>

            <div className="dev-accordion">
              <button
                type="button"
                className="btn-secondary-sm"
                onClick={() => setDevToolsOpen((v) => !v)}
              >
                {devToolsOpen ? '開発・デモ用ツールを閉じる' : '開発・デモ用ツール（デモ復元・JSON仕様）'}
              </button>
              {devToolsOpen && (
                <div className="dev-accordion-body">
                  <div className="parent-util-row" style={{ marginTop: 8, marginBottom: 12 }}>
                    <button
                      type="button"
                      className="btn-secondary-sm"
                      onClick={() => {
                        sfx.tap();
                        onRestoreDemo();
                      }}
                    >
                      デモ記録を復元
                    </button>
                    <button type="button" className="btn-secondary-sm danger" onClick={openResetModal}>
                      学習記録をリセット
                    </button>
                  </div>
                  <pre className="json-preview">{JSON.stringify(questions[0], null, 2)}</pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2段階リセット保護モーダル */}
      {resetModalOpen && (
        <div
          className="modal5-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setResetModalOpen(false)}
        >
          <div className="modal5-card reset-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal5-warn-icon">
              <Icon5yo name="warning" size={34} />
            </div>
            <h3>学習記録をすべてリセットしますか？</h3>
            <p className="gate-desc">
              これまでの正答履歴・連続日数・集めたほしが初期化されます。誤消去を防ぐため、下の掛け算の答えを入力してください。
            </p>
            <form onSubmit={confirmReset} className="gate-form">
              <div className="gate-eq">
                <span className="gate-expr">{resetProblem.expr} ＝</span>
                <input
                  type="number"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  value={resetInput}
                  onChange={(e) => setResetInput(e.target.value)}
                  placeholder="?"
                  className="gate-input"
                  autoFocus
                  aria-label="リセット確認の計算の答え"
                />
              </div>
              {resetError && <div className="gate-err">{resetError}</div>}
              <div className="gate-btns">
                <button type="button" className="btn-secondary" onClick={() => setResetModalOpen(false)}>
                  キャンセル
                </button>
                <button
                  type="submit"
                  className="btn-danger-solid"
                  disabled={resetInput.trim() === ''}
                >
                  完全にリセット
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
