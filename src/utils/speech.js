/**
 * TKあそびまなび 音声読み上げ＆効果音エンジン（Android / Galaxy / iOS / Chrome 強化版）
 * - Web Speech API (ja-JP) の助詞「は→わ」「へ→え」「を→お」誤読を徹底補正
 * - Android / Samsung Galaxy 特有の cancel()直後のspeakドロップ・GC消失・AudioContext停止・
 *   voice指定エラーを自動回避・リトライする堅牢実装
 * - すべてオフライン動作（Web Audio API で心地よい効果音をリアルタイム合成）
 */

let muted = false;
let audioCtx = null;
let activeUtterance = null; // Chromium/Android の GC による途中途切れ・無音化を防止
let pendingSpeakTimer = null;
let lastSpeechError = null;

function getAudioCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) {
      try {
        audioCtx = new Ctx();
      } catch (_) {
        return null;
      }
    }
  }
  return audioCtx;
}

export function unlockAudioAndSpeech() {
  if (typeof window === 'undefined') return;
  const ctx = getAudioCtx();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  // 音声リストの事前ロードを促す（Androidでは空文字speakを送るとTTSキューが詰まることがあるため送らない）
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.getVoices();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch (_) {}
  }
}

if (typeof window !== 'undefined') {
  const onUserGesture = () => {
    unlockAudioAndSpeech();
    if (audioCtx && audioCtx.state === 'running') {
      window.removeEventListener('pointerdown', onUserGesture);
      window.removeEventListener('touchstart', onUserGesture);
      window.removeEventListener('click', onUserGesture);
    }
  };
  window.addEventListener('pointerdown', onUserGesture, { passive: true });
  window.addEventListener('touchstart', onUserGesture, { passive: true });
  window.addEventListener('click', onUserGesture, { passive: true });
}

export function isMuted() {
  return muted;
}

export function setMuted(val) {
  muted = Boolean(val);
  if (muted) stopSpeaking();
}

/**
 * 日本語の数値＋助数詞を自然なひらがな読みに変換する（0〜999対応・冪等）
 */
const WAGO_TSU = ['', 'ひとつ', 'ふたつ', 'みっつ', 'よっつ', 'いつつ', 'むっつ', 'ななつ', 'やっつ', 'ここのつ'];

function numToKangoPrefix(n) {
  if (n === 0) return 'ぜろ';
  let out = '';
  const hundreds = Math.floor(n / 100);
  const tens = Math.floor((n % 100) / 10);
  const ones = n % 10;
  if (hundreds > 0) {
    const hMap = ['', 'ひゃく', 'にひゃく', 'さんびゃく', 'よんひゃく', 'ごひゃく', 'ろっぴゃく', 'ななひゃく', 'はっぴゃく', 'きゅうひゃく'];
    out += hMap[hundreds] || '';
  }
  if (tens > 0) {
    const tMap = ['', 'じゅう', 'にじゅう', 'さんじゅう', 'よんじゅう', 'ごじゅう', 'ろくじゅう', 'ななじゅう', 'はちじゅう', 'きゅうじゅう'];
    out += tMap[tens] || '';
  }
  if (ones > 0) {
    const oMap = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
    out += oMap[ones] || '';
  }
  return out;
}

function formatCounter(numStr, unit) {
  const n = parseInt(numStr, 10);
  if (Number.isNaN(n) || n < 0 || n > 999) return `${numStr}${unit}`;

  const u = unit;
  // 特別読み（人・日・月・文字）
  if (u === 'にん' || u === '人') {
    if (n === 1) return 'ひとり';
    if (n === 2) return 'ふたり';
    if (n === 4) return 'よにん';
    if (n === 7) return 'ななにん';
    if (n === 9) return 'きゅうにん';
    return `${numToKangoPrefix(n)}にん`;
  }
  if (u === 'にち' || u === '日') {
    const dayMap = {
      1: u === '日' ? 'ついたち' : 'いちにち',
      2: 'ふつか',
      3: 'みっか',
      4: 'よっか',
      5: 'いつか',
      6: 'むいか',
      7: 'なのか',
      8: 'ようか',
      9: 'ここのか',
      10: 'とおか',
      14: 'じゅうよっか',
      20: 'はつか',
      24: 'にじゅうよっか',
    };
    if (dayMap[n]) return dayMap[n];
    return `${numToKangoPrefix(n)}にち`;
  }
  if (u === 'がつ' || u === '月') {
    const mMap = { 4: 'しがつ', 7: 'しちがつ', 9: 'くがつ' };
    if (mMap[n]) return mMap[n];
    return `${numToKangoPrefix(n)}がつ`;
  }
  if (u === 'もじ' || u === '文字') {
    if (n === 1) return 'ひともじ';
    return `${numToKangoPrefix(n)}もじ`;
  }

  // 音便規則テーブル（1の位＆10の倍数の促音・半濁音・濁音）
  const baseLead = n >= 10 ? numToKangoPrefix(Math.floor(n / 10) * 10) : '';
  const tail = n % 10;

  const combine = (suffix, rules) => {
    if (n === 0) return `ぜろ${suffix}`;
    if (tail === 0) {
      // 10, 20, ..., 100
      if (n % 100 === 0) {
        const h = n / 100;
        const hBase = numToKangoPrefix(n);
        if (rules.hundred) return `${h === 1 ? 'ひゃっ' : hBase.replace(/く$/, 'っ')}${rules.hundred}`;
        return `${hBase}${suffix}`;
      }
      const tens = Math.floor((n % 100) / 10);
      const leadH = Math.floor(n / 100) > 0 ? numToKangoPrefix(Math.floor(n / 100) * 100) : '';
      const tLead = tens === 1 ? '' : numToKangoPrefix(tens);
      if (rules.ten) return `${leadH}${tLead}じゅっ${rules.ten}`;
      return `${leadH}${tLead}じゅう${suffix}`;
    }
    const lead = n >= 10 ? baseLead : '';
    if (rules[tail]) return `${lead}${rules[tail]}`;
    return `${lead}${numToKangoPrefix(tail)}${suffix}`;
  };

  if (u === 'こ' || u === '個') {
    return combine('こ', { 1: 'いっこ', 6: 'ろっこ', 8: 'はっこ', ten: 'こ', hundred: 'こ' });
  }
  if (u === 'ほん' || u === 'ぽん' || u === 'ぼん' || u === '本') {
    return combine('ほん', { 1: 'いっぽん', 3: 'さんぼん', 6: 'ろっぽん', 8: 'はっぽん', ten: 'ぽん', hundred: 'ぽん' });
  }
  if (u === 'かい' || u === '回') {
    return combine('かい', { 1: 'いっかい', 6: 'ろっかい', 8: 'はっかい', ten: 'かい', hundred: 'かい' });
  }
  if (u === 'かく' || u === '画') {
    return combine('かく', { 1: 'いっかく', 6: 'ろっかく', 8: 'はっかく', ten: 'かく', hundred: 'かく' });
  }
  if (u === 'はく' || u === '拍') {
    return combine('はく', { 1: 'いっぱく', 3: 'さんはく', 6: 'ろっぱく', 8: 'はっぱく', ten: 'ぱく', hundred: 'ぱく' });
  }
  if (u === 'しょく' || u === '色') {
    return combine('しょく', { 1: 'いっしょく', 8: 'はっしょく', ten: 'しょく', hundred: 'しょく' });
  }
  if (u === 'とう' || u === '頭') {
    return combine('とう', { 1: 'いっとう', 8: 'はっとう', ten: 'とう', hundred: 'とう' });
  }
  if (u === 'さい' || u === '才' || u === '歳') {
    return combine('さい', { 1: 'いっさい', 8: 'はっさい', ten: 'さい', hundred: 'さい' });
  }
  if (u === 'ページ' || u === 'ぺーじ') {
    return combine('ページ', { 1: 'いっページ', 8: 'はっページ', ten: 'ページ', hundred: 'ページ' });
  }

  // 標準漢語読み（まい・もん・ばん・びょう・だん・だんめ・れつ・ほうこう）
  const plainMap = {
    まい: 'まい', 枚: 'まい',
    もん: 'もん', 問: 'もん',
    ばん: 'ばん', 番: 'ばん',
    びょう: 'びょう', 秒: 'びょう',
    だん: 'だん', 段: 'だん',
    だんめ: 'だんめ', 段目: 'だんめ',
    れつ: 'れつ', 列: 'れつ',
    ほうこう: 'ほうこう', 方向: 'ほうこう',
  };
  const suffix = plainMap[u] || u;
  return `${numToKangoPrefix(n)}${suffix}`;
}

/**
 * 日本語の助数詞・助詞（は→わ / へ→え / を→お）・演算子・特殊記号を
 * Web Speech API (ja-JP) が子ども向けに正しく自然に読み上げるよう正規化する（完全冪等・Safari互換）。
 */
export function normalizeJapaneseForTTS(text) {
  if (!text) return '';
  let s = String(text);

  // 1. 全角数字→半角
  s = s.replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0));

  // 2. 単独タップ時の特殊カタカナ（促音・拗音・長音）
  const trimmed = s.trim();
  const soloKana = {
    ッ: 'ちいさい ツ',
    ャ: 'ちいさい ヤ',
    ュ: 'ちいさい ユ',
    ョ: 'ちいさい ヨ',
    ー: 'のばす ぼう',
  };
  if (soloKana[trimmed]) return soloKana[trimmed];

  // 3. 文中の特殊カタカナ・濁点記号
  s = s.replace(/[（(][゛゜][）)]/g, '');
  s = s.split('ちいさい「ッ」').join('ちいさい ツ');
  s = s.split('「ッ」').join('「ちいさい ツ」');
  s = s.split('「ー」').join('「のばす ぼう」');
  s = s.split('・ッ・').join('、ちいさい ツ、');
  s = s.replace(/(^|[^ぁ-んァ-ヶー])ッ(?=\s*(?:で|を|が|は|の|と|に|、|。|！|？|$))/g, '$1ちいさい ツ');
  s = s.replace(/(^|[^ぁ-んァ-ヶー])ー(?=\s*(?:で|を|が|は|の|と|に|、|。|！|？|$))/g, '$1のばす ぼう');

  // 4. 英語・ページ表記・記号・演算子・括弧・中黒
  s = s.replace(/\bp\.\s*(\d+)/gi, '$1ページ');
  s = s.replace(/3[dD]/g, 'スリーディー');
  s = s.split('Yじ').join('ワイじ');
  s = s.split('Zの').join('ゼットの');
  s = s.replace(/\s*→\s*/g, 'わ、');
  s = s.replace(/（[\s　]+）|\(\s+\)/g, '、まる、');
  s = s.split('□').join('しかく');
  s = s.split('「〜').join('「なになに ');
  s = s.split('〜').join('から');
  s = s.split('◎').join('にじゅうまる');
  s = s.replace(/[◯○◉]/g, 'まる');
  s = s.replace(/[♪♫♬★☆💮✨↩️🧽▶◀]/g, '');
  s = s.replace(/…+(?=[？?!！])/g, '');
  s = s.replace(/…+/g, '、');

  // 演算子（全角＋半角、連続引き算も先読みで1パス変換）
  s = s.replace(/\s*[+＋]\s*/g, ' たす ');
  s = s.replace(/([0-9])\s*[−－-]\s*(?=[0-9])/g, '$1 ひく ');
  s = s.replace(/([0-9])\s*[×xX]\s*(?=[0-9])/g, '$1 かける ');
  s = s.replace(/([0-9])\s*÷\s*(?=[0-9])/g, '$1 わる ');
  s = s.replace(/\s*[=＝]\s*/g, ' わ ');

  // 括弧・中黒
  s = s.replace(/([ぁ-ん])（([ぁ-ん]{1,3})）/g, '$1$2');
  s = s.replace(/[（(]/g, '、');
  s = s.replace(/[）)](?=[がをにではもと])/g, ' ');
  s = s.replace(/[）)]/g, '、');
  s = s.replace(/・/g, '、');

  // 5. 難読漢字・固定表現辞書
  const fixedDict = [
    ['上弦の月', 'じょうげんの つき'],
    ['下弦の月', 'かげんの つき'],
    ['三日月', 'みかづき'],
    ['新月', 'しんげつ'],
    ['満月', 'まんげつ'],
    ['じょうげんのつき', 'じょうげんの つき'],
    ['かげんのつき', 'かげんの つき'],
    ['5対5', 'ごたいご'],
    ['5つい5', 'ごたいご'],
    ['5たい5', 'ごたいご'],
    ['左右', 'さゆう'],
    ['言葉', 'ことば'],
    ['もう少し', 'もうすこし'],
    ['10の まとまり', 'じゅうの まとまり'],
    ['10の かたまり', 'じゅうの かたまり'],
    ['10の たまごパック', 'じゅうの たまごパック'],
    ['1にちじゅう', 'いちにちじゅう'],
    ['1日中', 'いちにちじゅう'],
    ['1にちの', 'いちにちの'],
  ];
  for (const [from, to] of fixedDict) {
    s = s.split(from).join(to);
  }

  // 6. 和語「1つ〜9つ」＋汎用「数字＋助数詞」
  s = s.replace(/(^|[^0-9])([1-9])つ/g, (_, pre, d) => `${pre}${WAGO_TSU[Number(d)]}`);
  s = s.replace(/(ひとつ|ふたつ|みっつ|よっつ|いつつ|むっつ|ななつ|やっつ|ここのつ)\s+(とも|ずつ|だけ)/g, '$1$2');
  s = s.replace(
    /(^|[^0-9])(\d+)(だんめ|段目|ほうこう|方向|しょく|ページ|ぺーじ|びょう|ほん|ぽん|ぼん|まい|もん|かい|ばん|にん|にち|はく|とう|かく|さい|がつ|だん|れつ|もじ|文字|こ|個|本|枚|問|回|番|人|日|色|拍|頭|画|秒|才|歳|月|段|列)/g,
    (_, pre, num, unit) => `${pre}${formatCounter(num, unit)}`
  );

  // 7. 助詞「は・へ・を」正規化（単語頭の「はこ/はな/はし/はた/はっぱ/はる」＆引用「は」を完全保護）
  const phraseReplacements = [
    ['りんごは', 'りんごわ'],
    ['おばけは', 'おばけわ'],
    ['あしたは', 'あしたわ'],
    ['きみは', 'きみわ'],
    ['ごはんは', 'ごはんわ'],
    ['うえのかたちは', 'うえのかたちわ'],
    ['みたものは', 'みたものわ'],
    ['こたえは', 'こたえわ'],
    ['これは', 'これわ'],
    ['それは', 'それわ'],
    ['あれは', 'あれわ'],
    ['どれは', 'どれわ'],
    ['きょうは', 'きょうわ'],
    ['つぎは', 'つぎわ'],
    ['わたしは', 'わたしわ'],
    ['ぼくは', 'ぼくわ'],
    ['ここは', 'ここわ'],
    ['みんなは', 'みんなわ'],
    ['とおくへ', 'とおくえ'],
    ['おうちへ', 'おうちえ'],
    ['みぎへ', 'みぎえ'],
    ['ひだりへ', 'ひだりえ'],
    ['うえへ', 'うええ'],
    ['したへ', 'したえ'],
    ['そとへ', 'そとえ'],
    ['なかへ', 'なかえ'],
    ['こんにちは', 'こんにちわ'],
    ['こんばんは', 'こんばんわ'],
    ['では、', 'でわ、'],
    ['それでは', 'それでわ'],
  ];
  for (const [from, to] of phraseReplacements) {
    s = s.split(from).join(to);
  }

  // 数字＋スペース＋助詞（3わ＝「さんば」誤読防止のためスペースを残す）
  s = s.replace(/([0-9])\s+は(?=[\s、。！？!?「『]|$)/g, '$1 わ');
  s = s.replace(/([0-9])\s+へ(?=[\s、。！？!?「『]|$)/g, '$1 え');
  s = s.replace(/([0-9])\s+を(?=[\s、。！？!?「『]|$)/g, '$1 お');

  // 語／閉じ括弧＋スペース＋助詞（「の は」は引用文脈のため保護）
  s = s.replace(/([ぁ-んァ-ヶー一-龥」』])\s+は(?=[\s、。！？!?「『]|$)/g, (m, prev) =>
    prev === 'の' ? m : `${prev}わ`
  );
  s = s.replace(/([ぁ-んァ-ヶー一-龥」』])\s+へ(?=[\s、。！？!?「『]|$)/g, '$1え');
  s = s.replace(/([ぁ-んァ-ヶー一-龥」』])\s+を(?=[\s、。！？!?「『]|$)/g, '$1お');

  // 語／閉じ括弧直結の助詞（「は」は直前が「で直後が」なので絶対に保護される）
  s = s.replace(/([ぁ-んァ-ヶー一-龥」』])は(?=[\s、。！？!?「『]|$)/g, '$1わ');
  s = s.replace(/([0-9])は(?=[\s、。！？!?「『]|$)/g, '$1 わ');
  s = s.replace(/([ぁ-んァ-ヶー一-龥0-9」』])へ(?=[\s、。！？!?「『]|$)/g, '$1え');
  s = s.replace(/([ぁ-んァ-ヶー一-龥0-9」』])を(?=[\s、。！？!?「『]|$)/g, '$1お');

  // 8. 句読点・空白の最終整形
  s = s.replace(/。！/g, '！').replace(/。？/g, '？');
  s = s.replace(/、+/g, '、');
  s = s.replace(/([、。！？!?「『])\s*、/g, '$1');
  s = s.replace(/、\s*([。！？!?」』])/g, '$1');
  s = s.replace(/^\s*、|、\s*$/g, '');
  s = s.replace(/\s{2,}/g, ' ').trim();

  return s;
}

let cachedJaVoice = null;

function isJapaneseVoice(v) {
  const lang = (v?.lang || '').toLowerCase();
  const name = (v?.name || '').toLowerCase();
  return (
    lang.startsWith('ja') ||
    lang.startsWith('jpn') ||
    /japanese|日本|kyoko|nanami|haruka|ayumi|o-ren/i.test(name)
  );
}

function pickJapaneseVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  if (cachedJaVoice) return cachedJaVoice;
  const voices = window.speechSynthesis.getVoices() || [];
  const jaVoices = voices.filter(isJapaneseVoice);
  if (!jaVoices.length) return null;

  // ローカル音声（オフライン確実動作）を優先し、その中から自然な日本語音声を選ぶ
  const localJa = jaVoices.filter((v) => v.localService);
  const pool = localJa.length ? localJa : jaVoices;
  const preferred = pool.find((v) =>
    /google|kyoko|nanami|haruka|ayumi|o-ren|samsung/i.test(v.name)
  );
  cachedJaVoice = preferred || pool[0];
  return cachedJaVoice;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedJaVoice = null;
    pickJapaneseVoice();
  };
}

export function stopSpeaking() {
  if (pendingSpeakTimer) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  activeUtterance = null;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
  }
}

export function speak(displayText, explicitSpeechText = null, { onStart, onEnd } = {}) {
  if (muted) {
    if (onEnd) onEnd();
    return;
  }
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    lastSpeechError = 'speechSynthesis未対応ブラウザ';
    if (onEnd) onEnd();
    return;
  }

  const raw = normalizeJapaneseForTTS(explicitSpeechText || displayText);
  if (!raw.trim()) {
    if (onEnd) onEnd();
    return;
  }

  const synth = window.speechSynthesis;
  const needsCancelDelay = synth.speaking || synth.pending;

  if (pendingSpeakTimer) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  if (needsCancelDelay) {
    try {
      synth.cancel();
    } catch (_) {}
  }

  const dispatchUtterance = (useVoiceObj) => {
    try {
      if (synth.paused) synth.resume();
      const utter = new SpeechSynthesisUtterance(raw);
      utter.lang = 'ja-JP';
      if (useVoiceObj) {
        const voice = pickJapaneseVoice();
        if (voice) utter.voice = voice;
      }
      utter.rate = 0.94;
      utter.pitch = 1.08;
      utter.volume = 1.0;

      let started = false;
      let finished = false;
      let fallbackTimer = null;

      const finishOnce = () => {
        if (finished) return;
        finished = true;
        if (fallbackTimer) clearTimeout(fallbackTimer);
        if (activeUtterance === utter) activeUtterance = null;
        if (onEnd) onEnd();
      };

      utter.onstart = () => {
        started = true;
        lastSpeechError = null;
        if (fallbackTimer) clearTimeout(fallbackTimer);
        if (onStart) onStart();
      };
      utter.onend = finishOnce;
      utter.onerror = (ev) => {
        lastSpeechError = ev?.error || 'tts_error';
        if (fallbackTimer) clearTimeout(fallbackTimer);
        // voice指定で失敗した場合（Samsung/Android一部端末）、端末デフォルトに任せて1回だけ再試行！
        if (useVoiceObj && utter.voice && ev?.error !== 'canceled' && ev?.error !== 'interrupted') {
          cachedJaVoice = null;
          dispatchUtterance(false);
          return;
        }
        finishOnce();
      };

      activeUtterance = utter;
      synth.speak(utter);

      // Androidでvoice指定時に無音ハングした場合の自動フォールバック（750ms以内に開始しなければvoiceなしで再試行）
      if (useVoiceObj && utter.voice) {
        fallbackTimer = setTimeout(() => {
          if (!started && !finished && activeUtterance === utter) {
            try {
              synth.cancel();
            } catch (_) {}
            setTimeout(() => dispatchUtterance(false), 70);
          }
        }, 750);
      }
    } catch (e) {
      lastSpeechError = e?.message || 'exception';
      if (onEnd) onEnd();
    }
  };

  // Android / Galaxy で cancel() 直後の speak() が無視される問題を防ぐため、キャンセル時のみ 65ms 待つ
  if (needsCancelDelay) {
    pendingSpeakTimer = setTimeout(() => {
      pendingSpeakTimer = null;
      dispatchUtterance(true);
    }, 65);
  } else {
    dispatchUtterance(true);
  }
}

/**
 * 保護者画面向けの音声環境診断情報
 */
export function getAudioDiagnostics() {
  if (typeof window === 'undefined') return {};
  const ua = navigator.userAgent || '';
  const isInAppWebView = /Line\/|FBAN|FBAV|Instagram|Twitter|MicroMessenger|\bwv\b/i.test(ua);
  const isSamsungBrowser = /SamsungBrowser/i.test(ua);
  const hasSpeech = 'speechSynthesis' in window;
  const voices = hasSpeech ? window.speechSynthesis.getVoices() || [] : [];
  const jaVoices = voices.filter(isJapaneseVoice);
  const ctx = getAudioCtx();
  return {
    hasSpeech,
    totalVoices: voices.length,
    jaVoicesCount: jaVoices.length,
    jaVoiceNames: jaVoices.slice(0, 3).map((v) => `${v.name} (${v.lang})`),
    audioCtxState: ctx ? ctx.state : 'unavailable',
    isInAppWebView,
    isSamsungBrowser,
    lastSpeechError,
  };
}

/**
 * 心地よい子ども向け効果音（Web Audio API 合成・完全オフライン）
 * AudioContext が suspended の場合は resume() 完了後に鳴らすことで Android でも確実に再生！
 */
function scheduleTone(ctx, freq, duration, startOffset, type, gainVal) {
  try {
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch (_) {}
}

function playTone(freq, duration, startOffset = 0, type = 'sine', gainVal = 0.16) {
  if (muted) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx
      .resume()
      .then(() => scheduleTone(ctx, freq, duration, startOffset, type, gainVal))
      .catch(() => {});
  } else {
    scheduleTone(ctx, freq, duration, startOffset, type, gainVal);
  }
}

export const sfx = {
  tap() {
    playTone(587.33, 0.09, 0, 'sine', 0.14);
    playTone(880, 0.08, 0.04, 'triangle', 0.1);
  },
  correct() {
    playTone(659.25, 0.16, 0, 'triangle', 0.2);
    playTone(880, 0.22, 0.12, 'triangle', 0.22);
    playTone(1046.5, 0.32, 0.24, 'sine', 0.18);
  },
  tryAgain() {
    playTone(392, 0.14, 0, 'sine', 0.14);
    playTone(349.23, 0.18, 0.13, 'sine', 0.12);
  },
  stamp() {
    playTone(261.63, 0.08, 0, 'square', 0.1);
    playTone(523.25, 0.15, 0.06, 'triangle', 0.18);
    playTone(783.99, 0.18, 0.14, 'triangle', 0.18);
    playTone(1046.5, 0.35, 0.22, 'sine', 0.2);
  },
  fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.11, 0.22, 0.34, 0.5, 0.62];
    const durs = [0.12, 0.12, 0.12, 0.18, 0.12, 0.45];
    notes.forEach((n, i) => playTone(n, durs[i], times[i], 'triangle', 0.2));
  },
  pop() {
    playTone(740, 0.07, 0, 'sine', 0.12);
  },
};
