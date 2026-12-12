// English: Public component barrel export for news (NewsCard and NewsFeedView remain private)
// Español: Barrel público de componentes para news (NewsCard y NewsFeedView permanecen privados)
export { NewsListContainer } from './NewsListContainer';
export {
  PokemonNewsSheet,
  type PokemonNewsSheetProps,
} from './PokemonNewsSheet';

// English: Temporary legacy alias preserving compile-time compatibility with legacy HomeScreen.tsx until UI-08
// Español: Alias temporal heredado que preserva compatibilidad de compilación con el legacy HomeScreen.tsx hasta UI-08
export { PokemonNewsSheet as PokemonNews } from './PokemonNewsSheet';
