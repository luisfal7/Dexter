// English: Flat camelCase domain model representing a single Pokémon news article
// Español: Modelo de dominio plano en camelCase que representa un artículo individual de noticias Pokémon
export interface NewsArticle {
    id: string;
    title: string;
    publishedAt: string;
    url: string;
    thumbnailUrl: string;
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
