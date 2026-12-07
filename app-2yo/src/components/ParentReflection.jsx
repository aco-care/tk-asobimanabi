import React, { useEffect, useMemo, useState } from 'react';
import curriculum from '../data/curriculum-2yo.json';
import rollingData from '../data/rolling-activity.json';
import wordsData from '../data/words-2yo.json';
import countingData from '../data/counting-2yo.json';
import vehiclesData from '../data/vehicles-2yo.json';
import Item3DThumb from './Item3DThumb';
import BookArt2yo from './BookArt2yo';
import Icon2yo from './Icons2yo';
import { UNIT_META, UNIT_ORDER, resolveUnitId } from '../utils/storage2yo';
import { sfx, speak, getAudioDiagnostics } from '../utils/speech2yo';

/** 保護者確認用の動的計算問題（毎回ランダム・大人は2秒、幼児は暗記不可） */
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateGateChallenge(prevExpr = '') {
  for (let tries = 0; tries < 12; tries += 1) {
    const kind = randInt(0, 2);
    let expr = '';
    let ans = 0;

    if (kind === 0) {
      // 九九（6〜9 × 4〜9）
      const a = randInt(6, 9);
      const b = randInt(4, 9);
      expr = `${a} × ${b}`;
      ans = a * b;
    } else if (kind === 1) {
      // くり上がり2桁足し算
      const a = randInt(13, 49);
      const b = randInt(12, 39);
      if ((a % 10) + (b % 10) < 10) continue;
      expr = `${a} ＋ ${b}`;
      ans = a + b;
    } else {
      // くり下がり2桁引き算
      const a = randInt(31, 68);
      const b = randInt(12, 29);
      if (a % 10 >= b % 10) continue;
      expr = `${a} − ${b}`;
      ans = a - b;
    }

    if (expr !== prevExpr) return { expr, ans };
  }
  return { expr: '7 × 8', ans: 56 };
}

/** データリセット確認用の独立した第2掛け算チャレンジ（6〜9 × 6〜9） */
function generateResetChallenge(prevExpr = '') {
  for (let tries = 0; tries < 10; tries += 1) {
    const a = randInt(6, 9);
    const b = randInt(6, 9);
    const expr = `${a} × ${b}`;
    if (expr !== prevExpr) return { expr, ans: a * b };
  }
  return { expr: '8 × 9', ans: 72 };
}

function formatRelativeTime(ts) {
  if (!ts) return '';
  const diffMin = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (diffMin < 1) return 'たった今';
  if (diffMin < 60) return `${diffMin}分前`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}時間前`;
  return `${Math.floor(diffHr / 24)}日前`;
}

function getActionBadgeText(d) {
  if (d.action === 'completed') return 'クリア';
  if (d.action === 'repeated') return 'くりかえし';
  if (d.action === 'traced') return 'なぞり';
  if (d.action === 'counted') return 'かぞえ';
  if (d.action === 'found') return 'えさがし';
  if (d.action === 'matched') return 'もじ';
  if (d.action === 'practiced') return 'おはし';
  if (d.action === 'explored') return 'たしかめ';
  return 'たいけん';
}

/** カスタムSVGドーナツリング（きょうの目標 5〜10分目安） */
function GoalDonutRing({ done, target }) {
  const safeTarget = Math.max(1, target || 3);
  const ratio = Math.min(1, Math.max(0, done / safeTarget));
  const r = 28;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - ratio);

  return (
    <div className="p2-donut-wrap" aria-label={`きょうの目標 ${Math.min(done, safeTarget)} / ${safeTarget}`}>
      <svg viewBox="0 0 72 72" width="72" height="72" className="p2-donut-svg">
        <defs>
          <linearGradient id="p2-donut-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF9457" />
            <stop offset="100%" stopColor="#FF6B88" />
          </linearGradient>
        </defs>
        <circle cx="36" cy="36" r={r} fill="none" stroke="#F3E7DE" strokeWidth="7.5" />
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke="url(#p2-donut-grad)"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform="rotate(-90 36 36)"
        />
      </svg>
      <div className="p2-donut-center">
        <strong>
          {Math.min(done, safeTarget)}
          <small>/{safeTarget}</small>
        </strong>
        <span>きょう</span>
      </div>
    </div>
  );
}

/** 6単元バランス・カスタムSVG6角形レーダーチャート */
function UnitRadarChart({ unitStats }) {
  const cx = 105;
  const cy = 105;
  const maxR = 64;
  const labelR = 86;
  const count = unitStats.length;

  const maxVal = Math.max(5, ...unitStats.map((u) => u.touches));
  const hasAny = unitStats.some((u) => u.touches > 0);

  const getPoint = (idx, radius) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
  };

  const ringLevels = [0.33, 0.66, 1];
  const dataPoints = unitStats.map((u, idx) => {
    const ratio =
      u.touches > 0 ? Math.max(0.22, Math.min(1, Math.pow(u.touches / maxVal, 0.65))) : 0.05;
    return getPoint(idx, maxR * ratio);
  });

  return (
    <svg
      viewBox="0 0 210 210"
      className="p2-radar-svg"
      role="img"
      aria-label="6単元バランス レーダーチャート"
    >
      {/* 3重6角形グリッド */}
      {ringLevels.map((lvl) => {
        const pts = unitStats.map((_, idx) => getPoint(idx, maxR * lvl).join(',')).join(' ');
        return (
          <polygon
            key={lvl}
            points={pts}
            fill={lvl === 1 ? '#FFFBF7' : 'none'}
            stroke="#EADFD5"
            strokeWidth={lvl === 1 ? '1.6' : '1.1'}
            strokeDasharray={lvl === 1 ? undefined : '3 3'}
          />
        );
      })}

      {/* 6軸スポーク */}
      {unitStats.map((u, idx) => {
        const [x, y] = getPoint(idx, maxR);
        return <line key={u.id} x1={cx} y1={cy} x2={x} y2={y} stroke="#EFE4DB" strokeWidth="1.2" />;
      })}

      {/* データポリゴン */}
      {hasAny && (
        <polygon
          points={dataPoints.map((p) => p.join(',')).join(' ')}
          fill="rgba(255, 148, 87, 0.25)"
          stroke="#FF758F"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}

      {/* 各軸頂点ドット */}
      {hasAny &&
        unitStats.map((u, idx) => {
          const [px, py] = dataPoints[idx];
          return (
            <circle
              key={`dot-${u.id}`}
              cx={px}
              cy={py}
              r={u.touches > 0 ? '4.8' : '2.8'}
              fill={u.touches > 0 ? u.color : '#D8CBC0'}
              stroke="#FFFFFF"
              strokeWidth="1.8"
            />
          );
        })}

      {/* 軸ラベル */}
      {unitStats.map((u, idx) => {
        const [lx, ly] = getPoint(idx, labelR);
        return (
          <text
            key={`lbl-${u.id}`}
            x={lx}
            y={ly + 4}
            textAnchor="middle"
            fill={u.touches > 0 ? '#4A3735' : '#9B8A82'}
            fontSize="12.5"
            fontWeight="800"
          >
            {u.shortName}
          </text>
        );
      })}

      {!hasAny && (
        <text x={cx} y={cy + 4} textAnchor="middle" fill="#A6948B" fontSize="11.5" fontWeight="800">
          記録なし
        </text>
      )}
    </svg>
  );
}

export default function ParentReflection({
  progress,
  onClose,
  onSaveP36Memo,
  onResetProgress,
  onRestoreDemo,
}) {
  // === 1. セキュア保護者ゲート状態 ===
  const [unlocked, setUnlocked] = useState(false);
  const [gateProblem, setGateProblem] = useState(() => generateGateChallenge());
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState('');
  const [gateShake, setGateShake] = useState(false);
  const [missCount, setMissCount] = useState(0);
  const [cooldownSec, setCooldownSec] = useState(0);

  // === 2. ダッシュボード状態 ===
  const [activeTab, setActiveTab] = useState('reflection'); // 'reflection' | 'curriculum' | 'audio'
  const [showAllLogs, setShowAllLogs] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);
  const [diag, setDiag] = useState(null);

  // === 2b. テキストp.36「後期のふりかえり・次のもくひょう」記入状態 ===
  const [p36Reflection, setP36Reflection] = useState(() => progress.p36Reflection || '');
  const [p36NextGoal, setP36NextGoal] = useState(() => progress.p36NextGoal || '');
  const [p36Saved, setP36Saved] = useState(false);

  // === 3. 2段階リセット保護モーダル状態 ===
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetProblem, setResetProblem] = useState(() => generateResetChallenge());
  const [resetInput, setResetInput] = useState('');
  const [resetError, setResetError] = useState('');

  useEffect(() => {
    setP36Reflection(progress.p36Reflection || '');
    setP36NextGoal(progress.p36NextGoal || '');
  }, [progress.p36Reflection, progress.p36NextGoal]);

  useEffect(() => {
    if (cooldownSec <= 0) return undefined;
    const t = setTimeout(() => setCooldownSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldownSec]);

  // 全6単元アイテムの辞書（3Dモデル・絵本SVG・アイコン・かなタイル対応）
  const itemLookup = useMemo(() => {
    const map = {};
    for (const r of rollingData.rounds) {
      for (const c of r.choices) {
        map[c.id] = { kind: '3d', label: c.label, illustration: c.illustration, unitId: 'shape_roll' };
      }
    }
    for (const p of rollingData.playgroundItems) {
      if (!map[p.id]) {
        map[p.id] = { kind: '3d', label: p.label, illustration: p.illustration, unitId: 'shape_roll' };
      }
    }
    for (const w of [...wordsData.haRow, ...wordsData.maRow]) {
      map[`word_${w.id}`] = { kind: 'art', label: w.word, illustration: w.id, unitId: 'hiragana_ha_ma' };
    }
    for (const c of countingData.items) {
      map[`count_${c.id}`] = { kind: 'art', label: c.name, illustration: c.id, unitId: 'counting_words' };
    }
    for (const v of vehiclesData.vehicles) {
      map[`veh_${v.id}`] = { kind: 'art', label: v.name, illustration: v.id, unitId: 'vehicle_cards' };
    }
    map.trace_4 = { kind: 'icon', label: 'すうじ「4」なぞり', illustration: 'trace_45', unitId: 'trace_4_5' };
    map.trace_5 = { kind: 'icon', label: 'すうじ「5」なぞり', illustration: 'trace_45', unitId: 'trace_4_5' };
    return map;
  }, []);

  // 5単元バランス集計（interestCounts + unitCompletions、旧chop_*記録は除外）
  const unitStats = useMemo(() => {
    const countsByUnit = Object.fromEntries(UNIT_ORDER.map((id) => [id, 0]));
    for (const [itemId, cnt] of Object.entries(progress.interestCounts || {})) {
      if (cnt > 0 && !itemId.startsWith('chop_')) {
        const uid = resolveUnitId({ itemId });
        if (countsByUnit[uid] !== undefined) {
          countsByUnit[uid] += cnt;
        }
      }
    }
    const completions = progress.unitCompletions || {};
    return UNIT_ORDER.map((id) => {
      const meta = UNIT_META[id];
      return {
        ...meta,
        touches: countsByUnit[id] || 0,
        completedCount: completions[id] || 0,
      };
    });
  }, [progress.interestCounts, progress.unitCompletions]);

  const totalTouches = useMemo(() => unitStats.reduce((sum, u) => sum + u.touches, 0), [unitStats]);
  const exploredUnitsCount = useMemo(
    () => unitStats.filter((u) => u.touches > 0 || u.completedCount > 0).length,
    [unitStats]
  );
  const maxUnitTouches = useMemo(() => Math.max(1, ...unitStats.map((u) => u.touches)), [unitStats]);

  // 興味ランキング TOP5（純粋な横棒グラフ用・反復文章なし・旧chop_*記録は除外）
  const topInterests = useMemo(() => {
    const counts = progress.interestCounts || {};
    return Object.entries(counts)
      .filter(([id, count]) => count > 0 && !id.startsWith('chop_'))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, count]) => {
        if (itemLookup[id]) {
          return { id, count, ...itemLookup[id] };
        }
        if (id.startsWith('kana_')) {
          const ch = id.replace('kana_', '');
          return { id, count, kind: 'kana', kana: ch, label: `もじ「${ch}」`, unitId: 'hiragana_ha_ma' };
        }
        const unitId = resolveUnitId({ itemId: id });
        return { id, count, kind: 'icon', label: id, illustration: 'sparkle', unitId };
      });
  }, [progress.interestCounts, itemLookup]);

  const topMaxCount = topInterests.length > 0 ? Math.max(1, topInterests[0].count) : 1;

  // === 保護者ゲート送信 ===
  const tryUnlock = (e) => {
    e.preventDefault();
    if (cooldownSec > 0) return;
    const parsed = Number(gateInput.trim());
    if (gateInput.trim() !== '' && parsed === gateProblem.ans) {
      sfx.tap();
      setUnlocked(true);
      setGateError('');
      setMissCount(0);
    } else {
      sfx.plop();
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

  // === 2段階リセット保護モーダル制御 ===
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
      sfx.plop();
      setResetInput('');
      setResetProblem((prev) => generateResetChallenge(prev.expr));
      setResetError('計算の答えが違います。新しい問題を入力してください。');
    }
  };

  // ==================== 1. セキュア保護者ゲート ====================
  if (!unlocked) {
    return (
      <div className="parent2-gate-backdrop">
        <div className={`parent2-gate-card ${gateShake ? 'shake' : ''}`}>
          <div className="gate2-badge">
            <Icon2yo name="lock" size={16} />
            <span>おうちのかた・せんせい専用</span>
          </div>
          <h2>保護者ノートをひらく</h2>
          <p className="gate2-desc">
            お子さまの誤操作・データ消去を防ぐため、下の計算の答えを入力してください。
          </p>
          <form onSubmit={tryUnlock} className="gate2-form">
            <div className="gate2-eq">
              <span className="gate2-expr">{gateProblem.expr} ＝</span>
              <input
                type="number"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                value={gateInput}
                disabled={cooldownSec > 0}
                onChange={(e) => setGateInput(e.target.value)}
                placeholder="?"
                className="gate2-input"
                autoFocus
                aria-label="けいさんの こたえ"
              />
            </div>
            {gateError && (
              <div className="gate2-err" role="alert">
                {cooldownSec > 0 ? `しばらくお待ちください（あと ${cooldownSec} 秒）` : gateError}
              </div>
            )}
            <div className="gate2-btns">
              <button type="button" className="btn2-soft" onClick={onClose}>
                もどる
              </button>
              <button type="submit" className="btn2-primary" disabled={cooldownSec > 0}>
                ひらく
              </button>
            </div>
          </form>
          <p className="privacy2-note">
            <Icon2yo name="shield" size={16} />
            <span>個人情報は収集・送信せず、記録はこの端末内だけに保存されます。</span>
          </p>
        </div>
      </div>
    );
  }

  // ==================== 2. 保護者ダッシュボード本体 ====================
  const dailyDone = Math.min(progress.todayPlays || 0, progress.todayTarget || 3);
  const dailyTarget = progress.todayTarget || 3;
  const dailyComplete = dailyDone >= dailyTarget;
  const allLogs = (progress.recentDiscoveries || []).filter(
    (d) =>
      d.activityId !== 'chopsticks_life' &&
      d.mode !== 'chopsticks' &&
      !(typeof d.itemId === 'string' && d.itemId.startsWith('chop_'))
  );
  const visibleLogs = showAllLogs ? allLogs.slice(0, 20) : allLogs.slice(0, 5);

  return (
    <div className="parent2-screen">
      {/* 1行コンパクトヘッダー */}
      <header className="p2-topbar">
        <button
          type="button"
          className="p2-back-btn"
          onClick={() => {
            sfx.tap();
            onClose();
          }}
        >
          <Icon2yo name="home" size={17} />
          <span>子ども画面</span>
        </button>

        <div className="p2-title-group">
          <h1>保護者ノート</h1>
          <span className="p2-term-pill">9月・2さい</span>
        </div>
      </header>

      {/* 絶対に折り返さない3分割セグメントタブ */}
      <nav className="p2-seg-tabs" aria-label="保護者メニュー">
        <button
          type="button"
          className={`p2-seg-tab ${activeTab === 'reflection' ? 'active' : ''}`}
          onClick={() => setActiveTab('reflection')}
        >
          <Icon2yo name="chart" size={16} />
          <span>ふりかえり</span>
        </button>
        <button
          type="button"
          className={`p2-seg-tab ${activeTab === 'curriculum' ? 'active' : ''}`}
          onClick={() => setActiveTab('curriculum')}
        >
          <Icon2yo name="book" size={16} />
          <span>9月単元</span>
        </button>
        <button
          type="button"
          className={`p2-seg-tab ${activeTab === 'audio' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('audio');
            setDiag(getAudioDiagnostics());
          }}
        >
          <Icon2yo name="sound_on" size={16} />
          <span>音声設定</span>
        </button>
      </nav>

      {/* ========== タブ1：ふりかえりダッシュボード ========== */}
      {activeTab === 'reflection' && (
        <main className="p2-dash">
          {/* A. ヒーローサマリーストリップ（ドーナツリング + 3KPIを1枚に集約） */}
          <section className="p2-card p2-hero-strip" aria-label="きょうの学習サマリー">
            <div className="p2-hero-top">
              <GoalDonutRing done={dailyDone} target={dailyTarget} />
              <div className="p2-metrics-3">
                <div className="p2-metric">
                  <span className="p2-metric-lbl">あそび時間</span>
                  <strong className="p2-metric-val">約{progress.totalMinutesApprox || 0}<small>分</small></strong>
                </div>
                <div className="p2-metric">
                  <span className="p2-metric-lbl">おはな</span>
                  <strong className="p2-metric-val p2-metric-icon-row">
                    <Icon2yo name="flower" size={17} />
                    <span>{progress.totalFlowers || 0}</span>
                  </strong>
                </div>
                <div className="p2-metric">
                  <span className="p2-metric-lbl">体験単元</span>
                  <strong className="p2-metric-val">
                    {exploredUnitsCount}
                    <small>/5</small>
                  </strong>
                </div>
              </div>
            </div>
            <div className={`p2-hero-foot ${dailyComplete ? 'done' : ''}`}>
              <Icon2yo name={dailyComplete ? 'hanamaru' : 'sun'} size={16} />
              <span>
                {dailyComplete
                  ? 'きょうの目安（5〜10分）たっせい！'
                  : `1日5〜10分目安 · あと ${dailyTarget - dailyDone} あそびでお花まんかい`}
              </span>
            </div>
          </section>

          {/* B. 5単元バランス グラフ（左：5角形レーダー / 右：単元別ミニ横棒） */}
          <section className="p2-card" aria-label="5単元バランス グラフ">
            <div className="p2-card-head">
              <h2>
                <Icon2yo name="chart" size={18} />
                <span>5単元バランス</span>
              </h2>
              <span className="p2-pill-stat">
                {exploredUnitsCount}/5単元 · 計{totalTouches}回
              </span>
            </div>

            <div className="p2-balance-grid">
              <div className="p2-radar-col">
                <UnitRadarChart unitStats={unitStats} />
              </div>
              <div className="p2-bars-col">
                {unitStats.map((u) => {
                  const pct = u.touches > 0 ? Math.max(10, Math.round((u.touches / maxUnitTouches) * 100)) : 0;
                  return (
                    <div key={u.id} className="p2-unit-bar-row">
                      <span className="p2-unit-dot" style={{ background: u.color }} />
                      <span className="p2-unit-name">{u.shortName}</span>
                      <div className="p2-mini-track">
                        <div
                          className="p2-mini-fill"
                          style={{ width: `${pct}%`, background: u.color }}
                        />
                      </div>
                      <span className="p2-unit-cnt">{u.touches}</span>
                      <span className="p2-unit-chk" aria-label={u.completedCount > 0 ? 'クリア済' : ''}>
                        {u.completedCount > 0 ? <Icon2yo name="check" size={14} /> : null}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* C. よくあそんだ TOP5 横棒グラフ（反復文章ゼロ・視覚バーで即把握） */}
          <section className="p2-card" aria-label="よくあそんだ TOP5">
            <div className="p2-card-head">
              <h2>
                <Icon2yo name="sparkle" size={18} />
                <span>よくあそんだ TOP5</span>
              </h2>
              <span className="p2-pill-stat">タッチ回数</span>
            </div>

            {topInterests.length === 0 ? (
              <div className="p2-empty">
                まだ記録がありません。子ども画面で遊ぶとここにグラフが表示されます。
              </div>
            ) : (
              <div className="p2-top5-list">
                {topInterests.map((item, idx) => {
                  const uMeta = UNIT_META[item.unitId] || UNIT_META.shape_roll;
                  const pct = Math.max(12, Math.round((item.count / topMaxCount) * 100));
                  return (
                    <div key={item.id} className="p2-top5-row">
                      <span className={`p2-rank r${idx + 1}`}>{idx + 1}</span>
                      <div className="p2-thumb-sm">
                        {item.kind === 'art' ? (
                          <BookArt2yo kind={item.illustration} size={30} />
                        ) : item.kind === 'kana' ? (
                          <span className="p2-kana-tile">{item.kana}</span>
                        ) : item.kind === 'icon' ? (
                          <Icon2yo name={item.illustration} size={26} />
                        ) : (
                          <Item3DThumb kind={item.illustration} size={32} alt={item.label} />
                        )}
                      </div>
                      <div className="p2-top5-bar-wrap">
                        <div className="p2-top5-meta">
                          <strong className="p2-top5-name">{item.label}</strong>
                          <span className="p2-top5-cnt">{item.count}回</span>
                        </div>
                        <div className="p2-bar-track">
                          <div
                            className="p2-bar-fill"
                            style={{ width: `${pct}%`, background: uMeta.color }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* D. コンパクト体験ログ（1行リスト・反復コメント撤廃） */}
          <section className="p2-card" aria-label="さいきんの たいけんログ">
            <div className="p2-card-head">
              <h2>
                <Icon2yo name="clock" size={18} />
                <span>さいきんの記録</span>
              </h2>
              <span className="p2-pill-stat">全{allLogs.length}件</span>
            </div>

            {visibleLogs.length === 0 ? (
              <div className="p2-empty">まだ記録がありません。</div>
            ) : (
              <div className="p2-log-list">
                {visibleLogs.map((d) => {
                  const uid = resolveUnitId({ activityId: d.activityId, mode: d.mode, itemId: d.itemId });
                  const uMeta = UNIT_META[uid] || UNIT_META.shape_roll;
                  return (
                    <div key={d.id} className="p2-log-row">
                      <span
                        className="p2-log-unit"
                        style={{ background: uMeta.bgSoft, color: uMeta.color, borderColor: `${uMeta.color}44` }}
                      >
                        {uMeta.shortName}
                      </span>
                      <strong className="p2-log-label">{d.label}</strong>
                      <span className="p2-log-meta">
                        {getActionBadgeText(d)}
                        {d.timestamp ? ` · ${formatRelativeTime(d.timestamp)}` : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {allLogs.length > 5 && (
              <button
                type="button"
                className="p2-expand-btn"
                onClick={() => setShowAllLogs((v) => !v)}
              >
                {showAllLogs ? 'たたむ' : `すべて見る（全${Math.min(allLogs.length, 20)}件）`}
              </button>
            )}
          </section>

          {/* E. おうちでの声かけヒント（初期折りたたみアコーディオン） */}
          <section className="p2-card p2-accordion">
            <button
              type="button"
              className="p2-acc-trigger"
              aria-expanded={tipsOpen}
              onClick={() => setTipsOpen((v) => !v)}
            >
              <span className="p2-acc-left">
                <Icon2yo name="bulb" size={18} />
                <span>おうちでの声かけヒント（3つ）</span>
              </span>
              <span className={`p2-acc-chevron ${tipsOpen ? 'open' : ''}`}>
                <Icon2yo name="chevron" size={18} />
              </span>
            </button>

            {tipsOpen && (
              <div className="p2-tip-list">
                <article className="p2-tip-item">
                  <div className="p2-tip-head">
                    <Icon2yo name="shape_roll" size={18} />
                    <strong>かたちあそび（p.32〜35）を生活へ</strong>
                  </div>
                  <p>ボールや空き缶と牛乳パックを並べ「どっちが転がる？」と床で試すと実体験につながります。</p>
                </article>
                <article className="p2-tip-item">
                  <div className="p2-tip-head">
                    <Icon2yo name="words_hama" size={18} />
                    <strong>「まちがい」と言わずに発見を言葉に</strong>
                  </div>
                  <p>転がらない方を触った時も「ぺたっと止まったね」と様子を言葉にしてあげると語彙が広がります。</p>
                </article>
                <article className="p2-tip-item">
                  <div className="p2-tip-head">
                    <Icon2yo name="counting" size={18} />
                    <strong>日常で「いちわ・いっぴき」と楽しく数えよう</strong>
                  </div>
                  <p>お散歩や絵本を見ながら「うさぎ いちわ」「さかな いっぴき」と声に出して繰り返すと自然に耳になじみます。</p>
                </article>
              </div>
            )}
          </section>

          {/* E2. テキスト p.36「後期のふりかえり・次のもくひょう」記入欄 */}
          <section className="p2-card p2-p36-card" aria-label="テキストp.36 ふりかえりと次のもくひょう">
            <div className="p2-card-head">
              <h2>
                <Icon2yo name="book" size={18} />
                <span>後期のふりかえり・次のもくひょう</span>
              </h2>
              <span className="p2-pill-stat">テキスト p.36</span>
            </div>
            <div className="p2-p36-fields">
              <label className="p2-p36-label">
                <span>◆ ふりかえり（感想・難しかったこと）</span>
                <textarea
                  rows={2}
                  value={p36Reflection}
                  onChange={(e) => {
                    setP36Reflection(e.target.value);
                    setP36Saved(false);
                  }}
                  placeholder="例：スイカや円すいを何度も転がして喜んでいました。"
                />
              </label>
              <label className="p2-p36-label">
                <span>◆ 次のもくひょう（次に身につけたいこと）</span>
                <textarea
                  rows={2}
                  value={p36NextGoal}
                  onChange={(e) => {
                    setP36NextGoal(e.target.value);
                    setP36Saved(false);
                  }}
                  placeholder="例：は行・ま行の絵とことばを声に出して一緒に読む。"
                />
              </label>
              <div className="p2-p36-actions">
                <span className="p2-p36-status">
                  {p36Saved ? 'この端末に保存しました' : '先生・保護者の方とご記入ください'}
                </span>
                <button
                  type="button"
                  className="btn2-primary p2-p36-save"
                  onClick={() => {
                    sfx.tap();
                    onSaveP36Memo?.({ reflection: p36Reflection, nextGoal: p36NextGoal });
                    setP36Saved(true);
                  }}
                >
                  メモを保存
                </button>
              </div>
            </div>
          </section>

          {/* F. データ管理フッター（リセットは2段階モーダル必須） */}
          <div className="p2-util-footer">
            <button
              type="button"
              className="btn2-util"
              onClick={() => {
                sfx.tap();
                onRestoreDemo();
              }}
            >
              デモ記録を復元
            </button>
            <button type="button" className="btn2-util danger" onClick={openResetModal}>
              <Icon2yo name="lock" size={14} />
              <span>記録をリセット</span>
            </button>
          </div>
        </main>
      )}

      {/* ========== タブ2：9月テキスト全体構成 ========== */}
      {activeTab === 'curriculum' && (
        <main className="p2-dash">
          <section className="p2-card">
            <div className="p2-card-head">
              <h2>
                <Icon2yo name="book" size={18} />
                <span>2歳児・後期（9月）全5単元</span>
              </h2>
              <span className="p2-pill-stat">p.2〜p.36準拠</span>
            </div>
            <div className="goal2-chips">
              {curriculum.ageGoalsFromBook.map((g, i) => (
                <span key={i} className="goal2-chip">{g}</span>
              ))}
            </div>
            <div className="curr2-list">
              {curriculum.activities.map((act) => {
                const stat = unitStats.find((u) => u.id === act.id);
                return (
                  <div key={act.id} className="curr2-row">
                    <div className="curr2-emoji" style={{ background: act.bgSoft }}>
                      <Icon2yo name={act.icon || 'book'} size={34} />
                    </div>
                    <div className="curr2-body">
                      <div className="curr2-top">
                        <span className="curr2-cat">{act.category}</span>
                        <span className="curr2-pages">{act.pages}</span>
                        <span className="curr2-status ready">
                          {stat ? `${stat.touches}回体験` : '体験できます'}
                        </span>
                      </div>
                      <strong>{act.name}</strong>
                      <p>{act.parentNote}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </main>
      )}

      {/* ========== タブ3：音声・効果音設定 ========== */}
      {activeTab === 'audio' && (
        <main className="p2-dash">
          <section className="p2-card">
            <div className="p2-card-head">
              <h2>
                <Icon2yo name="sound_on" size={18} />
                <span>音声読み上げ・効果音チェック</span>
              </h2>
            </div>
            <p className="panel2-lead">
              2歳児向けに「ゆっくり・やさしい声（速度0.80）」に設定しています。音が出ない場合はマナーモード解除や音量をご確認ください。
            </p>
            <div className="audio2-actions">
              <button
                type="button"
                className="btn2-primary p2-audio-btn"
                onClick={() => {
                  sfx.roll();
                  setTimeout(
                    () =>
                      speak(
                        'こんにちは！ピヨたまだよ。ころころ あそぼうね！',
                        'こんにちわ！ピヨたまだよ。ころころ あそぼうねー！'
                      ),
                    450
                  );
                  setDiag(getAudioDiagnostics());
                }}
              >
                <Icon2yo name="sound_on" size={18} />
                <span>テスト音声をならす</span>
              </button>
            </div>
            {diag && (
              <div className="diag2-box">
                <div>Web Speech API：{diag.hasSpeech ? '対応' : '未対応'}</div>
                <div>
                  日本語音声：{diag.jaVoicesCount}件
                  {diag.jaVoiceNames?.length ? ` (${diag.jaVoiceNames.join(', ')})` : ''}
                </div>
                <div>AudioContext：{diag.audioCtxState}</div>
                {diag.isInAppWebView && (
                  <div className="diag2-warn">
                    ※ アプリ内ブラウザで開いています。音が出ない場合はChrome/Safariで開いてください。
                  </div>
                )}
              </div>
            )}
          </section>
        </main>
      )}

      {/* ==================== 3. 2段階リセット保護モーダル ==================== */}
      {resetModalOpen && (
        <div
          className="p2-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="p2-reset-title"
          onClick={() => setResetModalOpen(false)}
        >
          <div className="p2-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="p2-modal-icon">
              <Icon2yo name="warning" size={34} />
            </div>
            <h3 id="p2-reset-title">学習記録をすべてリセットしますか？</h3>
            <p className="p2-modal-desc">
              あそび回数・おはな・興味ランキング・体験ログがすべて初期化されます。誤消去を防ぐため、下の掛け算の答えを入力してください。
            </p>

            <form onSubmit={confirmReset} className="gate2-form">
              <div className="gate2-eq">
                <span className="gate2-expr">{resetProblem.expr} ＝</span>
                <input
                  type="number"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  value={resetInput}
                  onChange={(e) => setResetInput(e.target.value)}
                  placeholder="?"
                  className="gate2-input"
                  autoFocus
                  aria-label="リセット確認の計算の答え"
                />
              </div>
              {resetError && <div className="gate2-err">{resetError}</div>}
              <div className="gate2-btns">
                <button
                  type="button"
                  className="btn2-soft"
                  onClick={() => setResetModalOpen(false)}
                >
                  キャンセル
                </button>
                <button
                  type="submit"
                  className="btn2-danger-solid"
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
