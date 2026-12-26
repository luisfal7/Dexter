import type { PokemonCardPalette, PokemonColorPair } from '../types/pokedex.types';

// English: Candidate text colors evaluated independently for top (#ID) and bottom (Name) WCAG AA contrast
// Español: Colores de texto candidatos evaluados independientemente para contraste WCAG AA arriba (#ID) y abajo (Nombre)
const LIGHT_TEXT_COLOR = '#FFFFFF';
const DARK_TEXT_COLOR = '#232830';

// English: WCAG 2.1 AA minimum contrast ratio (4.5:1) and slight safety target preventing hex rounding dips
// Español: Ratio mínimo de contraste WCAG 2.1 AA (4.5:1) y margen de seguridad contra redondeo hexadecimal
const WCAG_AA_MIN_CONTRAST = 4.5;
const WCAG_SAFE_TARGET_CONTRAST = 4.55;

// English: sRGB linearization constants defined by the WCAG 2.1 relative luminance specification
// Español: Constantes de linealización sRGB definidas por la especificación WCAG 2.1 de luminancia relativa
const SRGB_LINEAR_THRESHOLD = 0.03928;
const SRGB_LINEAR_DIVISOR = 12.92;
const SRGB_OFFSET = 0.055;
const SRGB_SCALE = 1.055;
const SRGB_EXPONENT = 2.4;
const LUMINANCE_RED_WEIGHT = 0.2126;
const LUMINANCE_GREEN_WEIGHT = 0.7152;
const LUMINANCE_BLUE_WEIGHT = 0.0722;
const CONTRAST_OFFSET = 0.05;
const MAX_CHANNEL_VALUE = 255;

// English: Monochromatic guard threshold and mixing targets ensuring a visible top-to-bottom gradient
// Español: Umbral de guardia monocromática y objetivos de mezcla asegurando un gradiente vertical perceptible
const MONOCHROMATIC_DELTA_L_THRESHOLD = 0.1;
const MONO_TOP_TARGET = '#1A1D24';
const MONO_TOP_MIX_RATIO = 0.12;
const MONO_BOTTOM_LIGHT_TARGET = '#FFFFFF';
const MONO_BOTTOM_LIGHT_MIX_RATIO = 0.34;
const MONO_BOTTOM_DARK_TARGET = '#CBD2DC';
const MONO_BOTTOM_DARK_MIX_RATIO = 0.22;

// English: Dark Mode attenuation targets and minimum vertical luminance delta preserving species identity
// Español: Objetivos de atenuación en Modo Oscuro y delta mínimo de luminancia preservando identidad cromática
const DARK_MODE_TOP_TARGET = '#16191D';
const DARK_MODE_TOP_MIX_RATIO = 0.42;
const DARK_MODE_BOTTOM_TARGET = '#1E232B';
const DARK_MODE_BOTTOM_MIX_RATIO = 0.24;
const DARK_MODE_DEEP_TARGET = '#121417';
const DARK_MODE_MIN_DELTA_L = 0.05;

// English: Bounded refinement step constants for subtle hue-preserving contrast and delta-L adjustments
// Español: Constantes acotadas de refinamiento para ajustes sutiles de contraste y delta-L sin perder el matiz
const CONTRAST_NUDGE_STEP_RATIO = 0.08;
const DARK_DELTA_TOP_STEP_RATIO = 0.2;
const DARK_DELTA_BOTTOM_STEP_RATIO = 0.12;
const MAX_REFINEMENT_STEPS = 16;

// English: Neutral fallback hex color used only when a malformed hex string is supplied
// Español: Color hexadecimal neutro de respaldo usado solo cuando se recibe una cadena hexadecimal malformada
const FALLBACK_NEUTRAL_HEX = '#6B7280';

// English: Internal RGB channel tuple representation
// Español: Representación interna de tupla de canales RGB
interface RgbColor {
    readonly r: number;
    readonly g: number;
    readonly b: number;
}

// English: Parses a #RRGGBB or #RGB hexadecimal color string into clamped integer RGB channels
// Español: Parsea una cadena hexadecimal #RRGGBB o #RGB en canales RGB enteros acotados
const parseHexToRgb = (hex: string): RgbColor => {
    const cleaned = hex.trim().replace(/^#/, '');

    if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
        return {
            r: Number.parseInt(cleaned.slice(0, 2), 16),
            g: Number.parseInt(cleaned.slice(2, 4), 16),
            b: Number.parseInt(cleaned.slice(4, 6), 16),
        };
    }

    if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
        const rHex = cleaned.charAt(0);
        const gHex = cleaned.charAt(1);
        const bHex = cleaned.charAt(2);
        return {
            r: Number.parseInt(rHex + rHex, 16),
            g: Number.parseInt(gHex + gHex, 16),
            b: Number.parseInt(bHex + bHex, 16),
        };
    }

    return parseHexToRgb(FALLBACK_NEUTRAL_HEX);
};

// English: Formats an RGB tuple into a canonical uppercase #RRGGBB hexadecimal string
// Español: Formatea una tupla RGB en una cadena hexadecimal canónica #RRGGBB en mayúsculas
const formatRgbToHex = (rgb: RgbColor): string => {
    const toByteHex = (value: number): string => {
        const clamped = Math.max(0, Math.min(MAX_CHANNEL_VALUE, Math.round(value)));
        return clamped.toString(16).padStart(2, '0').toUpperCase();
    };
    return `#${toByteHex(rgb.r)}${toByteHex(rgb.g)}${toByteHex(rgb.b)}`;
};

// English: Normalizes any hex input into canonical uppercase #RRGGBB format
// Español: Normaliza cualquier entrada hexadecimal a formato canónico #RRGGBB en mayúsculas
const normalizeHex = (hex: string): string => formatRgbToHex(parseHexToRgb(hex));

// English: Linearly blends hexA toward hexB by ratio in [0..1]
// Español: Mezcla linealmente hexA hacia hexB según una proporción en [0..1]
const mixHexColors = (hexA: string, hexB: string, ratio: number): string => {
    const safeRatio = Math.max(0, Math.min(1, ratio));
    const a = parseHexToRgb(hexA);
    const b = parseHexToRgb(hexB);

    return formatRgbToHex({
        r: a.r + (b.r - a.r) * safeRatio,
        g: a.g + (b.g - a.g) * safeRatio,
        b: a.b + (b.b - a.b) * safeRatio,
    });
};

// English: Linearizes a single 0..255 sRGB channel per WCAG 2.1 specification
// Español: Linealiza un canal sRGB individual 0..255 según la especificación WCAG 2.1
const linearizeSrgbChannel = (channel: number): number => {
    const normalized = channel / MAX_CHANNEL_VALUE;
    if (normalized <= SRGB_LINEAR_THRESHOLD) {
        return normalized / SRGB_LINEAR_DIVISOR;
    }
    return Math.pow((normalized + SRGB_OFFSET) / SRGB_SCALE, SRGB_EXPONENT);
};

// English: Computes the WCAG 2.1 relative luminance L in [0..1] for a hexadecimal color
// Español: Calcula la luminancia relativa WCAG 2.1 L en [0..1] para un color hexadecimal
export const getRelativeLuminance = (hex: string): number => {
    const { r, g, b } = parseHexToRgb(hex);
    return (
        LUMINANCE_RED_WEIGHT * linearizeSrgbChannel(r) +
        LUMINANCE_GREEN_WEIGHT * linearizeSrgbChannel(g) +
        LUMINANCE_BLUE_WEIGHT * linearizeSrgbChannel(b)
    );
};

// English: Computes the WCAG 2.1 contrast ratio in [1..21] between two hexadecimal colors
// Español: Calcula el ratio de contraste WCAG 2.1 en [1..21] entre dos colores hexadecimales
export const getContrastRatio = (hexA: string, hexB: string): number => {
    const lumA = getRelativeLuminance(hexA);
    const lumB = getRelativeLuminance(hexB);
    const lighter = Math.max(lumA, lumB);
    const darker = Math.min(lumA, lumB);
    return (lighter + CONTRAST_OFFSET) / (darker + CONTRAST_OFFSET);
};

// English: Orders a color pair so the darker color is always placed on top (L(top) <= L(bottom))
// Español: Ordena un par de colores para que el más oscuro quede siempre arriba (L(top) <= L(bottom))
const orderDarkerToLighter = (
    firstHex: string,
    secondHex: string
): readonly [string, string] => {
    const firstLum = getRelativeLuminance(firstHex);
    const secondLum = getRelativeLuminance(secondHex);
    return firstLum <= secondLum ? [firstHex, secondHex] : [secondHex, firstHex];
};

// English: Picks the highest-contrast text color (#FFFFFF vs #232830) for a given background color
// Español: Elige el color de texto con mayor contraste (#FFFFFF vs #232830) para un fondo determinado
const pickAccessibleTextColor = (backgroundHex: string): string => {
    const lightContrast = getContrastRatio(LIGHT_TEXT_COLOR, backgroundHex);
    const darkContrast = getContrastRatio(DARK_TEXT_COLOR, backgroundHex);
    return lightContrast >= darkContrast ? LIGHT_TEXT_COLOR : DARK_TEXT_COLOR;
};

// English: Computes the maximum achievable contrast ratio against either #FFFFFF or #232830
// Español: Calcula el contraste máximo alcanzable contra #FFFFFF o #232830
const getBestTextContrast = (backgroundHex: string): number => {
    return Math.max(
        getContrastRatio(LIGHT_TEXT_COLOR, backgroundHex),
        getContrastRatio(DARK_TEXT_COLOR, backgroundHex)
    );
};

// English: Gently nudges a mid-tone color trapped in the narrow #FFFFFF/#232830 dead zone until >= 4.5:1 is met
// Español: Ajusta suavemente un tono medio atrapado en la zona muerta de #FFFFFF/#232830 hasta garantizar >= 4.5:1
const ensureWcagAaBackground = (
    backgroundHex: string,
    targetHex: string,
    requiredTextColor: string
): string => {
    if (getBestTextContrast(backgroundHex) >= WCAG_AA_MIN_CONTRAST) {
        return backgroundHex;
    }

    let current = backgroundHex;
    for (let step = 0; step < MAX_REFINEMENT_STEPS; step += 1) {
        current = mixHexColors(current, targetHex, CONTRAST_NUDGE_STEP_RATIO);
        if (getContrastRatio(requiredTextColor, current) >= WCAG_SAFE_TARGET_CONTRAST) {
            return current;
        }
    }

    return current;
};

// English: Resolves a WCAG AA verified dual-gradient card palette (darker top -> lighter bottom) for Light or Dark mode
// Español: Resuelve una paleta de gradiente dual verificada WCAG AA (oscuro arriba -> claro abajo) para Claro u Oscuro
export const resolvePokemonCardPalette = (
    colorsPair: PokemonColorPair,
    isDark: boolean
): PokemonCardPalette => {
    const rawFirst = normalizeHex(colorsPair[0]);
    const rawSecond = normalizeHex(colorsPair[1]);

    // English: Step 1 — Guarantee darker color on top and lighter color on bottom
    // Español: Paso 1 — Garantizar color más oscuro arriba y color más claro abajo
    let [topColor, bottomColor] = orderDarkerToLighter(rawFirst, rawSecond);

    // English: Step 2 — Monochromatic guard widening subtle gradients when ΔL < 0.10
    // Español: Paso 2 — Guardia monocromática que amplía gradientes planos cuando ΔL < 0.10
    if (
        getRelativeLuminance(bottomColor) - getRelativeLuminance(topColor) <
        MONOCHROMATIC_DELTA_L_THRESHOLD
    ) {
        topColor = mixHexColors(topColor, MONO_TOP_TARGET, MONO_TOP_MIX_RATIO);
        bottomColor = mixHexColors(
            bottomColor,
            isDark ? MONO_BOTTOM_DARK_TARGET : MONO_BOTTOM_LIGHT_TARGET,
            isDark ? MONO_BOTTOM_DARK_MIX_RATIO : MONO_BOTTOM_LIGHT_MIX_RATIO
        );
        [topColor, bottomColor] = orderDarkerToLighter(topColor, bottomColor);
    }

    // English: Step 3 — Dark Mode attenuation preserving species hue, direction, and minimum ΔL >= 0.05
    // Español: Paso 3 — Atenuación en Modo Oscuro preservando matiz, dirección y ΔL mínimo >= 0.05
    if (isDark) {
        topColor = mixHexColors(
            topColor,
            DARK_MODE_TOP_TARGET,
            DARK_MODE_TOP_MIX_RATIO
        );
        bottomColor = mixHexColors(
            bottomColor,
            DARK_MODE_BOTTOM_TARGET,
            DARK_MODE_BOTTOM_MIX_RATIO
        );
        [topColor, bottomColor] = orderDarkerToLighter(topColor, bottomColor);

        for (let step = 0; step < MAX_REFINEMENT_STEPS; step += 1) {
            const deltaL =
                getRelativeLuminance(bottomColor) - getRelativeLuminance(topColor);
            if (deltaL >= DARK_MODE_MIN_DELTA_L) {
                break;
            }
            topColor = mixHexColors(
                topColor,
                DARK_MODE_DEEP_TARGET,
                DARK_DELTA_TOP_STEP_RATIO
            );
            bottomColor = mixHexColors(
                bottomColor,
                MONO_BOTTOM_DARK_TARGET,
                DARK_DELTA_BOTTOM_STEP_RATIO
            );
            [topColor, bottomColor] = orderDarkerToLighter(topColor, bottomColor);
        }
    }

    // English: Step 4 — Guarantee >= 4.5:1 WCAG AA contrast at both ends while keeping L(top) <= L(bottom)
    // Español: Paso 4 — Garantizar contraste WCAG AA >= 4.5:1 en ambos extremos conservando L(top) <= L(bottom)
    if (getBestTextContrast(topColor) < WCAG_AA_MIN_CONTRAST) {
        topColor = ensureWcagAaBackground(
            topColor,
            DARK_MODE_TOP_TARGET,
            LIGHT_TEXT_COLOR
        );
    }

    if (getBestTextContrast(bottomColor) < WCAG_AA_MIN_CONTRAST) {
        if (isDark) {
            const darkenedBottom = ensureWcagAaBackground(
                bottomColor,
                DARK_MODE_BOTTOM_TARGET,
                LIGHT_TEXT_COLOR
            );
            const darkenedDelta =
                getRelativeLuminance(darkenedBottom) -
                getRelativeLuminance(topColor);

            bottomColor =
                darkenedDelta >= DARK_MODE_MIN_DELTA_L
                    ? darkenedBottom
                    : ensureWcagAaBackground(
                          bottomColor,
                          MONO_BOTTOM_LIGHT_TARGET,
                          DARK_TEXT_COLOR
                      );
        } else {
            bottomColor = ensureWcagAaBackground(
                bottomColor,
                MONO_BOTTOM_LIGHT_TARGET,
                DARK_TEXT_COLOR
            );
        }
    }

    [topColor, bottomColor] = orderDarkerToLighter(topColor, bottomColor);

    const idTextColor = pickAccessibleTextColor(topColor);
    const nameTextColor = pickAccessibleTextColor(bottomColor);

    return {
        topColor,
        bottomColor,
        idTextColor,
        nameTextColor,
    };
};
