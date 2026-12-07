import React from 'react';

/**
 * 日本語の不自然な途中改行・1文字だけのぶら下がりを全ブラウザ（Chrome / Safari / スマホ）で防ぐコンポーネント。
 * 分かち書きスペースや句読点で自然な文節単位にまとめ、1〜2文字だけの短い断片が単独で行に落ちないように結合します。
 */
export default function PhraseText({ text, className = '' }) {
  if (!text) return null;
  const raw = String(text).trim();

  // スペースまたは句読点の直後で文節候補に分割
  const roughParts = raw
    .split(/(\s+|(?<=[、。！？!?]))/u)
    .map((p) => p.trim())
    .filter(Boolean);

  // 短すぎる断片（1〜2文字、記号など）は前の文節と結合して孤立改行を防止
  const chunks = [];
  for (const part of roughParts) {
    const plainLen = part.replace(/[、。！？!?「」（）『』・\s]/gu, '').length;
    if (chunks.length > 0 && (plainLen <= 2 || /^[、。！？!?」』）]/u.test(part))) {
      chunks[chunks.length - 1] = `${chunks[chunks.length - 1]}${part}`;
    } else {
      chunks.push(part);
    }
  }

  // 最後のチャンクが3文字以下なら前のチャンクとくっつけて「最終行に1〜2文字だけ」を防止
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
