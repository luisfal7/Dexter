// English: Internal barrel export for news services, adapters, and deterministic topic classifier
// Español: Barrel interno de exportación para los servicios, adaptadores y clasificador temático de news
export {
    adaptRssFeedToNewsArticles,
    adaptRssItemToNewsArticle,
    buildFallbackNewsArticles,
} from './news.adapter';
export {
    classifyNewsArticle,
    countArticlesByTopic,
    filterArticlesByTopic,
    getVisibleNewsTopics,
    splitHeadlineAndPublisher,
    stripHtmlAndDecodeEntities,
} from './newsClassifier';
export type {
    ClassifiedNewsTopics,
    NewsClassificationInput,
    SplitHeadlineResult,
} from './newsClassifier';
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
