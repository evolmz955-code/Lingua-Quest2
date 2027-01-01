import React, { useEffect, useMemo, useState } from 'react';
import {
  Apple, Armchair, Backpack, Banana, Bike, Bird, BookOpen, BusFront, Camera,
  CarFront, Cat, Cherry, CloudRain, Coffee, Dog, Flower2, Footprints, Guitar,
  House, KeyRound, LampDesk, Moon, Mountain, Palette, Plane, Shirt, ShoppingBag,
  Snowflake, Smartphone, Sun, TrainFront, TreePine, Umbrella, Waves, Watch,
  Wind, Utensils, Fish, Pill, Stethoscope, DoorOpen, Pencil, type LucideIcon,
  Trophy, Sparkles, RotateCcw, ArrowRight, CheckCircle2, XCircle, Bookmark, BookmarkCheck,
} from 'lucide-react';
import type { CefrLevel, NewMistakeInput, UiLanguage, VocabItem } from '../types';
import { normalizeSpanishEntry } from '../utils/contentDedup';
import { getFreshOpenverseImage, prefetchOpenverseImage, type OpenverseImage } from '../utils/openverseImages';
import { apiFetch, getApiBaseUrl } from '../utils/apiBase';
import { playNaturalTts, stopActiveAudio } from '../utils/audioPlayer';
import { playSfx } from '../utils/soundEffects';
import { getPictureWordPronunciationOnAnswer } from '../utils/pictureWordLogic';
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

function loadSeenPictureWordIds(): string[] {
  try {
    const value = JSON.parse(window.localStorage.getItem('lq_picture_word_seen_v1') || '[]');
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
  } catch { return []; }
}
function loadSeenPictureWordTerms(): string[] {
  try {
    const value = JSON.parse(window.localStorage.getItem('lq_picture_word_seen_terms_v1') || '[]');
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
  } catch { return []; }
}
function makeWordId(es: string): string {
  const slug = normalizeSpanishEntry(es).replace(/[^a-zñ0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
  return 'ai-pw-' + slug;
}
async function generatePictureRound(vocab: VocabItem[], excludeTerms: string[]): Promise<PicturePrompt[]> {
  const savedWords = vocab.map((item) => item.es).filter(Boolean);
  const response = await apiFetch('/api/picture-words/generate', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ level: 'MIXED', count: 10, savedWords: savedWords.slice(-250), excludeWords: excludeTerms.slice(-500) }),
    signal: AbortSignal.timeout(25000),
  });
  const payload = await response.json().catch(() => ({})) as {
    words?: Array<{ es?: string; fa?: string; level?: string; category?: string; imageQuery?: string }>;
    error?: string;
  };
  if (!response.ok) throw new Error(payload.error || 'ساخت واژه‌های تازه ناموفق بود.');
  const saved = new Set(savedWords.map(normalizeSpanishEntry));
  const excluded = new Set(excludeTerms.map(normalizeSpanishEntry));
  const fresh = (payload.words || []).filter((item) =>
    typeof item.es === 'string' && typeof item.fa === 'string' &&
    !saved.has(normalizeSpanishEntry(item.es)) && !excluded.has(normalizeSpanishEntry(item.es))
  );
  if (fresh.length < 4) throw new Error('واژهٔ تازهٔ کافی دریافت نشد؛ دوباره تلاش کن.');
  const words: PictureWord[] = fresh.map((item, index) => ({
    id: makeWordId(item.es!), es: item.es!, fa: item.fa!,
    level: (['A1', 'A2', 'B1', 'B2'].includes(item.level || '') ? item.level : 'A2') as CefrLevel,
    icon: Sparkles, category: item.category || 'واژگان',
    palette: index % PALETTES.length, imageQuery: item.imageQuery || item.es!,
  }));
  return shuffle(words).slice(0, 10).map((item) => ({
    ...item,
    options: shuffle([item.es, ...shuffle(words.filter((candidate) => candidate.id !== item.id)).slice(0, 3).map((candidate) => candidate.es)]),
  }));
}

interface PictureWordGameProps {
  uiLang: UiLanguage;
  vocab: VocabItem[];
  onSaveWord: (item: VocabItem) => number | void;
  onEarnXp: (xp: number) => void;
  onLogMistake?: (item: NewMistakeInput) => void;
  onAudioError?: (msg: string) => void;
}

export const PictureWordGame: React.FC<PictureWordGameProps> = ({
  uiLang,
  vocab,
  onSaveWord,
  onEarnXp,
  onLogMistake,
  onAudioError,
}) => {
  const [round, setRound] = useState<PicturePrompt[]>([]);
  const [isGenerating, setIsGenerating] = useState(true);
  const [generationError, setGenerationError] = useState('');
  const [savedWordIds, setSavedWordIds] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (round.length === 0) return;
    try {
      const previous = loadSeenPictureWordIds();
      const updated = Array.from(new Set([...previous, ...round.map((item) => item.id)])).slice(-500);
      window.localStorage.setItem('lq_picture_word_seen_v1', JSON.stringify(updated));
      const previousTerms = loadSeenPictureWordTerms();
      const updatedTerms = Array.from(new Set([...previousTerms, ...round.map((item) => item.es)])).slice(-120);
      window.localStorage.setItem('lq_picture_word_seen_terms_v1', JSON.stringify(updatedTerms));
    } catch {
      // Ignore unavailable local storage.
    }
  }, [round]);

  useEffect(() => {
    let active = true;
    const loadFirstRound = async () => {
      setIsGenerating(true);
      setGenerationError('');
      try {
        const next = await generatePictureRound(vocab, loadSeenPictureWordTerms());
        if (active) setRound(next);
      } catch (error) {
        if (active) setGenerationError(error instanceof Error ? error.message : 'ساخت واژه‌های تازه ناموفق بود.');
      } finally {
        if (active) setIsGenerating(false);
      }
    };
    void loadFirstRound();
    return () => { active = false; };
  }, []); 

  const current = round[index];
  const palette = useMemo(() => PALETTES[current?.palette ?? 0], [current?.palette]);
  const PictureIcon = current?.icon;
  const [onlineImage, setOnlineImage] = useState<OpenverseImage | null>(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageRetry, setImageRetry] = useState(0);
  const imageSearchTerm = current ? current.imageQuery || IMAGE_SEARCH_TERMS[current.id] || current.es : '';

  useEffect(() => {
    const nextWord = round[index + 1];
    if (!nextWord) return;
    let active = true;
    const query = nextWord.imageQuery || IMAGE_SEARCH_TERMS[nextWord.id] || nextWord.es;
    void prefetchOpenverseImage(nextWord.id, query).then((image) => {
      if (active && image && typeof Image !== 'undefined') {
        const preload = new Image();
        preload.decoding = 'async';
        preload.src = imageProxyUrl(image.thumbnail);
      }
    });
    return () => { active = false; };
  }, [round, index]);

  useEffect(() => {
    let active = true;
    setOnlineImage(null);
    if (!current || !imageSearchTerm) {
      setImageLoading(false);
      return;
    }
    setImageLoading(true);
    void getFreshOpenverseImage(current.id, imageSearchTerm, imageRetry > 0)
      .then((image) => {
        if (active) setOnlineImage(image);
      })
      .finally(() => {
        if (active) setImageLoading(false);
      });
    return () => {
      active = false;
    };
  }, [current?.id, imageSearchTerm, imageRetry]);


  useEffect(() => {
    return () => {
      stopActiveAudio();
    };
  }, []);

  const startNewRound = async () => {
    stopActiveAudio();
    setIsGenerating(true);
    setGenerationError('');
    setRound([]);
    setIndex(0);
    setSelected(null);
    setScore(0);
    setCorrect(0);
    setMistakes(0);
    setFinished(false);
    setImageRetry(0);
    try {
      const next = await generatePictureRound(vocab, loadSeenPictureWordTerms());
      setRound(next);
    } catch (error) {
      setGenerationError(error instanceof Error ? error.message : 'ساخت واژه‌های تازه ناموفق بود.');
    } finally { setIsGenerating(false); }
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

  const saveCurrentWord = () => {
    if (!current || savedWordIds.includes(current.id)) return;
    if (vocab.some((item) => normalizeSpanishEntry(item.es) === normalizeSpanishEntry(current.es))) {
      setSavedWordIds((prev) => [...prev, current.id]);
      return;
    }
    const item: VocabItem = {
      id: `custom-v-game-${Date.now()}-${current.id}`,
      es: current.es,
      fa: current.fa,
      pronunciation: 'تلفظ اسپانیا (es-ES)',
      level: current.level,
      category: current.category,
      exampleEs: `${current.es} en una frase cotidiana.`,
      exampleFa: current.fa,
      isCustom: true,
    };
    const acceptedCount = onSaveWord(item);
    if (typeof acceptedCount === 'number' && acceptedCount <= 0) return;
    setSavedWordIds((prev) => [...prev, current.id]);
    playSfx('save');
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

  if (isGenerating || round.length === 0) {
    return (
      <section className="rounded-[28px] border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] p-5 sm:p-7 text-center space-y-3">
        <div className="mx-auto h-16 w-16 rounded-2xl bg-purple-50 dark:bg-purple-950/50 flex items-center justify-center">
          {isGenerating ? <Sparkles className="h-8 w-8 text-purple-700 dark:text-amber-300 animate-pulse" /> : <RotateCcw className="h-8 w-8 text-purple-700 dark:text-amber-300" />}
        </div>
        <h3 className="text-lg font-extrabold text-purple-950 dark:text-white">
          {isGenerating ? (uiLang === 'fa' ? 'در حال ساخت واژه‌های تازه…' : 'Generating fresh words…') : (uiLang === 'fa' ? 'فعلاً نتوانستم واژه‌های تازه بسازم' : 'Could not generate fresh words')}
        </h3>
        <p className="text-sm text-slate-600 dark:text-purple-200/80">
          {isGenerating ? (uiLang === 'fa' ? 'هوش مصنوعی در حال انتخاب واژه‌های جدید و تصویرپذیر است.' : 'AI is preparing new, image-friendly vocabulary.') : (generationError || (uiLang === 'fa' ? 'دوباره تلاش کن.' : 'Please try again.'))}
        </p>
        {!isGenerating && (
          <button type="button" onClick={startNewRound} className="min-h-[46px] rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-6 inline-flex items-center gap-2 font-bold text-sm">
            <RotateCcw className="h-4 w-4" /> {uiLang === 'fa' ? 'تلاش دوباره' : 'Try again'}
          </button>
        )}
      </section>
    );
  }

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
        <button type="button" onClick={startNewRound} className="min-h-[46px] rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-6 inline-flex items-center gap-2 font-bold text-sm">
          <RotateCcw className="h-4 w-4" /> {labels.new}
        </button>
      </section>
    );
  }

  return (
    <section className="rounded-[28px] border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] p-4 sm:p-6 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="text-lg font-extrabold text-purple-950 dark:text-white">{labels.heading}</h3>
          <p className="text-xs text-slate-600 dark:text-purple-200/80">{labels.subtitle}</p>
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
          {onlineImage ? (
            <>
              <img
                src={imageProxyUrl(onlineImage.thumbnail)}
                alt=""
                aria-hidden="true"
                decoding="async"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover blur-2xl scale-110 opacity-40 pointer-events-none"
              />
              <img
                key={onlineImage.id}
                src={imageProxyUrl(onlineImage.thumbnail)}
                alt={current?.es || 'Spanish vocabulary image'}
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={(event) => {
                  const image = event.currentTarget;
                  const fallbackUrl = onlineImage.imageUrl;
                  if (fallbackUrl && fallbackUrl !== onlineImage.thumbnail && image.dataset.fallbackAttempted !== 'true') {
                    image.dataset.fallbackAttempted = 'true';
                    image.src = imageProxyUrl(fallbackUrl);
                  } else {
                    setOnlineImage(null);
                  }
                }}
                className="relative z-[1] h-full w-full object-contain p-2 drop-shadow-[0_12px_24px_rgba(15,23,42,0.3)]"
              />
            </>
          ) : (() => {
            const bundledMeta = current ? BUNDLED_WORD_FALLBACKS[current.id] : undefined;
            const bundledSvg = bundledMeta?.sceneKey ? renderA1A2PictureScene(bundledMeta.sceneKey) : null;
            if (bundledMeta?.src && !imageLoading) {
              return (
                <img
                  src={bundledMeta.src}
                  alt={current?.es || 'Spanish vocabulary illustration'}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              );
            }
            if (bundledSvg && !imageLoading) {
              return <div className="absolute inset-0 h-full w-full">{bundledSvg}</div>;
            }
            return (
              <div className="relative flex flex-col items-center gap-3 px-5 py-7">
                <div className="h-32 w-32 sm:h-40 sm:w-40 rounded-[34px] bg-white/75 shadow-[0_20px_55px_-25px_rgba(54,34,86,0.42)] ring-1 ring-white/80 flex items-center justify-center">
                  {PictureIcon && <PictureIcon className={'h-[78px] w-[78px] sm:h-[96px] sm:w-[96px] ' + palette.ink} strokeWidth={1.35} />}
                </div>
                {imageLoading && (
                  <span className="rounded-full bg-white/85 px-3 py-1 text-[11px] font-bold text-purple-800 animate-pulse">
                    {uiLang === 'fa' ? 'در حال بارگذاری تصویر…' : uiLang === 'es' ? 'Cargando imagen…' : 'Loading image…'}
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
          <div className="absolute bottom-4 left-4 z-[3] text-white/85 text-[10px] font-bold tracking-wide">{onlineImage?.source?.toUpperCase() || 'IMAGE'}</div>
        </div>
        <div className="flex items-center justify-between gap-2 min-h-[28px]">
          <p className="min-w-0 text-[10px] leading-relaxed text-slate-500 dark:text-purple-300">
            {onlineImage ? (
              <>
                {onlineImage.creator ? (uiLang === 'fa' ? 'تصویر از ' : 'Photo by ') : ''}
                {onlineImage.creator && onlineImage.creatorUrl ? (
                  <a href={onlineImage.creatorUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{onlineImage.creator}</a>
                ) : onlineImage.creator}
                {onlineImage.creator ? ' · ' : ''}
                <a href={onlineImage.landingUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{onlineImage.source}</a>
                {' · '}
                {onlineImage.licenseUrl ? (
                  <a href={onlineImage.licenseUrl} target="_blank" rel="noopener noreferrer" className="uppercase underline underline-offset-2">{onlineImage.license}{onlineImage.licenseVersion ? ' ' + onlineImage.licenseVersion : ''}</a>
                ) : <span className="uppercase">{onlineImage.license}</span>}
              </>
            ) : (
              uiLang === 'fa' ? 'تصاویر آنلاین از منابع دارای مجوز آزاد دریافت می‌شوند.' : 'Online images are sourced from openly licensed media.'
            )}
          </p>
          <button type="button" onClick={() => setImageRetry((value) => value + 1)} disabled={imageLoading} className="shrink-0 rounded-lg border border-purple-200 dark:border-purple-800 bg-white/80 dark:bg-[#21183A] px-2.5 py-1.5 text-[10px] font-bold text-purple-800 dark:text-purple-200 disabled:opacity-40">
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
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={saveCurrentWord}
                disabled={savedWordIds.includes(current.id) || vocab.some((item) => normalizeSpanishEntry(item.es) === normalizeSpanishEntry(current.es))}
                className="min-h-[42px] rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 px-3 inline-flex items-center gap-1.5 text-xs font-bold disabled:opacity-70"
              >
                {savedWordIds.includes(current.id) || vocab.some((item) => normalizeSpanishEntry(item.es) === normalizeSpanishEntry(current.es))
                  ? <BookmarkCheck className="h-4 w-4" />
                  : <Bookmark className="h-4 w-4" />}
                {savedWordIds.includes(current.id) || vocab.some((item) => normalizeSpanishEntry(item.es) === normalizeSpanishEntry(current.es))
                  ? (uiLang === 'fa' ? 'ذخیره شد' : 'Saved')
                  : (uiLang === 'fa' ? 'ذخیره در واژگان' : 'Save to vocabulary')}
              </button>
              <button type="button" onClick={next} className="min-h-[42px] rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-5 inline-flex items-center gap-2 text-xs font-bold">
              {index + 1 === round.length ? labels.finish : labels.next}
              <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
