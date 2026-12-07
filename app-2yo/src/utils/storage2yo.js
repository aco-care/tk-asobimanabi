/**
 * TKあそびまなび 2さい ローカル専用「興味・たいけん」きろく管理
 * - 5歳児用とは完全に別のキー（tk_asobimanabi_2yo_state_v1）で保存
 * - 2歳児向けのため「正答率・間違い」ではなく「何に触って興味を持ったか・どれだけ楽しんだか」を記録
 * - 個人情報は一切収集・外部送信しません
 */

const STORAGE_KEY = 'tk_asobimanabi_2yo_state_v1';

const DEFAULT_DEMO_STATE = {
  todayPlays: 1, // 初回から「あと2あそびでお花まんかい！」のワクワク感を演出
  todayTarget: 3, // 1日の目安：3あそび（約5〜10分）
  streakDays: 2,
  totalFlowers: 5,
  stickers: ['🌸', '🍉', '⭐'],
  totalMinutesApprox: 4,
  triedNonRollingCount: 2, // ころがらないものも興味をもって確かめた回数
  repeatRollCount: 3, // 「もういっかい ころころ！」を繰り返した回数
  interestCounts: {
    watermelon_whole: 3,
    soccer_ball: 2,
    milk_carton: 1,
    circle: 2,
    cylinder: 1,
  },
  recentDiscoveries: [
    {
      id: 'demo-1',
      itemId: 'watermelon_whole',
      label: 'まるい スイカ',
      rolls: true,
      mode: 'everyday',
      pageRef: 'p.32・p.33',
      action: 'rolled',
      note: 'ころころ転がる動きを何度も楽しんでいました！',
      timestamp: Date.now() - 1000 * 60 * 35,
    },
    {
      id: 'demo-2',
      itemId: 'milk_carton',
      label: 'ぎゅうにゅう パック',
      rolls: false,
      mode: 'everyday',
      pageRef: 'p.32・p.33',
      action: 'explored',
      note: '「ころがらないね〜」の動きに興味津々で確かめました。',
      timestamp: Date.now() - 1000 * 60 * 32,
    },
    {
      id: 'demo-3',
      itemId: 'circle',
      label: 'まる',
      rolls: true,
      mode: 'shapes',
      pageRef: 'p.34・p.35',
      action: 'rolled',
      note: 'まるい形が転がることに気づいてニコニコ！',
      timestamp: Date.now() - 1000 * 60 * 25,
    },
  ],
};

export function loadProgress2yo() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_DEMO_STATE);
    const parsed = JSON.parse(raw);
    return { ...structuredClone(DEFAULT_DEMO_STATE), ...parsed };
  } catch (_) {
    return structuredClone(DEFAULT_DEMO_STATE);
  }
}

export function saveProgress2yo(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

/** 子どもがアイテムを触った・転がしたときの興味ログを記録 */
export function recordDiscovery(currentState, { itemId, label, rolls, mode, pageRef, isRepeat = false }) {
  const prevCounts = currentState.interestCounts || {};
  const nextCounts = {
    ...prevCounts,
    [itemId]: (prevCounts[itemId] || 0) + 1,
  };

  const entry = {
    id: `${itemId}-${Date.now()}`,
    itemId,
    label,
    rolls: Boolean(rolls),
    mode: mode || 'everyday',
    pageRef: pageRef || 'p.32〜35',
    action: isRepeat ? 'repeated' : rolls ? 'rolled' : 'explored',
    note: isRepeat
      ? `「${label}」の転がる動きが気に入って、もう一度ころがしました！`
      : rolls
        ? `「${label}」がころころ転がる様子を楽しみました！`
        : `「${label}」を触って、ころがらないことも自分で確かめました！`,
    timestamp: Date.now(),
  };

  const next = {
    ...currentState,
    interestCounts: nextCounts,
    triedNonRollingCount: currentState.triedNonRollingCount + (rolls ? 0 : 1),
    repeatRollCount: currentState.repeatRollCount + (isRepeat ? 1 : 0),
    recentDiscoveries: [entry, ...(currentState.recentDiscoveries || [])].slice(0, 40),
  };
  saveProgress2yo(next);
  return next;
}

/** 1回のあそびセッション完了を記録（5〜10分目安のお花を咲かせる） */
export function recordSessionComplete(currentState, { modeLabel = 'ころころ かたち', sticker = '🌻' } = {}) {
  const nextPlays = currentState.todayPlays + 1;
  const nextStickers = [...(currentState.stickers || []), sticker].slice(-12);
  const next = {
    ...currentState,
    todayPlays: nextPlays,
    totalFlowers: currentState.totalFlowers + 1,
    totalMinutesApprox: currentState.totalMinutesApprox + 3,
    stickers: nextStickers,
    recentDiscoveries: [
      {
        id: `session-${Date.now()}`,
        itemId: 'session_done',
        label: modeLabel,
        rolls: true,
        mode: 'session',
        pageRef: 'p.32〜35',
        action: 'completed',
        note: `「${modeLabel}」を最後まで楽しくあそべました！`,
        timestamp: Date.now(),
      },
      ...(currentState.recentDiscoveries || []),
    ].slice(0, 40),
  };
  saveProgress2yo(next);
  return next;
}

export function resetProgress2yo() {
  const fresh = {
    todayPlays: 0,
    todayTarget: 3,
    streakDays: 1,
    totalFlowers: 0,
    stickers: [],
    totalMinutesApprox: 0,
    triedNonRollingCount: 0,
    repeatRollCount: 0,
    interestCounts: {},
    recentDiscoveries: [],
  };
  saveProgress2yo(fresh);
  return fresh;
}

export function restoreDemoProgress2yo() {
  const demo = structuredClone(DEFAULT_DEMO_STATE);
  saveProgress2yo(demo);
  return demo;
}
