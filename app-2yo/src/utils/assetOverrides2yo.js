/**
 * 2歳児アプリ用・外部デザイン画像オーバーライド仕組み
 * - `src/assets/mascot/`・`src/assets/icons/`・`src/assets/art/` に
 *   同名ファイル（.png / .svg / .webp / .jpg）を置くだけで、コード無修正で自動差し替えされます。
 * - ファイルが置かれていないキーは、これまで通り内蔵オリジナルSVGが自動表示されます。
 * - Vite の eager glob を使用するため、通常ビルド・単一HTMLビルドの両方に完全対応します。
 */
const mascotModules = import.meta.glob('../assets/mascot/*.{png,svg,webp,jpg}', {
  eager: true,
  import: 'default',
});
const iconModules = import.meta.glob('../assets/icons/*.{png,svg,webp,jpg}', {
  eager: true,
  import: 'default',
});
const artModules = import.meta.glob('../assets/art/*.{png,svg,webp,jpg}', {
  eager: true,
  import: 'default',
});

function buildKeyMap(modules) {
  const map = {};
  for (const [path, url] of Object.entries(modules)) {
    const file = path.split('/').pop() || '';
    const stem = file.replace(/\.[^.]+$/, '');
    if (stem) map[stem] = url;
  }
  return map;
}

const MASCOT_MAP = buildKeyMap(mascotModules);
const ICON_MAP = buildKeyMap(iconModules);
const ART_MAP = buildKeyMap(artModules);

export function getMascotAsset2yo(mood) {
  return MASCOT_MAP[mood] || MASCOT_MAP.idle || null;
}

export function getIconAsset2yo(name) {
  return ICON_MAP[name] || null;
}

export function getArtAsset2yo(kind) {
  return ART_MAP[kind] || null;
}
