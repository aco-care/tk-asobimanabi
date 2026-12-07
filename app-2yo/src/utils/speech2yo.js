/**
 * TKあそびまなび 2さい 音声読み上げ＆感覚あそび効果音エンジン
 * - 2歳児向けに「ゆっくり（rate 0.80）・やさしく・明るめ（pitch 1.16）」で読み上げ
 * - 表示テキスト（やさしいひらがな）と読み上げテキスト（漢字かな交じり等）を明確に分離
 * - 単語読み辞書（WORD_READING_OVERRIDES）を助詞ルールより優先適用し「はこ→わこ」等を完全防止
 * - 乗り物音・お箸ぱくぱく音・木琴ころころ音など完全オフライン効果音を内蔵
 */

let muted = false;
let audioCtx = null;
let activeUtterance = null;
let pendingSpeakTimer = null;
let lastSpeechError = null;

export const WORD_READING_OVERRIDES = {
  // 複合語（長い語から先にマッチ）
  しかくのはこ: '四角の箱',
  しかくいはこ: '四角い箱',
  さんかくのはこ: '三角の箱',
  さんかくじょうぎ: '三角定規',
  とんがりぼうし: 'とんがり帽子',
  まるいつつ: '丸いつつ',
  まるいスイカ: '丸いスイカ',
  きったスイカ: '切ったスイカ',
  ぎゅうにゅうパック: '牛乳パック',
  はなびら: '花びら',
  はさみ: 'ハサミ',
  はっぱ: '葉っぱ',
  おはし: 'お箸',
  ひとはり: '一張り',
  ふたはり: '二張り',
  さんばり: '三張り',
  ひとひら: '一片',
  ふたひら: '二片',
  みひら: '三片',
  ひとかぶ: '一株',
  ふたかぶ: '二株',
  さんかぶ: '三株',
  ひとたま: '一玉',
  ふたたま: '二玉',
  さんたま: '三玉',
  ふたつ: '二つ',
  ふうせん: '風船',
  ほうせき: '宝石',
  ほうき: 'ほうき',
  まつむし: '松虫',
  むつごろう: 'ムツゴロウ',
  めがね: '眼鏡',
  めいろ: '迷路',
  めだか: 'メダカ',
  もみじ: '紅葉',
  ひこうき: '飛行機',
  しょうぼうしゃ: '消防車',
  きゅうきゅうしゃ: '救急車',
  しんかんせん: '新幹線',
  // 基本単語（は行・へ行など誤読されやすい語を確実に保護）
  はこ: '箱',
  はな: '花',
  はし: '箸',
  ひざ: '膝',
  ひじ: '肘',
  ふえ: '笛',
  ふゆ: '冬',
  へび: '蛇',
  へや: '部屋',
  へちま: 'ヘチマ',
  へた: 'ヘタ',
  へい: '塀',
  ほし: '星',
  ほん: '本',
  まる: '丸',
  まめ: '豆',
  まち: '町',
  みず: '水',
  みち: '道',
  みかん: 'みかん',
  むし: '虫',
  むぎ: '麦',
  むき: '向き',
  もも: '桃',
  もち: '餅',
  ふね: '船',
  たいら: '平ら',
  かど: '角',
  こんにちは: 'こんにちわ',
  こんばんは: 'こんばんわ',
};

const SORTED_WORD_ENTRIES = Object.entries(WORD_READING_OVERRIDES).sort(
  (a, b) => b[0].length - a[0].length
);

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

export function normalizeJapaneseForTTS(text, customOverrides = null) {
  if (!text) return '';
  let s = String(text);

  if (customOverrides && typeof customOverrides === 'object') {
    const customEntries = Object.entries(customOverrides).sort(
      (a, b) => b[0].length - a[0].length
    );
    for (const [word, reading] of customEntries) {
      s = s.split(word).join(reading);
    }
  }

  s = s.replace(/しかくの\s+はこ/g, '四角の箱');
  s = s.replace(/しかくい\s+はこ/g, '四角い箱');
  s = s.replace(/さんかくの\s+はこ/g, '三角の箱');
  for (const [word, reading] of SORTED_WORD_ENTRIES) {
    s = s.split(word).join(reading);
  }

  s = s.replace(/([ぁ-んァ-ヶー一-龥0-9])のは([\s、。！？!?]|$)/g, '$1のわ$2');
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

export function speak(
  displayText,
  explicitSpeechText = null,
  { onStart, onEnd, rate = 0.8, pitch = 1.16, wordOverrides = null } = {}
) {
  if (muted) {
    if (onEnd) onEnd();
    return;
  }
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    lastSpeechError = 'speechSynthesis未対応ブラウザ';
    if (onEnd) onEnd();
    return;
  }

  const sourceText = explicitSpeechText || displayText;
  const raw = normalizeJapaneseForTTS(sourceText, wordOverrides);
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
  tap() {
    playTone(523.25, 0.09, 0, 'sine', 0.15);
    playTone(783.99, 0.09, 0.04, 'triangle', 0.11);
  },
  boing() {
    playTone(340, 0.18, 0, 'sine', 0.18, 760);
    playTone(680, 0.14, 0.1, 'triangle', 0.12, 920);
  },
  roll() {
    const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
    notes.forEach((f, i) => {
      playTone(f, 0.14, i * 0.085, 'triangle', 0.18);
    });
  },
  plop() {
    playTone(280, 0.13, 0, 'sine', 0.18, 175);
    playTone(220, 0.14, 0.11, 'triangle', 0.13, 160);
  },
  praise() {
    playTone(659.25, 0.16, 0, 'triangle', 0.18);
    playTone(783.99, 0.16, 0.1, 'triangle', 0.18);
    playTone(1046.5, 0.34, 0.2, 'sine', 0.2);
  },
  chime(step = 0) {
    const scale = [523.25, 659.25, 783.99, 1046.5, 1174.66];
    playTone(scale[step % scale.length], 0.18, 0, 'triangle', 0.18);
  },
  chomp() {
    playTone(320, 0.09, 0, 'triangle', 0.18, 480);
    playTone(460, 0.1, 0.11, 'triangle', 0.16, 620);
  },
  siren() {
    playTone(740, 0.22, 0, 'sine', 0.15, 960);
    playTone(960, 0.22, 0.23, 'sine', 0.15, 740);
  },
  horn() {
    playTone(440, 0.14, 0, 'triangle', 0.17);
    playTone(554.37, 0.18, 0.16, 'triangle', 0.17);
  },
  train() {
    [0, 0.14, 0.28, 0.42].forEach((t, i) => {
      playTone(i % 2 === 0 ? 310 : 415, 0.1, t, 'triangle', 0.15);
    });
  },
  plane() {
    playTone(260, 0.45, 0, 'sine', 0.15, 680);
  },
  boat() {
    playTone(220, 0.38, 0, 'triangle', 0.16, 200);
  },
  fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    const times = [0, 0.12, 0.24, 0.36, 0.54, 0.68];
    const durs = [0.13, 0.13, 0.13, 0.2, 0.14, 0.48];
    notes.forEach((n, i) => playTone(n, durs[i], times[i], 'triangle', 0.2));
  },
};
