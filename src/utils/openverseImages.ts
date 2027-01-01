import { apiFetch } from './apiBase';
import { extractCoreImageSearchTerms } from './pictureWordLogic';

export interface OpenverseImage {
  id: string;
  title: string;
  thumbnail: string;
  imageUrl: string;
  creator: string;
  creatorUrl: string;
  source: string;
  landingUrl: string;
  license: string;
  licenseVersion: string;
  licenseUrl: string;
}

interface OpenverseApiImage {
  id?: unknown; title?: unknown; thumbnail?: unknown; url?: unknown; creator?: unknown;
  creator_url?: unknown; source?: unknown; foreign_landing_url?: unknown; license?: unknown;
  license_version?: unknown; license_url?: unknown; width?: unknown; height?: unknown;
  tags?: Array<{ name?: unknown }>;
}
interface OpenverseSearchResponse { results?: OpenverseApiImage[]; page_count?: number; page?: number; }
interface CommonsPage {
  pageid?: number; title?: string;
  imageinfo?: Array<{
    thumburl?: string; url?: string; descriptionurl?: string; width?: number; height?: number;
    extmetadata?: Record<string, { value?: string }>;
  }>;
}
interface CommonsSearchResponse {
  error?: { code?: string };
  query?: { pages?: Record<string, CommonsPage> };
}
export interface WikipediaPage {
  pageid?: number;
  title?: string;
  missing?: boolean;
  pageimage?: string;
  fullurl?: string;
  pageprops?: { disambiguation?: string };
  thumbnail?: { source?: string; width?: number; height?: number };
  original?: { source?: string; width?: number; height?: number };
}
interface CachedImageResults {
  savedAt: number; page: number; pageCount: number; images: OpenverseImage[]; seenIds: string[];
}

const OPENVERSE_API = 'https://api.openverse.org/v1/images/';
const COMMONS_API = 'https://commons.wikimedia.org/w/api.php';
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const PAGE_SIZE = 20;
const inflight = new Map<string, Promise<OpenverseImage | null>>();
const prefetched = new Map<string, OpenverseImage>();
const allowedLicenses = new Set(['cc0', 'pdm', 'by', 'by-sa']);
let openverseCooldownUntil = 0;
let commonsCooldownUntil = 0;

function isHttpsUrl(value: unknown): value is string {
  return typeof value === 'string' && /^https:\/\//i.test(value);
}
function stripHtml(value: string): string {
  return value.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
}

function makeCuratedWikiImage(id: string, title: string, thumbUrl: string, filePageName: string, license = 'CC BY-SA 4.0'): OpenverseImage {
  return {
    id,
    title,
    thumbnail: thumbUrl,
    imageUrl: thumbUrl,
    creator: 'Wikimedia Commons',
    creatorUrl: '',
    source: 'Wikimedia Commons',
    landingUrl: `https://commons.wikimedia.org/wiki/File:${filePageName}`,
    license,
    licenseVersion: '',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  };
}

/**
 * Curated, verified single-subject, openly licensed Wikimedia Commons / Flickr images
 * for the Picture Word Guess deck so cards always load fast and never show
 * unrelated scenes, crowds, or multiple distracting characters.
 */
export const CURATED_SINGLE_SUBJECT_IMAGES: Record<string, OpenverseImage[]> = {
  'pw-manzana': [
    makeCuratedWikiImage('cur-manzana-1', 'Red apple fruit', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Pink_lady_and_cross_section.jpg/960px-Pink_lady_and_cross_section.jpg', 'Pink_lady_and_cross_section.jpg'),
  ],
  'pw-platano': [
    makeCuratedWikiImage('cur-platano-1', 'Yellow bananas', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Bananavarieties.jpg/960px-Bananavarieties.jpg', 'Bananavarieties.jpg'),
  ],
  'pw-cereza': [
    makeCuratedWikiImage('cur-cereza-1', 'Red cherries', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Cherry_season_%2848216568227%29.jpg/960px-Cherry_season_%2848216568227%29.jpg', 'Cherry_season_(48216568227).jpg'),
  ],
  'pw-pescado': [
    makeCuratedWikiImage('cur-pescado-1', 'Whole fish', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/Wst_atlantischer_lachs_stoer_001.jpg/960px-Wst_atlantischer_lachs_stoer_001.jpg', 'Wst_atlantischer_lachs_stoer_001.jpg'),
  ],
  'pw-cafe': [
    makeCuratedWikiImage('cur-cafe-1', 'Cup of espresso coffee', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Tazzina_di_caff%C3%A8_a_Ventimiglia.jpg/960px-Tazzina_di_caff%C3%A8_a_Ventimiglia.jpg', 'Tazzina_di_caffè_a_Ventimiglia.jpg'),
  ],
  'pw-comida': [
    makeCuratedWikiImage('cur-comida-1', 'Prepared dish meal', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/01_Paella_Valenciana_original.jpg/960px-01_Paella_Valenciana_original.jpg', '01_Paella_Valenciana_original.jpg'),
  ],
  'pw-casa': [
    makeCuratedWikiImage('cur-casa-1', 'Detached house exterior', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Country_cottage%2C_Inch_Island_-_geograph.org.uk_-_3951065_%28cropped%29.jpg/960px-Country_cottage%2C_Inch_Island_-_geograph.org.uk_-_3951065_%28cropped%29.jpg', 'Country_cottage,_Inch_Island_-_geograph.org.uk_-_3951065_(cropped).jpg'),
  ],
  'pw-puerta': [
    {
      id: 'cur-puerta-1',
      title: 'Wooden door entrance',
      thumbnail: 'https://live.staticflickr.com/2871/10413223994_a3149bdcee_b.jpg',
      imageUrl: 'https://live.staticflickr.com/2871/10413223994_a3149bdcee_b.jpg',
      creator: 'Flickr contributor',
      creatorUrl: '',
      source: 'Flickr',
      landingUrl: 'https://www.flickr.com/photos/10413223994/',
      license: 'cc by',
      licenseVersion: '2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    },
  ],
  'pw-silla': [
    makeCuratedWikiImage('cur-silla-1', 'Wooden armchair', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Easy_chair%2C_probably_Boston%2C_Massachusetts%2C_1760-1780%2C_mahogany%2C_soft_maple%2C_reproduction_wool_upholstery_-_Winterthur_Museum_-_DSC01384.JPG/960px-Easy_chair%2C_probably_Boston%2C_Massachusetts%2C_1760-1780%2C_mahogany%2C_soft_maple%2C_reproduction_wool_upholstery_-_Winterthur_Museum_-_DSC01384.JPG', 'Easy_chair,_probably_Boston,_Massachusetts,_1760-1780,_mahogany,_soft_maple,_reproduction_wool_upholstery_-_Winterthur_Museum_-_DSC01384.JPG', 'CC0 1.0'),
  ],
  'pw-lampara': [
    makeCuratedWikiImage('cur-lampara-1', 'Desk lamp', 'https://upload.wikimedia.org/wikipedia/commons/5/53/Anglepoise1227.jpg', 'Anglepoise1227.jpg'),
  ],
  'pw-libro': [
    makeCuratedWikiImage('cur-libro-1', 'Hardcover book', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/Theodor_Fontane_Der_Stechlin.jpg/960px-Theodor_Fontane_Der_Stechlin.jpg', 'Theodor_Fontane_Der_Stechlin.jpg'),
    makeCuratedWikiImage('cur-libro-2', 'Open hardcover book', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Gutenberg_Bible%2C_Lenox_Copy%2C_New_York_Public_Library%2C_2009._Pic_01.jpg/960px-Gutenberg_Bible%2C_Lenox_Copy%2C_New_York_Public_Library%2C_2009._Pic_01.jpg', 'Gutenberg_Bible,_Lenox_Copy,_New_York_Public_Library,_2009._Pic_01.jpg'),
  ],
  'pw-lapiz': [
    makeCuratedWikiImage('cur-lapiz-1', 'Wooden pencils', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/Pencils_hb.jpg/960px-Pencils_hb.jpg', 'Pencils_hb.jpg'),
  ],
  'pw-perro': [
    makeCuratedWikiImage('cur-perro-1', 'Single dog', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bd/Golden_Retriever_Dukedestiny01_drvd.jpg/960px-Golden_Retriever_Dukedestiny01_drvd.jpg', 'Golden_Retriever_Dukedestiny01_drvd.jpg'),
  ],
  'pw-gato': [
    makeCuratedWikiImage('cur-gato-1', 'Domestic cat', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Cat_November_2010-1a.jpg/960px-Cat_November_2010-1a.jpg', 'Cat_November_2010-1a.jpg'),
  ],
  'pw-pajaro': [
    makeCuratedWikiImage('cur-pajaro-1', 'Songbird perched', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Erithacus_rubecula_with_cocked_head.jpg/960px-Erithacus_rubecula_with_cocked_head.jpg', 'Erithacus_rubecula_with_cocked_head.jpg'),
  ],
  'pw-flor': [
    makeCuratedWikiImage('cur-flor-1', 'Single flower blossom', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Sunflower_sky_backdrop.jpg/960px-Sunflower_sky_backdrop.jpg', 'Sunflower_sky_backdrop.jpg'),
  ],
  'pw-sol': [
    makeCuratedWikiImage('cur-sol-1', 'Bright glowing sun', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/The_Sun_by_the_Atmospheric_Imaging_Assembly_of_NASA%27s_Solar_Dynamics_Observatory_-_20100819.jpg/960px-The_Sun_by_the_Atmospheric_Imaging_Assembly_of_NASA%27s_Solar_Dynamics_Observatory_-_20100819.jpg', "The_Sun_by_the_Atmospheric_Imaging_Assembly_of_NASA's_Solar_Dynamics_Observatory_-_20100819.jpg", 'Public domain'),
  ],
  'pw-luna': [
    makeCuratedWikiImage('cur-luna-1', 'Full moon in night sky', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/FullMoon2020.jpg/960px-FullMoon2020.jpg', 'FullMoon2020.jpg'),
  ],
  'pw-arbol': [
    makeCuratedWikiImage('cur-arbol-1', 'Single standing oak tree', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Eiche_bei_Graditz.jpg/960px-Eiche_bei_Graditz.jpg', 'Eiche_bei_Graditz.jpg'),
    makeCuratedWikiImage('cur-arbol-2', 'Lone green ash tree', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7f/Usamljeni_jasen_-_panoramio_%28cropped%29.jpg/960px-Usamljeni_jasen_-_panoramio_%28cropped%29.jpg', 'Usamljeni_jasen_-_panoramio_(cropped).jpg'),
  ],
  'pw-montana': [
    makeCuratedWikiImage('cur-montana-1', 'Mountain peak', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Matterhorn_from_Domh%C3%BCtte_-_2.jpg/960px-Matterhorn_from_Domh%C3%BCtte_-_2.jpg', 'Matterhorn_from_Domhütte_-_2.jpg'),
  ],
  'pw-playa': [
    makeCuratedWikiImage('cur-playa-1', 'Sandy ocean beach', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Barbados_beach.jpg/960px-Barbados_beach.jpg', 'Barbados_beach.jpg'),
  ],
  'pw-lluvia': [
    makeCuratedWikiImage('cur-lluvia-1', 'Rain falling', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Hard_rain_on_a_roof.jpg/960px-Hard_rain_on_a_roof.jpg', 'Hard_rain_on_a_roof.jpg'),
  ],
  'pw-nieve': [
    makeCuratedWikiImage('cur-nieve-1', 'Snow winter scene', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/22/Snowman_in_Indiana_2014.jpg/960px-Snowman_in_Indiana_2014.jpg', 'Snowman_in_Indiana_2014.jpg'),
  ],
  'pw-viento': [
    makeCuratedWikiImage('cur-viento-1', 'Windsock blowing in wind', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Freiburg_im_Breisgau_-_Flugplatz_-_Windsack.jpg/960px-Freiburg_im_Breisgau_-_Flugplatz_-_Windsack.jpg', 'Freiburg_im_Breisgau_-_Flugplatz_-_Windsack.jpg'),
  ],
  'pw-coche': [
    makeCuratedWikiImage('cur-coche-1', 'Passenger car parked', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/Toyota_Corolla_Hybrid_%28E210%29_IMG_4338.jpg/960px-Toyota_Corolla_Hybrid_%28E210%29_IMG_4338.jpg', 'Toyota_Corolla_Hybrid_(E210)_IMG_4338.jpg'),
  ],
  'pw-bici': [
    makeCuratedWikiImage('cur-bici-1', 'Bicycle side view', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/Left_side_of_Flying_Pigeon.jpg/960px-Left_side_of_Flying_Pigeon.jpg', 'Left_side_of_Flying_Pigeon.jpg'),
  ],
  'pw-tren': [
    makeCuratedWikiImage('cur-tren-1', 'Passenger train', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8f/GNR_1744_at_Leicester_North_%283%29.jpg/960px-GNR_1744_at_Leicester_North_%283%29.jpg', 'GNR_1744_at_Leicester_North_(3).jpg'),
  ],
  'pw-avion': [
    makeCuratedWikiImage('cur-avion-1', 'Commercial airplane', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/United_A320_N405UA_at_BOS_%2833787222465%29.jpg/960px-United_A320_N405UA_at_BOS_%2833787222465%29.jpg', 'United_A320_N405UA_at_BOS_(33787222465).jpg'),
  ],
  'pw-autobus': [
    makeCuratedWikiImage('cur-autobus-1', 'City transit bus', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/LTZ1328-19-20241030-160332.jpg/960px-LTZ1328-19-20241030-160332.jpg', 'LTZ1328-19-20241030-160332.jpg'),
  ],
  'pw-paraguas': [
    makeCuratedWikiImage('cur-paraguas-1', 'Open umbrella', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/M0354_000727-005_1.jpg/960px-M0354_000727-005_1.jpg', 'M0354_000727-005_1.jpg'),
  ],
  'pw-camisa': [
    makeCuratedWikiImage('cur-camisa-1', 'Button up dress shirt', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Camisade_pu%C3%B1o_doble.jpg/960px-Camisade_pu%C3%B1o_doble.jpg', 'Camisade_puño_doble.jpg'),
  ],
  'pw-zapatos': [
    makeCuratedWikiImage('cur-zapatos-1', 'Pair of shoes', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/Air_Jordan_1_Banned.jpg/960px-Air_Jordan_1_Banned.jpg', 'Air_Jordan_1_Banned.jpg'),
  ],
  'pw-mochila': [
    makeCuratedWikiImage('cur-mochila-1', 'Backpack', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Rucksack1.jpg/960px-Rucksack1.jpg', 'Rucksack1.jpg'),
  ],
  'pw-reloj': [
    makeCuratedWikiImage('cur-reloj-1', 'Analog wristwatch', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/Rolex-Submariner.jpg/960px-Rolex-Submariner.jpg', 'Rolex-Submariner.jpg'),
  ],
  'pw-telefono': [
    makeCuratedWikiImage('cur-telefono-1', 'Smartphone device', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/IPhone_18_Pro_Vector.svg/960px-IPhone_18_Pro_Vector.svg.png', 'IPhone_18_Pro_Vector.svg'),
  ],
  'pw-camara': [
    makeCuratedWikiImage('cur-camara-1', 'Digital camera', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/Nikon_D3100.jpg/960px-Nikon_D3100.jpg', 'Nikon_D3100.jpg'),
  ],
  'pw-llave': [
    makeCuratedWikiImage('cur-llave-1', 'Metal key', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Skeletonkey.png/960px-Skeletonkey.png', 'Skeletonkey.png'),
  ],
  'pw-maletin': [
    makeCuratedWikiImage('cur-maletin-1', 'Handbag tote bag', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Totebag.jpg/960px-Totebag.jpg', 'Totebag.jpg'),
  ],
  'pw-guitarra': [
    {
      id: 'cur-guitarra-1',
      title: 'Acoustic guitar',
      thumbnail: 'https://live.staticflickr.com/8492/8339565200_a2570f0f15_b.jpg',
      imageUrl: 'https://live.staticflickr.com/8492/8339565200_a2570f0f15_b.jpg',
      creator: 'Flickr contributor',
      creatorUrl: '',
      source: 'Flickr',
      landingUrl: 'https://www.flickr.com/photos/8339565200/',
      license: 'cc by',
      licenseVersion: '2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    },
  ],
  'pw-paleta': [
    makeCuratedWikiImage('cur-paleta-1', 'Artist paint palette', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Oil_painting_palette.jpg/960px-Oil_painting_palette.jpg', 'Oil_painting_palette.jpg'),
  ],
  'pw-pastillas': [
    makeCuratedWikiImage('cur-pastillas-1', 'Medicine pills tablets', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/FlattenedRoundPills.jpg/960px-FlattenedRoundPills.jpg', 'FlattenedRoundPills.jpg'),
  ],
  'pw-medico': [
    makeCuratedWikiImage('cur-medico-1', 'Medical stethoscope', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Stethoscope-2.png/960px-Stethoscope-2.png', 'Stethoscope-2.png'),
  ],
};

export function buildOpenverseSearchUrl(query: string, page = 1): string {
  const params = new URLSearchParams({
    q: query.trim().slice(0, 180), page: String(Math.max(1, Math.floor(page))),
    page_size: String(PAGE_SIZE), license_type: 'commercial', license: 'cc0,pdm,by,by-sa',
    category: 'photograph', filter_dead: 'true', mature: 'false',
  });
  return OPENVERSE_API + '?' + params.toString();
}

export function buildCommonsSearchUrl(query: string): string {
  const params = new URLSearchParams({
    action: 'query', generator: 'search', gsrsearch: 'filetype:bitmap ' + query.trim().slice(0, 140),
    gsrnamespace: '6', gsrlimit: '50', prop: 'imageinfo', iiprop: 'url|size|extmetadata',
    iiurlwidth: '640', format: 'json', formatversion: '2', origin: '*',
  });
  return COMMONS_API + '?' + params.toString();
}

const CONCEPT_TERMS: Record<string, string[]> = {
  apple: ['apple', 'apples', 'manzana', 'pink lady'],
  banana: ['banana', 'bananas', 'platano'],
  cherries: ['cherry', 'cherries', 'cereza'],
  fish: ['fish', 'salmon', 'trout', 'pescado'],
  coffee: ['coffee', 'espresso', 'latte', 'cappuccino', 'cafe'],
  meal: ['meal', 'food', 'dish', 'plate', 'paella', 'salad', 'dinner', 'lunch'],
  house: ['house', 'houses', 'cottage', 'home', 'villa', 'bungalow', 'building'],
  door: ['door', 'doorway', 'entrance', 'puerta'],
  chair: ['chair', 'armchair', 'seat', 'windsor', 'silla'],
  lamp: ['lamp', 'lighting', 'light fixture', 'anglepoise', 'lampara'],
  book: ['book', 'books', 'hardcover', 'libro', 'relieur'],
  pencil: ['pencil', 'pencils', 'lapiz'],
  dog: ['dog', 'puppy', 'retriever', 'perro'],
  cat: ['cat', 'kitten', 'feline', 'tabby', 'gato'],
  bird: ['bird', 'songbird', 'robin', 'sparrow', 'pajaro'],
  flower: ['flower', 'blossom', 'petal', 'sunflower', 'rose', 'tulip', 'flor'],
  sun: ['sun', 'sunrise', 'sunset', 'sunlight', 'sol'],
  moon: ['moon', 'full moon', 'lunar', 'luna'],
  tree: ['tree', 'oak', 'pine', 'arbol'],
  mountain: ['mountain', 'mountains', 'peak', 'summit', 'alps', 'matterhorn'],
  beach: ['beach', 'coast', 'shore', 'ocean', 'sand', 'playa'],
  rain: ['rain', 'rainy', 'raindrops', 'raindrop', 'lluvia'],
  snow: ['snow', 'snowfall', 'winter', 'snowman', 'snowflake', 'nieve'],
  wind: ['wind', 'windy', 'windsock', 'breeze', 'viento'],
  car: ['car', 'cars', 'automobile', 'sedan', 'toyota', 'vehicle'],
  bicycle: ['bicycle', 'bicycles', 'bike', 'cycle', 'bicicleta'],
  train: ['train', 'trains', 'locomotive', 'rail', 'railway', 'tren'],
  airplane: ['airplane', 'aircraft', 'plane', 'airliner', 'jet', 'boeing', 'airbus'],
  bus: ['bus', 'buses', 'autobus', 'transit'],
  umbrella: ['umbrella', 'parasol', 'paraguas'],
  shirt: ['shirt', 'shirts', 'camisa', 'blouse'],
  shoe: ['shoe', 'shoes', 'sneaker', 'sneakers', 'loafer', 'footwear', 'boot'],
  backpack: ['backpack', 'rucksack', 'mochila'],
  watch: ['watch', 'wristwatch', 'timepiece', 'rolex', 'clock', 'reloj'],
  smartphone: ['smartphone', 'mobile phone', 'cell phone', 'iphone', 'android', 'phone'],
  camera: ['camera', 'dslr', 'nikon', 'canon', 'camara'],
  key: ['key', 'keys', 'skeleton key', 'llave'],
  handbag: ['handbag', 'purse', 'tote', 'totebag', 'bag', 'briefcase', 'satchel'],
  guitar: ['guitar', 'acoustic', 'guitarra'],
  palette: ['palette', 'paleta'],
  pills: ['pills', 'pill', 'tablets', 'tablet', 'capsules', 'medicine'],
  stethoscope: ['stethoscope', 'estetoscopio'],
};

const ANIMAL_QUERY_KEYS = new Set(['dog', 'cat', 'bird', 'fish']);

const CONCEPT_EXCLUSIONS: Record<string, string[]> = {
  house: ['door', 'doorway', 'window', 'room', 'interior', 'furniture', 'castle', 'palace'],
  chair: ['wheelchair', 'chairlift'],
  car: ['carpet', 'cartoon'],
  rain: ['umbrella', 'raincoat'],
  snow: ['train', 'locomotive'],
  shirt: ['thong', 'lingerie', 'bikini', 'underwear', 'pants', 'jeans'],
  handbag: ['kardashian', 'worldcup', 'soccer', 'football'],
  meal: ['cook off', 'cookoff', 'festival', 'chef', 'chefs'],
  camera: ['cross section', 'diagram'],
};

const MULTI_CHARACTER_OR_NOISE_REGEX =
  /\b(people|person|persons|crowd|crowds|group|groups|family|families|friends|couple|team|teams|band|musician|musicians|player|players|celebrity|kardashian|actor|actress|singer|selfie|selfies|sexy|thong|lingerie|bikini|nude|nsfw|amateur|erotic|girl|girls|boy|boys|woman|women|man|men|lady|gentleman|child|children|kids|baby|bride|groom|wedding|party|festival|parade|concert|cook off|cookoff|photoshop|photoshopped|collage|diagram|chart|graph|infographic|map|poster|logo|meme|comic|cartoon|caricature|painting|drawing|sketch|bible|smiling|wearing|rocking|holding|cosplay|costume|statue|sculpture)\b/i;

function findConceptKey(query: string): string | undefined {
  const clean = query.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return undefined;
  const sortedKeys = Object.keys(CONCEPT_TERMS).sort((a, b) => b.length - a.length);
  return sortedKeys.find((key) => {
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}(?:s|es)?\\b`).test(clean);
  });
}

function getRequiredConceptTerms(query: string): string[] {
  const clean = query.toLowerCase();
  const key = findConceptKey(clean);
  if (key) return CONCEPT_TERMS[key];
  return clean.split(/[^a-z]+/).filter((word) => word.length > 3).slice(-2);
}

function matchesConcept(title: string, query: string, tags: string[] = []): boolean {
  const combinedRaw = [title, ...tags].filter(Boolean).join(' ');
  const normalized = combinedRaw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!normalized) return false;
  const words = new Set(normalized.split(' '));
  const key = findConceptKey(query);
  const excluded = key ? CONCEPT_EXCLUSIONS[key] || [] : [];
  const hasConflictingSubject = excluded.some((term) => term.includes(' ') ? normalized.includes(term) : words.has(term));
  if (hasConflictingSubject) return false;

  if (MULTI_CHARACTER_OR_NOISE_REGEX.test(normalized)) return false;
  if ((!key || !ANIMAL_QUERY_KEYS.has(key)) && /\b(portrait|portraits|headshot|face|faces)\b/i.test(normalized)) {
    return false;
  }

  // Dynamic AI-generated vocabulary has IDs and Spanish search terms that are not
  // present in the curated English concept dictionary. In that case, trust the
  // upstream Openverse/Commons query relevance instead of rejecting every result
  // because an English title does not contain the Spanish word.
  if (!key) return true;

  const terms = getRequiredConceptTerms(query);
  if (terms.length > 0) {
    const hasPositiveTerm = terms.some((term) => (term.includes(' ') ? normalized.includes(term) : words.has(term)));
    if (!hasPositiveTerm) return false;
  }
  return true;
}

const NON_PHOTO_WIKI_FILE_REGEX =
  /(?:^|[\W_])(flag[_\s]of|coat[_\s]of[_\s]arms|locator[_\s]map|map[_\s]of|diagram|scheme|schematic|chart|graph|logo|icon|symbol|emblem|seal|ambox|wikibooks|wiktionary|commons-logo|question[_\s]book|silhouette)(?:$|[\W_])/i;

function normalizeWikiTitleForRank(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function rankWikiPageTitle(pageTitle: string, preferredTitles: string[]): number {
  if (!preferredTitles.length) return 0;
  const titleNorm = normalizeWikiTitleForRank(pageTitle);
  const exactIdx = preferredTitles.findIndex((t) => normalizeWikiTitleForRank(t) === titleNorm);
  if (exactIdx === 0) return 0;
  if (exactIdx > 0) return Math.min(exactIdx, 5);
  const primary = normalizeWikiTitleForRank(preferredTitles[0]);
  if (primary && titleNorm.includes(primary)) return 1;
  return 10;
}

export function normalizeWikipediaPages(
  pages: WikipediaPage[] | Record<string, WikipediaPage> | undefined,
  query = '',
  lang: 'en' | 'es' = 'en',
  preferredTitles: string[] = []
): OpenverseImage[] {
  if (!pages) return [];
  const list = Array.isArray(pages) ? pages : Object.values(pages);
  const seen = new Set<string>();
  const scored: Array<{ rank: number; image: OpenverseImage }> = [];

  for (const page of list) {
    if (!page || page.missing || page.pageprops?.disambiguation !== undefined) continue;
    const thumb = page.thumbnail?.source;
    const full = page.original?.source || thumb;
    const width = Number(page.thumbnail?.width || page.original?.width || 0);
    const height = Number(page.thumbnail?.height || page.original?.height || 0);
    const id = String(page.pageid || page.title || '');
    const pageTitle = String(page.title || '').trim();
    const pageImageName = String(page.pageimage || '').trim();
    if (!id || seen.has(id) || !isHttpsUrl(thumb) || !isHttpsUrl(full)) continue;
    if ((width > 0 && width < 240) || (height > 0 && height < 180)) continue;
    const combinedLabel = `${pageTitle} ${pageImageName}`.trim();
    if (NON_PHOTO_WIKI_FILE_REGEX.test(pageImageName || pageTitle)) continue;
    if (query && !matchesConcept(combinedLabel, query)) continue;

    seen.add(id);
    const isSvgThumb = /\.svg(?:[/?#]|$)/i.test(pageImageName || full || '');
    const wikiHost = lang === 'es' ? 'es.wikipedia.org' : 'en.wikipedia.org';
    const landingUrl = isHttpsUrl(page.fullurl)
      ? page.fullurl
      : `https://${wikiHost}/wiki/${encodeURIComponent(pageTitle.replace(/\s+/g, '_'))}`;

    scored.push({
      rank: (isSvgThumb ? 20 : 0) + rankWikiPageTitle(pageTitle, preferredTitles),
      image: {
        id: `wiki-${lang}-${id}`,
        title: pageTitle || pageImageName || 'Wikipedia image',
        thumbnail: thumb,
        imageUrl: isSvgThumb ? thumb : full,
        creator: 'Wikimedia Commons',
        creatorUrl: '',
        source: 'Wikimedia Commons',
        landingUrl,
        license: 'CC BY-SA 4.0',
        licenseVersion: '',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      },
    });
  }

  scored.sort((a, b) => a.rank - b.rank);
  return scored.map((entry) => entry.image);
}

export function normalizeOpenverseImages(items: OpenverseApiImage[] | undefined, query = ''): OpenverseImage[] {
  if (!Array.isArray(items)) return [];
  const seen = new Set<string>();
  const normalized: OpenverseImage[] = [];
  for (const item of items) {
    const id = typeof item.id === 'string' ? item.id : '';
    const thumbnail = isHttpsUrl(item.thumbnail) ? item.thumbnail : isHttpsUrl(item.url) ? item.url : '';
    const imageUrl = isHttpsUrl(item.url) ? item.url : thumbnail;
    const license = typeof item.license === 'string' ? item.license.toLowerCase() : '';
    const tags = Array.isArray(item.tags)
      ? item.tags.map((t) => (typeof t?.name === 'string' ? t.name : '')).filter(Boolean)
      : [];
    const title = typeof item.title === 'string' ? item.title : '';
    if (!id || seen.has(id) || !thumbnail || !imageUrl || !allowedLicenses.has(license)
      || (Number(item.width) || 0) < 360 || (Number(item.height) || 0) < 260
      || (query && !matchesConcept(title, query, tags))) continue;
    seen.add(id);
    normalized.push({
      id, title: title.trim() ? title.trim() : 'Untitled image',
      thumbnail, imageUrl, creator: typeof item.creator === 'string' ? item.creator : '',
      creatorUrl: isHttpsUrl(item.creator_url) ? item.creator_url : '',
      source: typeof item.source === 'string' ? item.source : 'Openverse',
      landingUrl: isHttpsUrl(item.foreign_landing_url) ? item.foreign_landing_url : imageUrl,
      license, licenseVersion: typeof item.license_version === 'string' ? item.license_version : '',
      licenseUrl: isHttpsUrl(item.license_url) ? item.license_url : '',
    });
  }
  return normalized;
}

export function normalizeCommonsImages(pages: Record<string, CommonsPage> | undefined, query = ''): OpenverseImage[] {
  if (!pages) return [];
  const seen = new Set<string>();
  const results: OpenverseImage[] = [];
  for (const page of Object.values(pages)) {
    const info = page.imageinfo?.[0];
    const meta = info?.extmetadata || {};
    const thumb = info?.thumburl;
    const full = info?.url;
    const licenseName = stripHtml(meta.LicenseShortName?.value || meta.License?.value || '');
    const normalizedLicense = licenseName.toLowerCase().replace(/\s+/g, '');
    const isAllowed = /^(cc0(1\.0)?|publicdomain|pd|ccby([1-4](\.0)?)?|ccby-sa([1-4](\.0)?)?)$/.test(normalizedLicense);
    const id = String(page.pageid || page.title || '');
    const descriptiveText = [
      page.title || '',
      stripHtml(meta.ImageDescription?.value || ''),
      stripHtml(meta.ObjectName?.value || ''),
    ].filter(Boolean).join(' ');
    const widthKnown = typeof info?.width === 'number';
    const heightKnown = typeof info?.height === 'number';
    if (!id || seen.has(id) || !isAllowed || !isHttpsUrl(thumb) || !isHttpsUrl(full)
      || (widthKnown && (info?.width || 0) < 360) || (heightKnown && (info?.height || 0) < 260)
      || NON_PHOTO_WIKI_FILE_REGEX.test(page.title || '')
      || (query && !matchesConcept(descriptiveText, query))) continue;
    seen.add(id);
    const creator = stripHtml(meta.Artist?.value || '');
    const licenseUrl = meta.LicenseUrl?.value || '';
    results.push({
      id: 'commons-' + id,
      title: page.title?.replace(/^File:/, '') || 'Wikimedia Commons image',
      thumbnail: thumb, imageUrl: full, creator,
      creatorUrl: '', source: 'Wikimedia Commons',
      landingUrl: isHttpsUrl(info?.descriptionurl) ? info.descriptionurl : full,
      license: licenseName || 'Public domain', licenseVersion: '',
      licenseUrl: isHttpsUrl(licenseUrl) ? licenseUrl : '',
    });
  }
  return results;
}

export function chooseUnseenOpenverseImage(images: OpenverseImage[], seenIds: string[]): OpenverseImage | null {
  const unseen = images.filter((item) => !seenIds.includes(item.id));
  if (unseen.length > 0) return unseen[0];
  if (!images.length) return null;
  return images[Math.floor(Math.random() * images.length)];
}

function cacheKey(wordId: string): string { return 'lq_openverse_images_v12_' + wordId; }
function readCache(wordId: string): CachedImageResults | null {
  try {
    const raw = window.localStorage.getItem(cacheKey(wordId));
    if (!raw) return null;
    const cache = JSON.parse(raw) as CachedImageResults;
    if (!cache || !Array.isArray(cache.images) || cache.images.length === 0 || Date.now() - cache.savedAt > CACHE_TTL_MS) return null;
    return cache;
  } catch { return null; }
}
function writeCache(wordId: string, cache: CachedImageResults): void {
  try { window.localStorage.setItem(cacheKey(wordId), JSON.stringify(cache)); } catch { /* storage is optional */ }
}

function dedupeImageResults(list: OpenverseImage[]): OpenverseImage[] {
  const seen = new Set<string>();
  const out: OpenverseImage[] = [];
  for (const item of list) {
    if (!item?.id || !isHttpsUrl(item.thumbnail)) continue;
    const dedupeKey = `${item.id}::${item.thumbnail}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    out.push(item);
  }
  return out;
}

async function fetchDirectWikipediaImages(
  query: string,
  wordEs: string,
  signal: AbortSignal
): Promise<OpenverseImage[]> {
  const terms = extractCoreImageSearchTerms(query, wordEs);

  const fetchWikiLang = async (lang: 'en' | 'es', titles: string[]): Promise<OpenverseImage[]> => {
    if (!titles.length) return [];
    try {
      const params = new URLSearchParams({
        action: 'query',
        titles: titles.join('|'),
        redirects: '1',
        prop: 'pageimages|pageprops|info',
        inprop: 'url',
        piprop: 'thumbnail|original|name',
        pithumbsize: '960',
        format: 'json',
        formatversion: '2',
        origin: '*',
      });
      const resp = await fetch(`https://${lang}.wikipedia.org/w/api.php?${params.toString()}`, {
        headers: { Accept: 'application/json' },
        signal,
      });
      if (!resp.ok) return [];
      const data = await resp.json() as { query?: { pages?: WikipediaPage[] } };
      return normalizeWikipediaPages(data.query?.pages, terms.primaryEnglish || query, lang);
    } catch {
      return [];
    }
  };

  const mergeWikiLanguages = (
    wikiEn: OpenverseImage[],
    wikiEs: OpenverseImage[],
    enTitles: string[],
    esTitles: string[]
  ): OpenverseImage[] => {
    const enExact = wikiEn.length > 0 && rankWikiPageTitle(wikiEn[0].title, enTitles) === 0;
    const esExact = wikiEs.length > 0 && rankWikiPageTitle(wikiEs[0].title, esTitles) === 0;
    if (!enExact && esExact) return [...wikiEs, ...wikiEn];
    return [...wikiEn, ...wikiEs];
  };

  const [wikiEnPages, wikiEsPages] = await Promise.all([
    terms.wikiEnTitles.length ? fetchWikiLang('en', terms.wikiEnTitles) : Promise.resolve([]),
    terms.wikiEsTitles.length ? fetchWikiLang('es', terms.wikiEsTitles) : Promise.resolve([]),
  ]);
  return dedupeImageResults(mergeWikiLanguages(wikiEnPages, wikiEsPages, terms.wikiEnTitles, terms.wikiEsTitles));
}

async function fetchPage(
  query: string,
  page: number,
  preferOpenverse = false,
  wordEs = ''
): Promise<{ images: OpenverseImage[]; pageCount: number }> {
  try {
    const terms = extractCoreImageSearchTerms(query, wordEs);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 14000);
    try {
      const params = new URLSearchParams({ q: query, page: String(page) });
      if (wordEs.trim()) params.set('word', wordEs.trim());
      if (preferOpenverse) params.set('source', 'openverse');

      const response = await apiFetch(`/api/image-search?${params.toString()}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });

      if (response.ok) {
        const payload = await response.json() as {
          source?: string;
          pages?: Record<string, CommonsPage>;
          wikiEnPages?: WikipediaPage[];
          wikiEsPages?: WikipediaPage[];
          commonsPages?: Record<string, CommonsPage>;
          openverseResults?: OpenverseApiImage[];
          results?: OpenverseApiImage[];
          pageCount?: number;
        };

        if (payload.source === 'multi') {
          const wikiEn = normalizeWikipediaPages(payload.wikiEnPages, query, 'en', terms.wikiEnTitles);
          const wikiEs = normalizeWikipediaPages(payload.wikiEsPages, query, 'es', terms.wikiEsTitles);
          const enExact = wikiEn.length > 0 && rankWikiPageTitle(wikiEn[0].title, terms.wikiEnTitles) === 0;
          const esExact = wikiEs.length > 0 && rankWikiPageTitle(wikiEs[0].title, terms.wikiEsTitles) === 0;
          const orderedWiki = !enExact && esExact ? [...wikiEs, ...wikiEn] : [...wikiEn, ...wikiEs];
          const commons = normalizeCommonsImages(payload.commonsPages, query);
          const openverse = normalizeOpenverseImages(payload.openverseResults, query);
          const combined = dedupeImageResults(
            preferOpenverse
              ? [...openverse, ...commons, ...orderedWiki]
              : [...orderedWiki, ...commons, ...openverse]
          );
          if (combined.length > 0) {
            return { images: combined, pageCount: Math.max(1, Number(payload.pageCount) || 1) };
          }
        }

        if (payload.source === 'commons' && payload.pages) {
          const commonsImages = normalizeCommonsImages(payload.pages, query);
          if (commonsImages.length) return { images: commonsImages, pageCount: 1 };

          const fallbackParams = new URLSearchParams({ q: query, page: String(page), source: 'openverse' });
          if (wordEs.trim()) fallbackParams.set('word', wordEs.trim());
          const fallbackResponse = await apiFetch(`/api/image-search?${fallbackParams.toString()}`, {
            method: 'GET',
            headers: { Accept: 'application/json' },
            signal: controller.signal,
          });
          if (fallbackResponse.ok) {
            const fallbackPayload = await fallbackResponse.json() as {
              source?: string;
              results?: OpenverseApiImage[];
              wikiEnPages?: WikipediaPage[];
              wikiEsPages?: WikipediaPage[];
              pageCount?: number;
            };
            const fallbackImages = dedupeImageResults([
              ...normalizeOpenverseImages(fallbackPayload.results, query),
              ...normalizeWikipediaPages(fallbackPayload.wikiEnPages, query, 'en'),
              ...normalizeWikipediaPages(fallbackPayload.wikiEsPages, query, 'es'),
            ]);
            if (fallbackImages.length) {
              return {
                images: fallbackImages,
                pageCount: Math.max(1, Number(fallbackPayload.pageCount) || 1),
              };
            }
          }
        }

        if (payload.source === 'openverse' && Array.isArray(payload.results)) {
          const ov = normalizeOpenverseImages(payload.results, query);
          if (ov.length) {
            return { images: ov, pageCount: Math.max(1, Number(payload.pageCount) || 1) };
          }
        }
      }

      // Direct CORS browser fallback to Wikipedia pageimages if the app proxy returned none
      const directWiki = await fetchDirectWikipediaImages(query, wordEs, controller.signal);
      if (directWiki.length) return { images: directWiki, pageCount: 1 };
      return { images: [], pageCount: 1 };
    } finally {
      window.clearTimeout(timeout);
    }
  } catch {
    return { images: [], pageCount: 1 };
  }
}

export async function prefetchOpenverseImage(
  wordId: string,
  query: string,
  wordEs = ''
): Promise<OpenverseImage | null> {
  const ready = prefetched.get(wordId);
  if (ready) return ready;
  const image = await getFreshOpenverseImage(wordId, query, false, wordEs);
  if (image) prefetched.set(wordId, image);
  return image;
}

export async function getFreshOpenverseImage(
  wordId: string,
  query: string,
  preferAlternateOnline = false,
  wordEs = ''
): Promise<OpenverseImage | null> {
  const curatedPool = CURATED_SINGLE_SUBJECT_IMAGES[wordId] || [];
  if (!preferAlternateOnline) {
    const ready = prefetched.get(wordId);
    if (ready) {
      prefetched.delete(wordId);
      return ready;
    }
    if (curatedPool.length > 0) {
      return curatedPool[0];
    }
  }

  const inflightKey = `${wordId}:${preferAlternateOnline ? 'alt' : 'std'}`;
  const existing = inflight.get(inflightKey);
  if (existing) return existing;

  const promise = (async () => {
    let cache = readCache(wordId);
    if (!cache) {
      const first = await fetchPage(query, 1, preferAlternateOnline, wordEs);
      cache = { savedAt: Date.now(), page: 1, pageCount: first.pageCount, images: first.images, seenIds: [] };
    } else if (preferAlternateOnline) {
      const unseenInCache = cache.images.filter((item) => !cache!.seenIds.includes(item.id));
      if (unseenInCache.length === 0) {
        const nextPageNum = cache.page < cache.pageCount ? cache.page + 1 : 1;
        const fresh = await fetchPage(query, nextPageNum, true, wordEs);
        if (fresh.images.length > 0) {
          const merged = dedupeImageResults([...cache.images, ...fresh.images]);
          cache = {
            savedAt: Date.now(),
            page: nextPageNum,
            pageCount: Math.max(cache.pageCount, fresh.pageCount),
            images: merged,
            seenIds: cache.seenIds,
          };
        }
      }
    }
    let image = chooseUnseenOpenverseImage(cache.images, cache.seenIds);
    if (!image && cache.page < cache.pageCount) {
      const next = await fetchPage(query, cache.page + 1, preferAlternateOnline, wordEs);
      cache = { savedAt: Date.now(), page: cache.page + 1, pageCount: next.pageCount, images: next.images, seenIds: [] };
      image = chooseUnseenOpenverseImage(cache.images, cache.seenIds);
    }
    if (image) {
      cache.seenIds = [...cache.seenIds, image.id].slice(-Math.max(PAGE_SIZE, cache.images.length));
      cache.savedAt = Date.now();
      writeCache(wordId, cache);
      return image;
    }
    return curatedPool.length > 0 ? chooseUnseenOpenverseImage(curatedPool, []) : null;
  })().catch(() => (curatedPool.length > 0 ? curatedPool[0] : null)).finally(() => inflight.delete(inflightKey));
  inflight.set(inflightKey, promise);
  return promise;
}
