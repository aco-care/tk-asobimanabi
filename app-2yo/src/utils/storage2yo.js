/**
 * TKあそびまなび 2さい ローカル専用「興味・たいけん」きろく管理
 * - 5歳児用とは完全に別のキー（tk_asobimanabi_2yo_state_v1）で保存
 * - 全6単元を正確にマッピングし、保護者ダッシュボードのグラフ集計に直結
 * - 個人情報は一切収集・外部送信しません
 */

const STORAGE_KEY = 'tk_asobimanabi_2yo_state_v1';

export const UNIT_META = {
  shape_roll: {
    id: 'shape_roll',
    shortName: 'かたち',
    fullShort: 'ころころかたち',
    color: '#FF9457',
    bgSoft: '#FFF3E8',
    defaultPageRef: 'p.32〜35',
  },
  hiragana_ha_ma: {
    id: 'hiragana_ha_ma',
    shortName: 'ことば',
    fullShort: 'は・まことば',
    color: '#FF758F',
    bgSoft: '#FFF0F3',
    defaultPageRef: 'p.4〜20',
  },
  counting_words: {
    id: 'counting_words',
    shortName: 'かぞえ',
    fullShort: 'かぞえかた',
    color: '#48C78E',
    bgSoft: '#EBFBF3',
    defaultPageRef: 'p.27〜31',
  },
  trace_4_5: {
    id: 'trace_4_5',
    shortName: '4・5',
    fullShort: '4・5なぞり',
    color: '#58B4F5',
    bgSoft: '#EEF7FF',
    defaultPageRef: 'p.21〜26',
  },
  vehicle_cards: {
    id: 'vehicle_cards',
    shortName: 'のりもの',
    fullShort: 'のりもの',
    color: '#FFB830',
    bgSoft: '#FFF8E6',
    defaultPageRef: '9月カード',
  },
  chopsticks_life: {
    id: 'chopsticks_life',
    shortName: 'おはし',
    fullShort: 'おはし体験',
    color: '#9B7BF7',
    bgSoft: '#F4F0FF',
    defaultPageRef: '9月体験',
  },
};

export const UNIT_ORDER = [
  'shape_roll',
  'hiragana_ha_ma',
  'counting_words',
  'trace_4_5',
  'vehicle_cards',
  'chopsticks_life',
];

/** itemId / mode / activityId から6単元IDを決定的に解決（既存データ完全互換） */
export function resolveUnitId({ activityId, mode, itemId } = {}) {
  if (activityId && UNIT_META[activityId]) return activityId;

  if (mode) {
    if (mode === 'words' || mode === 'words_find' || mode === 'words_match') return 'hiragana_ha_ma';
    if (mode === 'counting') return 'counting_words';
    if (mode === 'trace') return 'trace_4_5';
    if (mode === 'vehicles') return 'vehicle_cards';
    if (mode === 'chopsticks') return 'chopsticks_life';
    if (mode === 'everyday' || mode === 'shapes' || mode === 'playground') return 'shape_roll';
  }

  if (typeof itemId === 'string') {
    if (itemId.startsWith('word_') || itemId.startsWith('kana_')) return 'hiragana_ha_ma';
    if (itemId.startsWith('count_')) return 'counting_words';
    if (itemId.startsWith('trace_')) return 'trace_4_5';
    if (itemId.startsWith('veh_')) return 'vehicle_cards';
    if (itemId.startsWith('chop_')) return 'chopsticks_life';
  }

  return 'shape_roll';
}

const DEFAULT_DEMO_STATE = {
  todayPlays: 2,
  todayTarget: 3,
  streakDays: 3,
  totalFlowers: 7,
  stickers: ['flower', 'sparkle', 'shape_roll', 'vehicles'],
  totalMinutesApprox: 12,
  triedNonRollingCount: 3,
  repeatRollCount: 4,
  unitCompletions: {
    shape_roll: 2,
    hiragana_ha_ma: 1,
    counting_words: 1,
    trace_4_5: 1,
    vehicle_cards: 2,
    chopsticks_life: 0,
  },
  interestCounts: {
    watermelon_whole: 5,
    circle: 3,
    milk_carton: 2,
    word_hana: 4,
    word_mikan: 3,
    count_usagi: 4,
    count_ushi: 2,
    trace_4: 3,
    veh_patrol: 6,
    veh_shinkansen: 4,
    chop_onigiri: 2,
  },
  recentDiscoveries: [
    {
      id: 'demo-1',
      itemId: 'veh_patrol',
      activityId: 'vehicle_cards',
      label: 'パトカー',
      rolls: true,
      mode: 'vehicles',
      pageRef: '9月カード',
      action: 'touched',
      note: 'カード',
      timestamp: Date.now() - 1000 * 60 * 6,
    },
    {
      id: 'demo-2',
      itemId: 'trace_4',
      activityId: 'trace_4_5',
      label: 'すうじ「4」なぞり',
      rolls: true,
      mode: 'trace',
      pageRef: 'p.21〜23',
      action: 'traced',
      note: 'なぞり完了',
      timestamp: Date.now() - 1000 * 60 * 14,
    },
    {
      id: 'demo-3',
      itemId: 'word_hana',
      activityId: 'hiragana_ha_ma',
      label: 'はな',
      rolls: true,
      mode: 'words_find',
      pageRef: 'p.8〜10',
      action: 'found',
      note: 'えさがし',
      timestamp: Date.now() - 1000 * 60 * 22,
    },
    {
      id: 'demo-4',
      itemId: 'watermelon_whole',
      activityId: 'shape_roll',
      label: 'まるい スイカ',
      rolls: true,
      mode: 'everyday',
      pageRef: 'p.32〜33',
      action: 'repeated',
      note: 'くりかえし',
      timestamp: Date.now() - 1000 * 60 * 35,
    },
    {
      id: 'demo-5',
      itemId: 'milk_carton',
      activityId: 'shape_roll',
      label: 'ぎゅうにゅう パック',
      rolls: false,
      mode: 'everyday',
      pageRef: 'p.32〜33',
      action: 'explored',
      note: 'たしかめ',
      timestamp: Date.now() - 1000 * 60 * 38,
    },
  ],
};

export function loadProgress2yo() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_DEMO_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_DEMO_STATE),
      ...parsed,
      unitCompletions: { ...(parsed.unitCompletions || {}) },
    };
  } catch (_) {
    return structuredClone(DEFAULT_DEMO_STATE);
  }
}

export function saveProgress2yo(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

function classifyAction(unitId, { rolls, isRepeat, mode }) {
  if (unitId === 'shape_roll') {
    if (isRepeat) return { action: 'repeated', note: 'くりかえし' };
    return rolls
      ? { action: 'rolled', note: 'ころころ' }
      : { action: 'explored', note: 'たしかめ' };
  }
  if (unitId === 'hiragana_ha_ma') {
    if (mode === 'words_find') return { action: rolls ? 'found' : 'explored', note: 'えさがし' };
    if (mode === 'words_match') return { action: 'matched', note: 'もじ' };
    return { action: 'touched', note: 'ことば' };
  }
  if (unitId === 'counting_words') return { action: 'counted', note: 'かぞえ' };
  if (unitId === 'trace_4_5') return { action: 'traced', note: 'なぞり完了' };
  if (unitId === 'vehicle_cards') return { action: 'touched', note: 'カード' };
  if (unitId === 'chopsticks_life') return { action: 'practiced', note: 'おはし' };
  return { action: 'touched', note: 'たいけん' };
}

/** 子どもがアイテムを触った・体験したときのログを記録 */
export function recordDiscovery(currentState, { itemId, label, rolls, mode, pageRef, activityId, isRepeat = false }) {
  const unitId = resolveUnitId({ activityId, mode, itemId });
  const prevCounts = currentState.interestCounts || {};
  const nextCounts = {
    ...prevCounts,
    [itemId]: (prevCounts[itemId] || 0) + 1,
  };

  const { action, note } = classifyAction(unitId, { rolls, isRepeat, mode });

  const entry = {
    id: `${itemId}-${Date.now()}`,
    itemId,
    activityId: unitId,
    label,
    rolls: Boolean(rolls),
    mode: mode || 'everyday',
    pageRef: pageRef || UNIT_META[unitId].defaultPageRef,
    action,
    note,
    timestamp: Date.now(),
  };

  const isNonRollingExplore = unitId === 'shape_roll' && !rolls;
  const isRepeatRoll = unitId === 'shape_roll' && isRepeat;

  const next = {
    ...currentState,
    interestCounts: nextCounts,
    triedNonRollingCount: (currentState.triedNonRollingCount || 0) + (isNonRollingExplore ? 1 : 0),
    repeatRollCount: (currentState.repeatRollCount || 0) + (isRepeatRoll ? 1 : 0),
    recentDiscoveries: [entry, ...(currentState.recentDiscoveries || [])].slice(0, 40),
  };
  saveProgress2yo(next);
  return next;
}

/** 1回のあそびセッション完了を記録（5〜10分目安のお花＆単元クリア回数） */
export function recordSessionComplete(
  currentState,
  { activityId = 'shape_roll', modeLabel = 'ころころ かたち', pageRef, sticker = 'flower' } = {}
) {
  const unitId = resolveUnitId({ activityId });
  const nextPlays = (currentState.todayPlays || 0) + 1;
  const nextStickers = [...(currentState.stickers || []), sticker].slice(-12);
  const prevUnitComp = currentState.unitCompletions || {};

  const next = {
    ...currentState,
    todayPlays: nextPlays,
    totalFlowers: (currentState.totalFlowers || 0) + 1,
    totalMinutesApprox: (currentState.totalMinutesApprox || 0) + 3,
    stickers: nextStickers,
    unitCompletions: {
      ...prevUnitComp,
      [unitId]: (prevUnitComp[unitId] || 0) + 1,
    },
    recentDiscoveries: [
      {
        id: `session-${Date.now()}`,
        itemId: `session_${unitId}`,
        activityId: unitId,
        label: modeLabel,
        rolls: true,
        mode: 'session',
        pageRef: pageRef || UNIT_META[unitId].defaultPageRef,
        action: 'completed',
        note: 'クリア',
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
    unitCompletions: {},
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
