// English: Raw link entry inside an RSS item returned by react-native-rss-parser
// Español: Entrada cruda de enlace dentro de un elemento RSS devuelto por react-native-rss-parser
export interface RssLinkDto {
    url?: string;
}

// English: Raw category tag entry inside an RSS item returned by react-native-rss-parser
// Español: Entrada cruda de etiqueta de categoría dentro de un elemento RSS devuelto por react-native-rss-parser
export interface RssCategoryDto {
    name?: string;
}

// English: Raw RSS feed item DTO returned by the RSS XML parser
// Español: DTO crudo de elemento de feed RSS devuelto por el parser XML de RSS
export interface RssFeedItemDto {
    id?: string;
    title?: string;
    description?: string;
    links?: RssLinkDto[];
    published?: string;
    categories?: RssCategoryDto[];
}

// English: Raw top-level RSS feed DTO returned by react-native-rss-parser
// Español: DTO crudo de nivel superior del feed RSS devuelto por react-native-rss-parser
export interface RssFeedDto {
    items?: RssFeedItemDto[];
}
