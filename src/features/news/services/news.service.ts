import * as rssParser from 'react-native-rss-parser';
import type { NewsArticle } from '../types/news.types';
import {
    adaptRssFeedToNewsArticles,
    buildFallbackNewsArticles,
} from './news.adapter';

// English: Centralized Google News RSS feed URL for Pokémon headlines
// Español: URL centralizada del feed RSS de Google News para titulares de Pokémon
export const GOOGLE_NEWS_RSS_URL =
    'https://news.google.com/rss/search?q=Pokemon&hl=en-US&gl=US&ceid=US:en';

// English: Maximum timeout in milliseconds before aborting the RSS fetch request
// Español: Tiempo máximo de espera en milisegundos antes de cancelar la petición RSS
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

// English: Fetches and parses the Pokémon RSS feed with a strict timeout and graceful fallback
// Español: Obtiene y parsea el feed RSS de Pokémon con un tiempo límite estricto y respaldo seguro
export const fetchPokemonNews = async (): Promise<NewsArticle[]> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
        controller.abort();
    }, NEWS_TIMEOUT_MS);

    try {
        const response = await fetch(GOOGLE_NEWS_RSS_URL, {
            signal: controller.signal,
        });

        if (!response.ok) {
            throw new Error(`RSS request failed with status ${response.status}`);
        }

        const responseXml = await response.text();
        const parsedFeed = await rssParser.parse(responseXml);
        const articles = adaptRssFeedToNewsArticles(parsedFeed);

        if (articles.length === 0) {
            return buildFallbackNewsArticles();
        }

        return articles;
    } catch (error) {
        if (typeof __DEV__ !== 'undefined' && __DEV__) {
            const reason = error instanceof Error ? error.message : String(error);
            console.warn(`[NewsService] RSS fetch failed, returning fallback: ${reason}`);
        }
        return buildFallbackNewsArticles();
    } finally {
        clearTimeout(timeoutId);
    }
};
