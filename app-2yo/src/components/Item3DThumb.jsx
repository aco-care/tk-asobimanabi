import React, { useMemo } from 'react';
import { getItem3DThumbnail } from '../utils/models3d';
import { RollingIllustration } from './Illustrations2yo';

/**
 * 選択カード・じゆう広場・保護者画面で使う3Dモデル同期サムネイル
 * - 3Dステージと【完全に同一の3Dモデル】をオフスクリーンレンダリングして表示
 * - WebGL非対応環境では自動でオリジナルSVGイラストへフォールバック
 */
export default function Item3DThumb({ kind, size = 118, alt = '', className = '' }) {
  const src = useMemo(() => getItem3DThumbnail(kind), [kind]);

  if (!src) {
    return <RollingIllustration kind={kind} size={size} className={className} />;
  }

  return (
    <img
      src={src}
      alt={alt || kind}
      width={size}
      height={size}
      className={`thumb3d-img ${className}`}
      draggable={false}
    />
  );
}
