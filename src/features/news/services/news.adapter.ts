import { getItemSpriteUrl } from '@/shared/api';
import type { RssFeedDto, RssFeedItemDto } from '../types/news.dto';
import type { NewsArticle } from '../types/news.types';

// English: Default fallback values used when an RSS entry omits optional metadata
// Español: Valores predeterminados de respaldo usados cuando una entrada RSS omite metadatos opcionales
const DEFAULT_ARTICLE_TITLE = 'Pokémon News';
const DEFAULT_ARTICLE_URL = 'https://www.pokemon.com/us';
const POKEMON_GO_URL = 'https://pokemongolive.com';
const DEFAULT_NEWS_THUMBNAIL_ITEM = 'poke-ball';

// English: Time offsets in milliseconds used to generate realistic fallback publication dates
// Español: Desplazamientos de tiempo en milisegundos usados para generar fechas realistas de respaldo
const MILLISECONDS_PER_DAY = 86_400_000;
const TWO_DAYS_MS = MILLISECONDS_PER_DAY * 2;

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

// English: Builds a clean fallback news list when the remote RSS feed is unreachable or empty
// Español: Construye una lista limpia de noticias de respaldo cuando el feed RSS remoto falla o está vacío
export const buildFallbackNewsArticles = (): NewsArticle[] => {
    const nowMs = Date.now();
    const thumbnailUrl = getDefaultNewsThumbnailUrl();

    return [
        {
            id: 'fallback-news-1',
            title: 'Pokémon Legends: Z-A Official Updates',
            publishedAt: new Date(nowMs).toISOString(),
            url: DEFAULT_ARTICLE_URL,
            thumbnailUrl,
        },
        {
            id: 'fallback-news-2',
            title: 'New Mystery Gift Code Available for Scarlet & Violet',
            publishedAt: new Date(nowMs - MILLISECONDS_PER_DAY).toISOString(),
            url: DEFAULT_ARTICLE_URL,
            thumbnailUrl,
        },
        {
            id: 'fallback-news-3',
            title: 'Pokémon GO Community Day Highlights',
            publishedAt: new Date(nowMs - TWO_DAYS_MS).toISOString(),
            url: POKEMON_GO_URL,
            thumbnailUrl,
        },
    ];
};
