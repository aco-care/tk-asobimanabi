import React from 'react';

/**
 * 日本語の不自然な改行・1〜3文字だけの孤立ぶら下がりを防ぐ文節ラップコンポーネント
 * - 分かち書きスペース・句読点単位で文節を組み立て
 * - 短い断片や末尾4文字以下を前の文節に結合し、中央揃えでも1〜2文字が孤立改行しないように制御
 */
export default function PhraseText({ text, className = '' }) {
  if (!text) return null;
  const raw = String(text).trim();

  // スペースまたは句読点・感嘆符の直後で分割
  const roughParts = raw
    .split(/(\s+|(?<=[、。！？!?]))/u)
    .map((p) => p.trim())
    .filter(Boolean);

  const plainLength = (str) =>
    str.replace(/[、。！？!?「」（）『』・〜ー\s]/gu, '').length;

  // 短い断片（3文字以下）や記号始まりは前の文節と結合して1〜2文字の孤立を防止
  const chunks = [];
  for (const part of roughParts) {
    if (
      chunks.length > 0 &&
      (plainLength(part) <= 3 || /^[、。！？!?」』）]/u.test(part))
    ) {
      const sep = /^[、。！？!?」』）]/u.test(part) ? '' : '\u00A0';
      chunks[chunks.length - 1] = `${chunks[chunks.length - 1]}${sep}${part}`;
    } else {
      chunks.push(part);
    }
  }

  // 末尾のチャンクが5文字以下なら前のチャンクと結合して最終行の寂しい折り返しを防止
  if (chunks.length >= 2 && plainLength(chunks[chunks.length - 1]) <= 5) {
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
