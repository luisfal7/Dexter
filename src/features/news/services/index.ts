// English: Internal barrel export for news services and adapters
// Español: Barrel interno de exportación para los servicios y adaptadores de news
export {
    adaptRssFeedToNewsArticles,
    adaptRssItemToNewsArticle,
    buildFallbackNewsArticles,
} from './news.adapter';
export {
    GOOGLE_NEWS_RSS_URL,
    NEWS_STALE_TIME_MS,
    NEWS_TIMEOUT_MS,
    fetchPokemonNews,
} from './news.service';
