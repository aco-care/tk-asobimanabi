import React, { useMemo, useState } from 'react';
import curriculum from '../data/curriculum-2yo.json';
import rollingData from '../data/rolling-activity.json';
import wordsData from '../data/words-2yo.json';
import countingData from '../data/counting-2yo.json';
import vehiclesData from '../data/vehicles-2yo.json';
import Item3DThumb from './Item3DThumb';
import BookArt2yo from './BookArt2yo';
import Icon2yo from './Icons2yo';
import { sfx, speak, getAudioDiagnostics } from '../utils/speech2yo';

export default function ParentReflection({
  progress,
  onClose,
  onResetProgress,
  onRestoreDemo,
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState(false);
  const [activeTab, setActiveTab] = useState('reflection'); // 'reflection' | 'curriculum' | 'audio'
  const [diag, setDiag] = useState(null);

  const gateProblem = useMemo(() => ({ a: 4, b: 3, ans: 7 }), []);

  // 全6単元アイテムの辞書（3Dモデル・絵本SVG・アイコンを正しく出し分け）
  const itemLookup = useMemo(() => {
    const map = {};
    for (const r of rollingData.rounds) {
      for (const c of r.choices) {
        map[c.id] = { kind: '3d', label: c.label, illustration: c.illustration, rolls: c.rolls };
      }
    }
    for (const p of rollingData.playgroundItems) {
      if (!map[p.id]) {
        map[p.id] = { kind: '3d', label: p.label, illustration: p.illustration, rolls: p.rolls };
      }
    }
    for (const w of [...wordsData.haRow, ...wordsData.maRow]) {
      map[`word_${w.id}`] = { kind: 'art', label: w.word, illustration: w.id, rolls: true };
    }
    for (const c of countingData.items) {
      map[`count_${c.id}`] = { kind: 'art', label: c.name, illustration: c.id, rolls: true };
    }
    for (const v of vehiclesData.vehicles) {
      map[`veh_${v.id}`] = { kind: 'art', label: v.name, illustration: v.id, rolls: true };
    }
    map.trace_4 = { kind: 'icon', label: 'すうじ「4」なぞり', illustration: 'trace_45', rolls: true };
    map.trace_5 = { kind: 'icon', label: 'すうじ「5」なぞり', illustration: 'trace_45', rolls: true };
    map.chop_onigiri = { kind: 'art', label: 'おはし（おにぎり）', illustration: 'onigiri', rolls: true };
    map.chop_mini_tomato = { kind: 'art', label: 'おはし（トマト）', illustration: 'mini_tomato', rolls: true };
    map.chop_broccoli = { kind: 'art', label: 'おはし（ブロッコリー）', illustration: 'broccoli', rolls: true };
    return map;
  }, []);

  // 興味ランキング（多く触ったもの上位5件）
  const topInterests = useMemo(() => {
    const counts = progress.interestCounts || {};
    return Object.entries(counts)
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, count]) => ({
        id,
        count,
        ...(itemLookup[id] || { label: id, illustration: 'circle', rolls: true }),
      }));
  }, [progress.interestCounts, itemLookup]);

  const tryUnlock = (e) => {
    e.preventDefault();
    if (Number(gateInput.trim()) === gateProblem.ans) {
      sfx.tap();
      setUnlocked(true);
      setGateError(false);
    } else {
      sfx.plop();
      setGateError(true);
    }
  };

  if (!unlocked) {
    return (
      <div className="parent2-gate-backdrop">
        <div className="parent2-gate-card">
          <div className="gate2-badge">🔒 おうちのかた・せんせい専用</div>
          <h2>ふりかえりページをひらく</h2>
          <p className="gate2-desc">
            お子さまの誤操作を防ぐための確認です。下の計算の答えを入力してください。
          </p>
          <form onSubmit={tryUnlock} className="gate2-form">
            <div className="gate2-eq">
              {gateProblem.a} ＋ {gateProblem.b} ＝
              <input
                type="number"
                inputMode="numeric"
                value={gateInput}
                onChange={(e) => setGateInput(e.target.value)}
                placeholder="?"
                className="gate2-input"
                autoFocus
                aria-label="けいさんの こたえ"
              />
            </div>
            {gateError && <div className="gate2-err">答えが違います（ヒント：7）</div>}
            <div className="gate2-btns">
              <button type="button" className="btn2-soft" onClick={onClose}>
                もどる
              </button>
              <button type="submit" className="btn2-primary">
                ひらく
              </button>
            </div>
          </form>
          <p className="privacy2-note">
            🛡️ 個人情報は一切収集・送信しません。すべての記録はこの端末内だけに保存されます。
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="parent2-screen">
      <header className="parent2-header">
        <div>
          <span className="parent2-eyebrow">TKチルドレンズファーム 2才・後期（9月）｜保護者ふりかえり</span>
          <h1>きょうの きょうみ・たいけん ノート</h1>
        </div>
        <button
          type="button"
          className="btn2-soft"
          onClick={() => {
            sfx.tap();
            onClose();
          }}
        >
          🐣 子ども画面にもどる
        </button>
      </header>

      <nav className="parent2-tabs">
        <button
          type="button"
          className={`parent2-tab ${activeTab === 'reflection' ? 'active' : ''}`}
          onClick={() => setActiveTab('reflection')}
        >
          🌱 きょうみ・ふりかえり
        </button>
        <button
          type="button"
          className={`parent2-tab ${activeTab === 'curriculum' ? 'active' : ''}`}
          onClick={() => setActiveTab('curriculum')}
        >
          📚 9月テキスト全体構成
        </button>
        <button
          type="button"
          className={`parent2-tab ${activeTab === 'audio' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('audio');
            setDiag(getAudioDiagnostics());
          }}
        >
          🔊 おと・音声チェック
        </button>
      </nav>

      {activeTab === 'reflection' && (
        <div className="parent2-content">
          {/* やさしいサマリーカード */}
          <div className="kpi2-grid">
            <div className="kpi2-card">
              <span className="kpi2-label">きょうの まなび目安</span>
              <strong className="kpi2-val">
                {Math.min(progress.todayPlays, progress.todayTarget)} / {progress.todayTarget} あそび
              </strong>
              <span className="kpi2-sub">目安：1日 5〜10分（むりなく楽しく！）</span>
            </div>
            <div className="kpi2-card">
              <span className="kpi2-label">おおよその あそび時間</span>
              <strong className="kpi2-val">約 {progress.totalMinutesApprox} 分</strong>
              <span className="kpi2-sub">集めたおはな：{progress.totalFlowers} 🌸</span>
            </div>
            <div className="kpi2-card">
              <span className="kpi2-label">「ためしてみる」好奇心</span>
              <strong className="kpi2-val">{progress.triedNonRollingCount} 回</strong>
              <span className="kpi2-sub">ころがらない物も触って確かめました</span>
            </div>
            <div className="kpi2-card warm">
              <span className="kpi2-label">「もういっかい！」お気に入り</span>
              <strong className="kpi2-val">{progress.repeatRollCount} 回</strong>
              <span className="kpi2-sub">気に入った動きを繰り返して楽しみました</span>
            </div>
          </div>

          <div className="parent2-two-col">
            {/* 何に興味を持ったか */}
            <section className="parent2-panel">
              <h2>🌟 なにに きょうみを もった？</h2>
              <p className="panel2-lead">
                2歳児の学びは「正解すること」よりも「触って反応を確かめること」「好きなものを何度も試すこと」が大切です。
              </p>
              {topInterests.length === 0 ? (
                <div className="empty2-box">
                  まだ体験記録がありません。「ころがる のは どっち？」で遊んでみると、お子さまが興味を持ったものがここに表示されます。
                </div>
              ) : (
                <div className="interest-list">
                  {topInterests.map((item) => (
                    <div key={item.id} className="interest-row">
                      <div className="interest-thumb">
                        {item.kind === 'art' ? (
                          <BookArt2yo kind={item.illustration} size={48} />
                        ) : item.kind === 'icon' ? (
                          <Icon2yo name={item.illustration} size={40} />
                        ) : (
                          <Item3DThumb kind={item.illustration} size={50} alt={item.label} />
                        )}
                      </div>
                      <div className="interest-info">
                        <strong>{item.label}</strong>
                        <span>
                          {item.rolls ? 'ころころ転がる動きに夢中！' : '「ころがらないね」を確かめました！'}
                        </span>
                      </div>
                      <span className="interest-count">{item.count}かい タッチ</span>
                    </div>
                  ))}
                </div>
              )}

              <h3 className="sub2-heading">🕒 さいきんの たいけんログ</h3>
              <div className="discovery-feed">
                {(progress.recentDiscoveries || []).slice(0, 6).map((d) => (
                  <div key={d.id} className="discovery-item">
                    <span className={`disc-tag tag-${d.action}`}>
                      {d.action === 'completed'
                        ? '💮 クリア'
                        : d.action === 'repeated'
                          ? '🔄 リピート'
                          : d.rolls
                            ? '✨ ころころ'
                            : '👀 たしかめ'}
                    </span>
                    <div className="disc-body">
                      <strong>{d.label}</strong>
                      <small>{d.note}</small>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* おうちでの声かけ・実体験のヒント */}
            <section className="parent2-panel">
              <h2>💬 おうちでの 声かけ＆あそびヒント</h2>
              <div className="tip2-cards">
                <article className="tip2-card">
                  <div className="tip2-head">🍉 かたちあそび（p.32〜35）を生活へ</div>
                  <p>
                    おうちにあるボール・空き缶・ペットボトルと、絵本・牛乳パック・積み木を並べて
                    「どっちが ころころ するかな？」と実際に床で転がしてみると、アプリと現実がつながります！
                  </p>
                </article>
                <article className="tip2-card">
                  <div className="tip2-head">🗣️ 「まちがい」と言わずに発見を言葉に</div>
                  <p>
                    ころがらない方を触ったときも「ぺたっと 止まったね！たいらだからだね〜」と
                    様子をやさしく言葉にしてあげると、形の特徴や語彙が自然に伸びます。
                  </p>
                </article>
                <article className="tip2-card">
                  <div className="tip2-head">🥢 9月の体験学習：おはしの持ち方</div>
                  <p>
                    テキスト（p.3）の体験学習テーマは「おはしの正しい使い方」です。
                    まずはごはんの最初のひと口だけ、楽しく挑戦してたっぷり褒めてあげましょう。
                  </p>
                </article>
              </div>

              <div className="parent2-util-row">
                <button type="button" className="btn2-util" onClick={onRestoreDemo}>
                  デモ記録を復元
                </button>
                <button type="button" className="btn2-util danger" onClick={onResetProgress}>
                  記録をリセット
                </button>
              </div>
            </section>
          </div>
        </div>
      )}

      {activeTab === 'curriculum' && (
        <div className="parent2-content">
          <section className="parent2-panel">
            <h2>📚 2歳児（後期・9月）テキスト全体構成（p.2〜p.3準拠）</h2>
            <p className="panel2-lead">
              このアプリは TKチルドレンズファーム「2才 後期（9月）」オリジナルテキストをもとに、
              2歳児の発達に合わせて感覚・音声・アニメーション重視で設計しています。
            </p>
            <div className="goal2-chips">
              {curriculum.ageGoalsFromBook.map((g, i) => (
                <span key={i} className="goal2-chip">◎ {g}</span>
              ))}
            </div>
            <div className="curr2-list">
              {curriculum.activities.map((act) => (
                <div key={act.id} className="curr2-row">
                  <div className="curr2-emoji" style={{ background: act.bgSoft }}>
                    <Icon2yo name={act.icon || 'book'} size={36} />
                  </div>
                  <div className="curr2-body">
                    <div className="curr2-top">
                      <span className="curr2-cat">{act.category}</span>
                      <span className="curr2-pages">{act.pages}</span>
                      <span className={`curr2-status ${act.status}`}>
                        {act.status === 'ready' ? '✨ 体験できます' : '🛠️ つぎに追加予定'}
                      </span>
                    </div>
                    <strong>{act.name}</strong>
                    <p>{act.parentNote}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'audio' && (
        <div className="parent2-content">
          <section className="parent2-panel">
            <h2>🔊 音声読み上げ・効果音チェック</h2>
            <p className="panel2-lead">
              2歳児向けに「ゆっくり・やさしい声（速度0.80）」に設定しています。音が出ない場合はマナーモード解除や音量をご確認ください。
            </p>
            <div className="audio2-actions">
              <button
                type="button"
                className="btn2-primary"
                onClick={() => {
                  sfx.roll();
                  setTimeout(
                    () => speak('こんにちは！ピヨたまだよ。ころころ あそぼうね！', 'こんにちわ！ピヨたまだよ。ころころ あそぼうねー！'),
                    450
                  );
                  setDiag(getAudioDiagnostics());
                }}
              >
                🔊 テスト音声を ならす
              </button>
            </div>
            {diag && (
              <div className="diag2-box">
                <div>Web Speech API：{diag.hasSpeech ? '対応' : '未対応'}</div>
                <div>日本語音声：{diag.jaVoicesCount}件 {diag.jaVoiceNames?.length ? `(${diag.jaVoiceNames.join(', ')})` : ''}</div>
                <div>AudioContext：{diag.audioCtxState}</div>
                {diag.isInAppWebView && (
                  <div className="diag2-warn">※ アプリ内ブラウザで開いています。音が出ない場合はChrome/Safariで開いてください。</div>
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
