import React from 'react';
import Svg, { Circle, Line, Path } from 'react-native-svg';

// English: Supported lightweight vector icon variants for the floating tab bar
// Español: Variantes vectoriales ligeras soportadas para la barra flotante de pestañas
export type PokeballTabIconVariant = 'home' | 'pokedex';

// English: Default vector icon dimension and stroke constants matching 22px tab iconography
// Español: Dimensión vectorial por defecto y constantes de trazo alineadas a iconos de 22px
const DEFAULT_ICON_SIZE = 22;
const VIEWBOX_SIZE = 24;
const STROKE_WIDTH = 1.9;
const OUTER_RADIUS = 9.5;
const CENTER_COORD = 12;
const INNER_RADIUS = 2.8;
const CORE_DOT_RADIUS = 1.3;

// English: Strictly typed props for the lightweight PokeballTabIcon vector glyph
// Español: Props estrictamente tipadas para el glifo vectorial ligero PokeballTabIcon
export interface PokeballTabIconProps {
  variant: PokeballTabIconVariant;
  focused: boolean;
  color: string;
  size?: number;
}

// English: Lightweight Pokéball micro-SVG differentiating filled Home active state and outline Pokédex
// Español: Micro-SVG ligero de Pokéball diferenciando el estado activo relleno de Home y el contorno de Pokédex
const PokeballTabIconComponent: React.FC<PokeballTabIconProps> = ({
  variant,
  focused,
  color,
  size = DEFAULT_ICON_SIZE,
}) => {
  const showFilledUpperDome = variant === 'home' && focused;
  const showFilledCenterDot = variant === 'pokedex' && focused;

  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
      fill="none"
    >
      {showFilledUpperDome ? (
        <Path
          d="M2.5 12 A9.5 9.5 0 0 1 21.5 12 H14.8 A2.8 2.8 0 0 0 9.2 12 Z"
          fill={color}
        />
      ) : null}

      <Circle
        cx={CENTER_COORD}
        cy={CENTER_COORD}
        r={OUTER_RADIUS}
        stroke={color}
        strokeWidth={STROKE_WIDTH}
      />

      <Line
        x1={CENTER_COORD - OUTER_RADIUS}
        y1={CENTER_COORD}
        x2={CENTER_COORD - INNER_RADIUS}
        y2={CENTER_COORD}
        stroke={color}
        strokeWidth={STROKE_WIDTH}
      />
      <Line
        x1={CENTER_COORD + INNER_RADIUS}
        y1={CENTER_COORD}
        x2={CENTER_COORD + OUTER_RADIUS}
        y2={CENTER_COORD}
        stroke={color}
        strokeWidth={STROKE_WIDTH}
      />

      <Circle
        cx={CENTER_COORD}
        cy={CENTER_COORD}
        r={INNER_RADIUS}
        stroke={color}
        strokeWidth={STROKE_WIDTH}
      />

      {showFilledCenterDot ? (
        <Circle cx={CENTER_COORD} cy={CENTER_COORD} r={CORE_DOT_RADIUS} fill={color} />
      ) : null}
    </Svg>
  );
};

// English: Memoized export keeping tab bar icon renders lightweight on tab switches
// Español: Exportación memoizada que mantiene ligero el renderizado de iconos al cambiar de pestaña
export const PokeballTabIcon = React.memo(PokeballTabIconComponent);
