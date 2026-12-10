import React from 'react';

const MAX_CHUNK_LEN = 10;

/**
 * 日本語の不自然な途中改行・1文字だけのぶら下がりを防ぎつつ、
 * 長すぎる文節による横はみ出しも防ぐテキストコンポーネント。
 */
export default function PhraseText({ text, className = '' }) {
  if (!text) return null;
  const raw = String(text).trim();

  const roughParts = raw
    .split(/(\s+|(?<=[、。！？!?])|(?=[「『（]))/u)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks = [];
  for (const part of roughParts) {
    const plainLen = part.replace(/[、。！？!?「」（）『』・\s]/gu, '').length;
    const prev = chunks[chunks.length - 1];
    const canMerge =
      chunks.length > 0 &&
      (plainLen <= 2 || /^[、。！？!?」』）]/u.test(part)) &&
      prev.length + part.length <= MAX_CHUNK_LEN;

    if (canMerge) {
      const joiner = /^[、。！？!?」』）]/u.test(part) ? '' : ' ';
      chunks[chunks.length - 1] = `${prev}${joiner}${part}`;
    } else {
      chunks.push(part);
    }
  }

  if (
    chunks.length >= 2 &&
    chunks[chunks.length - 1].length <= 3 &&
    chunks[chunks.length - 2].length + chunks[chunks.length - 1].length + 1 <= MAX_CHUNK_LEN + 1
  ) {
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
