import React, { useEffect, useMemo, useState } from 'react';
import {
  Apple, Armchair, Backpack, Banana, Bike, Bird, BookOpen, BusFront, Camera,
  CarFront, Cat, Cherry, CloudRain, Coffee, Dog, Flower2, Footprints, Guitar,
  House, KeyRound, LampDesk, Moon, Mountain, Palette, Plane, Shirt, ShoppingBag,
  Snowflake, Smartphone, Sun, TrainFront, TreePine, Umbrella, Waves, Watch,
  Wind, Utensils, Fish, Pill, Stethoscope, DoorOpen, Pencil, type LucideIcon,
  Trophy, Sparkles, RotateCcw, ArrowRight, CheckCircle2, XCircle,
} from 'lucide-react';
import type { CefrLevel, NewMistakeInput, UiLanguage } from '../types';
import { getFreshOpenverseImage, prefetchOpenverseImage, type OpenverseImage } from '../utils/openverseImages';
import { apiFetch, getApiBaseUrl } from '../utils/apiBase';
import { playNaturalTts, stopActiveAudio } from '../utils/audioPlayer';
import { playSfx } from '../utils/soundEffects';
import { getPictureWordPronunciationOnAnswer } from '../utils/pictureWordLogic';
import { getCachedPictureImage, setCachedPictureImage } from '../utils/pictureImageCache';
import { SpeakButton } from './SpeakButton';
import { renderA1A2PictureScene } from './PictureScenesA1A2';
import picParaguasFantasy from '../assets/images/pic_paraguas_fantasy_1797921219767.jpg';
import picBicicletaFantasy from '../assets/images/pic_bicicleta_fantasy_1797921219991.jpg';
import picLlaveSolo from '../assets/images/pic_llave_solo_1797921874213.jpg';
import picRelojSolo from '../assets/images/pic_reloj_solo_1797921875012.jpg';
import picManzanaSolo from '../assets/images/pic_manzana_solo_1797921876951.jpg';

const BUNDLED_WORD_FALLBACKS: Record<string, { src?: string; sceneKey?: string }> = {
  'pw-manzana': { src: picManzanaSolo, sceneKey: 'manzana' },
  'pw-bici': { src: picBicicletaFantasy, sceneKey: 'bicicleta' },
  'pw-paraguas': { src: picParaguasFantasy, sceneKey: 'paraguas' },
  'pw-llave': { src: picLlaveSolo, sceneKey: 'llave' },
  'pw-reloj': { src: picRelojSolo, sceneKey: 'reloj' },
  'pw-mochila': { sceneKey: 'mochila' },
};

type PictureWord = {
  id: string;
  es: string;
  fa: string;
  level: CefrLevel;
  icon: LucideIcon;
  category: string;
  palette: number;
  imageQuery?: string;
  emoji?: string;
  sceneCategory?: string;
};

type PicturePrompt = PictureWord & { options: string[] };

const WORDS: PictureWord[] = [
  { id: 'pw-manzana', es: 'la manzana', fa: 'سیب', level: 'A1', icon: Apple, category: 'خوراکی‌ها', palette: 0 },
  { id: 'pw-platano', es: 'el plátano', fa: 'موز', level: 'A1', icon: Banana, category: 'خوراکی‌ها', palette: 1 },
  { id: 'pw-cereza', es: 'la cereza', fa: 'گیلاس', level: 'A1', icon: Cherry, category: 'خوراکی‌ها', palette: 2 },
  { id: 'pw-pescado', es: 'el pescado', fa: 'ماهی', level: 'A1', icon: Fish, category: 'خوراکی‌ها', palette: 3 },
  { id: 'pw-cafe', es: 'el café', fa: 'قهوه', level: 'A1', icon: Coffee, category: 'خوراکی‌ها', palette: 4 },
  { id: 'pw-comida', es: 'la comida', fa: 'غذا', level: 'A1', icon: Utensils, category: 'خوراکی‌ها', palette: 5 },
  { id: 'pw-casa', es: 'la casa', fa: 'خانه', level: 'A1', icon: House, category: 'خانه', palette: 0 },
  { id: 'pw-puerta', es: 'la puerta', fa: 'در', level: 'A1', icon: DoorOpen, category: 'خانه', palette: 1 },
  { id: 'pw-silla', es: 'la silla', fa: 'صندلی', level: 'A1', icon: Armchair, category: 'خانه', palette: 2 },
  { id: 'pw-lampara', es: 'la lámpara', fa: 'چراغ', level: 'A1', icon: LampDesk, category: 'خانه', palette: 3 },
  { id: 'pw-libro', es: 'el libro', fa: 'کتاب', level: 'A1', icon: BookOpen, category: 'وسایل', palette: 4 },
  { id: 'pw-lapiz', es: 'el lápiz', fa: 'مداد', level: 'A1', icon: Pencil, category: 'وسایل', palette: 5 },
  { id: 'pw-perro', es: 'el perro', fa: 'سگ', level: 'A1', icon: Dog, category: 'حیوانات', palette: 0 },
  { id: 'pw-gato', es: 'el gato', fa: 'گربه', level: 'A1', icon: Cat, category: 'حیوانات', palette: 1 },
  { id: 'pw-pajaro', es: 'el pájaro', fa: 'پرنده', level: 'A1', icon: Bird, category: 'حیوانات', palette: 2 },
  { id: 'pw-flor', es: 'la flor', fa: 'گل', level: 'A1', icon: Flower2, category: 'طبیعت', palette: 3 },
  { id: 'pw-sol', es: 'el sol', fa: 'خورشید', level: 'A1', icon: Sun, category: 'طبیعت', palette: 4 },
  { id: 'pw-luna', es: 'la luna', fa: 'ماه', level: 'A1', icon: Moon, category: 'طبیعت', palette: 5 },
  { id: 'pw-arbol', es: 'el árbol', fa: 'درخت', level: 'A2', icon: TreePine, category: 'طبیعت', palette: 0 },
  { id: 'pw-montana', es: 'la montaña', fa: 'کوه', level: 'A2', icon: Mountain, category: 'طبیعت', palette: 1 },
  { id: 'pw-playa', es: 'la playa', fa: 'ساحل', level: 'A2', icon: Waves, category: 'طبیعت', palette: 2 },
  { id: 'pw-lluvia', es: 'la lluvia', fa: 'باران', level: 'A2', icon: CloudRain, category: 'آب‌وهوا', palette: 3 },
  { id: 'pw-nieve', es: 'la nieve', fa: 'برف', level: 'A2', icon: Snowflake, category: 'آب‌وهوا', palette: 4 },
  { id: 'pw-viento', es: 'el viento', fa: 'باد', level: 'A2', icon: Wind, category: 'آب‌وهوا', palette: 5 },
  { id: 'pw-coche', es: 'el coche', fa: 'ماشین', level: 'A1', icon: CarFront, category: 'حمل‌ونقل', palette: 0 },
  { id: 'pw-bici', es: 'la bicicleta', fa: 'دوچرخه', level: 'A1', icon: Bike, category: 'حمل‌ونقل', palette: 1 },
  { id: 'pw-tren', es: 'el tren', fa: 'قطار', level: 'A1', icon: TrainFront, category: 'حمل‌ونقل', palette: 2 },
  { id: 'pw-avion', es: 'el avión', fa: 'هواپیما', level: 'A2', icon: Plane, category: 'حمل‌ونقل', palette: 3 },
  { id: 'pw-autobus', es: 'el autobús', fa: 'اتوبوس', level: 'A2', icon: BusFront, category: 'حمل‌ونقل', palette: 4 },
  { id: 'pw-paraguas', es: 'el paraguas', fa: 'چتر', level: 'A1', icon: Umbrella, category: 'وسایل', palette: 5 },
  { id: 'pw-camisa', es: 'la camisa', fa: 'پیراهن', level: 'A1', icon: Shirt, category: 'پوشاک', palette: 0 },
  { id: 'pw-zapatos', es: 'los zapatos', fa: 'کفش', level: 'A1', icon: Footprints, category: 'پوشاک', palette: 1 },
  { id: 'pw-mochila', es: 'la mochila', fa: 'کوله‌پشتی', level: 'A2', icon: Backpack, category: 'وسایل', palette: 2 },
  { id: 'pw-reloj', es: 'el reloj', fa: 'ساعت', level: 'A2', icon: Watch, category: 'وسایل', palette: 3 },
  { id: 'pw-telefono', es: 'el móvil', fa: 'تلفن همراه', level: 'A2', icon: Smartphone, category: 'فناوری', palette: 4 },
  { id: 'pw-camara', es: 'la cámara', fa: 'دوربین', level: 'A2', icon: Camera, category: 'فناوری', palette: 5 },
  { id: 'pw-llave', es: 'la llave', fa: 'کلید', level: 'A2', icon: KeyRound, category: 'وسایل', palette: 0 },
  { id: 'pw-maletin', es: 'la bolsa', fa: 'کیف', level: 'A2', icon: ShoppingBag, category: 'وسایل', palette: 1 },
  { id: 'pw-guitarra', es: 'la guitarra', fa: 'گیتار', level: 'A2', icon: Guitar, category: 'هنر', palette: 2 },
  { id: 'pw-paleta', es: 'la paleta', fa: 'پالت رنگ نقاشی', level: 'B1', icon: Palette, category: 'هنر', palette: 3 },
  { id: 'pw-pastillas', es: 'las pastillas', fa: 'قرص‌ها', level: 'B1', icon: Pill, category: 'سلامت', palette: 4 },
  { id: 'pw-medico', es: 'el estetoscopio', fa: 'گوشی پزشکی', level: 'B1', icon: Stethoscope, category: 'سلامت', palette: 5 },
];

const IMAGE_SEARCH_TERMS: Record<string, string> = {
  'pw-manzana': 'red apple fruit',
  'pw-platano': 'banana fruit',
  'pw-cereza': 'cherries fruit',
  'pw-pescado': 'whole fish',
  'pw-cafe': 'cup of espresso coffee',
  'pw-comida': 'plate of food meal',
  'pw-casa': 'single house exterior',
  'pw-puerta': 'wooden front door',
  'pw-silla': 'wooden armchair chair',
  'pw-lampara': 'desk lamp',
  'pw-libro': 'hardcover book',
  'pw-lapiz': 'wooden pencil',
  'pw-perro': 'single dog',
  'pw-gato': 'domestic cat',
  'pw-pajaro': 'small songbird perched',
  'pw-flor': 'single flower blossom',
  'pw-sol': 'bright sun sunrise sky',
  'pw-luna': 'full moon night sky',
  'pw-arbol': 'single green oak tree',
  'pw-montana': 'mountain peak',
  'pw-playa': 'sandy beach ocean',
  'pw-lluvia': 'raindrops rain',
  'pw-nieve': 'snowman snow winter',
  'pw-viento': 'windsock wind',
  'pw-coche': 'parked sedan car',
  'pw-bici': 'bicycle side view',
  'pw-tren': 'passenger train',
  'pw-avion': 'commercial airplane',
  'pw-autobus': 'city bus',
  'pw-paraguas': 'open umbrella',
  'pw-camisa': 'folded dress shirt',
  'pw-zapatos': 'pair of shoes',
  'pw-mochila': 'backpack bag',
  'pw-reloj': 'analog wristwatch',
  'pw-telefono': 'smartphone mobile phone',
  'pw-camara': 'digital camera',
  'pw-llave': 'metal key',
  'pw-maletin': 'handbag tote bag',
  'pw-guitarra': 'acoustic guitar',
  'pw-paleta': 'artist paint palette',
  'pw-pastillas': 'medicine pills tablets',
  'pw-medico': 'medical stethoscope',
};

const PALETTES = [
  { bg: 'from-[#FDE7D5] via-[#F9D8C6] to-[#EACAF0]', glow: 'bg-[#F4A261]/30', ink: 'text-[#57365E]', chip: 'bg-[#FFF6EF]/90' },
  { bg: 'from-[#D9ECFF] via-[#D7E6FA] to-[#E6D8FF]', glow: 'bg-[#7C9DDB]/30', ink: 'text-[#334B7A]', chip: 'bg-[#F4F8FF]/90' },
  { bg: 'from-[#FCE5EE] via-[#F6DCEB] to-[#DED9FA]', glow: 'bg-[#DE8CAE]/30', ink: 'text-[#74395F]', chip: 'bg-[#FFF5F9]/90' },
  { bg: 'from-[#D9F1E8] via-[#D6EBDD] to-[#D9E7FA]', glow: 'bg-[#65B89B]/30', ink: 'text-[#2D6255]', chip: 'bg-[#F2FFF8]/90' },
  { bg: 'from-[#F9EDC9] via-[#F5E3C2] to-[#F4D6DF]', glow: 'bg-[#E3B44E]/30', ink: 'text-[#79552D]', chip: 'bg-[#FFFBEB]/90' },
  { bg: 'from-[#E4E0FF] via-[#DCDDF8] to-[#D7ECF2]', glow: 'bg-[#9388D8]/30', ink: 'text-[#51457E]', chip: 'bg-[#F8F7FF]/90' },
];

function imageProxyUrl(url: string): string {
  const base = getApiBaseUrl() || (typeof window !== 'undefined' ? window.location.origin : '');
  return new URL('/api/image-proxy?url=' + encodeURIComponent(url), base || 'http://localhost').toString();
}

function shuffle<T,>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function createRound(exclude: string[] = []): PicturePrompt[] {
  const unseen = WORDS.filter((item) => !exclude.includes(item.id));
  const source = unseen.length >= 10 ? unseen : WORDS;
  return shuffle(source).slice(0, 10).map((item) => ({
    ...item,
    options: shuffle([item, ...shuffle(WORDS.filter((candidate) => candidate.id !== item.id)).slice(0, 3)]).map((option) => option.es),
  }));
}

interface PictureWordGameProps {
  uiLang: UiLanguage;
  vocab?: import('../types').VocabItem[];
  onSaveWord?: (item: import('../types').VocabItem) => number | void;
  onEarnXp: (xp: number) => void;
  onLogMistake?: (item: NewMistakeInput) => void;
  onAudioError?: (msg: string) => void;
}

export const PictureWordGame: React.FC<PictureWordGameProps> = ({
  uiLang,
  vocab = [],
  onEarnXp,
  onLogMistake,
  onAudioError,
}) => {
  const [round, setRound] = useState<PicturePrompt[]>(() => createRound());
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);
  const [generatingRound, setGeneratingRound] = useState(false);
  const [roundError, setRoundError] = useState('');

  const current = round[index];
  const palette = useMemo(() => PALETTES[current?.palette ?? 0], [current?.palette]);
  const PictureIcon = current?.icon;
  const [onlineImage, setOnlineImage] = useState<OpenverseImage | null>(null);
  const [candidateIndex, setCandidateIndex] = useState(0);
  const [aiGeneratedImageUrl, setAiGeneratedImageUrl] = useState<string | null>(null);
  const [aiFallbackAttempted, setAiFallbackAttempted] = useState(false);
  const [aiGeneratingImage, setAiGeneratingImage] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageRetry, setImageRetry] = useState(0);
  const imageSearchTerm = current ? current.imageQuery || IMAGE_SEARCH_TERMS[current.id] || current.es : '';

  const imageCandidates = useMemo(() => {
    if (!onlineImage) return [] as string[];
    const list = [
      onlineImage.thumbnail ? imageProxyUrl(onlineImage.thumbnail) : '',
      onlineImage.imageUrl && onlineImage.imageUrl !== onlineImage.thumbnail ? imageProxyUrl(onlineImage.imageUrl) : '',
      onlineImage.thumbnail || '',
      onlineImage.imageUrl && onlineImage.imageUrl !== onlineImage.thumbnail ? onlineImage.imageUrl : '',
    ].filter(Boolean);
    return Array.from(new Set(list));
  }, [onlineImage]);

  const activeCandidateUrl = candidateIndex < imageCandidates.length ? imageCandidates[candidateIndex] : null;
  const activeDisplayUrl = activeCandidateUrl || aiGeneratedImageUrl;

  useEffect(() => {
    const upcoming = [round[index + 1], round[index + 2]].filter((item): item is PicturePrompt => Boolean(item));
    if (!upcoming.length) return;
    let active = true;
    upcoming.forEach((nextWord) => {
      const query = nextWord.imageQuery || IMAGE_SEARCH_TERMS[nextWord.id] || nextWord.es;
      void prefetchOpenverseImage(nextWord.id, query, nextWord.es).then((image) => {
        if (active && image && typeof Image !== 'undefined') {
          const preload = new Image();
          preload.decoding = 'async';
          preload.src = imageProxyUrl(image.thumbnail);
        }
      });
    });
    return () => { active = false; };
  }, [round, index]);

  useEffect(() => {
    let active = true;
    setOnlineImage(null);
    setCandidateIndex(0);
    setAiGeneratedImageUrl(null);
    setAiFallbackAttempted(false);
    setAiGeneratingImage(false);
    if (!current || !imageSearchTerm) {
      setImageLoading(false);
      return;
    }
    setImageLoading(true);
    void getFreshOpenverseImage(current.id, imageSearchTerm, imageRetry > 0, current.es)
      .then((image) => {
        if (active) setOnlineImage(image);
      })
      .finally(() => {
        if (active) setImageLoading(false);
      });
    return () => {
      active = false;
    };
  }, [current?.id, current?.es, imageSearchTerm, imageRetry]);

  useEffect(() => {
    if (!current || imageLoading || aiGeneratedImageUrl || aiFallbackAttempted) return;
    const hasBundledArt = Boolean(BUNDLED_WORD_FALLBACKS[current.id]);
    if (hasBundledArt && imageRetry === 0) return;
    const stockExhausted = !onlineImage || candidateIndex >= imageCandidates.length;
    if (!stockExhausted) return;

    let active = true;
    setAiGeneratingImage(true);
    void (async () => {
      try {
        const cached = imageRetry === 0 ? await getCachedPictureImage(current.es) : null;
        if (!active) return;
        if (cached) {
          setAiGeneratedImageUrl(cached);
          return;
        }
        const res = await apiFetch('/api/games/picture-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            wordEs: current.es,
            wordFa: current.fa,
            sceneCategory: current.sceneCategory || 'object',
          }),
        });
        if (!active || !res.ok) return;
        const data = (await res.json().catch(() => null)) as { imageBase64?: string; mimeType?: string } | null;
        if (!active || !data?.imageBase64) return;
        const dataUrl = `data:${data.mimeType || 'image/jpeg'};base64,${data.imageBase64}`;
        await setCachedPictureImage(current.es, dataUrl);
        if (active) {
          setAiGeneratedImageUrl(dataUrl);
        }
      } catch {
        // Gracefully fall back to emoji/icon without noisy errors
      } finally {
        if (active) {
          setAiFallbackAttempted(true);
          setAiGeneratingImage(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [
    current?.id,
    current?.es,
    current?.fa,
    current?.sceneCategory,
    imageLoading,
    onlineImage,
    imageCandidates.length,
    candidateIndex,
    aiGeneratedImageUrl,
    aiFallbackAttempted,
    imageRetry,
  ]);


  useEffect(() => {
    return () => {
      stopActiveAudio();
    };
  }, []);

  const startNewRound = async () => {
    if (generatingRound) return;
    stopActiveAudio();
    setGeneratingRound(true);
    setRoundError('');
    let seen: string[] = [];
    let seenTerms: string[] = [];
    try {
      seen = JSON.parse(window.localStorage.getItem('lq_picture_word_seen_v1') || '[]') as string[];
      if (!Array.isArray(seen)) seen = [];
      seenTerms = JSON.parse(window.localStorage.getItem('lq_picture_word_seen_terms_v1') || '[]') as string[];
      if (!Array.isArray(seenTerms)) seenTerms = [];
    } catch { seen = []; seenTerms = []; }

    const previousIds = [...seen, ...round.map((item) => item.id)];
    let next: PicturePrompt[] | null = null;
    const controller = new AbortController();
    let timeout: number | undefined;
    try {
      const base = getApiBaseUrl() || window.location.origin;
      const request = (async () => {
        const response = await apiFetch(new URL('/api/picture-words/generate', base), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            level: 'MIXED',
            count: 12,
            savedWords: vocab.map((item) => item.es),
            excludeWords: [...seenTerms, ...round.map((item) => item.es)],
          }),
        });
        if (!response.ok) {
          const errorBody = await response.json().catch(() => ({}));
          throw new Error(typeof errorBody?.error === 'string' ? errorBody.error : 'ساخت واژه‌های تازه ناموفق بود.');
        }
        return await response.json();
      })();
      const body = await Promise.race([
        request,
        new Promise<never>((_, reject) => {
          timeout = window.setTimeout(() => {
            controller.abort();
            reject(new Error('ساخت واژه‌های تازه بیش از ۳۰ ثانیه طول کشید؛ دوباره تلاش کن.'));
          }, 30000);
        }),
      ]);
      const generated = Array.isArray(body?.words) ? body.words : [];
      const unique = new Set<string>();
      const dynamicWords: PictureWord[] = generated.flatMap((entry: any, i: number) => {
        if (!entry || typeof entry.es !== 'string' || typeof entry.fa !== 'string') return [];
        const es = entry.es.trim();
        const fa = entry.fa.trim();
        if (/[\u0600-\u06FF]/.test(es)) return [];
        const key = es.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().replace(/^(el|la|los|las|un|una|unos|unas)\s+/, '').trim();
        if (!key || !fa || unique.has(key)) return [];
        unique.add(key);
        const level = ['A1', 'A2', 'B1', 'B2'].includes(entry.level) ? entry.level as CefrLevel : 'A2';
        const id = 'ai-' + key.replace(/[^a-zñ0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
        return [{
          id,
          es,
          fa,
          level,
          icon: Sparkles,
          category: typeof entry.category === 'string' ? entry.category : 'واژگان',
          palette: i % PALETTES.length,
          imageQuery: typeof entry.imageQuery === 'string' ? entry.imageQuery.trim() : '',
          emoji: typeof entry.emoji === 'string' && entry.emoji.trim() ? entry.emoji.trim() : undefined,
          sceneCategory: typeof entry.sceneCategory === 'string' && entry.sceneCategory.trim() ? entry.sceneCategory.trim() : 'object',
        }];
      });
      if (dynamicWords.length < 4) throw new Error('کمتر از چهار واژهٔ تازه دریافت شد؛ دوباره تلاش کن.');
      const answerPool = [...dynamicWords, ...WORDS];
      next = dynamicWords.slice(0, 10).map((item) => ({
        ...item,
        options: shuffle([item, ...shuffle(answerPool.filter((candidate) => candidate.id !== item.id && candidate.es !== item.es)).slice(0, 3)]).map((option) => option.es),
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      setRoundError(message.includes('aborted') ? 'ساخت واژه‌ها طول کشید؛ این دور با واژه‌های ذخیره‌شده شروع شد.' : (message || 'اتصال به سرویس واژه‌های تازه برقرار نشد؛ این دور با واژه‌های ذخیره‌شده شروع شد.'));
      next = createRound(previousIds);
    } finally {
      if (timeout !== undefined) window.clearTimeout(timeout);
    }

    if (next?.length) {
      const ids = next.map((item) => item.id);
      try {
        window.localStorage.setItem('lq_picture_word_seen_v1', JSON.stringify([...seen, ...round.map((item) => item.id), ...ids].slice(-500)));
        window.localStorage.setItem('lq_picture_word_seen_terms_v1', JSON.stringify([...seenTerms, ...round.map((item) => item.es), ...next.map((item) => item.es)].slice(-1000)));
      } catch { /* ignore storage quota errors */ }
      setRound(next);
      setIndex(0);
      setSelected(null);
      setScore(0);
      setCorrect(0);
      setMistakes(0);
      setFinished(false);
      setImageRetry(0);
    }
    setGeneratingRound(false);
  };

  const answer = (choice: string) => {
    if (selected || !current) return;
    setSelected(choice);
    const speechPlan = getPictureWordPronunciationOnAnswer({
      choice,
      targetWordEs: current.es,
    });
    if (speechPlan.isCorrect) {
      playSfx('correct');
      setCorrect((value) => value + 1);
      setScore((value) => value + 10);
      if (speechPlan.shouldPronounce && speechPlan.textToPronounce) {
        void playNaturalTts({
          text: speechPlan.textToPronounce,
          activeKey: speechPlan.activeKey || undefined,
          onError: onAudioError,
        }).then((result) => {
          if (!result.ok && result.error) {
            onAudioError?.(result.error);
          }
        });
      }
    } else {
      playSfx('wrong');
      setMistakes((value) => value + 1);
      onLogMistake?.({
        wrongText: choice,
        correctedText: current.es,
        category: 'vocab',
        sourceLabel: 'حدس کلمه از تصویر',
        promptContext: current.fa,
        explanationFa: 'تصویر مربوط به «' + current.fa + '» است. واژهٔ درست اسپانیایی: ' + current.es + '.',
        level: current.level,
      });
    }
  };

  const next = () => {
    stopActiveAudio();
    if (index + 1 >= round.length) {
      setFinished(true);
      onEarnXp(score);
      return;
    }
    setIndex((value) => value + 1);
    setSelected(null);
    setImageRetry(0);
  };

  const labels = {
    heading: uiLang === 'fa' ? 'حدس کلمه از تصویر' : uiLang === 'es' ? 'Adivina la palabra' : 'Picture Word Guess',
    subtitle: uiLang === 'fa' ? 'تصویر را ببین و واژهٔ درست اسپانیایی را پیدا کن.' : uiLang === 'es' ? 'Mira la ilustración y elige la palabra correcta.' : 'Look at the illustration and choose the correct Spanish word.',
    progress: uiLang === 'fa' ? 'پیشرفت دور' : 'Round progress',
    question: uiLang === 'fa' ? 'این تصویر چه چیزی را نشان می‌دهد؟' : uiLang === 'es' ? '¿Qué muestra la imagen?' : 'What does this picture show?',
    correct: uiLang === 'fa' ? 'درست گفتی!' : uiLang === 'es' ? '¡Correcto!' : 'That is correct!',
    wrong: uiLang === 'fa' ? 'پاسخ درست:' : uiLang === 'es' ? 'La respuesta correcta:' : 'Correct answer:',
    next: uiLang === 'fa' ? 'واژهٔ بعدی' : uiLang === 'es' ? 'Siguiente palabra' : 'Next word',
    finish: uiLang === 'fa' ? 'دیدن نتیجه' : uiLang === 'es' ? 'Ver resultado' : 'See results',
    new: uiLang === 'fa' ? 'شروع دور تازه' : uiLang === 'es' ? 'Nueva ronda' : 'New round',
    done: uiLang === 'fa' ? 'این دور تمام شد!' : uiLang === 'es' ? '¡Ronda completada!' : 'Round complete!',
    result: uiLang === 'fa' ? 'پاسخ درست' : 'Correct answers',
    category: uiLang === 'fa' ? 'دسته' : uiLang === 'es' ? 'Categoría' : 'Category',
  };

  if (finished) {
    return (
      <section className="rounded-[28px] border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] p-5 sm:p-7 text-center space-y-5">
        <div className="mx-auto h-20 w-20 rounded-[26px] bg-gradient-to-br from-amber-100 to-purple-100 dark:from-amber-900/40 dark:to-purple-900/50 flex items-center justify-center">
          <Trophy className="h-10 w-10 text-amber-600 dark:text-amber-300" />
        </div>
        <div className="space-y-1">
          <h3 className="text-xl font-extrabold text-purple-950 dark:text-white">{labels.done}</h3>
          <p className="text-sm text-slate-600 dark:text-purple-200">{labels.result}: {correct} / {round.length}</p>
          <p className="text-3xl font-black text-purple-800 dark:text-amber-300 tabular-nums">{score} XP</p>
          <p className="text-xs text-slate-500 dark:text-purple-300">{uiLang === 'fa' ? 'خطاها' : 'Mistakes'}: {mistakes}</p>
        </div>
        <button type="button" onClick={startNewRound} disabled={generatingRound} className="min-h-[46px] rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white px-6 inline-flex items-center gap-2 font-bold text-sm">
          <RotateCcw className={"h-4 w-4 " + (generatingRound ? "animate-spin" : "")} /> {generatingRound ? (uiLang === "fa" ? "در حال ساخت واژه‌های تازه..." : "Generating new words...") : labels.new}
        </button>
        {roundError && <p className="text-xs text-amber-700 dark:text-amber-300">{roundError}</p>}
      </section>
    );
  }

  return (
    <section className="rounded-[28px] border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] p-4 sm:p-6 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="text-lg font-extrabold text-purple-950 dark:text-white">{labels.heading}</h3>
          <p className="text-xs text-slate-600 dark:text-purple-200/80">{labels.subtitle}</p>
          {roundError && <p role="status" className="text-xs text-amber-700 dark:text-amber-300">{roundError}</p>}
        </div>
        <div className="rounded-xl bg-purple-50 dark:bg-purple-950/50 px-3 py-2 text-right shrink-0">
          <p className="text-[10px] text-slate-500 dark:text-purple-300">{labels.progress}</p>
          <p className="text-sm font-extrabold text-purple-800 dark:text-amber-300 tabular-nums">{index + 1} / {round.length}</p>
        </div>
      </div>

      <div className="h-2 rounded-full bg-purple-100 dark:bg-[#2B2045] overflow-hidden">
        <div className="h-full rounded-full bg-gradient-to-r from-purple-600 via-fuchsia-500 to-amber-400 transition-all" style={{ width: (((index + 1) / round.length) * 100) + '%' }} />
      </div>

      <div className="space-y-2">
        <div className={'relative overflow-hidden rounded-[26px] border border-white/70 dark:border-white/10 bg-gradient-to-br ' + palette.bg + ' h-[250px] sm:h-[300px] flex items-center justify-center shadow-[0_18px_50px_-28px_rgba(38,25,67,0.45)]'}>
          {activeDisplayUrl ? (
            <img
              key={`${current?.id || 'img'}-${imageRetry}-${aiGeneratedImageUrl ? 'ai' : candidateIndex}`}
              src={activeDisplayUrl}
              alt={current?.es || 'Spanish vocabulary image'}
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => {
                if (activeCandidateUrl) {
                  setCandidateIndex((value) => value + 1);
                } else if (aiGeneratedImageUrl) {
                  setAiGeneratedImageUrl(null);
                }
              }}
              className="relative z-[1] h-full w-full object-contain p-2 drop-shadow-[0_12px_24px_rgba(15,23,42,0.3)]"
            />
          ) : (() => {
            const isBusy = imageLoading || aiGeneratingImage;
            const bundledMeta = current ? BUNDLED_WORD_FALLBACKS[current.id] : undefined;
            const bundledSvg = bundledMeta?.sceneKey ? renderA1A2PictureScene(bundledMeta.sceneKey) : null;
            if (bundledMeta?.src && !isBusy) {
              return (
                <img
                  src={bundledMeta.src}
                  alt={current?.es || 'Spanish vocabulary illustration'}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              );
            }
            if (bundledSvg && !isBusy) {
              return <div className="absolute inset-0 h-full w-full">{bundledSvg}</div>;
            }
            return (
              <div className="relative flex flex-col items-center gap-3 px-5 py-7">
                <div className="h-32 w-32 sm:h-40 sm:w-40 rounded-[34px] bg-white/75 shadow-[0_20px_55px_-25px_rgba(54,34,86,0.42)] ring-1 ring-white/80 flex items-center justify-center">
                  {current?.emoji ? (
                    <span className="text-[64px] sm:text-[78px] leading-none select-none" role="img" aria-label={current.es}>
                      {current.emoji}
                    </span>
                  ) : (
                    PictureIcon && <PictureIcon className={'h-[78px] w-[78px] sm:h-[96px] sm:w-[96px] ' + palette.ink} strokeWidth={1.35} />
                  )}
                </div>
                {isBusy && (
                  <span className="rounded-full bg-white/85 px-3 py-1 text-[11px] font-bold text-purple-800 animate-pulse">
                    {aiGeneratingImage
                      ? (uiLang === 'fa' ? 'در حال ساخت تصویر…' : uiLang === 'es' ? 'Generando imagen…' : 'Generating image…')
                      : (uiLang === 'fa' ? 'در حال بارگذاری تصویر…' : uiLang === 'es' ? 'Cargando imagen…' : 'Loading image…')}
                  </span>
                )}
              </div>
            );
          })()}
          <div className="absolute inset-0 z-[2] bg-gradient-to-t from-slate-950/65 via-transparent to-slate-950/10 pointer-events-none" />
          <div className="absolute top-4 left-5 z-[3] text-white/90 drop-shadow"><Sparkles className="h-6 w-6" /></div>
          <div className="absolute bottom-4 right-4 z-[3]">
            <span className="rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-extrabold text-slate-800 shadow">{current?.category}</span>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 min-h-[28px]">
          <button type="button" onClick={() => setImageRetry((value) => value + 1)} disabled={imageLoading || aiGeneratingImage} className="shrink-0 rounded-lg border border-purple-200 dark:border-purple-800 bg-white/80 dark:bg-[#21183A] px-2.5 py-1.5 text-[10px] font-bold text-purple-800 dark:text-purple-200 disabled:opacity-40">
            {uiLang === 'fa' ? 'عکس دیگر' : uiLang === 'es' ? 'Otra foto' : 'Another photo'}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <div className="text-center space-y-1">
          <p className="text-sm font-bold text-purple-950 dark:text-white">{labels.question}</p>
          <p className="text-[11px] text-slate-500 dark:text-purple-300">{current?.level} · {uiLang === 'fa' ? 'واژگان اسپانیایی' : 'Spanish vocabulary'}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" dir="ltr">
          {current?.options.map((choice) => {
            const isSelected = selected === choice;
            const isAnswer = choice === current.es;
            const answered = selected !== null;
            return (
              <button
                key={choice}
                type="button"
                disabled={answered}
                onClick={() => answer(choice)}
                className={'min-h-[54px] rounded-2xl border px-4 py-3 text-left font-es font-bold transition-all ' +
                  (!answered ? 'border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-[#21183A] text-purple-950 dark:text-white hover:border-purple-500 hover:bg-purple-50' :
                    isAnswer ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-200' :
                    isSelected ? 'border-red-400 bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-200' :
                    'border-purple-100 dark:border-purple-900/40 opacity-60 text-slate-500')}>
                <span className="flex items-center justify-between gap-2">
                  {choice}
                  {answered && isAnswer && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                  {answered && isSelected && !isAnswer && <XCircle className="h-4 w-4 shrink-0" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {selected && current && (
        <div className="rounded-2xl border border-purple-200 dark:border-purple-800 bg-purple-50/70 dark:bg-[#21183A] p-4 space-y-3">
          <p className="text-sm font-bold text-purple-950 dark:text-white">
            {selected === current.es ? labels.correct : labels.wrong + ' ' + current.es}
          </p>
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-purple-200">
              <span>
                {current.es} = {current.fa}
              </span>
              <SpeakButton text={current.es} compact onError={onAudioError} />
            </div>
            <button type="button" onClick={next} className="min-h-[42px] rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-5 inline-flex items-center gap-2 text-xs font-bold">
              {index + 1 === round.length ? labels.finish : labels.next}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
