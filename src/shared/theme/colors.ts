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

// English: Union of all supported Pokémon type keys
// Español: Unión de todas las claves de tipos Pokémon soportadas
export type PokemonTypeKey = keyof typeof pokemonTypeColors;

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
