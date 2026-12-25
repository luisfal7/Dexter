// English: Ambient TypeScript declarations for the react-native-rss-parser package
// Español: Declaraciones ambientales de TypeScript para el paquete react-native-rss-parser
declare module 'react-native-rss-parser' {
    // English: Single parsed news item from an RSS feed
    // Español: Elemento individual de noticia parseado desde un feed RSS
    export interface RSSItem {
        id: string;
        title: string;
        description: string;
        links: { url: string }[];
        published: string;
        categories?: { name?: string }[];
    }

    // English: Top-level parsed RSS feed container
    // Español: Contenedor principal del feed RSS parseado
    export interface RSS {
        items: RSSItem[];
    }

    // English: Parses a raw RSS XML string into a typed feed object
    // Español: Parsea una cadena XML RSS cruda en un objeto de feed tipado
    export function parse(feed: string): Promise<RSS>;
}
