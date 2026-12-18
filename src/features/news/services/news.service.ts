import * as rssParser from 'react-native-rss-parser';
import { normalizeAppLanguage } from '@/shared/types';
import type {
    NewsArticle,
    NewsLocaleParams,
    ResolvedNewsLocale,
} from '../types/news.types';
import {
    adaptRssFeedToNewsArticles,
    buildFallbackNewsArticles,
} from './news.adapter';

// English: Base endpoint for Google News RSS search queries
// Español: Endpoint base para consultas de búsqueda RSS de Google News
const GOOGLE_NEWS_RSS_BASE_URL = 'https://news.google.com/rss/search';

// English: Default English locale components used as global fallback for RSS news
// Español: Componentes de locale en inglés por defecto usados como respaldo global para noticias RSS
const DEFAULT_NEWS_LANGUAGE = 'en';
const DEFAULT_NEWS_REGION = 'US';
const DEFAULT_NEWS_LANGUAGE_TAG = 'en-US';
const DEFAULT_NEWS_QUERY = 'Pokemon';

// English: Chinese script identifiers and regional whitelists for Google News RSS parameters
// Español: Identificadores de script chino y listas regionales permitidas para parámetros RSS de Google News
const CHINESE_PRIMARY_SUBTAG = 'zh';
const SIMPLIFIED_CHINESE_CODE = 'zh-Hans';
const TRADITIONAL_CHINESE_CODE = 'zh-Hant';
const SIMPLIFIED_CHINESE_DEFAULT_REGION = 'CN';
const TRADITIONAL_CHINESE_DEFAULT_REGION = 'TW';
const SIMPLIFIED_CHINESE_REGIONS: ReadonlySet<string> = new Set<string>(['CN', 'SG']);
const TRADITIONAL_CHINESE_REGIONS: ReadonlySet<string> = new Set<string>(['TW', 'HK', 'MO']);

// English: Strict validation patterns for standard ISO 639 language codes and ISO 3166-1 alpha-2 regions
// Español: Patrones estrictos de validación para códigos estándar ISO 639 y regiones ISO 3166-1 alpha-2
const LANGUAGE_CODE_PATTERN = /^[a-z]{2,3}$/;
const REGION_CODE_PATTERN = /^[A-Z]{2}$/;

// English: Default NewsLocaleParams aligned with en-US for remote English fallback queries
// Español: NewsLocaleParams por defecto alineados con en-US para consultas remotas de respaldo en inglés
export const DEFAULT_NEWS_LOCALE: NewsLocaleParams = {
    languageCode: DEFAULT_NEWS_LANGUAGE,
    regionCode: DEFAULT_NEWS_REGION,
    languageTag: DEFAULT_NEWS_LANGUAGE_TAG,
};

// English: Default region fallback table applied when the OS locale omits a regionCode
// Español: Tabla de región por defecto aplicada cuando el locale del SO omite regionCode
export const DEFAULT_REGION_BY_LANGUAGE: Readonly<Record<string, string>> = {
    en: 'US',
    es: 'ES',
    pt: 'BR',
    fr: 'FR',
    de: 'DE',
    it: 'IT',
    ja: 'JP',
    ko: 'KR',
    nl: 'NL',
    pl: 'PL',
    ru: 'RU',
    tr: 'TR',
    'zh-Hans': SIMPLIFIED_CHINESE_DEFAULT_REGION,
    'zh-Hant': TRADITIONAL_CHINESE_DEFAULT_REGION,
    zh: TRADITIONAL_CHINESE_DEFAULT_REGION,
};

// English: Localized search keywords improving RSS relevance for CJK scripts (including Simplified vs Traditional Chinese)
// Español: Palabras clave localizadas que mejoran la relevancia RSS en escrituras CJK (incluyendo chino simplificado y tradicional)
export const NEWS_QUERY_BY_LANGUAGE: Readonly<Record<string, string>> = {
    ja: 'ポケモン',
    ko: '포켓몬',
    'zh-Hans': '宝可梦',
    'zh-Hant': '寶可夢',
    zh: '寶可夢',
};

// English: Maximum timeout in milliseconds before aborting an RSS fetch request
// Español: Tiempo máximo de espera en milisegundos antes de cancelar una petición RSS
export const NEWS_TIMEOUT_MS = 5000;

// English: Time constants used to configure a 15-minute stale window for news articles
// Español: Constantes de tiempo usadas para configurar una ventana de vigencia de 15 minutos para noticias
const MILLISECONDS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const NEWS_STALE_MINUTES = 15;

// English: Stale window (15 minutes) shared across BottomSheet and NewsList consumers
// Español: Ventana de vigencia (15 minutos) compartida entre los consumidores BottomSheet y NewsList
export const NEWS_STALE_TIME_MS =
    NEWS_STALE_MINUTES * SECONDS_PER_MINUTE * MILLISECONDS_PER_SECOND;

// English: Checks whether raw locale inputs represent a Chinese language tag or code
// Español: Verifica si las entradas crudas de locale representan una etiqueta o código de idioma chino
const isChineseLocaleInput = (rawLanguage: string, rawTag: string): boolean => {
    const primaryLang = rawLanguage.replace(/_/g, '-').split('-')[0];
    const primaryTag = rawTag.replace(/_/g, '-').split('-')[0];
    return primaryLang === CHINESE_PRIMARY_SUBTAG || primaryTag === CHINESE_PRIMARY_SUBTAG;
};

// English: Resolves Google News RSS parameters specifically for Simplified (zh-Hans) and Traditional (zh-Hant) Chinese
// Español: Resuelve los parámetros RSS de Google News específicamente para Chino Simplificado (zh-Hans) y Tradicional (zh-Hant)
const resolveChineseNewsLocale = (
    rawLanguage: string,
    rawTag: string,
    rawRegion: string
): ResolvedNewsLocale => {
    const normalizedChinese =
        normalizeAppLanguage(rawTag || rawLanguage, rawRegion) ??
        normalizeAppLanguage(rawLanguage, rawRegion);

    const isTraditional = normalizedChinese === TRADITIONAL_CHINESE_CODE;
    const canonicalCode = isTraditional ? TRADITIONAL_CHINESE_CODE : SIMPLIFIED_CHINESE_CODE;
    const allowedRegions = isTraditional
        ? TRADITIONAL_CHINESE_REGIONS
        : SIMPLIFIED_CHINESE_REGIONS;
    const defaultRegion = isTraditional
        ? TRADITIONAL_CHINESE_DEFAULT_REGION
        : SIMPLIFIED_CHINESE_DEFAULT_REGION;

    const regionCode =
        REGION_CODE_PATTERN.test(rawRegion) && allowedRegions.has(rawRegion)
            ? rawRegion
            : defaultRegion;

    return {
        languageCode: canonicalCode,
        regionCode,
        hl: `${CHINESE_PRIMARY_SUBTAG}-${regionCode}`,
        gl: regionCode,
        ceid: `${regionCode}:${canonicalCode}`,
        isDefaultEnglish: false,
    };
};

// English: Resolves and validates Google News RSS locale parameters (including zh-Hans/zh-Hant) with fallback to en-US
// Español: Resuelve y valida los parámetros de locale de Google News RSS (incluyendo zh-Hans/zh-Hant) con respaldo a en-US
export const resolveNewsLocale = (locale?: NewsLocaleParams): ResolvedNewsLocale => {
    const rawLanguage = locale?.languageCode?.trim().toLowerCase() ?? '';
    const rawTag = locale?.languageTag?.trim().toLowerCase() ?? '';
    const rawRegion = locale?.regionCode?.trim().toUpperCase() ?? '';

    if (isChineseLocaleInput(rawLanguage, rawTag)) {
        return resolveChineseNewsLocale(rawLanguage, rawTag, rawRegion);
    }

    const isValidLanguage = LANGUAGE_CODE_PATTERN.test(rawLanguage);

    if (!isValidLanguage) {
        return {
            languageCode: DEFAULT_NEWS_LANGUAGE,
            regionCode: DEFAULT_NEWS_REGION,
            hl: DEFAULT_NEWS_LANGUAGE_TAG,
            gl: DEFAULT_NEWS_REGION,
            ceid: `${DEFAULT_NEWS_REGION}:${DEFAULT_NEWS_LANGUAGE}`,
            isDefaultEnglish: true,
        };
    }

    const regionCode = REGION_CODE_PATTERN.test(rawRegion)
        ? rawRegion
        : DEFAULT_REGION_BY_LANGUAGE[rawLanguage] ?? DEFAULT_NEWS_REGION;

    const isDefaultEnglish =
        rawLanguage === DEFAULT_NEWS_LANGUAGE && regionCode === DEFAULT_NEWS_REGION;

    return {
        languageCode: rawLanguage,
        regionCode,
        hl: `${rawLanguage}-${regionCode}`,
        gl: regionCode,
        ceid: `${regionCode}:${rawLanguage}`,
        isDefaultEnglish,
    };
};

// English: Builds a dynamic Google News RSS search URL tailored to the resolved device locale
// Español: Construye una URL dinámica de búsqueda RSS de Google News adaptada al locale resuelto del dispositivo
export const buildGoogleNewsRssUrl = (locale?: NewsLocaleParams): string => {
    const resolved = resolveNewsLocale(locale);
    const searchTerm = NEWS_QUERY_BY_LANGUAGE[resolved.languageCode] ?? DEFAULT_NEWS_QUERY;
    const encodedQuery = encodeURIComponent(searchTerm);

    return `${GOOGLE_NEWS_RSS_BASE_URL}?q=${encodedQuery}&hl=${resolved.hl}&gl=${resolved.gl}&ceid=${resolved.ceid}`;
};

// English: Executes a time-boxed RSS fetch and XML parse for a single target feed URL
// Español: Ejecuta una petición RSS con tiempo límite y parseo XML para una URL de feed objetivo
const fetchRssArticlesByUrl = async (url: string): Promise<NewsArticle[]> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
        controller.abort();
    }, NEWS_TIMEOUT_MS);

    try {
        const response = await fetch(url, {
            signal: controller.signal,
        });

        if (!response.ok) {
            throw new Error(`RSS request failed with status ${response.status}`);
        }

        const responseXml = await response.text();
        const parsedFeed = await rssParser.parse(responseXml);
        return adaptRssFeedToNewsArticles(parsedFeed);
    } finally {
        clearTimeout(timeoutId);
    }
};

// English: Logs non-fatal RSS cascade failures during development without leaking production noise
// Español: Registra fallos no fatales de la cascada RSS durante desarrollo sin generar ruido en producción
const logCascadeWarning = (stage: string, error: unknown): void => {
    if (typeof __DEV__ !== 'undefined' && __DEV__) {
        const reason = error instanceof Error ? error.message : String(error);
        console.warn(`[NewsService] ${stage} failed: ${reason}`);
    }
};

// English: Fetches Pokémon news with 3-tier fallback: localized RSS -> en-US RSS -> offline static fallback
// Español: Obtiene noticias Pokémon con respaldo en 3 niveles: RSS localizado -> RSS en-US -> respaldo estático offline
export const fetchPokemonNews = async (
    locale?: NewsLocaleParams
): Promise<NewsArticle[]> => {
    const resolved = resolveNewsLocale(locale);
    const localizedUrl = buildGoogleNewsRssUrl(locale);

    try {
        const localizedArticles = await fetchRssArticlesByUrl(localizedUrl);
        if (localizedArticles.length > 0) {
            return localizedArticles;
        }
    } catch (error) {
        logCascadeWarning(`Localized RSS (${resolved.hl})`, error);
    }

    if (!resolved.isDefaultEnglish) {
        try {
            const englishUrl = buildGoogleNewsRssUrl(DEFAULT_NEWS_LOCALE);
            const englishArticles = await fetchRssArticlesByUrl(englishUrl);
            if (englishArticles.length > 0) {
                return englishArticles;
            }
        } catch (error) {
            logCascadeWarning('Default English RSS fallback (en-US)', error);
        }
    }

    return buildFallbackNewsArticles(resolved.languageCode);
};
