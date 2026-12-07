/**
 * TKあそびまなび 2さい 音声読み上げ＆感覚あそび効果音エンジン
 * - 2歳児向けに「ゆっくり（rate 0.80）・やさしく・明るめ（pitch 1.16）」で読み上げ
 * - 不正解ブザーは一切鳴らさず、「ころころ〜♪」「ぽてっ・ごとん」など楽しい感覚音を合成
 * - Android / Galaxy / iOS / Chrome の TTS ドロップ・GC・AudioContext停止を自動回避
 */

let muted = false;
let audioCtx = null;
let activeUtterance = null;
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

export function normalizeJapaneseForTTS(text) {
  if (!text) return '';
  let s = String(text);
  const phraseReplacements = [
    ['のは', 'のわ'],
    ['スイカは', 'スイカわ'],
    ['グローブは', 'グローブわ'],
    ['くつは', 'くつわ'],
    ['ぎゅうにゅうパックは', 'ぎゅうにゅうパックわ'],
    ['まないたは', 'まないたわ'],
    ['さんかくじょうぎは', 'さんかくじょうぎわ'],
    ['しかくは', 'しかくわ'],
    ['さんかくは', 'さんかくわ'],
    ['はこは', 'はこわ'],
    ['まるは', 'まるわ'],
    ['こんにちは', 'こんにちわ'],
    ['きょうは', 'きょうわ'],
    ['つぎは', 'つぎわ'],
    ['これは', 'これわ'],
  ];
  for (const [from, to] of phraseReplacements) {
    s = s.split(from).join(to);
  }
  s = s.replace(/([ぁ-んァ-ヶー一-龥0-9])は([\s、。！？!?]|$)/g, '$1わ$2');
  s = s.replace(/([ぁ-んァ-ヶー一-龥0-9])へ([\s、。！？!?]|$)/g, '$1え$2');
  s = s.replace(/([ぁ-んァ-ヶー一-龥0-9])を([\s、。！？!?]|$)/g, '$1お$2');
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

export function speak(displayText, explicitSpeechText = null, { onStart, onEnd, rate = 0.8, pitch = 1.16 } = {}) {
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
      // 2歳児向け：やさしく・ゆっくり・あたたかい声の高さ
      utter.rate = rate;
      utter.pitch = pitch;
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
        if (useVoiceObj && utter.voice && ev?.error !== 'canceled' && ev?.error !== 'interrupted') {
          cachedJaVoice = null;
          dispatchUtterance(false);
          return;
        }
        finishOnce();
      };

      activeUtterance = utter;
      synth.speak(utter);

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

  if (needsCancelDelay) {
    pendingSpeakTimer = setTimeout(() => {
      pendingSpeakTimer = null;
      dispatchUtterance(true);
    }, 65);
  } else {
    dispatchUtterance(true);
  }
}

export function getAudioDiagnostics() {
  if (typeof window === 'undefined') return {};
  const ua = navigator.userAgent || '';
  const isInAppWebView = /Line\/|FBAN|FBAV|Instagram|Twitter|MicroMessenger|\bwv\b/i.test(ua);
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
    lastSpeechError,
  };
}

function scheduleTone(ctx, freq, duration, startOffset, type, gainVal, endFreq = null) {
  try {
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch (_) {}
}

function playTone(freq, duration, startOffset = 0, type = 'sine', gainVal = 0.16, endFreq = null) {
  if (muted) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx
      .resume()
      .then(() => scheduleTone(ctx, freq, duration, startOffset, type, gainVal, endFreq))
      .catch(() => {});
  } else {
    scheduleTone(ctx, freq, duration, startOffset, type, gainVal, endFreq);
  }
}

export const sfx = {
  /** やさしいぽんっ音 */
  tap() {
    playTone(523.25, 0.09, 0, 'sine', 0.15);
    playTone(783.99, 0.09, 0.04, 'triangle', 0.11);
  },
  /** ピヨたまをくすぐったときの ぴょんっ！音 */
  boing() {
    playTone(340, 0.18, 0, 'sine', 0.18, 760);
    playTone(680, 0.14, 0.1, 'triangle', 0.12, 920);
  },
  /** ころころ〜♪ 木琴が軽やかに転がる音 */
  roll() {
    const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
    notes.forEach((f, i) => {
      playTone(f, 0.14, i * 0.085, 'triangle', 0.18);
    });
  },
  /** ころがらない物を触ったときの やさしい「ぽてっ・ごとん」音（決してブザーにしない！） */
  plop() {
    playTone(280, 0.13, 0, 'sine', 0.18, 175);
    playTone(220, 0.14, 0.11, 'triangle', 0.13, 160);
  },
  /** ほめほめキラキラ音 */
  praise() {
    playTone(659.25, 0.16, 0, 'triangle', 0.18);
    playTone(783.99, 0.16, 0.1, 'triangle', 0.18);
    playTone(1046.5, 0.34, 0.2, 'sine', 0.2);
  },
  /** おわりの しゃぼんだまファンファーレ */
  fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    const times = [0, 0.12, 0.24, 0.36, 0.54, 0.68];
    const durs = [0.13, 0.13, 0.13, 0.2, 0.14, 0.48];
    notes.forEach((n, i) => playTone(n, durs[i], times[i], 'triangle', 0.2));
  },
};
