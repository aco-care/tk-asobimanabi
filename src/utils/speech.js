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
 * 日本語の助詞「は」を「わ」に、「へ」を「え」に、「を」を「お」に正しく読ませる正規化関数。
 */
export function normalizeJapaneseForTTS(text) {
  if (!text) return '';
  let s = String(text);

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

  s = s.replace(/([ぁ-んァ-ヶー一-龥0-9])は([\s、。！？!?]|$)/g, '$1わ$2');
  s = s.replace(/([ぁ-んァ-ヶー一-龥0-9])へ([\s、。！？!?]|$)/g, '$1え$2');
  s = s.replace(/([ぁ-んァ-ヶー一-龥0-9])を([\s、。！？!?]|$)/g, '$1お$2');

  s = s.replace(/\s*\+\s*/g, ' たす ');
  s = s.replace(/\s*[\-−]\s*/g, ' ひく ');
  s = s.replace(/\s*[=＝]\s*/g, ' わ ');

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

  const raw = explicitSpeechText || normalizeJapaneseForTTS(displayText);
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
