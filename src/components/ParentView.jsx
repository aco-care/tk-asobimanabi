import React, { useMemo, useState } from 'react';
import curriculum from '../data/curriculum.json';
import questions from '../data/questions.json';
import { computeDomainStats } from '../utils/storage';
import { sfx, speak, getAudioDiagnostics } from '../utils/speech';

/**
 * 保護者向け 傾向確認・声かけガイド画面
 * - Apple Kids Category / Google Play Families Policy 準拠の「ペアレンタルゲート」付き
 * - 個人情報は一切収集せず、すべて端末内にのみ保存
 * - 分野別の正答率・間違えやすい傾向・「どうしてそう思ったの？」対話カード・苦手反復練習ワンタップ起動を提供
 */
export default function ParentView({
  progress,
  onClose,
  onStartWeaknessDrill,
  onResetProgress,
  onRestoreDemo,
}) {
  // ペアレンタルゲート（おとな確認）：子どもが誤って入れない掛け算/足し算ゲート
  const [unlocked, setUnlocked] = useState(false);
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState(false);
  const [activeTab, setActiveTab] = useState('insights'); // 'insights' | 'curriculum' | 'json'

  const gateProblem = useMemo(() => ({ a: 7, b: 6, ans: 13 }), []);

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
    if (Number(gateInput.trim()) === gateProblem.ans) {
      sfx.tap();
      setUnlocked(true);
      setGateError(false);
    } else {
      sfx.tryAgain();
      setGateError(true);
    }
  };

  if (!unlocked) {
    return (
      <div className="parent-gate-backdrop">
        <div className="parent-gate-card">
          <div className="gate-badge">🔒 おうちのかた・せんせい専用</div>
          <h2>保護者メニューをひらく</h2>
          <p className="gate-desc">
            お子さまの誤操作を防ぐための確認です（Kids Category / Families Policy準拠）。
            下の計算の答えを入力してください。
          </p>
          <form onSubmit={tryUnlock} className="gate-form">
            <div className="gate-eq">
              {gateProblem.a} ＋ {gateProblem.b} ＝
              <input
                type="number"
                inputMode="numeric"
                value={gateInput}
                onChange={(e) => setGateInput(e.target.value)}
                placeholder="?"
                className="gate-input"
                autoFocus
                aria-label="けいさんの こたえ"
              />
            </div>
            {gateError && <div className="gate-err">答えが違います（ヒント：13）</div>}
            <div className="gate-btns">
              <button type="button" className="btn-secondary" onClick={onClose}>
                もどる
              </button>
              <button type="submit" className="btn-primary">
                確認してひらく
              </button>
            </div>
          </form>
          <p className="privacy-footnote">
            🛡️ 個人情報は一切収集・外部送信しません。すべての学習記録はこの端末内だけに保存されます。
          </p>
        </div>
      </div>
    );
  }

  const weakest = weakDomains[0];

  return (
    <div className="parent-screen">
      <header className="parent-header">
        <div>
          <span className="parent-eyebrow">TKチルドレンズファーム監修｜保護者・先生サポート</span>
          <h1>学習傾向・声かけダッシュボード</h1>
        </div>
        <button type="button" className="btn-secondary" onClick={() => { sfx.tap(); onClose(); }}>
          👦 子ども画面にもどる
        </button>
      </header>

      <nav className="parent-tabs">
        <button
          type="button"
          className={`parent-tab ${activeTab === 'insights' ? 'active' : ''}`}
          onClick={() => setActiveTab('insights')}
        >
          📊 傾向・声かけガイド
        </button>
        <button
          type="button"
          className={`parent-tab ${activeTab === 'curriculum' ? 'active' : ''}`}
          onClick={() => setActiveTab('curriculum')}
        >
          📚 前期・後期・年間構成
        </button>
        <button
          type="button"
          className={`parent-tab ${activeTab === 'json' ? 'active' : ''}`}
          onClick={() => setActiveTab('json')}
        >
          🧩 JSON問題データ設計
        </button>
      </nav>

      {activeTab === 'insights' && (
        <div className="parent-content">
          {/* サマリーカード */}
          <div className="kpi-grid">
            <div className="kpi-card">
              <span className="kpi-label">きょうのまなび</span>
              <strong className="kpi-val">
                {Math.min(progress.todayCompletedCount, progress.todayTarget)} / {progress.todayTarget} 問
              </strong>
              <span className="kpi-sub">目安：テキスト約2ページ分</span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">全体の正答率</span>
              <strong className="kpi-val">{overallAcc}%</strong>
              <span className="kpi-sub">
                {totalCorrect}問せいかい / {totalAnswered}回チャレンジ
              </span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">れんぞく学習</span>
              <strong className="kpi-val">{progress.streakDays} 日</strong>
              <span className="kpi-sub">集めたほし：{progress.totalStars} ⭐</span>
            </div>
            <div className="kpi-card highlight">
              <span className="kpi-label">おすすめの反復練習</span>
              <strong className="kpi-val">
                {weakest ? `${weakest.emoji} ${weakest.shortName}` : 'バランス良好！'}
              </strong>
              <button
                type="button"
                className="btn-drill"
                onClick={() => {
                  sfx.tap();
                  onStartWeaknessDrill(weakest ? weakest.id : 'shape3d');
                }}
              >
                ▶ にがて5問をすぐ始める
              </button>
            </div>
          </div>

          {/* 2カラム：分野別正答率 & 「どうしてそう思ったの？」対話カード */}
          <div className="parent-two-col">
            <section className="parent-panel">
              <h2>分野別の正答率（9月テキスト全単元）</h2>
              <div className="domain-bars">
                {stats.map((s) => (
                  <div key={s.id} className="domain-bar-row">
                    <div className="domain-bar-head">
                      <span>
                        {s.emoji} <strong>{s.name}</strong> <small>({s.pages})</small>
                      </span>
                      <span className={`acc-badge ${s.accuracy !== null && s.accuracy < 70 ? 'warn' : ''}`}>
                        {s.accuracy !== null ? `${s.accuracy}% (${s.correct}/${s.total})` : 'まだ未挑戦'}
                      </span>
                    </div>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{
                          width: `${s.accuracy ?? 0}%`,
                          background: s.accuracy !== null && s.accuracy < 70 ? '#F56A4D' : s.color,
                        }}
                      />
                    </div>
                    <p className="domain-bar-tip">{s.parentTip}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="parent-panel">
              <h2>💬 「どうしてそう思ったの？」対話ガイド</h2>
              <p className="panel-lead">
                間違えた問題ほど、思考力が伸びるチャンスです。正解をすぐ教えず、以下の質問でお子さまの考え方を引き出してみてください。
              </p>
              {recentMistakes.length === 0 ? (
                <div className="empty-coach">
                  直近の間違いはありません！とても順調です。「どの問題が一番おもしろかった？」と聞いて自信を育ててあげましょう。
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
                <button type="button" className="btn-secondary-sm" onClick={onRestoreDemo}>
                  デモ記録を復元
                </button>
                <button type="button" className="btn-secondary-sm danger" onClick={onResetProgress}>
                  学習記録をリセット
                </button>
              </div>
            </section>
          </div>
        </div>
      )}

      {activeTab === 'curriculum' && (
        <div className="parent-content">
          <div className="parent-panel">
            <h2>前期・後期・年間カリキュラム設計（5才・年長）</h2>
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
            <h3 style={{ marginTop: 20 }}>9月テキストブック収録状況（全35ページ・省略なし）</h3>
            <p className="panel-lead">
              スキャン教材（9月 5才後期）の全単元（カタカナp.3–12、助詞・助動詞p.13–19、続いた計算p.20–23、繰り上がる足し算p.24–26、小学校入試問題p.27–34、月の満ち欠けp.35）をすべて問題化しています。
              現在 <strong>{questions.length}問</strong> を収録しており、ペースの早いお子さま向けの「おかわりチャレンジ」も自動で出題されます。
            </p>
          </div>
        </div>
      )}

      {activeTab === 'json' && (
        <div className="parent-content">
          <div className="parent-panel">
            <h2>問題追加しやすいJSONデータ構造</h2>
            <p className="panel-lead">
              <code>src/data/questions.json</code> に以下の形式でオブジェクトを1件追加するだけで、音声読み上げ（<code>promptSpeech</code>）・3D描画・採点・保護者向け声かけカードまで自動的に反映されます。
            </p>
            <pre className="json-preview">
{JSON.stringify(questions[0], null, 2)}
            </pre>
            <div className="policy-box">
              <strong>🔊 おと・音声読み上げチェック（端末診断）</strong>
              <p className="panel-lead" style={{ marginTop: 6, marginBottom: 10 }}>
                一部スマホで音が出ない場合、下のボタンで「効果音」と「読み上げ音声」を別々にテストできます。
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => sfx.correct()}
                >
                  🔔 効果音をテスト再生
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ background: '#4BB6F0', boxShadow: '0 4px 0 #2187C4' }}
                  onClick={() => speak('こんにちは！りんごは あかい です。', 'こんにちわ！りんごわ あかい です。')}
                >
                  🗣️ 読み上げをテスト再生
                </button>
              </div>
              {(() => {
                const d = getAudioDiagnostics();
                return (
                  <ul style={{ fontSize: 12.5 }}>
                    <li>ブラウザ環境：{d.isInAppWebView ? '⚠️ アプリ内ブラウザ（Chromeで開き直してください）' : d.isSamsungBrowser ? 'Samsung Internet（Chrome推奨）' : '標準ブラウザ'}</li>
                    <li>日本語音声データ：{d.jaVoicesCount > 0 ? `✅ ${d.jaVoicesCount}件検出（${d.jaVoiceNames.join(' / ')}）` : '⚠️ 0件（端末のテキスト読み上げ設定をご確認ください）'}</li>
                    <li>効果音エンジン（Web Audio）：{d.audioCtxState}</li>
                    {d.lastSpeechError && <li>直近の音声エラー：{d.lastSpeechError}</li>}
                    <li>Galaxy等で読み上げが出ない場合：端末の「設定 → 一般管理 → テキスト読み上げ → 優先エンジン」を「Googleの音声認識と音声合成」にし、LINE内ブラウザではなく Chrome で開いてください。</li>
                  </ul>
                );
              })()}
            </div>

            <div className="policy-box">
              <strong>プライバシー・ポリシー準拠状況</strong>
              <ul>
                <li>✅ 個人情報（氏名・年齢入力・連絡先・位置情報・広告ID）を一切収集しません</li>
                <li>✅ 外部広告・課金リンク・SNS遷移なし（Google Play Families Policy / Apple Kids Category準拠）</li>
                <li>✅ Service Worker によるオフライン基本動作（PWA対応）</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
