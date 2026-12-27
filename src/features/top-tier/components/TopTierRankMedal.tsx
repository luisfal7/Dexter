import React from 'react';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { useTheme } from '@/shared/theme';

// English: Supported podium ranks rendered with custom vector medals in descending order
// Español: Posiciones de podio soportadas con medallas vectoriales personalizadas en orden descendente
export type TopTierPodiumRank = 1 | 2 | 3;

// English: Vector geometry constants for the 34x34 podium medals
// Español: Constantes de geometría vectorial para las medallas de podio de 34x34
const MEDAL_SIZE = 34;
const VIEWBOX_SIZE = 34;
const MEDAL_CENTER_X = 17;
const GOLD_CENTER_Y = 20;
const STANDARD_CENTER_Y = 17;
const GOLD_RADIUS = 12;
const STANDARD_RADIUS = 13.5;
const INNER_RING_OFFSET = 2.6;
const RIM_STROKE_WIDTH = 2;
const INNER_STROKE_WIDTH = 1;
const MEDAL_FONT_SIZE = 13;

// English: Strictly typed props for the lightweight TopTierRankMedal vector badge
// Español: Props estrictamente tipadas para la insignia vectorial ligera TopTierRankMedal
export interface TopTierRankMedalProps {
  rank: TopTierPodiumRank;
}

// English: Lightweight SVG podium medals (#1 crowned Gold, #2 Silver, #3 Bronze) using theme tokens
// Español: Medallas SVG ligeras de podio (#1 Oro con corona, #2 Plata, #3 Bronce) usando tokens del tema
const TopTierRankMedalComponent: React.FC<TopTierRankMedalProps> = ({ rank }) => {
  const { colors } = useTheme();
  const medals = colors.topTierMedals;

  const fillColor =
    rank === 1 ? medals.gold : rank === 2 ? medals.silver : medals.bronze;
  const rimColor =
    rank === 1 ? medals.goldRim : rank === 2 ? medals.silverRim : medals.bronzeRim;
  const centerY = rank === 1 ? GOLD_CENTER_Y : STANDARD_CENTER_Y;
  const radius = rank === 1 ? GOLD_RADIUS : STANDARD_RADIUS;
  const textY = centerY + 4.5;

  return (
    <Svg
      width={MEDAL_SIZE}
      height={MEDAL_SIZE}
      viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
      fill="none"
    >
      {rank === 1 ? (
        <Path
          d="M10.5 8.5L12.5 3.5L17 6.5L21.5 3.5L23.5 8.5Z"
          fill={fillColor}
          stroke={rimColor}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
      ) : null}

      <Circle
        cx={MEDAL_CENTER_X}
        cy={centerY}
        r={radius}
        fill={fillColor}
        stroke={rimColor}
        strokeWidth={RIM_STROKE_WIDTH}
      />

      <Circle
        cx={MEDAL_CENTER_X}
        cy={centerY}
        r={radius - INNER_RING_OFFSET}
        stroke={rimColor}
        strokeWidth={INNER_STROKE_WIDTH}
        strokeOpacity={0.5}
      />

      <SvgText
        x={MEDAL_CENTER_X}
        y={textY}
        textAnchor="middle"
        fontSize={MEDAL_FONT_SIZE}
        fontWeight="700"
        fill={medals.medalText}
      >
        {String(rank)}
      </SvgText>
    </Svg>
  );
};

// English: Memoized export preventing unnecessary SVG redraws while scrolling Top Tier
// Español: Exportación memoizada que evita redibujados SVG innecesarios al hacer scroll en Top Tier
export const TopTierRankMedal = React.memo(TopTierRankMedalComponent);
