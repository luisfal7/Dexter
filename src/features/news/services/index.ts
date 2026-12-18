// English: Internal barrel export for news services and adapters
// Español: Barrel interno de exportación para los servicios y adaptadores de news
export {
    adaptRssFeedToNewsArticles,
    adaptRssItemToNewsArticle,
    buildFallbackNewsArticles,
} from './news.adapter';
export {
    DEFAULT_NEWS_LOCALE,
    DEFAULT_REGION_BY_LANGUAGE,
    NEWS_QUERY_BY_LANGUAGE,
    NEWS_STALE_TIME_MS,
    NEWS_TIMEOUT_MS,
    buildGoogleNewsRssUrl,
    fetchPokemonNews,
    resolveNewsLocale,
} from './news.service';
