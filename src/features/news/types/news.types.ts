// English: Canonical union of the 8 curated Pokémon news topics
// Español: Unión canónica de los 8 temas curados de noticias Pokémon
export type NewsTopicId =
    | 'general'
    | 'tcg'
    | 'games'
    | 'anime'
    | 'magazines'
    | 'deals'
    | 'competitive'
    | 'other';

// English: Filter selection union combining the "all" overview with the 8 canonical news topics
// Español: Unión de selección de filtro combinando la vista "all" con los 8 temas canónicos de noticias
export type NewsTopicFilter = 'all' | NewsTopicId;

// English: Read-only map storing exact article counts for "all" and each of the 8 canonical topics
// Español: Mapa de solo lectura que almacena el conteo exacto de artículos para "all" y los 8 temas canónicos
export type NewsTopicCounts = Readonly<Record<NewsTopicFilter, number>>;

// English: Curated chip order for the 8 specific topics placing high-intent categories first
// Español: Orden curado de chips para los 8 temas específicos colocando primero las categorías de mayor interés
export const ORDERED_NEWS_TOPICS: readonly NewsTopicId[] = [
    'games',
    'tcg',
    'competitive',
    'anime',
    'deals',
    'magazines',
    'general',
    'other',
] as const;

// English: Curated chip order for all filter options placing "all" first followed by the 8 topics
// Español: Orden curado de chips para todas las opciones de filtro colocando "all" primero seguido de los 8 temas
export const ORDERED_NEWS_TOPIC_FILTERS: readonly NewsTopicFilter[] = [
    'all',
    ...ORDERED_NEWS_TOPICS,
] as const;

// English: Flat camelCase domain model representing a single classified Pokémon news article
// Español: Modelo de dominio plano en camelCase que representa un artículo individual clasificado de noticias Pokémon
export interface NewsArticle {
    id: string;
    title: string;
    publishedAt: string;
    url: string;
    thumbnailUrl: string;
    readonly primaryTopic: NewsTopicId;
    readonly topics: readonly NewsTopicId[];
}

// English: Device locale parameters accepted by the localized news service
// Español: Parámetros de locale del dispositivo aceptados por el servicio localizado de noticias
export interface NewsLocaleParams {
    readonly languageCode: string;
    readonly regionCode: string | null;
    readonly languageTag: string;
}

// English: Normalized Google News RSS locale parameters resolved from device locale inputs
// Español: Parámetros normalizados de locale para Google News RSS resueltos desde el locale del dispositivo
export interface ResolvedNewsLocale {
    readonly languageCode: string;
    readonly regionCode: string;
    readonly hl: string;
    readonly gl: string;
    readonly ceid: string;
    readonly isDefaultEnglish: boolean;
}
