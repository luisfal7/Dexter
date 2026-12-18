import type { TFunction } from 'i18next';
import type { PokemonSpriteItem } from '../types';

// English: Typographic separator joining localized category, era, and variant segments
// Español: Separador tipográfico que une los segmentos localizados de categoría, era y variante
const LABEL_SEGMENT_SEPARATOR = ' · ';

// English: Builds a concise localized caption for any curated Pokémon sprite gallery item
// Español: Construye una etiqueta localizada concisa para cualquier elemento curado de la galería de sprites Pokémon
export const formatSpriteLabel = (
  sprite: PokemonSpriteItem,
  t: TFunction
): string => {
  const segments: string[] = [];

  if (sprite.category === 'classic') {
    if (sprite.generationNumber !== undefined) {
      const generationName = t(
        `pokedex.generations.${sprite.generationNumber}.name`,
        { defaultValue: '' }
      ).trim();

      if (generationName.length > 0) {
        segments.push(generationName);
      }
    }

    if (sprite.gameTag && sprite.gameTag.trim().length > 0) {
      segments.push(sprite.gameTag.trim());
    }

    if (sprite.variant !== 'front') {
      segments.push(t(`quickPreview.sprites.variants.${sprite.variant}`));
    }

    if (segments.length === 0) {
      return t('quickPreview.classicSpriteLabel');
    }

    return segments.join(LABEL_SEGMENT_SEPARATOR);
  }

  segments.push(t(`quickPreview.sprites.categories.${sprite.category}`));

  if (sprite.gameTag && sprite.gameTag.trim().length > 0) {
    segments.push(sprite.gameTag.trim());
  }

  // English: Omit redundant Front suffix for categories where front-facing framing is implicit
  // Español: Omite el sufijo redundante Front en categorías donde la vista frontal es implícita
  const shouldIncludeVariant =
    sprite.variant !== 'front' || sprite.category === 'default';

  if (shouldIncludeVariant) {
    segments.push(t(`quickPreview.sprites.variants.${sprite.variant}`));
  }

  return segments.join(LABEL_SEGMENT_SEPARATOR);
};
