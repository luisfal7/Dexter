import { getItemSpriteUrl } from '@/shared/api';
import {
    normalizeAppLanguage,
    type SupportedAppLanguage,
} from '@/shared/types';
import type { RssFeedDto, RssFeedItemDto } from '../types/news.dto';
import type { NewsArticle } from '../types/news.types';
import {
    classifyNewsArticle,
    stripHtmlAndDecodeEntities,
} from './newsClassifier';

// English: Default fallback metadata and official regional Pokémon portals for all 10 supported languages
// Español: Metadatos por defecto y portales oficiales regionales de Pokémon para los 10 idiomas soportados
const DEFAULT_ARTICLE_TITLE = 'Pokémon News';
const DEFAULT_ARTICLE_URL = 'https://www.pokemon.com/us';
const SPANISH_POKEMON_URL = 'https://www.pokemon.com/es';
const PORTUGUESE_POKEMON_URL = 'https://www.pokemon.com/br';
const FRENCH_POKEMON_URL = 'https://www.pokemon.com/fr';
const GERMAN_POKEMON_URL = 'https://www.pokemon.com/de';
const ITALIAN_POKEMON_URL = 'https://www.pokemon.com/it';
const JAPANESE_POKEMON_URL = 'https://www.pokemon.co.jp';
const KOREAN_POKEMON_URL = 'https://pokemonkorea.co.kr';
const SIMPLIFIED_CHINESE_POKEMON_URL = 'https://www.pokemon.cn';
const TRADITIONAL_CHINESE_POKEMON_URL = 'https://tw.portal-pokemon.com';
const POKEMON_GO_URL = 'https://pokemongolive.com';
const DEFAULT_NEWS_THUMBNAIL_ITEM = 'poke-ball';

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

// English: Localized offline fallback article templates covering all 10 supported PokeAPI languages
// Español: Plantillas localizadas de artículos de respaldo offline cubriendo los 10 idiomas oficiales de PokéAPI
const FALLBACK_TEMPLATES_BY_LANGUAGE: Readonly<
    Record<SupportedAppLanguage, readonly FallbackArticleTemplate[]>
> = {
    en: [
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
    ],
    es: [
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
    ],
    pt: [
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
    ],
    fr: [
        {
            id: 'fallback-news-1',
            title: 'Actualités officielles de Légendes Pokémon : Z-A',
            url: FRENCH_POKEMON_URL,
            ageOffsetMs: 0,
        },
        {
            id: 'fallback-news-2',
            title: 'Nouveau code Cadeau Mystère pour Pokémon Écarlate et Violet',
            url: FRENCH_POKEMON_URL,
            ageOffsetMs: MILLISECONDS_PER_DAY,
        },
        {
            id: 'fallback-news-3',
            title: 'Temps forts de la Journée Communauté Pokémon GO',
            url: POKEMON_GO_URL,
            ageOffsetMs: TWO_DAYS_MS,
        },
    ],
    de: [
        {
            id: 'fallback-news-1',
            title: 'Offizielle Neuigkeiten zu Pokémon-Legenden: Z-A',
            url: GERMAN_POKEMON_URL,
            ageOffsetMs: 0,
        },
        {
            id: 'fallback-news-2',
            title: 'Neuer Geheimgeschenk-Code für Pokémon Karmesin und Purpur',
            url: GERMAN_POKEMON_URL,
            ageOffsetMs: MILLISECONDS_PER_DAY,
        },
        {
            id: 'fallback-news-3',
            title: 'Highlights des Pokémon GO Community Day',
            url: POKEMON_GO_URL,
            ageOffsetMs: TWO_DAYS_MS,
        },
    ],
    it: [
        {
            id: 'fallback-news-1',
            title: 'Novità ufficiali su Leggende Pokémon: Z-A',
            url: ITALIAN_POKEMON_URL,
            ageOffsetMs: 0,
        },
        {
            id: 'fallback-news-2',
            title: 'Nuovo codice Dono Segreto per Pokémon Scarlatto e Violetto',
            url: ITALIAN_POKEMON_URL,
            ageOffsetMs: MILLISECONDS_PER_DAY,
        },
        {
            id: 'fallback-news-3',
            title: 'Momenti salienti del Community Day di Pokémon GO',
            url: POKEMON_GO_URL,
            ageOffsetMs: TWO_DAYS_MS,
        },
    ],
    ja: [
        {
            id: 'fallback-news-1',
            title: '『Pokémon LEGENDS Z-A』公式最新情報',
            url: JAPANESE_POKEMON_URL,
            ageOffsetMs: 0,
        },
        {
            id: 'fallback-news-2',
            title: '『ポケットモンスター スカーレット・バイオレット』ふしぎなおくりもの最新情報',
            url: JAPANESE_POKEMON_URL,
            ageOffsetMs: MILLISECONDS_PER_DAY,
        },
        {
            id: 'fallback-news-3',
            title: 'Pokémon GO コミュニティ・デイ最新ハイライト',
            url: POKEMON_GO_URL,
            ageOffsetMs: TWO_DAYS_MS,
        },
    ],
    ko: [
        {
            id: 'fallback-news-1',
            title: '포켓몬 레전즈 Z-A 공식 최신 소식',
            url: KOREAN_POKEMON_URL,
            ageOffsetMs: 0,
        },
        {
            id: 'fallback-news-2',
            title: '포켓몬스터 스칼렛·바이올렛 이상한 소포 코드 안내',
            url: KOREAN_POKEMON_URL,
            ageOffsetMs: MILLISECONDS_PER_DAY,
        },
        {
            id: 'fallback-news-3',
            title: '포켓몬 GO 커뮤니티 데이 주요 소식',
            url: POKEMON_GO_URL,
            ageOffsetMs: TWO_DAYS_MS,
        },
    ],
    'zh-Hans': [
        {
            id: 'fallback-news-1',
            title: '《宝可梦传说 Z-A》官方最新资讯',
            url: SIMPLIFIED_CHINESE_POKEMON_URL,
            ageOffsetMs: 0,
        },
        {
            id: 'fallback-news-2',
            title: '《宝可梦 朱／紫》神秘礼物最新领取码',
            url: SIMPLIFIED_CHINESE_POKEMON_URL,
            ageOffsetMs: MILLISECONDS_PER_DAY,
        },
        {
            id: 'fallback-news-3',
            title: 'Pokémon GO 社群日活动精选',
            url: POKEMON_GO_URL,
            ageOffsetMs: TWO_DAYS_MS,
        },
    ],
    'zh-Hant': [
        {
            id: 'fallback-news-1',
            title: '《寶可夢傳說 Z-A》官方最新消息',
            url: TRADITIONAL_CHINESE_POKEMON_URL,
            ageOffsetMs: 0,
        },
        {
            id: 'fallback-news-2',
            title: '《寶可夢 朱／紫》神秘禮物最新序號',
            url: TRADITIONAL_CHINESE_POKEMON_URL,
            ageOffsetMs: MILLISECONDS_PER_DAY,
        },
        {
            id: 'fallback-news-3',
            title: 'Pokémon GO 社群日活動精選',
            url: POKEMON_GO_URL,
            ageOffsetMs: TWO_DAYS_MS,
        },
    ],
};

// English: Resolves the shared Poké Ball item sprite URL used as default news thumbnail
// Español: Resuelve la URL compartida del sprite de Poké Ball usada como miniatura predeterminada de noticias
const getDefaultNewsThumbnailUrl = (): string => {
    return getItemSpriteUrl(DEFAULT_NEWS_THUMBNAIL_ITEM);
};

// English: Extracts non-empty category label strings from raw RSS item categories
// Español: Extrae cadenas de etiquetas de categoría no vacías desde las categorías crudas del ítem RSS
const extractRawCategoryNames = (item: RssFeedItemDto): string[] => {
    if (!item.categories || item.categories.length === 0) {
        return [];
    }

    const names: string[] = [];
    for (const category of item.categories) {
        const trimmed = category.name?.trim();
        if (trimmed && trimmed.length > 0) {
            names.push(trimmed);
        }
    }
    return names;
};

// English: Maps a single raw RSS item DTO into a validated preclassified camelCase NewsArticle model
// Español: Mapea un elemento crudo DTO de RSS a un modelo NewsArticle preclasificado y validado en camelCase
export const adaptRssItemToNewsArticle = (
    item: RssFeedItemDto,
    index: number
): NewsArticle => {
    const rawUrl = item.links?.[0]?.url?.trim();
    const resolvedUrl = rawUrl && rawUrl.length > 0 ? rawUrl : DEFAULT_ARTICLE_URL;
    const cleanedTitle = item.title ? stripHtmlAndDecodeEntities(item.title) : '';
    const resolvedTitle = cleanedTitle.length > 0 ? cleanedTitle : DEFAULT_ARTICLE_TITLE;
    const resolvedPublishedAt = item.published?.trim() || new Date().toISOString();
    const resolvedId = item.id?.trim() || `${resolvedUrl}-${index}`;
    const classification = classifyNewsArticle({
        title: resolvedTitle,
        description: item.description,
        categories: extractRawCategoryNames(item),
    });

    return {
        id: resolvedId,
        title: resolvedTitle,
        publishedAt: resolvedPublishedAt,
        url: resolvedUrl,
        thumbnailUrl: getDefaultNewsThumbnailUrl(),
        primaryTopic: classification.primaryTopic,
        topics: classification.topics,
    };
};

// English: Maps an entire raw RSS feed DTO into a clean list of NewsArticle models
// Español: Mapea un feed RSS crudo completo a una lista limpia de modelos NewsArticle
export const adaptRssFeedToNewsArticles = (feed: RssFeedDto): NewsArticle[] => {
    const rawItems = feed.items ?? [];
    return rawItems.map((item, index) => adaptRssItemToNewsArticle(item, index));
};

// English: Selects localized offline fallback templates for any of the 10 supported languages (defaulting to English)
// Español: Selecciona las plantillas de respaldo offline localizadas para cualquiera de los 10 idiomas (respaldo inglés)
const selectFallbackTemplates = (
    languageCode?: string
): readonly FallbackArticleTemplate[] => {
    const normalized = normalizeAppLanguage(languageCode) ?? 'en';
    return FALLBACK_TEMPLATES_BY_LANGUAGE[normalized];
};

// English: Builds preclassified localized offline fallback articles covering all 10 supported app languages
// Español: Construye artículos de respaldo offline localizados y preclasificados para los 10 idiomas soportados
export const buildFallbackNewsArticles = (languageCode?: string): NewsArticle[] => {
    const nowMs = Date.now();
    const thumbnailUrl = getDefaultNewsThumbnailUrl();
    const templates = selectFallbackTemplates(languageCode);

    return templates.map((template) => {
        const classification = classifyNewsArticle({
            title: template.title,
        });

        return {
            id: template.id,
            title: template.title,
            publishedAt: new Date(nowMs - template.ageOffsetMs).toISOString(),
            url: template.url,
            thumbnailUrl,
            primaryTopic: classification.primaryTopic,
            topics: classification.topics,
        };
    });
};
