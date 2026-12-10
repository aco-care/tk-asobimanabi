import React from 'react';
import mapData from '../data/world-map-paths.json';
import worldData from '../data/world-cards.json';

const CONTINENT_META = Object.fromEntries(
  worldData.continents.map((c) => [c.id, c])
);

const CONTINENT_ORDER = [
  'europe',
  'africa',
  'asia',
  'oceania',
  'north_america',
  'south_america',
  'antarctica',
];

/**
 * Natural Earth 110m 準拠・日本中心のリアル世界地図SVG（viewBox 0 0 1000 500）
 * - 正確な6大陸＋南極＋日本列島（北海道・本州・四国・九州）
 * - 大陸タップで地域フィルタ／回答が可能
 * - 国・動物の正確な緯度経度ピン（mapPin）とパルス強調ラベルに対応
 */
export default function WorldMapSVG({
  activeContinent = 'all',
  onSelectContinent,
  showAntarctica = false,
  pins = [],
  activePinId = null,
  stamps = [],
  onPinClick,
  showPins = true,
  showLabels = true,
  compact = false,
  className = '',
}) {
  const stampSet = new Set(stamps);
  const activePin = pins.find((p) => p.id === activePinId) || null;

  return (
    <svg
      viewBox="0 0 1000 500"
      className={`world-map-svg real-map ${compact ? 'compact' : ''} ${className}`}
      role="img"
      aria-label="せかいちず"
    >
      <defs>
        <linearGradient id="wmOceanGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D6F1FF" />
          <stop offset="55%" stopColor="#BFE8FF" />
          <stop offset="100%" stopColor="#D4F2FF" />
        </linearGradient>
        <filter id="wmPinShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#1E293B" floodOpacity="0.28" />
        </filter>
      </defs>

      {/* 海背景 */}
      <rect x="0" y="0" width="1000" height="500" rx="22" fill="url(#wmOceanGrad)" />

      {/* 経緯線と赤道 */}
      <g stroke="#FFFFFF" strokeOpacity="0.48" strokeWidth="1.2" fill="none">
        <line x1="20" y1="130" x2="980" y2="130" strokeDasharray="5 5" />
        <line x1="20" y1="252" x2="980" y2="252" strokeOpacity="0.72" strokeWidth="1.5" strokeDasharray="8 6" />
        <line x1="20" y1="374" x2="980" y2="374" strokeDasharray="5 5" />
        <line x1="250" y1="18" x2="250" y2="482" strokeDasharray="5 5" />
        <line x1="500" y1="18" x2="500" y2="482" strokeDasharray="5 5" />
        <line x1="750" y1="18" x2="750" y2="482" strokeDasharray="5 5" />
      </g>

      {/* 6大陸＋南極（正確なNatural Earth海岸線パス） */}
      {CONTINENT_ORDER.map((cid) => {
        const meta = CONTINENT_META[cid];
        const paths = mapData.continents[cid] || [];
        if (!meta || !paths.length) return null;

        const isAnt = cid === 'antarctica';
        const selectable = Boolean(onSelectContinent) && (!isAnt || showAntarctica);
        const isSelected = activeContinent === cid;
        const isDimmed =
          activeContinent !== 'all' &&
          activeContinent !== cid &&
          (!isAnt || showAntarctica);

        const fill =
          isAnt && !showAntarctica
            ? '#E2EFF8'
            : isSelected
              ? meta.color
              : meta.color;
        const fillOpacity =
          isAnt && !showAntarctica
            ? 0.72
            : isSelected
              ? 0.96
              : isDimmed
                ? 0.34
                : 0.78;

        return (
          <g
            key={cid}
            className={`wm-continent ${selectable ? 'clickable' : ''} ${isSelected ? 'selected' : ''}`}
            onClick={selectable ? () => onSelectContinent(cid) : undefined}
            style={{ cursor: selectable ? 'pointer' : 'default' }}
          >
            {paths.map((d, i) => (
              <path
                key={i}
                d={d}
                fill={fill}
                fillOpacity={fillOpacity}
                stroke={isSelected ? '#1E293B' : '#FFFFFF'}
                strokeWidth={isSelected ? 1.8 : 1.0}
                strokeLinejoin="round"
              />
            ))}
          </g>
        );
      })}

      {/* 日本列島の強調ハイライト（5歳児が「にほん」をすぐ見つけられるように） */}
      <g pointerEvents="none">
        {(mapData.japan || []).map((d, i) => (
          <path
            key={i}
            d={d}
            fill="#FF5A5F"
            fillOpacity={activeContinent === 'all' || activeContinent === 'asia' ? 0.92 : 0.4}
            stroke="#FFFFFF"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        ))}
      </g>

      {/* 大陸ラベル（白フチ付きで視認性抜群） */}
      {showLabels &&
        CONTINENT_ORDER.map((cid) => {
          if (cid === 'antarctica' && !showAntarctica) return null;
          const meta = CONTINENT_META[cid];
          const pos = mapData.labels[cid];
          if (!meta || !pos) return null;
          const isSelected = activeContinent === cid;
          const isDimmed = activeContinent !== 'all' && !isSelected;
          return (
            <text
              key={`lbl-${cid}`}
              x={pos[0]}
              y={pos[1]}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={compact ? 17 : 18}
              fontWeight="900"
              fill={isSelected ? '#0F172A' : '#1E293B'}
              fillOpacity={isDimmed ? 0.45 : 0.95}
              stroke="#FFFFFF"
              strokeWidth="5"
              strokeLinejoin="round"
              style={{ paintOrder: 'stroke', pointerEvents: 'none' }}
            >
              {meta.name}
            </text>
          );
        })}

      {/* 国・動物の緯度経度ピン */}
      {showPins &&
        pins.map((item) => {
          if (!item.mapPin) return null;
          const isActive = item.id === activePinId;
          const isGot = stampSet.has(item.id);
          const meta = CONTINENT_META[item.continent];
          if (isActive) return null; // アクティブピンは最前面で別描画
          return (
            <g
              key={`pin-${item.id}`}
              transform={`translate(${item.mapPin.x}, ${item.mapPin.y})`}
              onClick={
                onPinClick
                  ? (e) => {
                      e.stopPropagation();
                      onPinClick(item);
                    }
                  : undefined
              }
              style={{ cursor: onPinClick ? 'pointer' : 'default' }}
            >
              <circle r="14" fill="transparent" />
              <circle
                r={compact ? 6.5 : 6}
                fill={isGot ? '#FACC15' : '#FFFFFF'}
                stroke={meta?.color || '#0284C7'}
                strokeWidth="2.8"
                filter="url(#wmPinShadow)"
              />
            </g>
          );
        })}

      {/* 選択中／正解ピンのパルス強調＆国名・動物名ラベル */}
      {showPins && activePin && activePin.mapPin && (() => {
        const pinLabel = activePin.name || activePin.country || '';
        const boxW = Math.max(92, pinLabel.length * 20 + 36);
        return (
          <g
            transform={`translate(${activePin.mapPin.x}, ${activePin.mapPin.y})`}
            pointerEvents="none"
          >
            <circle r="19" fill="#FF5A5F" fillOpacity="0.26" className="wm-pin-pulse" />
            <circle
              r="9.5"
              fill="#FF5A5F"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              filter="url(#wmPinShadow)"
            />
            <g transform={`translate(0, ${activePin.mapPin.y < 70 ? 28 : -24})`}>
              <rect
                x={-boxW / 2}
                y="-15"
                width={boxW}
                height="30"
                rx="15"
                fill="#FFFFFF"
                stroke="#FF5A5F"
                strokeWidth="2.5"
                filter="url(#wmPinShadow)"
              />
              <text
                x="0"
                y="1"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="16"
                fontWeight="900"
                fill="#1E293B"
              >
                {pinLabel}
              </text>
            </g>
          </g>
        );
      })()}

      {/* 方位マーク（右下・コンパクト時は非表示） */}
      {!compact && (
        <g transform="translate(954, 456)" opacity="0.72" pointerEvents="none">
          <circle r="22" fill="#FFFFFF" fillOpacity="0.82" stroke="#94A3B8" strokeWidth="1.5" />
          <polygon points="0,-16 4.5,0 -4.5,0" fill="#EF4444" />
          <polygon points="0,16 4.5,0 -4.5,0" fill="#94A3B8" />
          <text x="0" y="-25" textAnchor="middle" fontSize="11" fontWeight="900" fill="#334155">
            きた
          </text>
        </g>
      )}
    </svg>
  );
}
