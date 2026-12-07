import React from 'react';

/**
 * 日本語の不自然な途中改行・1文字ぶら下がりを防ぐ文節ラップコンポーネント
 */
export default function PhraseText({ text, className = '' }) {
  if (!text) return null;
  const raw = String(text).trim();

  const roughParts = raw
    .split(/(\s+|(?<=[、。！？!?]))/u)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks = [];
  for (const part of roughParts) {
    const plainLen = part.replace(/[、。！？!?「」（）『』・〜ー\s]/gu, '').length;
    if (chunks.length > 0 && (plainLen <= 2 || /^[、。！？!?」』）]/u.test(part))) {
      chunks[chunks.length - 1] = `${chunks[chunks.length - 1]}${part}`;
    } else {
      chunks.push(part);
    }
  }

  if (chunks.length >= 2 && chunks[chunks.length - 1].length <= 3) {
    const last = chunks.pop();
    chunks[chunks.length - 1] = `${chunks[chunks.length - 1]} ${last}`;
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
