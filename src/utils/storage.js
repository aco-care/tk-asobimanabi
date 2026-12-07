/**
 * ローカル専用 学習きろく管理（個人情報ゼロ・完全オフライン）
 * Google Play Families Policy / Apple Kids Category 準拠：
 * 氏名・生年月日・位置情報・端末IDなどの個人情報は一切収集・送信しません。
 */

const STORAGE_KEY = 'tk_asobimanabi_state_v1';

const DEFAULT_DEMO_STATE = {
  todayCompletedCount: 2, // 初回デモ時：「きょうのまなび」を途中まで進めたワクワク感を演出（5問で花まる）
  todayTarget: 5,
  streakDays: 4,
  totalStars: 18,
  stamps: ['🌟', '🌸', '🚀'],
  // 過去数日分のデモ履歴（保護者画面の傾向分析が初回から具体的に確認でき、回答のたびにリアルタイム更新されます）
  history: [
    {
      questionId: 'blocks-01',
      domain: 'shape3d',
      correct: false,
      timestamp: Date.now() - 86400000 * 2,
      pageRef: 'p.32',
      title: 'つみきを うえから みたず①',
      parentQuestion: '「いちばん まえにある つみきと、うしろに かくれている つみきは どんなかたちかな？」と3Dをまわしながら聞いてみましょう。',
    },
    {
      questionId: 'net-01',
      domain: 'shape3d',
      correct: true,
      timestamp: Date.now() - 86400000 * 2,
      pageRef: 'p.30',
      title: 'りっぽうたいの てんかいず',
      parentQuestion: '「おりたたむまえに、しかくが なんまい あるか かぞえてみようか！」と数と形を結びつけてみましょう。',
    },
    {
      questionId: 'blocks-02',
      domain: 'shape3d',
      correct: false,
      timestamp: Date.now() - 86400000,
      pageRef: 'p.32',
      title: 'つみきを うえから みたず②',
      parentQuestion: '「もし とりさんになって まうえから みたら、まるい つつは どんなかたちに みえるかな？」とイメージを言葉にしてみましょう。',
    },
    {
      questionId: 'particle-01',
      domain: 'particles',
      correct: false,
      timestamp: Date.now() - 86400000,
      pageRef: 'p.13',
      title: 'りんご（は）あかい',
      parentQuestion: '「こえに だすと『わ』に きこえるけれど、かくときは『は』になるんだよ。ほかにも『〜は』がつく ことばを さがしてみよう！」',
    },
    {
      questionId: 'particle-02',
      domain: 'particles',
      correct: true,
      timestamp: Date.now() - 86400000,
      pageRef: 'p.14',
      title: 'かぜ（が）ふく',
      parentQuestion: '「『かぜに ふく』と『かぜが ふく』、こえに だして よみくらべて どうちがうかな？」と耳で確認してみましょう。',
    },
    {
      questionId: 'trace-ga',
      domain: 'writing',
      correct: true,
      timestamp: Date.now() - 7200000,
      pageRef: 'p.3',
      title: 'カタカナ「ガ」をかこう',
      parentQuestion: '「てんてん（だくてん）をつけると、どんな おとに かわったかな？」と音の変化を楽しんでみましょう。',
    },
    {
      questionId: 'kata-fix-01',
      domain: 'katakana',
      correct: true,
      timestamp: Date.now() - 7000000,
      pageRef: 'p.11',
      title: 'シイソオ → シーソー',
      parentQuestion: '「のばす おとのときは、どんな ぼう（ー）をつかうんだっけ？」と長音記号を確かめてみましょう。',
    },
    {
      questionId: 'calc-chain-01',
      domain: 'calc_chain',
      correct: true,
      timestamp: Date.now() - 3600000,
      pageRef: 'p.20',
      title: '2 + 8 + 0',
      parentQuestion: '「2と8を さきに たすと いくつになるかな？10のかたまり みつけたね！」と工夫をほめてみましょう。',
    },
    {
      questionId: 'calc-carry-01',
      domain: 'calc_carry',
      correct: false,
      timestamp: Date.now() - 3500000,
      pageRef: 'p.24',
      title: '4 + 8（10のかたまり）',
      parentQuestion: '「4に あと いくつ たしたら 10になるかな？のこりの 2を たすと？」と10の補数を一緒に数えてみましょう。',
    },
    {
      questionId: 'exam-overlap-01',
      domain: 'exam_logic',
      correct: true,
      timestamp: Date.now() - 1800000,
      pageRef: 'p.29',
      title: 'かさねずけい①',
      parentQuestion: '「2まいの かみを かさねたとき、どのせんが ふえるかな？ゆびで なぞって おしえて！」と聞いてみましょう。',
    },
    {
      questionId: 'moon-01',
      domain: 'science_moon',
      correct: true,
      timestamp: Date.now() - 1200000,
      pageRef: 'p.35',
      title: 'つきの みちかけ（みかづき）',
      parentQuestion: '「こんやの おつきさまは どんな かたちかな？よるに そらを みあげて さがしてみようね！」と生活につなげてみましょう。',
    },
  ],
};

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_DEMO_STATE);
    const parsed = JSON.parse(raw);
    return { ...structuredClone(DEFAULT_DEMO_STATE), ...parsed };
  } catch (_) {
    return structuredClone(DEFAULT_DEMO_STATE);
  }
}

export function saveProgress(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

export function recordAttempt(currentState, { question, correct }) {
  const entry = {
    questionId: question.id,
    domain: question.domain,
    correct: Boolean(correct),
    timestamp: Date.now(),
    pageRef: question.pageRef || '',
    title: question.shortTitle || question.promptDisplay.slice(0, 18),
    parentQuestion: question.parentQuestion || '「どうして この こたえに したのかな？おしえて！」と聞いてみましょう。',
  };
  const nextHistory = [entry, ...(currentState.history || [])].slice(0, 120);
  const nextCompleted = correct
    ? currentState.todayCompletedCount + 1
    : currentState.todayCompletedCount;
  const nextStars = correct ? currentState.totalStars + 1 : currentState.totalStars;
  const nextStamps = [...(currentState.stamps || [])];
  if (correct && nextCompleted === currentState.todayTarget && nextStamps.length < 12) {
    nextStamps.push('💮');
  }
  const next = {
    ...currentState,
    todayCompletedCount: nextCompleted,
    totalStars: nextStars,
    stamps: nextStamps,
    history: nextHistory,
  };
  saveProgress(next);
  return next;
}

export function resetProgress() {
  const fresh = {
    todayCompletedCount: 0,
    todayTarget: 5,
    streakDays: 1,
    totalStars: 0,
    stamps: [],
    history: [],
  };
  saveProgress(fresh);
  return fresh;
}

export function restoreDemoProgress() {
  const demo = structuredClone(DEFAULT_DEMO_STATE);
  saveProgress(demo);
  return demo;
}

export function computeDomainStats(history, domains) {
  return domains.map((d) => {
    const items = (history || []).filter((h) => h.domain === d.id);
    const total = items.length;
    const correct = items.filter((h) => h.correct).length;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : null;
    const recentMistakes = items.filter((h) => !h.correct).slice(0, 3);
    return {
      ...d,
      total,
      correct,
      accuracy,
      recentMistakes,
    };
  });
}
