import type { PokemonTypeName } from '@/shared/types';

// English: Internal raw color palette kept private to the theme module
// Español: Paleta de colores crudos interna mantenida privada dentro del módulo de tema
const rawPalette = {
  white: '#FFFFFF',
  black: '#000000',
  slate900: '#121417',
  slate850: '#16191D',
  slate800: '#1C1F24',
  slate750: '#23272E',
  slate700: '#2A2F37',
  slate650: '#2E343D',
  slate600: '#404854',
  slate500: '#6E7782',
  slate400: '#8E98A4',
  slate200: '#D0D6DC',
  slate100: '#F4F6F8',

  charcoal900: '#303943',
  charcoal800: '#333333',
  grey500: '#999999',
  grey400: '#AAB2BD',
  grey300: '#CCCCCC',
  grey200: '#EEEEEE',
  grey150: '#F4F5F5',
  grey100: '#F5F5F5',
  grey50: '#F7F7F7',

  coralRed: '#FC6C6D',
  heroDarkRed: '#B83B45',
  mintGreen: '#48D0B0',
  skyBlue: '#76BDFE',
  oceanBlue: '#58ABF6',
  sunYellow: '#FFCE4B',
  royalPurple: '#7C538C',
  shinyGold: '#FFD700',
  warmAmber: '#E89B3C',
  cobaltIndigo: '#5B6BE1',
  compareWinnerLight: 'rgba(91, 107, 225, 0.12)',
  compareWinnerDark: 'rgba(91, 107, 225, 0.22)',

  // English: Semantic encounter capture chance palette for high, medium, and low probability badges
  // Español: Paleta semántica de probabilidad de encuentro para insignias alta, media y baja
  encounterHigh: '#2E9E7B',
  encounterMedium: '#D97706',
  encounterLow: '#E55A3C',

  // English: Semantic item encyclopedia bucket and berry flavor palette
  // Español: Paleta semántica de categorías de objetos y sabores de bayas
  itemBerries: '#34A853',
  itemPokeballs: '#E54B4B',
  itemHeldBattle: '#D97706',
  itemEvolution: '#8B5CF6',
  itemMedicine: '#0EA5A4',
  itemMachines: '#3B82F6',
  itemOther: '#6B7280',
  flavorSpicy: '#EF4444',
  flavorDry: '#3B82F6',
  flavorSweet: '#EC4899',
  flavorBitter: '#10B981',
  flavorSour: '#EAB308',

  // English: Semantic damage category palette for Physical, Special, and Status move badges
  // Español: Paleta semántica de categorías de daño para insignias de movimientos Físico, Especial y Estado
  movePhysical: '#E55A3C',
  moveSpecial: '#4F77D6',
  moveStatus: '#7A869A',

  // English: Semantic defensive multiplier, gender bar, and taxonomic species badge hex values
  // Español: Valores hexadecimales semánticos para multiplicadores defensivos, barra de género e insignias de especie
  matchupSuperWeak: '#C62828',
  matchupWeak: '#E55A3C',
  matchupResistant: '#2E9E7B',
  matchupSuperResistant: '#147A5E',
  matchupImmune: '#3B4252',
  genderMale: '#4A90E2',
  genderFemale: '#EC6B99',
  specialLegendary: '#D4941A',
  specialMythical: '#8B5CF6',
  specialBaby: '#EC7FA9',

  // English: Official pastel Pokémon type hex values
  // Español: Valores hexadecimales pastel oficiales de los tipos Pokémon
  typeGrass: '#48D0B0',
  typeFire: '#FB6C6C',
  typeWater: '#76BDFE',
  typeElectric: '#FFD86F',
  typePoison: '#A040A0',
  typeNormal: '#A8A77A',
  typeIce: '#98D8D8',
  typeFighting: '#C22E28',
  typeGround: '#E2BF65',
  typeFlying: '#A98FF3',
  typePsychic: '#F95587',
  typeBug: '#A6B91A',
  typeRock: '#B6A136',
  typeGhost: '#735797',
  typeDragon: '#6F35FC',
  typeDark: '#705746',
  typeSteel: '#B7B7CE',
  typeFairy: '#D685AD',

  // English: Translucent overlay values for decorative shapes and surfaces
  // Español: Valores translúcidos de superposición para formas decorativas y superficies
  whiteAlpha06: 'rgba(255, 255, 255, 0.06)',
  whiteAlpha10: 'rgba(255, 255, 255, 0.1)',
  whiteAlpha20: 'rgba(255, 255, 255, 0.2)',
  whiteAlpha40: 'rgba(255, 255, 255, 0.4)',
  blackAlpha12: 'rgba(0, 0, 0, 0.12)',
  blackAlpha28: 'rgba(0, 0, 0, 0.28)',
  blackAlpha50: 'rgba(0, 0, 0, 0.5)',
  blackAlpha70: 'rgba(0, 0, 0, 0.7)',
  mintAlpha20: 'rgba(72, 208, 176, 0.2)',
  coralRedAlpha10: 'rgba(252, 108, 109, 0.1)',
  coralRedAlpha20: 'rgba(252, 108, 109, 0.2)',
  amberAlpha12: 'rgba(217, 119, 6, 0.12)',
  amberAlpha22: 'rgba(217, 119, 6, 0.22)',
  amberDark: '#92400E',
  tealAlpha12: 'rgba(14, 165, 164, 0.12)',
  tealAlpha20: 'rgba(14, 165, 164, 0.2)',
  transparent: 'transparent',

  // English: Dedicated light and dark surface hex values for Home favorite cards across all 18 types
  // Español: Valores hexadecimales dedicados en claro y oscuro para tarjetas de favoritos en los 18 tipos
  cardLightGrass: '#45C4A6',
  cardLightFire: '#F87166',
  cardLightWater: '#4B96E8',
  cardLightElectric: '#FDE068',
  cardLightPoison: '#9B4B9E',
  cardLightNormal: '#A8A77A',
  cardLightIce: '#98D8D8',
  cardLightFighting: '#C93B35',
  cardLightGround: '#E2BF65',
  cardLightFlying: '#9B82EE',
  cardLightPsychic: '#F25C8B',
  cardLightBug: '#A6B91A',
  cardLightRock: '#B6A136',
  cardLightGhost: '#6E5294',
  cardLightDragon: '#6F35FC',
  cardLightDark: '#4D556B',
  cardLightSteel: '#B7B7CE',
  cardLightFairy: '#D97EA8',

  cardDarkGrass: '#1F5448',
  cardDarkFire: '#7A2E32',
  cardDarkWater: '#234A73',
  cardDarkElectric: '#5C4D17',
  cardDarkPoison: '#4F2654',
  cardDarkNormal: '#4A4A38',
  cardDarkIce: '#275257',
  cardDarkFighting: '#6B2220',
  cardDarkGround: '#594A22',
  cardDarkFlying: '#453870',
  cardDarkPsychic: '#6E2642',
  cardDarkBug: '#465214',
  cardDarkRock: '#52481A',
  cardDarkGhost: '#3B2B52',
  cardDarkDragon: '#371E7A',
  cardDarkDark: '#2D3242',
  cardDarkSteel: '#3E4254',
  cardDarkFairy: '#63314B',

  // English: Accessible contrast overlays for type-colored favorite card typography, hearts, and badges
  // Español: Superposiciones de contraste accesible para tipografía, corazones e insignias en tarjetas por tipo
  whiteAlpha85: 'rgba(255, 255, 255, 0.85)',
  whiteAlpha48: 'rgba(255, 255, 255, 0.48)',
  whiteAlpha22: 'rgba(255, 255, 255, 0.22)',
  slate100Alpha78: 'rgba(244, 246, 248, 0.78)',
  charcoalAlpha72: 'rgba(48, 57, 67, 0.72)',
  charcoalAlpha16: 'rgba(48, 57, 67, 0.16)',

  // English: Tinted backgrounds, subtle borders, and AA accents for the 6 compact Home quick-access cards
  // Español: Fondos tintados, bordes sutiles y acentos AA para las 6 tarjetas compactas de acceso rápido en Home
  qaLightTypesBg: 'rgba(72, 208, 176, 0.12)',
  qaLightTypesBorder: 'rgba(72, 208, 176, 0.34)',
  qaLightTypesAccent: '#1E8E72',
  qaLightGenBg: 'rgba(88, 171, 246, 0.12)',
  qaLightGenBorder: 'rgba(88, 171, 246, 0.34)',
  qaLightGenAccent: '#2474C4',
  qaLightTopBg: 'rgba(124, 83, 140, 0.12)',
  qaLightTopBorder: 'rgba(124, 83, 140, 0.32)',
  qaLightTopAccent: '#6B427B',
  qaLightItemsBg: 'rgba(232, 155, 60, 0.12)',
  qaLightItemsBorder: 'rgba(232, 155, 60, 0.34)',
  qaLightItemsAccent: '#B86E14',
  qaLightCompareBg: 'rgba(91, 107, 225, 0.12)',
  qaLightCompareBorder: 'rgba(91, 107, 225, 0.34)',
  qaLightCompareAccent: '#4352C4',
  qaLightJudgeBg: 'rgba(14, 165, 164, 0.12)',
  qaLightJudgeBorder: 'rgba(14, 165, 164, 0.34)',
  qaLightJudgeAccent: '#0A7E7D',

  qaDarkTypesBg: 'rgba(72, 208, 176, 0.18)',
  qaDarkTypesBorder: 'rgba(72, 208, 176, 0.40)',
  qaDarkTypesAccent: '#6CE0C3',
  qaDarkGenBg: 'rgba(88, 171, 246, 0.18)',
  qaDarkGenBorder: 'rgba(88, 171, 246, 0.40)',
  qaDarkGenAccent: '#7CC0FF',
  qaDarkTopBg: 'rgba(124, 83, 140, 0.22)',
  qaDarkTopBorder: 'rgba(192, 148, 212, 0.40)',
  qaDarkTopAccent: '#C094D4',
  qaDarkItemsBg: 'rgba(232, 155, 60, 0.18)',
  qaDarkItemsBorder: 'rgba(232, 155, 60, 0.40)',
  qaDarkItemsAccent: '#F5B763',
  qaDarkCompareBg: 'rgba(91, 107, 225, 0.20)',
  qaDarkCompareBorder: 'rgba(142, 155, 245, 0.42)',
  qaDarkCompareAccent: '#8E9BF5',
  qaDarkJudgeBg: 'rgba(14, 165, 164, 0.18)',
  qaDarkJudgeBorder: 'rgba(58, 210, 208, 0.40)',
  qaDarkJudgeAccent: '#3AD2D0',

  // English: Metallic podium medal colors and integrated Top Tier sort pill surfaces
  // Español: Colores metálicos de medallas de podio y superficies de la píldora de orden en Top Tier
  medalGold: '#F4C430',
  medalGoldRim: '#C9930B',
  medalSilver: '#D4DBE3',
  medalSilverRim: '#8C99A8',
  medalBronze: '#D68B50',
  medalBronzeRim: '#995826',
  medalDarkGold: '#E8B828',
  medalDarkGoldRim: '#A67A08',
  medalDarkSilver: '#B8C4D0',
  medalDarkSilverRim: '#707D8C',
  medalDarkBronze: '#C47B43',
  medalDarkBronzeRim: '#854B1E',
  medalText: '#1F252E',
  topTierSortLightBorder: 'rgba(124, 83, 140, 0.30)',
  topTierSortDarkBg: 'rgba(192, 148, 212, 0.18)',
  topTierSortDarkBorder: 'rgba(192, 148, 212, 0.38)',
  topTierSortDarkText: '#D4B3E8',

  // English: WCAG 2.1 AA translucent chip surfaces and borders for the Hero special forms selector
  // Español: Superficies y bordes translúcidos WCAG 2.1 AA para el selector de formas especiales del Hero
  formChipLightBg: 'rgba(18, 20, 23, 0.56)',
  formChipDarkBg: 'rgba(18, 20, 23, 0.64)',
  formChipLightBorder: 'rgba(255, 255, 255, 0.28)',
  formChipDarkBorder: 'rgba(255, 255, 255, 0.24)',
  formChipDarkActiveBorder: 'rgba(255, 255, 255, 0.45)',
} as const;

// English: Shared Pokémon type color dictionary invariant across color schemes
// Español: Diccionario compartido de colores por tipo Pokémon invariante entre modos de color
const pokemonTypeColors = {
  grass: rawPalette.typeGrass,
  fire: rawPalette.typeFire,
  water: rawPalette.typeWater,
  electric: rawPalette.typeElectric,
  poison: rawPalette.typePoison,
  normal: rawPalette.typeNormal,
  ice: rawPalette.typeIce,
  fighting: rawPalette.typeFighting,
  ground: rawPalette.typeGround,
  flying: rawPalette.typeFlying,
  psychic: rawPalette.typePsychic,
  bug: rawPalette.typeBug,
  rock: rawPalette.typeRock,
  ghost: rawPalette.typeGhost,
  dragon: rawPalette.typeDragon,
  dark: rawPalette.typeDark,
  steel: rawPalette.typeSteel,
  fairy: rawPalette.typeFairy,
} as const;

// English: Union of all supported Pokémon type keys and compact Home quick-access card identifiers
// Español: Unión de todas las claves de tipos Pokémon e identificadores de tarjetas de acceso rápido en Home
export type PokemonTypeKey = keyof typeof pokemonTypeColors;
export type HomeQuickAccessKey = 'types' | 'generations' | 'topTier' | 'items' | 'compare' | 'statsJudge';
export type TypeCardContrastTone = 'dark' | 'light';

// English: Tinted surface, border, and accessible accent color triple for a Home quick-access card
// Español: Trío de superficie tintada, borde y acento accesible para una tarjeta de acceso rápido en Home
export interface QuickAccessToken {
  bg: string;
  border: string;
  accent: string;
}

// English: Bright light-mode Pokémon types that require dark typography for WCAG AA readability
// Español: Tipos Pokémon luminosos en modo claro que requieren tipografía oscura para legibilidad WCAG AA
export const LIGHT_SURFACE_POKEMON_TYPES: ReadonlySet<PokemonTypeName> = new Set<PokemonTypeName>([
  'electric',
  'ice',
  'ground',
  'normal',
  'steel',
  'bug',
  'rock',
]);

// English: Semantic color contract shared by light and dark themes
// Español: Contrato semántico de colores compartido por los temas claro y oscuro
export interface ColorPalette {
  background: string;
  surface: string;
  surfaceAlt: string;
  surfaceSubtle: string;
  surfaceMuted: string;
  border: string;
  borderStrong: string;
  cardBorder: string;
  heroBackground: string;
  spriteBackdrop: string;
  pokemonCardShadow: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textSubtle: string;
  textInverse: string;
  overlay: string;
  overlayLight: string;
  overlaySubtle: string;
  overlayMedium: string;
  shadow: string;
  transparent: string;
  primary: string;
  primarySoft: string;
  secondary: string;
  tertiary: string;
  quaternary: string;
  accentPurple: string;
  shinyGold: string;
  badgeSoftGreen: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
  types: Record<PokemonTypeKey, string>;
  moveCategories: {
    physical: string;
    special: string;
    status: string;
  };
  matchupBadges: {
    superWeak: string;
    weak: string;
    resistant: string;
    superResistant: string;
    immune: string;
  };
  gender: {
    male: string;
    female: string;
    neutral: string;
  };
  specialBadges: {
    legendary: string;
    mythical: string;
    baby: string;
  };
  abilityHidden: string;
  itemCategories: {
    berries: string;
    pokeballs: string;
    heldBattle: string;
    evolution: string;
    medicine: string;
    machines: string;
    other: string;
  };
  berryFlavors: {
    spicy: string;
    dry: string;
    sweet: string;
    bitter: string;
    sour: string;
  };
  encounterChance: {
    high: string;
    medium: string;
    low: string;
  };
  compare: {
    winnerSurface: string;
    winnerAccent: string;
    tieAccent: string;
    slotEmptyBg: string;
    slotBorder: string;
  };
  searchActions: {
    favoriteActiveBg: string;
    compareActiveBg: string;
    compareActiveText: string;
    limitBannerBg: string;
    limitBannerBorder: string;
    limitBannerText: string;
    footerBg: string;
  };
  newsTopics: {
    all: string;
    general: string;
    tcg: string;
    games: string;
    anime: string;
    magazines: string;
    deals: string;
    competitive: string;
    other: string;
  };
  statsJudge: {
    best: string;
    hyperTrained: string;
    fantastic: string;
    veryGood: string;
    prettyGood: string;
    decent: string;
    noGood: string;
    strategicZero: string;
    verdictSurface: string;
  };
  categories: {
    types: string;
    generations: string;
    favorites: string;
    topTier: string;
    items: string;
    compare: string;
    statsJudge: string;
    locations: string;
  };
  typeCardSurfaces: Record<PokemonTypeKey, string>;
  typeCardContrast: {
    lightText: string;
    lightIdText: string;
    darkText: string;
    darkIdText: string;
    heartBadgeOnLight: string;
    heartBadgeOnDark: string;
    darkBadgeBg: string;
  };
  quickAccess: Record<HomeQuickAccessKey, QuickAccessToken>;
  topTierMedals: {
    gold: string;
    goldRim: string;
    silver: string;
    silverRim: string;
    bronze: string;
    bronzeRim: string;
    medalText: string;
  };
  topTierSort: {
    bg: string;
    border: string;
    text: string;
  };
  formSelector: {
    chipBg: string;
    chipBorder: string;
    chipText: string;
    chipActiveBg: string;
    chipActiveBorder: string;
    chipActiveText: string;
    loadingIndicator: string;
  };
}

// English: Light mode semantic color palette
// Español: Paleta de colores semánticos para modo claro
export const lightColors: ColorPalette = {
  background: rawPalette.white,
  surface: rawPalette.white,
  surfaceAlt: rawPalette.grey100,
  surfaceSubtle: rawPalette.grey50,
  surfaceMuted: rawPalette.grey150,
  border: rawPalette.grey200,
  borderStrong: rawPalette.grey300,
  cardBorder: rawPalette.transparent,
  heroBackground: rawPalette.coralRed,
  spriteBackdrop: rawPalette.grey50,
  pokemonCardShadow: rawPalette.blackAlpha12,
  textPrimary: rawPalette.charcoal900,
  textSecondary: rawPalette.charcoal800,
  textMuted: rawPalette.grey500,
  textSubtle: rawPalette.grey400,
  textInverse: rawPalette.white,
  overlay: rawPalette.blackAlpha50,
  overlayLight: rawPalette.whiteAlpha20,
  overlaySubtle: rawPalette.whiteAlpha10,
  overlayMedium: rawPalette.whiteAlpha40,
  shadow: rawPalette.black,
  transparent: rawPalette.transparent,
  primary: rawPalette.coralRed,
  primarySoft: rawPalette.coralRedAlpha10,
  secondary: rawPalette.mintGreen,
  tertiary: rawPalette.skyBlue,
  quaternary: rawPalette.sunYellow,
  accentPurple: rawPalette.royalPurple,
  shinyGold: rawPalette.shinyGold,
  badgeSoftGreen: rawPalette.mintAlpha20,
  success: rawPalette.mintGreen,
  warning: rawPalette.sunYellow,
  danger: rawPalette.typeFire,
  info: rawPalette.skyBlue,
  types: pokemonTypeColors,
  moveCategories: {
    physical: rawPalette.movePhysical,
    special: rawPalette.moveSpecial,
    status: rawPalette.moveStatus,
  },
  matchupBadges: {
    superWeak: rawPalette.matchupSuperWeak,
    weak: rawPalette.matchupWeak,
    resistant: rawPalette.matchupResistant,
    superResistant: rawPalette.matchupSuperResistant,
    immune: rawPalette.matchupImmune,
  },
  gender: {
    male: rawPalette.genderMale,
    female: rawPalette.genderFemale,
    neutral: rawPalette.slate400,
  },
  specialBadges: {
    legendary: rawPalette.specialLegendary,
    mythical: rawPalette.specialMythical,
    baby: rawPalette.specialBaby,
  },
  abilityHidden: rawPalette.royalPurple,
  itemCategories: {
    berries: rawPalette.itemBerries,
    pokeballs: rawPalette.itemPokeballs,
    heldBattle: rawPalette.itemHeldBattle,
    evolution: rawPalette.itemEvolution,
    medicine: rawPalette.itemMedicine,
    machines: rawPalette.itemMachines,
    other: rawPalette.itemOther,
  },
  berryFlavors: {
    spicy: rawPalette.flavorSpicy,
    dry: rawPalette.flavorDry,
    sweet: rawPalette.flavorSweet,
    bitter: rawPalette.flavorBitter,
    sour: rawPalette.flavorSour,
  },
  encounterChance: {
    high: rawPalette.encounterHigh,
    medium: rawPalette.encounterMedium,
    low: rawPalette.encounterLow,
  },
  compare: {
    winnerSurface: rawPalette.compareWinnerLight,
    winnerAccent: rawPalette.cobaltIndigo,
    tieAccent: rawPalette.itemHeldBattle,
    slotEmptyBg: rawPalette.slate100,
    slotBorder: rawPalette.grey300,
  },
  searchActions: {
    favoriteActiveBg: rawPalette.coralRedAlpha10,
    compareActiveBg: rawPalette.cobaltIndigo,
    compareActiveText: rawPalette.white,
    limitBannerBg: rawPalette.amberAlpha12,
    limitBannerBorder: rawPalette.itemHeldBattle,
    limitBannerText: rawPalette.amberDark,
    footerBg: rawPalette.grey50,
  },
  newsTopics: {
    all: rawPalette.coralRed,
    games: rawPalette.encounterHigh,
    tcg: rawPalette.itemEvolution,
    competitive: rawPalette.cobaltIndigo,
    anime: rawPalette.flavorSweet,
    deals: rawPalette.itemPokeballs,
    magazines: rawPalette.itemHeldBattle,
    general: rawPalette.oceanBlue,
    other: rawPalette.itemOther,
  },
  statsJudge: {
    best: rawPalette.encounterHigh,
    hyperTrained: rawPalette.itemMedicine,
    fantastic: rawPalette.oceanBlue,
    veryGood: rawPalette.itemMachines,
    prettyGood: rawPalette.itemHeldBattle,
    decent: rawPalette.matchupWeak,
    noGood: rawPalette.matchupSuperWeak,
    strategicZero: rawPalette.cobaltIndigo,
    verdictSurface: rawPalette.tealAlpha12,
  },
  categories: {
    types: rawPalette.mintGreen,
    generations: rawPalette.oceanBlue,
    favorites: rawPalette.coralRed,
    topTier: rawPalette.royalPurple,
    items: rawPalette.warmAmber,
    compare: rawPalette.cobaltIndigo,
    statsJudge: rawPalette.itemMedicine,
    locations: rawPalette.coralRed,
  },
  typeCardSurfaces: {
    grass: rawPalette.cardLightGrass,
    fire: rawPalette.cardLightFire,
    water: rawPalette.cardLightWater,
    electric: rawPalette.cardLightElectric,
    poison: rawPalette.cardLightPoison,
    normal: rawPalette.cardLightNormal,
    ice: rawPalette.cardLightIce,
    fighting: rawPalette.cardLightFighting,
    ground: rawPalette.cardLightGround,
    flying: rawPalette.cardLightFlying,
    psychic: rawPalette.cardLightPsychic,
    bug: rawPalette.cardLightBug,
    rock: rawPalette.cardLightRock,
    ghost: rawPalette.cardLightGhost,
    dragon: rawPalette.cardLightDragon,
    dark: rawPalette.cardLightDark,
    steel: rawPalette.cardLightSteel,
    fairy: rawPalette.cardLightFairy,
  },
  typeCardContrast: {
    lightText: rawPalette.white,
    lightIdText: rawPalette.whiteAlpha85,
    darkText: rawPalette.charcoal900,
    darkIdText: rawPalette.charcoalAlpha72,
    heartBadgeOnLight: rawPalette.whiteAlpha48,
    heartBadgeOnDark: rawPalette.whiteAlpha22,
    darkBadgeBg: rawPalette.charcoalAlpha16,
  },
  quickAccess: {
    types: { bg: rawPalette.qaLightTypesBg, border: rawPalette.qaLightTypesBorder, accent: rawPalette.qaLightTypesAccent },
    generations: { bg: rawPalette.qaLightGenBg, border: rawPalette.qaLightGenBorder, accent: rawPalette.qaLightGenAccent },
    topTier: { bg: rawPalette.qaLightTopBg, border: rawPalette.qaLightTopBorder, accent: rawPalette.qaLightTopAccent },
    items: { bg: rawPalette.qaLightItemsBg, border: rawPalette.qaLightItemsBorder, accent: rawPalette.qaLightItemsAccent },
    compare: { bg: rawPalette.qaLightCompareBg, border: rawPalette.qaLightCompareBorder, accent: rawPalette.qaLightCompareAccent },
    statsJudge: { bg: rawPalette.qaLightJudgeBg, border: rawPalette.qaLightJudgeBorder, accent: rawPalette.qaLightJudgeAccent },
  },
  topTierMedals: {
    gold: rawPalette.medalGold,
    goldRim: rawPalette.medalGoldRim,
    silver: rawPalette.medalSilver,
    silverRim: rawPalette.medalSilverRim,
    bronze: rawPalette.medalBronze,
    bronzeRim: rawPalette.medalBronzeRim,
    medalText: rawPalette.medalText,
  },
  topTierSort: {
    bg: rawPalette.qaLightTopBg,
    border: rawPalette.topTierSortLightBorder,
    text: rawPalette.qaLightTopAccent,
  },
  formSelector: {
    chipBg: rawPalette.formChipLightBg,
    chipBorder: rawPalette.formChipLightBorder,
    chipText: rawPalette.white,
    chipActiveBg: rawPalette.white,
    chipActiveBorder: rawPalette.white,
    chipActiveText: rawPalette.charcoal900,
    loadingIndicator: rawPalette.charcoal900,
  },
};

// English: Dark mode semantic color palette
// Español: Paleta de colores semánticos para modo oscuro
export const darkColors: ColorPalette = {
  background: rawPalette.slate900,
  surface: rawPalette.slate800,
  surfaceAlt: rawPalette.slate850,
  surfaceSubtle: rawPalette.slate750,
  surfaceMuted: rawPalette.slate700,
  border: rawPalette.slate650,
  borderStrong: rawPalette.slate600,
  cardBorder: rawPalette.slate650,
  heroBackground: rawPalette.heroDarkRed,
  spriteBackdrop: rawPalette.whiteAlpha06,
  pokemonCardShadow: rawPalette.blackAlpha28,
  textPrimary: rawPalette.slate100,
  textSecondary: rawPalette.slate200,
  textMuted: rawPalette.slate400,
  textSubtle: rawPalette.slate400,
  textInverse: rawPalette.white,
  overlay: rawPalette.blackAlpha70,
  overlayLight: rawPalette.whiteAlpha20,
  overlaySubtle: rawPalette.whiteAlpha10,
  overlayMedium: rawPalette.whiteAlpha40,
  shadow: rawPalette.black,
  transparent: rawPalette.transparent,
  primary: rawPalette.coralRed,
  primarySoft: rawPalette.coralRedAlpha10,
  secondary: rawPalette.mintGreen,
  tertiary: rawPalette.skyBlue,
  quaternary: rawPalette.sunYellow,
  accentPurple: rawPalette.royalPurple,
  shinyGold: rawPalette.shinyGold,
  badgeSoftGreen: rawPalette.mintAlpha20,
  success: rawPalette.mintGreen,
  warning: rawPalette.sunYellow,
  danger: rawPalette.typeFire,
  info: rawPalette.skyBlue,
  types: pokemonTypeColors,
  moveCategories: {
    physical: rawPalette.movePhysical,
    special: rawPalette.moveSpecial,
    status: rawPalette.moveStatus,
  },
  matchupBadges: {
    superWeak: rawPalette.matchupSuperWeak,
    weak: rawPalette.matchupWeak,
    resistant: rawPalette.matchupResistant,
    superResistant: rawPalette.matchupSuperResistant,
    immune: rawPalette.matchupImmune,
  },
  gender: {
    male: rawPalette.genderMale,
    female: rawPalette.genderFemale,
    neutral: rawPalette.slate400,
  },
  specialBadges: {
    legendary: rawPalette.specialLegendary,
    mythical: rawPalette.specialMythical,
    baby: rawPalette.specialBaby,
  },
  abilityHidden: rawPalette.royalPurple,
  itemCategories: {
    berries: rawPalette.itemBerries,
    pokeballs: rawPalette.itemPokeballs,
    heldBattle: rawPalette.itemHeldBattle,
    evolution: rawPalette.itemEvolution,
    medicine: rawPalette.itemMedicine,
    machines: rawPalette.itemMachines,
    other: rawPalette.itemOther,
  },
  berryFlavors: {
    spicy: rawPalette.flavorSpicy,
    dry: rawPalette.flavorDry,
    sweet: rawPalette.flavorSweet,
    bitter: rawPalette.flavorBitter,
    sour: rawPalette.flavorSour,
  },
  encounterChance: {
    high: rawPalette.encounterHigh,
    medium: rawPalette.encounterMedium,
    low: rawPalette.encounterLow,
  },
  compare: {
    winnerSurface: rawPalette.compareWinnerDark,
    winnerAccent: rawPalette.cobaltIndigo,
    tieAccent: rawPalette.itemHeldBattle,
    slotEmptyBg: rawPalette.slate750,
    slotBorder: rawPalette.slate600,
  },
  searchActions: {
    favoriteActiveBg: rawPalette.coralRedAlpha20,
    compareActiveBg: rawPalette.cobaltIndigo,
    compareActiveText: rawPalette.white,
    limitBannerBg: rawPalette.amberAlpha22,
    limitBannerBorder: rawPalette.itemHeldBattle,
    limitBannerText: rawPalette.sunYellow,
    footerBg: rawPalette.slate850,
  },
  newsTopics: {
    all: rawPalette.coralRed,
    games: rawPalette.encounterHigh,
    tcg: rawPalette.itemEvolution,
    competitive: rawPalette.cobaltIndigo,
    anime: rawPalette.flavorSweet,
    deals: rawPalette.itemPokeballs,
    magazines: rawPalette.itemHeldBattle,
    general: rawPalette.oceanBlue,
    other: rawPalette.itemOther,
  },
  statsJudge: {
    best: rawPalette.encounterHigh,
    hyperTrained: rawPalette.itemMedicine,
    fantastic: rawPalette.oceanBlue,
    veryGood: rawPalette.itemMachines,
    prettyGood: rawPalette.itemHeldBattle,
    decent: rawPalette.matchupWeak,
    noGood: rawPalette.matchupSuperWeak,
    strategicZero: rawPalette.cobaltIndigo,
    verdictSurface: rawPalette.tealAlpha20,
  },
  categories: {
    types: rawPalette.mintGreen,
    generations: rawPalette.oceanBlue,
    favorites: rawPalette.coralRed,
    topTier: rawPalette.royalPurple,
    items: rawPalette.warmAmber,
    compare: rawPalette.cobaltIndigo,
    statsJudge: rawPalette.itemMedicine,
    locations: rawPalette.coralRed,
  },
  typeCardSurfaces: {
    grass: rawPalette.cardDarkGrass,
    fire: rawPalette.cardDarkFire,
    water: rawPalette.cardDarkWater,
    electric: rawPalette.cardDarkElectric,
    poison: rawPalette.cardDarkPoison,
    normal: rawPalette.cardDarkNormal,
    ice: rawPalette.cardDarkIce,
    fighting: rawPalette.cardDarkFighting,
    ground: rawPalette.cardDarkGround,
    flying: rawPalette.cardDarkFlying,
    psychic: rawPalette.cardDarkPsychic,
    bug: rawPalette.cardDarkBug,
    rock: rawPalette.cardDarkRock,
    ghost: rawPalette.cardDarkGhost,
    dragon: rawPalette.cardDarkDragon,
    dark: rawPalette.cardDarkDark,
    steel: rawPalette.cardDarkSteel,
    fairy: rawPalette.cardDarkFairy,
  },
  typeCardContrast: {
    lightText: rawPalette.slate100,
    lightIdText: rawPalette.slate100Alpha78,
    darkText: rawPalette.charcoal900,
    darkIdText: rawPalette.charcoalAlpha72,
    heartBadgeOnLight: rawPalette.whiteAlpha48,
    heartBadgeOnDark: rawPalette.whiteAlpha22,
    darkBadgeBg: rawPalette.charcoalAlpha16,
  },
  quickAccess: {
    types: { bg: rawPalette.qaDarkTypesBg, border: rawPalette.qaDarkTypesBorder, accent: rawPalette.qaDarkTypesAccent },
    generations: { bg: rawPalette.qaDarkGenBg, border: rawPalette.qaDarkGenBorder, accent: rawPalette.qaDarkGenAccent },
    topTier: { bg: rawPalette.qaDarkTopBg, border: rawPalette.qaDarkTopBorder, accent: rawPalette.qaDarkTopAccent },
    items: { bg: rawPalette.qaDarkItemsBg, border: rawPalette.qaDarkItemsBorder, accent: rawPalette.qaDarkItemsAccent },
    compare: { bg: rawPalette.qaDarkCompareBg, border: rawPalette.qaDarkCompareBorder, accent: rawPalette.qaDarkCompareAccent },
    statsJudge: { bg: rawPalette.qaDarkJudgeBg, border: rawPalette.qaDarkJudgeBorder, accent: rawPalette.qaDarkJudgeAccent },
  },
  topTierMedals: {
    gold: rawPalette.medalDarkGold,
    goldRim: rawPalette.medalDarkGoldRim,
    silver: rawPalette.medalDarkSilver,
    silverRim: rawPalette.medalDarkSilverRim,
    bronze: rawPalette.medalDarkBronze,
    bronzeRim: rawPalette.medalDarkBronzeRim,
    medalText: rawPalette.medalText,
  },
  topTierSort: {
    bg: rawPalette.topTierSortDarkBg,
    border: rawPalette.topTierSortDarkBorder,
    text: rawPalette.topTierSortDarkText,
  },
  formSelector: {
    chipBg: rawPalette.formChipDarkBg,
    chipBorder: rawPalette.formChipDarkBorder,
    chipText: rawPalette.slate100,
    chipActiveBg: rawPalette.slate800,
    chipActiveBorder: rawPalette.formChipDarkActiveBorder,
    chipActiveText: rawPalette.slate100,
    loadingIndicator: rawPalette.slate100,
  },
};

// English: Default active color palette used across the design system
// Español: Paleta de colores activa por defecto usada en todo el sistema de diseño
export const colors: ColorPalette = lightColors;

// English: Type guard verifying whether a runtime string is a valid Pokémon type key
// Español: Guardia de tipo que verifica si una cadena en tiempo de ejecución es una clave válida de tipo Pokémon
export const isPokemonTypeKey = (value: string): value is PokemonTypeKey => {
  return Object.prototype.hasOwnProperty.call(pokemonTypeColors, value);
};

// English: Safely resolves the color token for any Pokémon type with a neutral fallback
// Español: Resuelve de forma segura el token de color para cualquier tipo Pokémon con un respaldo neutro
export const getPokemonTypeColor = (
  type: string,
  palette: ColorPalette = colors
): string => {
  const normalizedType = type.trim().toLowerCase();
  if (isPokemonTypeKey(normalizedType)) {
    return palette.types[normalizedType];
  }
  return palette.textSubtle;
};

// English: Pure deterministic contrast resolver returning 'dark' or 'light' typography for type cards
// Español: Resolutor puro determinista de contraste devolviendo tipografía 'dark' o 'light' para tarjetas por tipo
export const getTypeCardContrastTone = (
  primaryType: PokemonTypeName | undefined,
  isDark: boolean
): TypeCardContrastTone => {
  if (isDark) return 'light';
  if (primaryType && LIGHT_SURFACE_POKEMON_TYPES.has(primaryType)) return 'dark';
  return 'light';
};
