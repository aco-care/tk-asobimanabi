/**
 * TKあそびまなび 2さい 音声読み上げ＆感覚あそび効果音エンジン
 * - 2歳児向けに「ゆっくり（rate 0.80）・やさしく・明るめ（pitch 1.16）」で読み上げ
 * - 表示テキスト（やさしいひらがな）と読み上げテキスト（漢字かな交じり等）を明確に分離可能
 * - 「はこ→わこ」誤読を防ぐため、単語読み辞書（WORD_READING_OVERRIDES）を助詞ルールより優先適用
 * - 不正解ブザーは鳴らさず、「ころころ〜♪」「ぽてっ・ごとん」など楽しい感覚音を合成
 */

let muted = false;
let audioCtx = null;
let activeUtterance = null;
let pendingSpeakTimer = null;
let lastSpeechError = null;

/**
 * よく使う単語の正しい読み辞書（助詞「は→わ」置換より優先して単語単位で上書き）
 * ひらがな表記のまま TTS に渡すと「しかくのはこ→しかくのわこ」と誤読されやすいため、
 * TTS が確実に正しく発音できる表記（漢字・カタカナ等）へ単語単位で変換します。
 */
export const WORD_READING_OVERRIDES = {
  // 複合語（長い語から先にマッチさせる）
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
  // 基本単語（は行・へ行などで誤読されやすい語）
  はこ: '箱',
  はな: '花',
  はし: '箸',
  へび: '蛇',
  へや: '部屋',
  へちま: 'ヘチマ',
  へた: 'ヘタ',
  へい: '塀',
  ほし: '星',
  ほん: '本',
  ほうき: 'ほうき',
  ほうせき: '宝石',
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

/**
 * 単語単位の読み上書きを優先しつつ、助詞の「は」だけを正しく「わ」と読ませる正規化関数
 */
export function normalizeJapaneseForTTS(text, customOverrides = null) {
  if (!text) return '';
  let s = String(text);

  // 1. 呼び出し元の個別単語上書きがあれば最優先適用
  if (customOverrides && typeof customOverrides === 'object') {
    const customEntries = Object.entries(customOverrides).sort(
      (a, b) => b[0].length - a[0].length
    );
    for (const [word, reading] of customEntries) {
      s = s.split(word).join(reading);
    }
  }

  // 2. 共通の単語読み辞書（はこ→箱、はな→花、はし→箸 など）を適用
  //    スペース入りの分かち書き（例:「しかくの はこ」「さんかくの はこ」）も正しく保護
  s = s.replace(/しかくの\s+はこ/g, '四角の箱');
  s = s.replace(/しかくい\s+はこ/g, '四角い箱');
  s = s.replace(/さんかくの\s+はこ/g, '三角の箱');
  for (const [word, reading] of SORTED_WORD_ENTRIES) {
    s = s.split(word).join(reading);
  }

  // 3. 明確な助詞の「は・へ・を」だけを読み補正（語頭の「は」は絶対に変換しない）
  //    直前が単語（漢字・カタカナ・ひらがな）で、直後がスペース・読点・句点・感嘆符の「は」のみ助詞扱い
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

/**
 * 2歳児向け読み上げ
 * - explicitSpeechText を指定した場合は表示テキストとは完全に分離した読み上げ文を使用
 * - いずれの場合も WORD_READING_OVERRIDES を通して「はこ」等の誤読を防止
 */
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
  fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    const times = [0, 0.12, 0.24, 0.36, 0.54, 0.68];
    const durs = [0.13, 0.13, 0.13, 0.2, 0.14, 0.48];
    notes.forEach((n, i) => playTone(n, durs[i], times[i], 'triangle', 0.2));
  },
};
