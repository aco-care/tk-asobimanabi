/**
 * TKあそびまなび 音声読み上げ＆効果音エンジン
 * - Web Speech API (ja-JP) の助詞「は→わ」「へ→え」「を→お」誤読を徹底補正
 * - すべてオフライン動作（Web Audio API で心地よい効果音をリアルタイム合成）
 */

let muted = false;
let audioCtx = null;
let audioUnlocked = false;

function getAudioCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function unlockAudioAndSpeech() {
  if (audioUnlocked || typeof window === 'undefined') return;
  audioUnlocked = true;
  getAudioCtx();
  if ('speechSynthesis' in window) {
    try {
      // iOS Safari / Android Chrome の初回自動読み上げ制限を最初のタップで安全に解除
      const silent = new SpeechSynthesisUtterance('');
      silent.volume = 0;
      silent.lang = 'ja-JP';
      window.speechSynthesis.speak(silent);
    } catch (_) {}
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', unlockAudioAndSpeech, { once: true, passive: true });
}

export function isMuted() {
  return muted;
}

export function setMuted(val) {
  muted = Boolean(val);
  if (muted) stopSpeaking();
}

/**
 * 日本語の助詞「は」を「わ」に、「へ」を「え」に、「を」を「お」に正しく読ませる正規化関数。
 * 問題データに明示的な speechText がある場合はそちらを優先し、
 * displayText しかない場合もこのルールで高精度に補正する。
 */
export function normalizeJapaneseForTTS(text) {
  if (!text) return '';
  let s = String(text);

  // 1. テキストブック頻出フレーズ＆助詞の明示的な発音補正辞書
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

  // 2. 分かち書きされた助詞「〜は 」「〜へ 」「〜を 」の確実な変換
  // （ひらがな多用の5歳児向けテキストでは空白直前の「は」が「ハ」と誤読されやすいため）
  s = s.replace(/([ぁ-んァ-ヶー一-龥0-9])は([\s、。！？!?]|$)/g, '$1わ$2');
  s = s.replace(/([ぁ-んァ-ヶー一-龥0-9])へ([\s、。！？!?]|$)/g, '$1え$2');
  s = s.replace(/([ぁ-んァ-ヶー一-龥0-9])を([\s、。！？!?]|$)/g, '$1お$2');

  // 3. 算数の記号を5歳児向けの自然な日本語に
  s = s.replace(/\s*\+\s*/g, ' たす ');
  s = s.replace(/\s*[\-−]\s*/g, ' ひく ');
  s = s.replace(/\s*[=＝]\s*/g, ' わ ');

  return s;
}

let cachedJaVoice = null;

function pickJapaneseVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  if (cachedJaVoice) return cachedJaVoice;
  const voices = window.speechSynthesis.getVoices() || [];
  const jaVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('ja'));
  if (!jaVoices.length) return null;
  // 自然な女性声・Google日本語・Kyoko/O-Ren/Nanami 等を優先
  const preferred = jaVoices.find((v) =>
    /google|kyoko|nanami|haruka|ayumi|o-ren/i.test(v.name)
  );
  cachedJaVoice = preferred || jaVoices[0];
  return cachedJaVoice;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedJaVoice = null;
    pickJapaneseVoice();
  };
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (_) {}
  }
}

export function speak(displayText, explicitSpeechText = null, { onStart, onEnd } = {}) {
  if (muted) {
    if (onEnd) onEnd();
    return;
  }
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return;
  }
  stopSpeaking();
  const raw = explicitSpeechText || normalizeJapaneseForTTS(displayText);
  if (!raw.trim()) {
    if (onEnd) onEnd();
    return;
  }
  try {
    const utter = new SpeechSynthesisUtterance(raw);
    utter.lang = 'ja-JP';
    const voice = pickJapaneseVoice();
    if (voice) utter.voice = voice;
    utter.rate = 0.94;
    utter.pitch = 1.12;
    utter.volume = 1.0;
    utter.onstart = () => onStart && onStart();
    utter.onend = () => onEnd && onEnd();
    utter.onerror = () => onEnd && onEnd();
    window.speechSynthesis.speak(utter);
  } catch (_) {
    if (onEnd) onEnd();
  }
}

/**
 * 心地よい子ども向け効果音（Web Audio API 合成・完全オフライン）
 */
function playTone(freq, duration, startOffset = 0, type = 'sine', gainVal = 0.16) {
  if (muted) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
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
}

export const sfx = {
  tap() {
    playTone(587.33, 0.09, 0, 'sine', 0.14);
    playTone(880, 0.08, 0.04, 'triangle', 0.1);
  },
  correct() {
    // 明るいピンポーン♪
    playTone(659.25, 0.16, 0, 'triangle', 0.2);
    playTone(880, 0.22, 0.12, 'triangle', 0.22);
    playTone(1046.5, 0.32, 0.24, 'sine', 0.18);
  },
  tryAgain() {
    // やさしく「ん？」と促す音（怖くない・否定感のない音）
    playTone(392, 0.14, 0, 'sine', 0.14);
    playTone(349.23, 0.18, 0.13, 'sine', 0.12);
  },
  stamp() {
    // スタンプをペタン！＋キラリン
    playTone(261.63, 0.08, 0, 'square', 0.1);
    playTone(523.25, 0.15, 0.06, 'triangle', 0.18);
    playTone(783.99, 0.18, 0.14, 'triangle', 0.18);
    playTone(1046.5, 0.35, 0.22, 'sine', 0.2);
  },
  fanfare() {
    // きょうのまなび クリアファンファーレ！
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.11, 0.22, 0.34, 0.5, 0.62];
    const durs = [0.12, 0.12, 0.12, 0.18, 0.12, 0.45];
    notes.forEach((n, i) => playTone(n, durs[i], times[i], 'triangle', 0.2));
  },
  pop() {
    playTone(740, 0.07, 0, 'sine', 0.12);
  },
};
