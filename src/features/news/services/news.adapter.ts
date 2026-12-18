import { getItemSpriteUrl } from '@/shared/api';
import type { RssFeedDto, RssFeedItemDto } from '../types/news.dto';
import type { NewsArticle } from '../types/news.types';

// English: Default fallback values used when an RSS entry omits optional metadata
// Español: Valores predeterminados de respaldo usados cuando una entrada RSS omite metadatos opcionales
const DEFAULT_ARTICLE_TITLE = 'Pokémon News';
const DEFAULT_ARTICLE_URL = 'https://www.pokemon.com/us';
const SPANISH_POKEMON_URL = 'https://www.pokemon.com/es';
const PORTUGUESE_POKEMON_URL = 'https://www.pokemon.com/br';
const POKEMON_GO_URL = 'https://pokemongolive.com';
const DEFAULT_NEWS_THUMBNAIL_ITEM = 'poke-ball';
const SPANISH_LANGUAGE_CODE = 'es';
const PORTUGUESE_LANGUAGE_CODE = 'pt';

// English: Time offsets in milliseconds used to generate realistic fallback publication dates
// Español: Desplazamientos de tiempo en milisegundos usados para generar fechas realistas de respaldo
const MILLISECONDS_PER_DAY = 86_400_000;
const TWO_DAYS_MS = MILLISECONDS_PER_DAY * 2;

// English: Internal blueprint describing a single offline fallback article entry
// Español: Estructura interna que describe una entrada individual de artículo de respaldo offline
interface FallbackArticleTemplate {
    readonly id: string;
    readonly title: string;
    readonly url: string;
    readonly ageOffsetMs: number;
}

// English: Localized offline fallback article templates for default English copy
// Español: Plantillas localizadas de artículos de respaldo offline para inglés por defecto
const ENGLISH_FALLBACK_TEMPLATES: readonly FallbackArticleTemplate[] = [
    {
        id: 'fallback-news-1',
        title: 'Pokémon Legends: Z-A Official Updates',
        url: DEFAULT_ARTICLE_URL,
        ageOffsetMs: 0,
    },
    {
        id: 'fallback-news-2',
        title: 'New Mystery Gift Code Available for Scarlet & Violet',
        url: DEFAULT_ARTICLE_URL,
        ageOffsetMs: MILLISECONDS_PER_DAY,
    },
    {
        id: 'fallback-news-3',
        title: 'Pokémon GO Community Day Highlights',
        url: POKEMON_GO_URL,
        ageOffsetMs: TWO_DAYS_MS,
    },
];

// English: Spanish offline fallback article templates returned when the active language is Spanish
// Español: Plantillas en español de artículos de respaldo offline devueltas cuando el idioma activo es español
const SPANISH_FALLBACK_TEMPLATES: readonly FallbackArticleTemplate[] = [
    {
        id: 'fallback-news-1',
        title: 'Novedades oficiales de Leyendas Pokémon: Z-A',
        url: SPANISH_POKEMON_URL,
        ageOffsetMs: 0,
    },
    {
        id: 'fallback-news-2',
        title: 'Nuevo código de Regalo Misterioso disponible para Escarlata y Púrpura',
        url: SPANISH_POKEMON_URL,
        ageOffsetMs: MILLISECONDS_PER_DAY,
    },
    {
        id: 'fallback-news-3',
        title: 'Resumen del Día de la Comunidad de Pokémon GO',
        url: POKEMON_GO_URL,
        ageOffsetMs: TWO_DAYS_MS,
    },
];

// English: Portuguese offline fallback article templates returned when the active language is Portuguese
// Español: Plantillas en portugués de artículos de respaldo offline devueltas cuando el idioma activo es portugués
const PORTUGUESE_FALLBACK_TEMPLATES: readonly FallbackArticleTemplate[] = [
    {
        id: 'fallback-news-1',
        title: 'Novidades oficiais de Pokémon Legends: Z-A',
        url: PORTUGUESE_POKEMON_URL,
        ageOffsetMs: 0,
    },
    {
        id: 'fallback-news-2',
        title: 'Novo código de Mystery Gift disponível para Scarlet e Violet',
        url: PORTUGUESE_POKEMON_URL,
        ageOffsetMs: MILLISECONDS_PER_DAY,
    },
    {
        id: 'fallback-news-3',
        title: 'Destaques do Dia Comunitário de Pokémon GO',
        url: POKEMON_GO_URL,
        ageOffsetMs: TWO_DAYS_MS,
    },
];

// English: Resolves the shared Poké Ball item sprite URL used as default news thumbnail
// Español: Resuelve la URL compartida del sprite de Poké Ball usada como miniatura predeterminada de noticias
const getDefaultNewsThumbnailUrl = (): string => {
    return getItemSpriteUrl(DEFAULT_NEWS_THUMBNAIL_ITEM);
};

// English: Maps a single raw RSS item DTO into a validated camelCase NewsArticle domain model
// Español: Mapea un elemento crudo DTO de RSS a un modelo de dominio NewsArticle validado en camelCase
export const adaptRssItemToNewsArticle = (
    item: RssFeedItemDto,
    index: number
): NewsArticle => {
    const rawUrl = item.links?.[0]?.url?.trim();
    const resolvedUrl = rawUrl && rawUrl.length > 0 ? rawUrl : DEFAULT_ARTICLE_URL;
    const resolvedTitle = item.title?.trim() || DEFAULT_ARTICLE_TITLE;
    const resolvedPublishedAt = item.published?.trim() || new Date().toISOString();
    const resolvedId = item.id?.trim() || `${resolvedUrl}-${index}`;

    return {
        id: resolvedId,
        title: resolvedTitle,
        publishedAt: resolvedPublishedAt,
        url: resolvedUrl,
        thumbnailUrl: getDefaultNewsThumbnailUrl(),
    };
};

// English: Maps an entire raw RSS feed DTO into a clean list of NewsArticle models
// Español: Mapea un feed RSS crudo completo a una lista limpia de modelos NewsArticle
export const adaptRssFeedToNewsArticles = (feed: RssFeedDto): NewsArticle[] => {
    const rawItems = feed.items ?? [];
    return rawItems.map((item, index) => adaptRssItemToNewsArticle(item, index));
};

// English: Selects the appropriate offline fallback template list for Spanish, Portuguese, or default English
// Español: Selecciona la lista adecuada de plantillas offline para español, portugués o inglés por defecto
const selectFallbackTemplates = (
    languageCode?: string
): readonly FallbackArticleTemplate[] => {
    const primaryCode = languageCode?.trim().toLowerCase().replace(/_/g, '-').split('-')[0];
    if (primaryCode === SPANISH_LANGUAGE_CODE) {
        return SPANISH_FALLBACK_TEMPLATES;
    }
    if (primaryCode === PORTUGUESE_LANGUAGE_CODE) {
        return PORTUGUESE_FALLBACK_TEMPLATES;
    }
    return ENGLISH_FALLBACK_TEMPLATES;
};

// English: Builds localized offline fallback articles ('es', 'pt', or default 'en')
// Español: Construye artículos de respaldo offline localizados ('es', 'pt' o 'en' por defecto)
export const buildFallbackNewsArticles = (languageCode?: string): NewsArticle[] => {
    const nowMs = Date.now();
    const thumbnailUrl = getDefaultNewsThumbnailUrl();
    const templates = selectFallbackTemplates(languageCode);

    return templates.map((template) => ({
        id: template.id,
        title: template.title,
        publishedAt: new Date(nowMs - template.ageOffsetMs).toISOString(),
        url: template.url,
        thumbnailUrl,
    }));
};
