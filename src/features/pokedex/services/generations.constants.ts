import { getOfficialArtworkUrl } from '@/shared/api';
import type { PokemonTypeName } from '@/shared/types';
import type { GenerationInfo, GenerationStarter } from '../types/pokedex.types';

// English: Helper that builds a typed starter preview using the centralized official artwork builder
// Español: Auxiliar que construye una vista previa de inicial tipada usando el constructor centralizado de ilustraciones oficiales
const createStarter = (id: number): GenerationStarter => ({
    id,
    imageUrl: getOfficialArtworkUrl(id),
});

// English: Canonical ordered catalog of the 18 elemental Pokémon types
// Español: Catálogo canónico ordenado de los 18 tipos elementales Pokémon
export const CANONICAL_POKEMON_TYPES: readonly PokemonTypeName[] = [
    'grass',
    'fire',
    'water',
    'electric',
    'poison',
    'normal',
    'ice',
    'fighting',
    'ground',
    'flying',
    'psychic',
    'bug',
    'rock',
    'ghost',
    'dragon',
    'dark',
    'steel',
    'fairy',
] as const;

// English: Catalog of all 9 Pokémon generations and their starter trios with centralized artwork URLs
// Español: Catálogo de las 9 generaciones Pokémon y sus tríos iniciales con URLs de ilustraciones centralizadas
export const GENERATIONS: readonly GenerationInfo[] = [
    {
        id: 1,
        name: 'Generation I',
        region: 'Kanto',
        starters: [createStarter(1), createStarter(4), createStarter(7)],
    },
    {
        id: 2,
        name: 'Generation II',
        region: 'Johto',
        starters: [createStarter(152), createStarter(155), createStarter(158)],
    },
    {
        id: 3,
        name: 'Generation III',
        region: 'Hoenn',
        starters: [createStarter(252), createStarter(255), createStarter(258)],
    },
    {
        id: 4,
        name: 'Generation IV',
        region: 'Sinnoh',
        starters: [createStarter(387), createStarter(390), createStarter(393)],
    },
    {
        id: 5,
        name: 'Generation V',
        region: 'Unova',
        starters: [createStarter(495), createStarter(498), createStarter(501)],
    },
    {
        id: 6,
        name: 'Generation VI',
        region: 'Kalos',
        starters: [createStarter(650), createStarter(653), createStarter(656)],
    },
    {
        id: 7,
        name: 'Generation VII',
        region: 'Alola',
        starters: [createStarter(722), createStarter(725), createStarter(728)],
    },
    {
        id: 8,
        name: 'Generation VIII',
        region: 'Galar',
        starters: [createStarter(810), createStarter(813), createStarter(816)],
    },
    {
        id: 9,
        name: 'Generation IX',
        region: 'Paldea',
        starters: [createStarter(906), createStarter(909), createStarter(912)],
    },
] as const;
