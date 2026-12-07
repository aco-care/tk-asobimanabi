import React from 'react';

/**
 * 日本語の不自然な改行・1〜2文字だけの孤立ぶら下がりを防ぐ文節ラップコンポーネント
 * - 短い断片や末尾の寂しい折り返しを前の文節に結合しつつ、
 *   1つの結合チャンクが長くなりすぎて狭いスマホ画面から横はみ出ししないよう上限（10文字）を制御します。
 */
export default function PhraseText({ text, className = '' }) {
  if (!text) return null;
  const raw = String(text).trim();

  const roughParts = raw
    .split(/(\s+|(?<=[、。！？!?]))/u)
    .map((p) => p.trim())
    .filter(Boolean);

  const plainLength = (str) =>
    str.replace(/[、。！？!?「」（）『』・〜ー\s]/gu, '').length;

  const MAX_CHUNK_LEN = 10;

  const chunks = [];
  for (const part of roughParts) {
    const prev = chunks[chunks.length - 1];
    const isPunctStart = /^[、。！？!?」』）]/u.test(part);
    if (
      prev &&
      (isPunctStart ||
        (plainLength(part) <= 3 && plainLength(prev) + plainLength(part) <= MAX_CHUNK_LEN))
    ) {
      const sep = isPunctStart ? '' : '\u00A0';
      chunks[chunks.length - 1] = `${prev}${sep}${part}`;
    } else {
      chunks.push(part);
    }
  }

  // 末尾のチャンクが3文字以下で、結合しても11文字以内なら前のチャンクと結合（横はみ出しは絶対に起こさない）
  if (
    chunks.length >= 2 &&
    plainLength(chunks[chunks.length - 1]) <= 3 &&
    plainLength(chunks[chunks.length - 2]) + plainLength(chunks[chunks.length - 1]) <= 11
  ) {
    const last = chunks.pop();
    chunks[chunks.length - 1] = `${chunks[chunks.length - 1]}\u00A0${last}`;
  }

  return (
    <span className={`jp-phrase-wrap ${className}`}>
      {chunks.map((chunk, i) => (
        <React.Fragment key={i}>
          <span className="jp-chunk">{chunk}</span>
          {i < chunks.length - 1 && ' '}
        </React.Fragment>
      ))}
    </span>
  );
}
