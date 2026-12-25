import { normalizeSearchText } from '@/shared/api';
import {
    ORDERED_NEWS_TOPICS,
    type NewsArticle,
    type NewsTopicCounts,
    type NewsTopicFilter,
    type NewsTopicId,
} from '../types/news.types';

// English: Specific non-fallback topics evaluated before general announcements and catch-all other
// Español: Temas específicos evaluados antes de anuncios generales y el respaldo incondicional otros
type SpecificNewsTopicId = Exclude<NewsTopicId, 'general' | 'other'>;

// English: Precompiled rule bundle matching Latin word-bounded regexes and exact CJK/Hangul tokens
// Español: Conjunto precompilado de reglas con regex de límites de palabra latinos y tokens exactos CJK/Hangul
interface TopicRuleSet {
    readonly patterns: readonly RegExp[];
    readonly cjkTokens: readonly string[];
}

// English: Input payload accepted by the deterministic news article classifier
// Español: Entrada aceptada por el clasificador determinista de artículos de noticias
export interface NewsClassificationInput {
    readonly title: string;
    readonly description?: string;
    readonly categories?: readonly string[];
}

// English: Result of separating a Google News headline from its trailing publisher suffix
// Español: Resultado de separar un titular de Google News de su sufijo final del medio de comunicación
export interface SplitHeadlineResult {
    readonly headline: string;
    readonly publisher: string;
}

// English: Deterministic classification outcome guaranteeing 1..2 topics and a single primary badge topic
// Español: Resultado determinista de clasificación garantizando 1..2 temas y un único tema principal visual
export interface ClassifiedNewsTopics {
    readonly primaryTopic: NewsTopicId;
    readonly topics: readonly NewsTopicId[];
}

// English: Scoring weights, thresholds, and multi-topic caps defined for the deterministic classifier
// Español: Pesos de puntuación, umbrales y límites multi-tema definidos para el clasificador determinista
const HEADLINE_SIGNAL_WEIGHT = 3;
const CATEGORY_SIGNAL_WEIGHT = 3;
const PUBLISHER_SIGNAL_WEIGHT = 2;
const DESCRIPTION_SIGNAL_WEIGHT = 1;
const MULTI_HIT_FIELD_BONUS = 1;
const MIN_TOPIC_SCORE = 3;
const SECONDARY_TOPIC_MIN_RATIO = 0.5;
const MAX_PUBLISHER_LENGTH = 50;
const MAX_UNICODE_CODE_POINT = 0x10ffff;

// English: Specificity tie-break order prioritizing narrower topics over broader ones on equal scores
// Español: Orden de desempate por especificidad priorizando temas más acotados sobre los generales en empate
const SPECIFIC_TOPICS_BY_PRIORITY: readonly SpecificNewsTopicId[] = [
    'competitive',
    'deals',
    'magazines',
    'tcg',
    'anime',
    'games',
] as const;

// English: Stable empty article list reused when a topic filter matches zero articles
// Español: Lista vacía estable de artículos reutilizada cuando un filtro de tema no tiene coincidencias
const EMPTY_FILTERED_ARTICLES: readonly NewsArticle[] = [];

// English: Precompiled HTML tag, entity, and whitespace cleanup patterns
// Español: Patrones precompilados para limpieza de etiquetas HTML, entidades y espacios
const HTML_SCRIPT_OR_STYLE_REGEX = /<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi;
const HTML_TAG_REGEX = /<[^>]+>/g;
// English: Named HTML entity lookup table decoded without external DOM dependencies
// Español: Tabla de decodificación de entidades HTML nombradas sin dependencias externas de DOM
const NAMED_HTML_ENTITY_REGEX =
    /&(amp|quot|apos|nbsp|lt|gt|ndash|mdash|lsquo|rsquo|ldquo|rdquo|hellip|eacute);/gi;
const DECIMAL_HTML_ENTITY_REGEX = /&#(\d+);/g;
const HEX_HTML_ENTITY_REGEX = /&#x([0-9a-f]+);/gi;
const COLLAPSE_WHITESPACE_REGEX = /\s+/g;

// English: Lookup map translating common named HTML entities into plain Unicode characters
// Español: Mapa de traducción de entidades HTML nombradas comunes a caracteres Unicode planos
const NAMED_HTML_ENTITIES: Readonly<Record<string, string>> = {
    amp: '&',
    quot: '"',
    apos: "'",
    nbsp: ' ',
    lt: '<',
    gt: '>',
    ndash: '–',
    mdash: '—',
    lsquo: "'",
    rsquo: "'",
    ldquo: '"',
    rdquo: '"',
    hellip: '...',
    eacute: 'é',
};

// English: Trailing Google News publisher separator candidates checked in priority order
// Español: Separadores finales candidatos del medio en Google News verificados en orden de prioridad
const PUBLISHER_SEPARATORS: readonly string[] = [' - ', ' | ', ' – ', ' — '] as const;

// English: Generic RSS category labels carrying no topical signal (pre-normalized for NFD/CJK parity)
// Español: Etiquetas genéricas de categoría RSS sin señal temática (pre-normalizadas para paridad NFD/CJK)
const IGNORED_RSS_CATEGORIES: ReadonlySet<string> = new Set<string>(
    [
        'pokemon',
        'news',
        'noticias',
        'actualites',
        'nachrichten',
        'notizie',
        'general',
        'entertainment',
        'entretenimiento',
        'ニュース',
        '뉴스',
        '新闻',
        '新聞',
    ].map(normalizeSearchText)
);

// English: Strict whitelist entry binding a normalized monographic publisher token to its specific topic
// Español: Entrada de lista blanca estricta que vincula un medio monográfico normalizado con su tema específico
interface MonographicPublisherRule {
    readonly token: string;
    readonly topic: SpecificNewsTopicId;
}

// English: Raw monographic publisher definitions pre-normalized once at module load
// Español: Definiciones crudas de medios monográficos pre-normalizadas una sola vez al cargar el módulo
const RAW_MONOGRAPHIC_PUBLISHERS: readonly MonographicPublisherRule[] = [
    { token: 'pokebeach', topic: 'tcg' },
    { token: 'tcgplayer', topic: 'tcg' },
    { token: 'justinbasil', topic: 'tcg' },
    { token: 'pokeguardian', topic: 'tcg' },
    { token: 'victory road', topic: 'competitive' },
    { token: 'limitless', topic: 'competitive' },
    { token: 'anime news network', topic: 'anime' },
    { token: 'crunchyroll', topic: 'anime' },
    { token: 'corocoro', topic: 'magazines' },
    { token: 'slickdeals', topic: 'deals' },
    { token: 'deku deals', topic: 'deals' },
];

// English: Strict whitelist of monographic publishers whose name alone adds publisher-weight topical signal
// Español: Lista blanca estricta de medios monográficos cuyo nombre aporta señal temática de peso de medio
const MONOGRAPHIC_PUBLISHERS: readonly MonographicPublisherRule[] =
    RAW_MONOGRAPHIC_PUBLISHERS.map(
        (entry): MonographicPublisherRule => ({
            token: normalizeSearchText(entry.token),
            topic: entry.topic,
        })
    );

// English: Normalizes CJK/Hangul tokens once at module load so NFD input matches katakana dakuten and Hangul Jamo
// Español: Normaliza los tokens CJK/Hangul una vez al cargar para que la entrada NFD coincida con katakana y Hangul
const buildTopicRuleSet = (
    patterns: readonly RegExp[],
    cjkTokens: readonly string[]
): TopicRuleSet => ({
    patterns,
    cjkTokens: cjkTokens.map(normalizeSearchText),
});

// English: Precompiled multilingual rules for the 6 specific topics, general announcements, and merchandising other
// Español: Reglas multilingües precompiladas para los 6 temas específicos, anuncios generales y otros de merchandising
const TOPIC_RULES: Readonly<Record<NewsTopicId, TopicRuleSet>> = {
    tcg: buildTopicRuleSet(
        [
            /\btcg\b/,
            /\bjcc\b/,
            /\bgcc\b/,
            /\btrading cards?\b/,
            /\bboosters?\b/,
            /\belite trainer box(?:es)?\b/,
            /\betbs?\b/,
            /\b(?:card|tcg|jcc|gcc) sets?\b/,
            /\b(?:tcg|card|jcc|gcc) expansions?\b/,
            /\bexpansion (?:pack|set|box)s?\b/,
            /\bpromo cards?\b/,
            /\bdecks?\b/,
            /\bpokebeach\b/,
            /\bcartas?\b/,
            /\bsobres?\b/,
            /\bbarajas?\b/,
            /\bmazos?\b/,
            /\bsammelkartenspiel\b/,
            /\bcartes? pokemon\b/,
            /\bgioco di carte\b/,
            /\bbustin[ae]\b/,
            /\bestampas ilustradas\b/,
            /\bcard game\b/,
        ],
        [
            'ポケカ',
            'カードゲーム',
            '拡張パック',
            '強化拡張パック',
            'ハイクラスパック',
            '構築済みデッキ',
            'トレカ',
            '포켓몬 카드',
            '포켓몬카드',
            '확장팩',
            '부스터 팩',
            '부스터팩',
            '카드 게임',
            '카드게임',
            '集换式卡牌',
            '集換式卡牌',
            '宝可梦卡',
            '寶可夢卡',
            '卡牌游戏',
            '卡牌遊戲',
            '补充包',
            '補充包',
            '卡包',
        ]
    ),
    games: buildTopicRuleSet(
        [
            /\bscarlet\b/,
            /\bviolet\b/,
            /\bescarlata\b/,
            /\bpurpura\b/,
            /\becarlate\b/,
            /\bkarmesin\b/,
            /\bscarlatto\b/,
            /\bvioletto\b/,
            /\blegends[\s:-]+z-?a\b/,
            /\bleyendas\b/,
            /\blegendes\b/,
            /\blegenden\b/,
            /\bleggende\b/,
            /\bnintendo switch\b/,
            /\bswitch 2\b/,
            /\bpokemon go\b/,
            /\bpokemon unite\b/,
            /\bpokemon sleep\b/,
            /\bpokemon masters\b/,
            /\bcafe remix\b/,
            /\btcg pocket\b/,
            /\bmystery gifts?\b/,
            /\bregalo misterioso\b/,
            /\bcadeau mystere\b/,
            /\bgeheimgeschenk\b/,
            /\bdono segreto\b/,
            /\bdlc\b/,
            /\bpatch(?:es)?\b/,
            /\bupdates?\b/,
            /\bactualizacion(?:es)?\b/,
            /\bmise a jour\b/,
            /\baggiornamento\b/,
            /\braids?\b/,
            /\bincursion(?:es)?\b/,
            /\bcommunity day\b/,
            /\bdia de la comunidad\b/,
            /\bdia comunitario\b/,
            /\bjournee communaute\b/,
            /\bpokedex\b/,
            /\bvideo\s?games?\b/,
            /\bvideojuegos?\b/,
            /\bspiele\b/,
            /\bvideospiel(?:e)?\b/,
            /\bjeux? video\b/,
            /\bvideogioch[io]\b/,
            /\bjogos?\b/,
            /\bgameplay\b/,
        ],
        [
            'スカーレット',
            'バイオレット',
            'レジェンズ',
            'ポケモンgo',
            'ポケポケ',
            'ポケモンユナイト',
            'ポケモンスリープ',
            'ポケモンマスターズ',
            'ふしぎなおくりもの',
            'コミュニティ・デイ',
            'コミュニティデイ',
            'レイドバトル',
            'アップデート',
            '스칼렛',
            '바이올렛',
            '레전즈',
            '포켓몬 go',
            '포켓몬go',
            '포켓몬 유나이트',
            '포켓몬 슬립',
            '이상한 소포',
            '커뮤니티 데이',
            '닌텐도 스위치',
            '비디오 게임',
            '宝可梦 朱',
            '寶可夢 朱',
            '宝可梦朱',
            '寶可夢朱',
            '朱紫',
            '朱/紫',
            '朱／紫',
            '朱・紫',
            '传说',
            '傳說',
            '游戏',
            '遊戲',
            '神秘礼物',
            '神秘禮物',
            '社群日',
            '太晶团体战',
            '太晶團體戰',
            '大集结',
            '大集結',
        ]
    ),
    competitive: buildTopicRuleSet(
        [
            /\bvgc\b/,
            /\bplay!\s*pokemon\b/,
            /\bplay pokemon (?:championship|league|prize|circuit)\b/,
            /\bworlds\b/,
            /\bworld championships?\b/,
            /\bregional championships?\b/,
            /\binternational championships?\b/,
            /\bspecial championships?\b/,
            /\bchampionship series\b/,
            /\beuic\b/,
            /\bnaic\b/,
            /\blaic\b/,
            /\bocic\b/,
            /\bwcs\b/,
            /\bpjcs\b/,
            /\btournaments?\b/,
            /\bmetagame\b/,
            /\bregulation [a-z]\b/,
            /\bcampeonatos?\b/,
            /\bmundial(?:es)?\b/,
            /\btorneos?\b/,
            /\btorneios?\b/,
            /\bcompetitiv[oa]s?\b/,
            /\bturnier(?:e)?\b/,
            /\bmeisterschaft(?:en)?\b/,
            /\btournois?\b/,
            /\bchampionnats?\b/,
            /\btorne[io]\b/,
            /\bcampionat[oi]\b/,
            /\besports?\b/,
        ],
        [
            '大会',
            '選手権',
            'チャンピオンシップス',
            'ワールドチャンピオンシップス',
            'ランクバトル',
            '대회',
            '월드챔피언십',
            '월드 챔피언십',
            '코리안리그',
            '챔피언십',
            '토너먼트',
            '锦标赛',
            '錦標賽',
            '世锦赛',
            '世錦賽',
            '地区赛',
            '地區賽',
            '国际赛',
            '國際賽',
            '世界赛',
            '世界賽',
        ]
    ),
    anime: buildTopicRuleSet(
        [
            /\banime\b/,
            /\bpokemon horizons?\b/,
            /\bhorizontes\b/,
            /\bepisodes?\b/,
            /\bepisodios?\b/,
            /\bepisodi\b/,
            /\bmovies?\b/,
            /\bpeliculas?\b/,
            /\bfilmes?\b/,
            /\bfilms?\b/,
            /\b(?:anime|movie|film|pelicula) trailer\b/,
            /\bnetflix\b/,
            /\bstreaming\b/,
            /\bash ketchum\b/,
            /\bliko\b/,
            /\bliko (?:and|&|y|et|und|e) roy\b/,
            /\banipoke\b/,
            /\bpokemon concierge\b/,
            /\bserie animada\b/,
            /\bserie animee\b/,
            /\bserie animata\b/,
            /\bzeichentrick\b/,
        ],
        [
            'アニメ',
            'アニポケ',
            '映画',
            '劇場版',
            'リコ',
            '애니메이션',
            '포켓몬 호라이즌',
            '극장판',
            '에피소드',
            '动画',
            '動畫',
            '剧场版',
            '劇場版',
            '地平线',
            '地平線',
            '新番',
        ]
    ),
    magazines: buildTopicRuleSet(
        [
            /\bcorocoro\b/,
            /\bmagazines?\b/,
            /\brevistas?\b/,
            /\bmanga\b/,
            /\bfamitsu\b/,
            /\bshonen\b/,
            /\bv-?jump\b/,
            /\bcomics?\b/,
            /\bguidebooks?\b/,
            /\bguia oficial\b/,
            /\bprint issues?\b/,
            /\bedicion impresa\b/,
            /\bzeitschrift(?:en)?\b/,
            /\brevues?\b/,
            /\brivist[ae]\b/,
            /\bfumett[oi]\b/,
            /\bbande dessinee\b/,
            /\bartbooks?\b/,
        ],
        [
            'コロコロ',
            'ファミ通',
            '雑誌',
            'マンガ',
            '漫画',
            'コミック',
            '攻略本',
            'vジャンプ',
            '잡지',
            '만화',
            '코믹스',
            '공략집',
            '코로코로',
            '패미통',
            '杂志',
            '雜誌',
            '漫畫',
            '周刊',
            '週刊',
            '攻略本',
        ]
    ),
    deals: buildTopicRuleSet(
        [
            /\bdeals?\b/,
            /\bdiscounts?\b/,
            /\bsale\b/,
            /\b\d{1,2}\s*%\s*off\b/,
            /\bsave\s+(?:up\s+to\s+)?(?:\d{1,2}\s*%|[$€£¥]\s*\d+|big)\b/,
            /\bprice drops?\b/,
            /\blowest price\b/,
            /\bcoupons?\b/,
            /\bclearance\b/,
            /\bpreorder deals?\b/,
            /\bblack friday\b/,
            /\bprime day\b/,
            /\bcyber monday\b/,
            /\bofertas?\b/,
            /\bdescuentos?\b/,
            /\brebajas?\b/,
            /\bcupon(?:es)?\b/,
            /\bpromocion(?:es)?\b/,
            /\bbaratos?\b/,
            /\bdescontos?\b/,
            /\bpromocao\b/,
            /\bpromocoes\b/,
            /\bpromo\b(?!\s+cards?\b)/,
            /\bsoldes?\b/,
            /\brabatt(?:e)?\b/,
            /\bangebot(?:e)?\b/,
            /\bscont[oi]\b/,
            /\boffert[ae]\b/,
            /\bbon plans?\b/,
            /\bbons plans\b/,
        ],
        [
            'セール',
            '割引',
            '特価',
            '値下げ',
            'クーポン',
            '最安値',
            '할인',
            '특가',
            '세일',
            '쿠폰',
            '최저가',
            '优惠',
            '優惠',
            '特价',
            '特價',
            '折扣',
            '促销',
            '促銷',
            '降价',
            '降價',
        ]
    ),
    general: buildTopicRuleSet(
        [
            /\bpokemon company\b/,
            /\bpokemon presents\b/,
            /\bpokemon day\b/,
            /\bofficial announcement\b/,
            /\bfranchise\b/,
            /\banniversary\b/,
            /\bpress release\b/,
            /\bcomunicado\b/,
            /\banuncio oficial\b/,
            /\baniversario\b/,
            /\bfranquicia\b/,
            /\bfranquia\b/,
            /\bannonce officielle\b/,
            /\bcommunique\b/,
            /\banniversaire\b/,
            /\boffizielle ankundigung\b/,
            /\bjubilaum\b/,
            /\bpressemitteilung\b/,
            /\bannuncio ufficiale\b/,
            /\banniversario\b/,
        ],
        [
            '公式発表',
            'ポケモンプレゼンツ',
            'ポケモンデー',
            '株式会社ポケモン',
            '포켓몬 프레젠트',
            '포켓몬 데이',
            '공식 발표',
            '宝可梦发布会',
            '寶可夢發表會',
            '宝可梦日',
            '寶可夢日',
            '官方公告',
        ]
    ),
    other: buildTopicRuleSet(
        [
            /\bplush(?:ie)?s?\b/,
            /\bpeluches?\b/,
            /\bpelucia\b/,
            /\bplusch\b/,
            /\bmerch(?:andise)?\b/,
            /\bfunko\b/,
            /\blego\b/,
            /\bpop-?up\b/,
            /\bmuseum\b/,
            /\bmuseo\b/,
            /\bcafe\b/,
            /\bapparel\b/,
            /\bclothing\b/,
            /\bcollaborations?\b/,
            /\bcolaboracion(?:es)?\b/,
            /\bcolaboracao\b/,
            /\bcollab\b/,
            /\bpokemon center\b/,
            /\bfigures?\b/,
            /\bfiguras?\b/,
        ],
        [
            'グッズ',
            'ぬいぐるみ',
            'コラボ',
            'ポップアップ',
            '一番くじ',
            '굿즈',
            '인형',
            '콜라보',
            '팝업스토어',
            '毛绒',
            '絨毛',
            '玩偶',
            '周边',
            '周邊',
            '联名',
            '聯名',
            '快闪店',
            '快閃店',
        ]
    ),
};

// English: Safely converts a numeric HTML code point into its Unicode character or empty string
// Español: Convierte de forma segura un código numérico HTML en su carácter Unicode o cadena vacía
const decodeNumericCodePoint = (rawNumber: string, radix: number): string => {
    const codePoint = Number.parseInt(rawNumber, radix);
    if (
        !Number.isInteger(codePoint) ||
        codePoint < 0 ||
        codePoint > MAX_UNICODE_CODE_POINT
    ) {
        return '';
    }
    return String.fromCodePoint(codePoint);
};

// English: Strips HTML tags and decodes named/numeric HTML entities into clean single-spaced plain text
// Español: Elimina etiquetas HTML y decodifica entidades HTML nombradas/numéricas en texto limpio
export const stripHtmlAndDecodeEntities = (rawText: string): string => {
    if (!rawText) {
        return '';
    }

    const withoutTags = rawText
        .replace(HTML_SCRIPT_OR_STYLE_REGEX, ' ')
        .replace(HTML_TAG_REGEX, ' ');

    const decoded = withoutTags
        .replace(NAMED_HTML_ENTITY_REGEX, (_match, name: string) => {
            return NAMED_HTML_ENTITIES[name.toLowerCase()] ?? ' ';
        })
        .replace(DECIMAL_HTML_ENTITY_REGEX, (_match, digits: string) =>
            decodeNumericCodePoint(digits, 10)
        )
        .replace(HEX_HTML_ENTITY_REGEX, (_match, hexDigits: string) =>
            decodeNumericCodePoint(hexDigits, 16)
        );

    return decoded
        .replace(HTML_TAG_REGEX, ' ')
        .replace(COLLAPSE_WHITESPACE_REGEX, ' ')
        .trim();
};

// English: Splits a Google News "Headline - Publisher" string without splitting internal hyphens like Z-A
// Español: Separa una cadena "Titular - Medio" de Google News sin partir guiones internos como Z-A
export const splitHeadlineAndPublisher = (
    rawTitle: string
): SplitHeadlineResult => {
    const cleanedTitle = stripHtmlAndDecodeEntities(rawTitle);
    if (cleanedTitle.length === 0) {
        return { headline: '', publisher: '' };
    }

    for (const separator of PUBLISHER_SEPARATORS) {
        const separatorIndex = cleanedTitle.lastIndexOf(separator);
        if (separatorIndex <= 0) {
            continue;
        }

        const candidateHeadline = cleanedTitle.slice(0, separatorIndex).trim();
        const candidatePublisher = cleanedTitle
            .slice(separatorIndex + separator.length)
            .trim();

        if (
            candidateHeadline.length > 0 &&
            candidatePublisher.length > 0 &&
            candidatePublisher.length <= MAX_PUBLISHER_LENGTH
        ) {
            return {
                headline: candidateHeadline,
                publisher: candidatePublisher,
            };
        }
    }

    return {
        headline: cleanedTitle,
        publisher: '',
    };
};

// English: Counts bounded rule matches for a topic in a normalized text field (0, 1, or 2+ hits)
// Español: Cuenta coincidencias acotadas de reglas de un tema en un campo de texto normalizado (0, 1 o 2+ aciertos)
const countTopicRuleHits = (
    normalizedText: string,
    ruleSet: TopicRuleSet
): number => {
    if (normalizedText.length === 0) {
        return 0;
    }

    let hits = 0;

    for (const pattern of ruleSet.patterns) {
        if (pattern.test(normalizedText)) {
            hits += 1;
            if (hits >= 2) {
                return hits;
            }
        }
    }

    for (const token of ruleSet.cjkTokens) {
        if (normalizedText.includes(token)) {
            hits += 1;
            if (hits >= 2) {
                return hits;
            }
        }
    }

    return hits;
};

// English: Converts field hit counts into a bounded score so multi-synonym headlines never drown secondary topics
// Español: Convierte aciertos de campo en puntaje acotado para que varios sinónimos no opaquen un tema secundario
const computeFieldScore = (hits: number, weight: number): number => {
    if (hits <= 0) {
        return 0;
    }
    return hits === 1 ? weight : weight + MULTI_HIT_FIELD_BONUS;
};

// English: Removes literal headline and trailing publisher echoes injected by Google News inside descriptions
// Español: Elimina repeticiones literales del titular y del medio inyectadas por Google News en la descripción
const buildSanitizedDescription = (
    rawDescription: string | undefined,
    normalizedHeadline: string,
    normalizedPublisher: string
): string => {
    if (!rawDescription) {
        return '';
    }

    let normalizedDescription = normalizeSearchText(
        stripHtmlAndDecodeEntities(rawDescription)
    );
    if (normalizedDescription.length === 0) {
        return '';
    }

    if (
        normalizedHeadline.length > 0 &&
        normalizedDescription.includes(normalizedHeadline)
    ) {
        normalizedDescription = normalizedDescription
            .replace(normalizedHeadline, ' ')
            .replace(COLLAPSE_WHITESPACE_REGEX, ' ')
            .trim();
    }

    if (
        normalizedPublisher.length > 0 &&
        normalizedDescription.endsWith(normalizedPublisher)
    ) {
        normalizedDescription = normalizedDescription
            .slice(0, normalizedDescription.length - normalizedPublisher.length)
            .trim();
    }

    return normalizedDescription;
};

// English: Filters out generic non-topical RSS categories and joins informative category tags
// Español: Filtra categorías RSS genéricas sin señal y concatena las etiquetas de categoría informativas
const buildInformativeCategoryText = (
    rawCategories: readonly string[] | undefined
): string => {
    if (!rawCategories || rawCategories.length === 0) {
        return '';
    }

    const informative: string[] = [];
    for (const rawCategory of rawCategories) {
        const normalized = normalizeSearchText(
            stripHtmlAndDecodeEntities(rawCategory)
        );
        if (normalized.length > 0 && !IGNORED_RSS_CATEGORIES.has(normalized)) {
            informative.push(normalized);
        }
    }

    return informative.join(' ');
};

// English: Computes the total topical score across headline, categories, description, and whitelisted publisher
// Español: Calcula el puntaje temático total sumando titular, categorías, descripción y medios en lista blanca
const scoreTopic = (
    topic: NewsTopicId,
    normalizedHeadline: string,
    normalizedCategories: string,
    normalizedDescription: string,
    publisherMatchedTopic: SpecificNewsTopicId | null
): number => {
    const ruleSet = TOPIC_RULES[topic];
    let totalScore = 0;

    totalScore += computeFieldScore(
        countTopicRuleHits(normalizedHeadline, ruleSet),
        HEADLINE_SIGNAL_WEIGHT
    );
    totalScore += computeFieldScore(
        countTopicRuleHits(normalizedCategories, ruleSet),
        CATEGORY_SIGNAL_WEIGHT
    );
    totalScore += computeFieldScore(
        countTopicRuleHits(normalizedDescription, ruleSet),
        DESCRIPTION_SIGNAL_WEIGHT
    );

    if (publisherMatchedTopic === topic) {
        totalScore += PUBLISHER_SIGNAL_WEIGHT;
    }

    return totalScore;
};

// English: Resolves an unambiguous monographic publisher from the strict whitelist or returns null
// Español: Resuelve un medio monográfico inequívoco desde la lista blanca estricta o devuelve null
const resolveMonographicPublisherTopic = (
    normalizedPublisher: string
): SpecificNewsTopicId | null => {
    if (normalizedPublisher.length === 0) {
        return null;
    }

    for (const entry of MONOGRAPHIC_PUBLISHERS) {
        if (normalizedPublisher.includes(entry.token)) {
            return entry.topic;
        }
    }

    return null;
};

// English: Deterministically classifies an article into 1..2 topics (never empty) with an unconditional "other" catch-all
// Español: Clasifica determinísticamente un artículo en 1..2 temas (nunca vacío) con respaldo incondicional "other"
export const classifyNewsArticle = (
    input: NewsClassificationInput
): ClassifiedNewsTopics => {
    const { headline, publisher } = splitHeadlineAndPublisher(input.title);
    const normalizedHeadline = normalizeSearchText(headline);
    const normalizedPublisher = normalizeSearchText(publisher);
    const normalizedCategories = buildInformativeCategoryText(input.categories);
    const normalizedDescription = buildSanitizedDescription(
        input.description,
        normalizedHeadline,
        normalizedPublisher
    );
    const publisherTopic = resolveMonographicPublisherTopic(normalizedPublisher);

    const matchedSpecific: {
        readonly topic: SpecificNewsTopicId;
        readonly score: number;
        readonly priorityIndex: number;
    }[] = [];

    for (let index = 0; index < SPECIFIC_TOPICS_BY_PRIORITY.length; index += 1) {
        const topic = SPECIFIC_TOPICS_BY_PRIORITY[index];
        if (!topic) {
            continue;
        }

        const score = scoreTopic(
            topic,
            normalizedHeadline,
            normalizedCategories,
            normalizedDescription,
            publisherTopic
        );

        if (score >= MIN_TOPIC_SCORE) {
            matchedSpecific.push({ topic, score, priorityIndex: index });
        }
    }

    if (matchedSpecific.length > 0) {
        matchedSpecific.sort((first, second) => {
            if (second.score !== first.score) {
                return second.score - first.score;
            }
            return first.priorityIndex - second.priorityIndex;
        });

        const primary = matchedSpecific[0];
        if (primary) {
            const topics: NewsTopicId[] = [primary.topic];
            const secondary = matchedSpecific[1];

            if (
                secondary &&
                secondary.score >= MIN_TOPIC_SCORE &&
                secondary.score >= primary.score * SECONDARY_TOPIC_MIN_RATIO
            ) {
                topics.push(secondary.topic);
            }

            return {
                primaryTopic: primary.topic,
                topics,
            };
        }
    }

    const generalScore = scoreTopic(
        'general',
        normalizedHeadline,
        normalizedCategories,
        normalizedDescription,
        null
    );
    const otherScore = scoreTopic(
        'other',
        normalizedHeadline,
        normalizedCategories,
        normalizedDescription,
        null
    );

    if (generalScore >= MIN_TOPIC_SCORE && otherScore < generalScore) {
        return {
            primaryTopic: 'general',
            topics: ['general'],
        };
    }

    return {
        primaryTopic: 'other',
        topics: ['other'],
    };
};

// English: Filters a preclassified article list by topic in O(N) keeping each article unique in "all"
// Español: Filtra una lista preclasificada de artículos por tema en O(N) manteniendo cada artículo único en "all"
export const filterArticlesByTopic = (
    articles: readonly NewsArticle[],
    selectedTopic: NewsTopicFilter
): readonly NewsArticle[] => {
    if (selectedTopic === 'all') {
        return articles;
    }

    const filtered = articles.filter((article) =>
        article.topics.includes(selectedTopic)
    );

    return filtered.length > 0 ? filtered : EMPTY_FILTERED_ARTICLES;
};

// English: Computes exact per-topic article counts for "all" and all 8 canonical news topics
// Español: Calcula conteos exactos de artículos por tema para "all" y los 8 temas canónicos de noticias
export const countArticlesByTopic = (
    articles: readonly NewsArticle[]
): NewsTopicCounts => {
    const counts: Record<NewsTopicFilter, number> = {
        all: articles.length,
        general: 0,
        tcg: 0,
        games: 0,
        anime: 0,
        magazines: 0,
        deals: 0,
        competitive: 0,
        other: 0,
    };

    for (const article of articles) {
        const seenTopics = new Set<NewsTopicId>();
        for (const topic of article.topics) {
            if (!seenTopics.has(topic)) {
                seenTopics.add(topic);
                counts[topic] += 1;
            }
        }
    }

    return counts;
};

// English: Returns curated visible filter chips (count > 0) while preserving an active topic that drops to 0 on refresh
// Español: Devuelve chips de filtro visibles curados (conteo > 0) preservando un tema activo si cae a 0 al refrescar
export const getVisibleNewsTopics = (
    topicCounts: NewsTopicCounts,
    activeTopic: NewsTopicFilter = 'all'
): readonly NewsTopicFilter[] => {
    const visible: NewsTopicFilter[] = ['all'];

    for (const topic of ORDERED_NEWS_TOPICS) {
        if (topicCounts[topic] > 0 || topic === activeTopic) {
            visible.push(topic);
        }
    }

    return visible;
};
