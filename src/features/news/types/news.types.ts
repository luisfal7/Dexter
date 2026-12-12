// English: Flat camelCase domain model representing a single Pokémon news article
// Español: Modelo de dominio plano en camelCase que representa un artículo individual de noticias Pokémon
export interface NewsArticle {
    id: string;
    title: string;
    publishedAt: string;
    url: string;
    thumbnailUrl: string;
}
