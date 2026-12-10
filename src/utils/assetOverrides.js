/**
 * 5歳児アプリ用・外部デザイン画像オーバーライド仕組み
 * - `src/assets/mascot/`・`src/assets/icons/`・`src/assets/art/` に
 *   同名ファイル（.png / .svg / .webp / .jpg）を置くだけで自動差し替えされます。
 * - 未配置のキーは既存のオリジナルSVGへ自動フォールバックします。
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

export function getMascotAsset(mood) {
  return MASCOT_MAP[mood] || MASCOT_MAP.idle || null;
}

export function getIconAsset(name) {
  return ICON_MAP[name] || null;
}

export function getArtAsset(name) {
  return ART_MAP[name] || null;
}
