import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import catMascotImg from '../assets/images/character_storybook_cat_1797662856379.jpg';
import coverAndalusNight from '../assets/images/cover_andalus_night_1797657531315.jpg';
import coverArtGallery from '../assets/images/cover_art_gallery_1797659374628.jpg';
import coverCozyKitchen from '../assets/images/cover_cozy_kitchen_1797659393535.jpg';
import coverCrossroadsNotext from '../assets/images/cover_crossroads_notext_1797660726563.jpg';
import coverDesertLamp from '../assets/images/cover_desert_lamp_1797659392757.jpg';
import coverEmperorParade from '../assets/images/cover_emperor_parade_1797660700713.jpg';
import coverEnchantedForest from '../assets/images/cover_enchanted_forest_1797657530072.jpg';
import coverFirstRain from '../assets/images/cover_first_rain_1797660713763.jpg';
import coverFrogPrince from '../assets/images/cover_frog_prince_1797660699405.jpg';
import coverGoldenSwan from '../assets/images/cover_golden_swan_1797659393234.jpg';
import coverLuciaBicycle from '../assets/images/cover_lucia_bicycle_1797660699578.jpg';
import coverMadridMorning from '../assets/images/cover_madrid_morning_1797660727080.jpg';
import coverMagicLibrary from '../assets/images/cover_magic_library_1797657529853.jpg';
import coverMatchNotext from '../assets/images/cover_match_notext_1797660728188.jpg';
import coverMidnightTrain from '../assets/images/cover_midnight_train_1797659375365.jpg';
import coverMirrorHouse from '../assets/images/cover_mirror_house_1797659394237.jpg';
import coverMoonLighthouse from '../assets/images/cover_moon_lighthouse_1797657530269.jpg';
import coverMusicLanterns from '../assets/images/cover_music_lanterns_1797659375108.jpg';
import coverRainyUmbrella from '../assets/images/cover_rainy_umbrella_1797659376523.jpg';
import coverRestorationStudio from '../assets/images/cover_restoration_studio_1797660725097.jpg';
import coverRoyalCastle from '../assets/images/cover_royal_castle_1797659376197.jpg';
import coverRuralStation from '../assets/images/cover_rural_station_1797660713094.jpg';
import coverSecretGarden from '../assets/images/cover_secret_garden_1797660712897.jpg';
import coverSnowPalace from '../assets/images/cover_snow_palace_1797659376477.jpg';
import coverStarAstrolabe from '../assets/images/cover_star_astrolabe_1797659375529.jpg';
import coverSunnyPlaza from '../assets/images/cover_sunny_plaza_1797660714416.jpg';
import coverToledoClocktower from '../assets/images/cover_toledo_clocktower_1797659375150.jpg';
import coverUnpluggedPark from '../assets/images/cover_unplugged_park_1797660726613.jpg';
import coverVoiceArchive from '../assets/images/cover_voice_archive_1797660700312.jpg';
import coverWorkshopKey from '../assets/images/cover_workshop_key_1797660700772.jpg';
import storyMadridCafe from '../assets/images/story_madrid_cafe_1796704698535.jpg';
import storyGranadaCourtyard from '../assets/images/story_granada_courtyard_1796704700107.jpg';
import storyBarcelonaMarket from '../assets/images/story_barcelona_market_1796704699203.jpg';
import {
  BookOpen,
  BookOpenCheck,
  CloudRain,
  Compass,
  Eye,
  EyeOff,
  Feather,
  ImagePlus,
  Loader2,
  MoonStar,
  Palette,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Volume2,
  Waves,
  X,
} from 'lucide-react';
import type { CefrLevel, NewMistakeInput, StoryItem, UiLanguage } from '../types';
import { getUiStrings } from '../utils/i18n';
import { playNaturalTts, safeFetchJson, stopActiveAudio } from '../utils/audioPlayer';
import { deleteStoryCoverBlob, getStoryCoverBlob, saveStoryCoverBlob } from '../utils/storyCoverStorage';
import { playSfx } from '../utils/soundEffects';
import {
  ClickableSpanishText,
  type TapWordHandler,
} from '../components/ClickableSpanishText';
import { AudioPauseBar, SpeakButton } from '../components/SpeakButton';
import { PdfImportCard } from '../components/PdfImportCard';
import { ReadingQuizPage } from '../components/ReadingQuizPage';
import { getReadingQuestionsForStory } from '../data/readingQuestions';

import { getApiBaseUrl } from '../utils/apiBase';

interface LibraryViewProps {
  uiLang: UiLanguage;
  stories: StoryItem[];
  hiddenCount: number;
  onAddStory: (story: StoryItem) => void;
  onUpdateStory: (story: StoryItem) => void;
  onDeleteStory: (id: string) => void;
  onRestoreDefaults: () => void;
  onLogMistakes?: (items: NewMistakeInput[]) => void;
  onTapWord: TapWordHandler;
  onAudioError: (msg: string) => void;
}


const EXACT_STORY_COVERS: Record<string, string> = {
  'st-madrid-cafe': storyMadridCafe,
  'repo-story-a1': coverMadridMorning,
  'st-barcelona-market': storyBarcelonaMarket,
  'st-granada-courtyard': storyGranadaCourtyard,
  'st-toledo-clock': coverToledoClocktower,
  'repo-story-a2': coverArtGallery,
  'story-b2-color-faltaba': coverRestorationStudio,
  'repo-story-b1': coverMagicLibrary,
  'repo-story-b2': coverStarAstrolabe,
  'story-b2-mapa-decisiones': coverCrossroadsNotext,
  'classic-a1-princess': coverRoyalCastle,
  'classic-b2-emperador': coverEmperorParade,
  'classic-a1-rana': coverFrogPrince,
  'classic-b1-ugly-duckling': coverGoldenSwan,
  'classic-a2-bremen': coverMusicLanterns,
  'classic-a2-fosforos': coverMatchNotext,
  'classic-b2-snow-queen': coverSnowPalace,
  'classic-b1-aladino': coverDesertLamp,
  'story-b2-ultima-carta-faro': coverMoonLighthouse,
  'story-b2-ciudad-olvido-llover': coverFirstRain,
  'story-a1-paraguas-azul': coverRainyUmbrella,
  'story-a1-luz-bosque': coverEnchantedForest,
  'story-b1-jardin-silencioso': coverSecretGarden,
  'story-a2-tren-luna': coverMidnightTrain,
  'story-b1-estacion-pequena': coverRuralStation,
  'story-b2-casa-espejos': coverMirrorHouse,
  'story-a1-bicicleta-lucia': coverLuciaBicycle,
  'story-a2-receta-abuela': coverCozyKitchen,
  'story-a2-tarde-sin-movil': coverUnpluggedPark,
  'story-b1-llave-taller': coverWorkshopKey,
  'story-b2-archivo-voces': coverVoiceArchive,
  'story-b2-ciudad-escucha': coverSunnyPlaza,
};

function StoryCoverArt({ story }: { story: StoryItem }) {
  const exactSrc = EXACT_STORY_COVERS[story.id];
  const titleContext = `${story.titleEs} ${story.titleFa}`.toLocaleLowerCase();
  const fullContext = (
    titleContext + ' ' + story.summaryFa + ' ' +
    story.paragraphs.slice(0, 3).map((paragraph) => paragraph.es).join(' ')
  ).toLocaleLowerCase();

  type PaintedCover = {
    src: string;
    test: RegExp;
  };

  // Fallback keyword matcher for user-added / PDF-imported stories
  const catalog: PaintedCover[] = [
    { test: /restaur|pigment|مرمت|بازسازی تابلو/, src: coverRestorationStudio },
    { test: /cuadro|color|pintur|galer|arte|تابلو|رنگ|هنر|گالری|نقاش/, src: coverArtGallery },
    { test: /radio|cinta|voz|voces|grabaci|رادیو|نوار|صدا|آرشیو/, src: coverVoiceArchive },
    { test: /taller|llave|carpinter|کارگاه|کلید/, src: coverWorkshopKey },
    { test: /bicicleta|bici|دوچرخه/, src: coverLuciaBicycle },
    { test: /móvil|teléfono|parque|picnic|موبایل|تلفن|پیک‌نیک/, src: coverUnpluggedPark },
    { test: /músic|guitarra|canción|bremen|نوازند|موسیقی|گیتار|آواز/, src: coverMusicLanterns },
    { test: /reloj|toledo|ساعت|تولدو/, src: coverToledoClocktower },
    { test: /aladino|lámpara|genio|desierto|علاءالدین|چراغ|صحرا/, src: coverDesertLamp },
    { test: /fósforo|cerilla|کبریت/, src: coverMatchNotext },
    { test: /reina de las nieves|nieve|invierno|hielo|برف|ملکه|زمستان/, src: coverSnowPalace },
    { test: /estación|andén|ایستگاه/, src: coverRuralStation },
    { test: /tren|قطار/, src: coverMidnightTrain },
    { test: /espejo|آینه/, src: coverMirrorHouse },
    { test: /rana|sapo|قورباغه/, src: coverFrogPrince },
    { test: /patito|cisne|lago|estanque|اردک|قو|برکه/, src: coverGoldenSwan },
    { test: /receta|abuela|cocina|pan|horno|مادربزرگ|دستور پخت|آشپز|نان/, src: coverCozyKitchen },
    { test: /paraguas|چتر/, src: coverRainyUmbrella },
    { test: /olvidó llover|lluvia|llover|باران/, src: coverFirstRain },
    { test: /decision|cruce|brújula|تصمیم|دوراهی|قطب‌نما/, src: coverCrossroadsNotext },
    { test: /estrella|astrolabio|ستاره/, src: coverStarAstrolabe },
    { test: /emperador|traje|seda|امپراتور|لباس/, src: coverEmperorParade },
    { test: /princesa|castillo|rey|شاهزاده|قلعه|قصر/, src: coverRoyalCastle },
    { test: /faro|mar|puerto|costa|olas|barco|playa|isla|فانوس دریایی|دریا|ساحل/, src: coverMoonLighthouse },
    { test: /jardín|باغ/, src: coverSecretGarden },
    { test: /bosque|árbol|naturaleza|flor|جنگل|درخت|طبیعت/, src: coverEnchantedForest },
    { test: /plaza|vecin|sombra|escucha|میدان|همسایه|سایه/, src: coverSunnyPlaza },
    { test: /granada|alhambra|patio|fuente|naranj|andaluz|گرانادا|حیاط|نارنج|آندلس/, src: storyGranadaCourtyard },
    { test: /mercado|barcelona|boquería|fruta|tapas|بازار|بارسلونا|میوه/, src: storyBarcelonaMarket },
    { test: /librería|biblioteca|libro|carta|کتاب‌فروشی|کتابخانه|کتاب|نامه/, src: coverMagicLibrary },
    { test: /café|churros|کافه/, src: storyMadridCafe },
    { test: /madrid|mañana|calle|مادرید|صبح|خیابان/, src: coverMadridMorning },
    { test: /noche|luna|misterio|secreto|شب|ماه|راز|معما/, src: coverAndalusNight },
  ];

  let chosenSrc = exactSrc;
  if (!chosenSrc) {
    const byTitle = catalog.find((entry) => entry.test.test(titleContext));
    const byBody = byTitle || catalog.find((entry) => entry.test.test(fullContext));
    const seed = story.id.split('').reduce((sum, ch, idx) => sum + ch.charCodeAt(0) * (idx + 3), 0);
    chosenSrc = (byBody || catalog[seed % catalog.length]).src;
  }
  const chosen = { src: chosenSrc };

  return (
    <div className="relative isolate w-full h-full overflow-hidden bg-[#180D2E] text-white">
      <img
        src={chosen.src}
        alt={story.titleFa || story.titleEs}
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
      />
      <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#0D061B]/92 via-[#0D061B]/45 to-transparent pointer-events-none" />
      <div className="absolute bottom-0 inset-x-0 p-3 flex flex-col items-start text-left pointer-events-none">
        <h3 dir="ltr" className="font-display-es text-xs sm:text-sm font-extrabold leading-tight drop-shadow-md text-white line-clamp-2">
          {story.titleEs}
        </h3>
      </div>
    </div>
  );
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  uiLang,
  stories,
  hiddenCount,
  onAddStory,
  onUpdateStory,
  onDeleteStory,
  onRestoreDefaults,
  onLogMistakes,
  onTapWord,
  onAudioError,
}) => {
  const t = getUiStrings(uiLang);
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStoryId, setSelectedStoryId] = useState<string>(stories[0]?.id || '');
  const [readerOpen, setReaderOpen] = useState(false);
  const [readingQuizOpen, setReadingQuizOpen] = useState(false);
  const [showTranslations, setShowTranslations] = useState(true);
  const [narrationMode, setNarrationMode] = useState<'single' | 'dual'>('dual');
  const [playingStory, setPlayingStory] = useState(false);
  const [activeParagraphIndex, setActiveParagraphIndex] = useState(-1);
  const [activeWordIndex, setActiveWordIndex] = useState(-1);
  const [coverUrls, setCoverUrls] = useState<Record<string, string>>({});
  const coverPreviewUrls = useRef<string[]>([]);
  const [generatingCoverId, setGeneratingCoverId] = useState<string | null>(null);
  const [coverGenerationError, setCoverGenerationError] = useState('');
  const [manualCoverBlob, setManualCoverBlob] = useState<Blob | null>(null);
  const [manualCoverPreview, setManualCoverPreview] = useState<string | null>(null);
  const [manualCoverLoading, setManualCoverLoading] = useState(false);
  const storyPlaybackToken = useRef(0);
  const [catHop, setCatHop] = useState(false);

  useEffect(() => {
    if (!readerOpen || readingQuizOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        storyPlaybackToken.current += 1;
        stopActiveAudio();
        setPlayingStory(false);
        setActiveParagraphIndex(-1);
        setActiveWordIndex(-1);
        setReaderOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [readerOpen, readingQuizOpen]);

  useEffect(() => {
    if (!readingQuizOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setReadingQuizOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [readingQuizOpen]);

  // Manual Story Add State
  const [showAddStory, setShowAddStory] = useState(false);
  const [newTitleEs, setNewTitleEs] = useState('');
  const [newTitleFa, setNewTitleFa] = useState('');
  const [newLevel, setNewLevel] = useState<CefrLevel>('A1');
  const [newBodyEs, setNewBodyEs] = useState('');
  const [newBodyFa, setNewBodyFa] = useState('');

  useEffect(() => {
    let alive = true;
    const createdUrls: string[] = [];
    const loadCovers = async () => {
      const next: Record<string, string> = {};
      for (const story of stories) {
        try {
          // Generated covers also override bundled/default artwork. Always check
          // IndexedDB so a replacement survives closing and reopening the app.
          const blob = await getStoryCoverBlob(story.id);
          if (!blob) continue;
          const url = URL.createObjectURL(blob);
          createdUrls.push(url);
          next[story.id] = url;
        } catch {
          // A missing IndexedDB cover falls back to the story's illustrated placeholder.
        }
      }
      if (alive) setCoverUrls(next);
      else createdUrls.forEach((url) => URL.revokeObjectURL(url));
    };
    void loadCovers();
    return () => {
      alive = false;
      createdUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [stories]);

  useEffect(() => {
    return () => {
      storyPlaybackToken.current += 1;
      stopActiveAudio();
      coverPreviewUrls.current.forEach((url) => URL.revokeObjectURL(url));
      coverPreviewUrls.current = [];
    };
  }, []);

  useEffect(() => {
    if (!manualCoverPreview) return;
    return () => URL.revokeObjectURL(manualCoverPreview);
  }, [manualCoverPreview]);

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stories.filter((s) => {
      if (levelFilter !== 'ALL' && s.level !== levelFilter) return false;
      if (!q) return true;
      return (
        s.titleEs.toLowerCase().includes(q) ||
        s.titleFa.toLowerCase().includes(q) ||
        s.summaryFa.toLowerCase().includes(q)
      );
    });
  }, [stories, levelFilter, searchQuery]);

  const activeStory =
    stories.find((story) => story.id === selectedStoryId) || filteredStories[0] || stories[0];

  const readingQuestions = useMemo(
    () => activeStory ? getReadingQuestionsForStory(activeStory) : [],
    [activeStory]
  );

  const openReadingQuiz = () => {
    stopStoryPlayback();
    setReadingQuizOpen(true);
  };

    const requestStoryCover = async (input: {
    titleEs: string;
    titleFa: string;
    summaryFa: string;
    excerpt: string;
    variation?: number;
  }): Promise<Blob> => {
    if (Capacitor.isNativePlatform() && !getApiBaseUrl()) {
      throw new Error('برای ساخت کاور در نسخه اندروید، ابتدا آدرس سرور HTTPS را در بخش تنظیمات (آیکون چرخ‌دنده بالای صفحه ← اتصال به سرور) ذخیره کن.');
    }
    const data = await safeFetchJson<{
      imageBase64?: string;
      mimeType?: string;
      error?: string;
    }>(
      '/api/story-cover',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...input, variation: input.variation ?? Date.now() }),
      },
      'ساخت کاور انجام نشد. اتصال سرور و کلید Gemini را بررسی کن.'
    );
    if (!data.imageBase64) {
      throw new Error(data.error || 'سرور پاسخ داد، اما تصویر کاور دریافت نشد.');
    }
    const binary = atob(data.imageBase64);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
    return new Blob([bytes], { type: data.mimeType || 'image/png' });
  };

  const handleGenerateManualCover = async () => {
    if (!newTitleEs.trim() || !newBodyEs.trim()) {
      setCoverGenerationError(uiLang === 'fa' ? 'اول عنوان و متن اسپانیایی داستان را وارد کن.' : 'Enter the Spanish title and story text first.');
      return;
    }
    setManualCoverLoading(true);
    setCoverGenerationError('');
    try {
      const blob = await requestStoryCover({
        titleEs: newTitleEs.trim(),
        titleFa: newTitleFa.trim() || newTitleEs.trim(),
        summaryFa: newBodyFa.trim().slice(0, 700) || newBodyEs.trim().slice(0, 700),
        excerpt: newBodyEs.trim().slice(0, 2400),
        variation: Date.now(),
      });
      setManualCoverBlob(blob);
      setManualCoverPreview(URL.createObjectURL(blob));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'ساخت کاور ناموفق بود.';
      setCoverGenerationError(message);
      onAudioError(message);
    } finally {
      setManualCoverLoading(false);
    }
  };

  const handleGenerateCoverForStory = async (story: StoryItem) => {
    setGeneratingCoverId(story.id);
    setCoverGenerationError('');
    try {
      const blob = await requestStoryCover({
        titleEs: story.titleEs,
        titleFa: story.titleFa,
        summaryFa: story.summaryFa,
        excerpt: story.paragraphs.slice(0, 5).map((paragraph) => paragraph.es).join(' ').slice(0, 2400),
        variation: Date.now(),
      });
      await saveStoryCoverBlob(story.id, blob);
      const previewUrl = URL.createObjectURL(blob);
      coverPreviewUrls.current.push(previewUrl);
      setCoverUrls((previous) => ({ ...previous, [story.id]: previewUrl }));
      onUpdateStory({ ...story, coverImage: `idb://${story.id}` });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'ساخت کاور ناموفق بود.';
      setCoverGenerationError(message);
      onAudioError(message);
    } finally {
      setGeneratingCoverId(null);
    }
  };

  const handleCreateManualStory = async (e: React.FormEvent) => {
    e.preventDefault();
    const esLines = newBodyEs.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const faLines = newBodyFa.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    if (!newTitleEs.trim() || esLines.length === 0 || manualCoverLoading) return;

    const id = `manual-st-${Date.now()}`;
    let coverImage: string | undefined;
    let coverBlob = manualCoverBlob;

    // Every manually added story gets its own generated cover unless a preview was selected.
    if (!coverBlob) {
      setManualCoverLoading(true);
      setCoverGenerationError('');
      try {
        coverBlob = await requestStoryCover({
          titleEs: newTitleEs.trim(),
          titleFa: newTitleFa.trim() || newTitleEs.trim(),
          summaryFa: newBodyFa.trim().slice(0, 700) || newBodyEs.trim().slice(0, 700),
          excerpt: newBodyEs.trim().slice(0, 2400),
          variation: Date.now(),
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'ساخت خودکار جلد انجام نشد؛ داستان با جلد جایگزین ذخیره می‌شود.';
        setCoverGenerationError(message);
        onAudioError(message);
      } finally {
        setManualCoverLoading(false);
      }
    }

    if (coverBlob) {
      try {
        await saveStoryCoverBlob(id, coverBlob);
        coverImage = `idb://${id}`;
      } catch {
        const message = 'داستان ذخیره شد، اما فضای ذخیره‌سازی دستگاه برای نگهداری کاور کافی نبود.';
        setCoverGenerationError(message);
        onAudioError(message);
      }
    }

    playSfx('save');
    const story: StoryItem = {
      id,
      level: newLevel,
      titleEs: newTitleEs.trim(),
      titleFa: newTitleFa.trim() || newTitleEs.trim(),
      summaryFa: newBodyFa.trim().slice(0, 700) || 'داستان افزوده‌شده توسط شما با معنی لمسی کلمات',
      readingMinutes: Math.max(1, Math.ceil(esLines.join(' ').trim().split(/\s+/).filter(Boolean).length / 90)),
      coverImage,
      paragraphs: esLines.map((es, idx) => ({
        speaker: 'narrator',
        es,
        fa: faLines[idx] || 'برای ترجمهٔ دقیق روی کلمات ضربه بزن.',
      })),
      glossary: [],
      isCustom: true,
    };

    onAddStory(story);
    setSelectedStoryId(story.id);
    setReaderOpen(true);
    setNewTitleEs('');
    setNewTitleFa('');
    setNewBodyEs('');
    setNewBodyFa('');
    setManualCoverBlob(null);
    setManualCoverPreview(null);
    setShowAddStory(false);
  };
  const handlePlayWholeStory = async () => {
    if (!activeStory || playingStory) return;
    playSfx('pop');
    const token = ++storyPlaybackToken.current;
    setPlayingStory(true);
    setActiveParagraphIndex(0);
    setActiveWordIndex(0);

    for (let paragraphIndex = 0; paragraphIndex < activeStory.paragraphs.length; paragraphIndex++) {
      if (storyPlaybackToken.current !== token) break;
      const paragraph = activeStory.paragraphs[paragraphIndex];
      setActiveParagraphIndex(paragraphIndex);
      setActiveWordIndex(0);

      const voiceName = narrationMode === 'single'
        ? 'Zephyr'
        : paragraph.speaker === 'male'
          ? 'Puck'
          : paragraph.speaker === 'female'
            ? 'Kore'
            : paragraphIndex % 2 === 0 ? 'Kore' : 'Puck';

      const result = await new Promise<{ ok: boolean; error?: string }>((resolve) => {
        let finished = false;
        const finish = (value: { ok: boolean; error?: string }) => {
          if (finished) return;
          finished = true;
          resolve(value);
        };
        void playNaturalTts({
          text: paragraph.es,
          voiceName,
          style: narrationMode === 'single'
            ? 'Warm, expressive Castilian Spanish audiobook narrator from Spain'
            : 'Natural dialogue delivery in Peninsular Spanish from Spain',
          preferStudio: true,
          bypassPocketTts: true,
          activeKey: `story:${activeStory.id}:${paragraphIndex}`,
          onWordBoundary: (wordIndex) => {
            if (storyPlaybackToken.current === token) setActiveWordIndex(wordIndex);
          },
          onEnded: () => finish({ ok: true }),
          onError: (message) => {
            finish({ ok: false, error: message });
          },
        }).then((response) => {
          if (!response.ok) finish({ ok: false, error: response.error });
        }).catch((error) => {
          finish({ ok: false, error: error instanceof Error ? error.message : 'پخش داستان ناموفق بود.' });
        });
      });

      if (!result.ok) {
        if (result.error) onAudioError(result.error);
        break;
      }
    }

    if (storyPlaybackToken.current === token) {
      setPlayingStory(false);
      setActiveParagraphIndex(-1);
      setActiveWordIndex(-1);
    }
  };

  const stopStoryPlayback = () => {
    storyPlaybackToken.current += 1;
    stopActiveAudio();
    setPlayingStory(false);
    setActiveParagraphIndex(-1);
    setActiveWordIndex(-1);
  };


  return (
    <div className="space-y-2.5">
      <section className="rounded-3xl border border-purple-300/80 dark:border-purple-700/60 bg-gradient-to-br from-[#FDFBFF] via-[#F7F0FF] to-[#FFF7E8] dark:from-[#16102D] dark:via-[#1E143D] dark:to-[#291746] p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4">
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setCatHop(true);
                setTimeout(() => setCatHop(false), 500);
              }}
              aria-label={uiLang === 'fa' ? 'گربه داستان‌خوان' : 'Storybook Cat'}
              className="relative shrink-0 h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-2xl border-2 border-amber-300/90 dark:border-amber-400/60 bg-white/95 dark:bg-[#1E1638] p-1 shadow-sm ring-2 ring-purple-300/50 dark:ring-purple-700/50 cursor-pointer transition-transform hover:scale-105"
            >
              <img
                src={catMascotImg}
                alt={uiLang === 'fa' ? 'گربه داستان‌خوان' : 'Storybook Cat'}
                referrerPolicy="no-referrer"
                className={`h-full w-full rounded-xl object-cover ${
                  catHop ? 'animate-mascot-hop' : 'animate-mascot-float'
                }`}
              />
              <Sparkles className="h-4 w-4 text-amber-500 absolute -top-1.5 -right-1.5 animate-sparkle pointer-events-none" />
            </button>

            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h1 className="text-base sm:text-lg font-extrabold text-purple-950 dark:text-white leading-snug [text-wrap:balance]">
                  {t.sections.libraryTitle}
                </h1>
                <span className="shrink-0 text-xs sm:text-sm font-extrabold text-purple-700 dark:text-amber-300 tabular-nums pt-0.5">
                  ({stories.length})
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed">
                {t.sections.librarySub}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 w-full lg:w-auto lg:flex lg:flex-row lg:items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setShowAddStory((s) => !s);
              }}
              className="min-h-[40px] w-full lg:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-700 to-fuchsia-600 hover:opacity-95 text-white px-3 sm:px-4 py-2 text-xs font-semibold shadow-2xs whitespace-nowrap"
            >
              {showAddStory ? <X className="h-3.5 w-3.5 shrink-0" /> : <Plus className="h-3.5 w-3.5 shrink-0" />}
              <span className="truncate">
                {showAddStory
                  ? uiLang === 'fa'
                    ? 'بستن فرم'
                    : 'Close'
                  : uiLang === 'fa'
                    ? 'افزودن داستان'
                    : uiLang === 'es'
                      ? 'Añadir cuento'
                      : 'Add Story'}
              </span>
            </button>

            <PdfImportCard
              targetModule="library"
              uiLang={uiLang}
              flat={true}
              onImported={(payload) => {
                const data = payload as Omit<StoryItem, 'id' | 'readingMinutes'>;
                if (
                  !data ||
                  !data.titleEs?.trim() ||
                  !Array.isArray(data.paragraphs) ||
                  data.paragraphs.length === 0 ||
                  !data.paragraphs.every((paragraph) =>
                    Boolean(paragraph && typeof paragraph.es === 'string' && paragraph.es.trim() &&
                      typeof paragraph.fa === 'string' && paragraph.fa.trim())
                  )
                ) {
                  throw new Error('داستان استخراج‌شده کامل نیست و ذخیره نشد.');
                }
                const id = `custom-st-${Date.now()}`;
                const safeGlossary = Array.isArray(data.glossary)
                  ? data.glossary
                      .filter((entry) => entry && typeof entry.word === 'string' && entry.word.trim() &&
                        typeof entry.meaningFa === 'string' && entry.meaningFa.trim())
                      .slice(0, 20)
                      .map((entry) => ({
                        word: entry.word.trim(),
                        meaningFa: entry.meaningFa.trim(),
                        pronunciation: typeof entry.pronunciation === 'string' ? entry.pronunciation : undefined,
                      }))
                  : [];
                const safeQuestions = Array.isArray(data.readingQuestions)
                  ? data.readingQuestions
                      .filter((question) => question &&
                        typeof question.questionFa === 'string' && question.questionFa.trim() &&
                        typeof question.questionEs === 'string' && question.questionEs.trim() &&
                        Array.isArray(question.options) && question.options.length === 3 &&
                        question.options.every((option) => typeof option === 'string' && option.trim()) &&
                        new Set(question.options).size === 3 &&
                        Number.isInteger(question.correctIndex) &&
                        question.correctIndex >= 0 && question.correctIndex < question.options.length)
                      .slice(0, 8)
                      .map((question, index) => ({
                        ...question,
                        id: typeof question.id === 'string' && question.id.trim()
                          ? question.id
                          : `${id}-reading-${index + 1}`,
                      }))
                  : [];
                const safeParagraphs = data.paragraphs.map((paragraph) => ({
                  es: paragraph.es.trim(),
                  fa: paragraph.fa.trim(),
                  speaker: (['male', 'female', 'narrator'].includes(paragraph.speaker || '')
                    ? paragraph.speaker
                    : 'narrator') as 'male' | 'female' | 'narrator',
                }));
                const questionFallbackStory: StoryItem = {
                  id,
                  level: (['A1', 'A2', 'B1', 'B2'].includes(data.level) ? data.level : 'A2') as CefrLevel,
                  titleEs: data.titleEs.trim(),
                  titleFa: typeof data.titleFa === 'string' && data.titleFa.trim()
                    ? data.titleFa.trim()
                    : data.titleEs.trim(),
                  summaryFa: typeof data.summaryFa === 'string' ? data.summaryFa : '',
                  readingMinutes: 1,
                  paragraphs: safeParagraphs,
                  glossary: safeGlossary,
                  readingQuestions: [],
                  isCustom: true,
                };
                const completedQuestions = safeQuestions.length >= 3
                  ? safeQuestions
                  : getReadingQuestionsForStory(questionFallbackStory);
                if (completedQuestions.length < 3) {
                  throw new Error('متن داستان برای ساخت سه سؤال درک مطلب کافی نیست. یک فایل طولانی‌تر یا نسخهٔ متنی کامل‌تر وارد کن.');
                }
                const newStory: StoryItem = {
                  ...data,
                  level: (['A1', 'A2', 'B1', 'B2'].includes(data.level)
                    ? data.level
                    : 'A2') as CefrLevel,
                  titleEs: data.titleEs.trim(),
                  titleFa: typeof data.titleFa === 'string' && data.titleFa.trim()
                    ? data.titleFa.trim()
                    : data.titleEs.trim(),
                  summaryFa: typeof data.summaryFa === 'string' && data.summaryFa.trim()
                    ? data.summaryFa.trim()
                    : (uiLang === 'fa' ? 'داستان واردشده به کتابخانه' : 'Imported reading story'),
                  paragraphs: safeParagraphs,
                  glossary: safeGlossary,
                  readingQuestions: completedQuestions,
                  readingMinutes: Math.max(
                    1,
                    Math.ceil(safeParagraphs.map((paragraph) => paragraph.es).join(' ').trim().split(/\s+/).filter(Boolean).length / 90)
                  ),
                  id,
                  isCustom: true,
                };
                onAddStory(newStory);
                stopStoryPlayback();
                setSelectedStoryId(newStory.id);
                setReaderOpen(true);
                // Automatically generate a topic-matched fantasy cover illustration for every imported book
                void handleGenerateCoverForStory(newStory);
                return 1;
              }}
            />

            {hiddenCount > 0 && (
              <button
                type="button"
                onClick={onRestoreDefaults}
                className="col-span-2 lg:col-span-1 min-h-[40px] w-full lg:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-300 dark:border-purple-700 bg-white/95 dark:bg-[#1E1638] px-3 py-2 text-xs font-semibold text-purple-800 dark:text-amber-300 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{uiLang === 'fa' ? `بازیابی (${hiddenCount})` : `Restore (${hiddenCount})`}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="space-y-2">
        <div className="relative w-full">
          <Search
            className={`h-4 w-4 text-purple-400 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
              t.dir === 'rtl' ? 'right-3.5' : 'left-3.5'
            }`}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              uiLang === 'fa' ? 'جستجو در داستان‌های کتابخانه...' : 'Search stories...'
            }
            aria-label={t.sections.libraryTitle}
            className={`appearance-none w-full min-h-[36px] py-1.5 leading-normal rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] text-sm text-slate-900 dark:text-slate-100 ${
              t.dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'
            }`}
          />
        </div>

        <div className="grid grid-cols-[1.45fr_1fr_1fr_1fr_1fr] gap-1 p-0.5 rounded-xl bg-purple-100/80 dark:bg-[#221942] w-full">
          {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                playSfx('pop');
                setLevelFilter(lvl);
              }}
              className={`min-h-[30px] w-full px-2 sm:px-3 py-0.5 rounded-lg text-[11px] font-semibold transition-colors flex items-center justify-center text-center whitespace-nowrap ${
                levelFilter === lvl
                  ? 'bg-white dark:bg-[#17112E] text-purple-800 dark:text-amber-300 shadow-xs'
                  : 'text-slate-600 dark:text-purple-200/80 hover:text-purple-900 dark:hover:text-white'
              }`}
            >
              {lvl === 'ALL' ? t.common.allLevels : lvl}
            </button>
          ))}
        </div>
      </div>

      {showAddStory && (
        <form
          onSubmit={handleCreateManualStory}
          className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-purple-50/50 dark:bg-[#1E1638] p-3.5 sm:p-4 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              dir="ltr"
              required
              value={newTitleEs}
              onChange={(e) => { setNewTitleEs(e.target.value); setManualCoverBlob(null); setManualCoverPreview(null); }}
              placeholder="Un paseo por Madrid"
              className="min-h-[40px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3.5 text-sm font-es text-purple-950 dark:text-white"
            />
            <input
              type="text"
              value={newTitleFa}
              onChange={(e) => { setNewTitleFa(e.target.value); setManualCoverBlob(null); setManualCoverPreview(null); }}
              placeholder="عنوان فارسی"
              className="min-h-[40px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3.5 text-sm text-slate-900 dark:text-white"
            />
            <select
              value={newLevel}
              onChange={(e) => setNewLevel(e.target.value as CefrLevel)}
              aria-label="Story level"
              className="min-h-[40px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3 text-sm font-semibold text-purple-950 dark:text-white"
            >
              <option value="A1">A1</option>
              <option value="A2">A2</option>
              <option value="B1">B1</option>
              <option value="B2">B2</option>
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <textarea
              rows={3}
              dir="ltr"
              required
              value={newBodyEs}
              onChange={(e) => { setNewBodyEs(e.target.value); setManualCoverBlob(null); setManualCoverPreview(null); }}
              placeholder="Spanish text..."
              className="rounded-2xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] p-3.5 text-sm font-es text-purple-950 dark:text-white"
            />
            <textarea
              rows={3}
              value={newBodyFa}
              onChange={(e) => { setNewBodyFa(e.target.value); setManualCoverBlob(null); setManualCoverPreview(null); }}
              placeholder="ترجمه فارسی متناظر (اختیاری)"
              className="rounded-2xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] p-3.5 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div className="rounded-2xl border border-dashed border-purple-300 dark:border-purple-700 bg-white/70 dark:bg-[#17112E]/70 p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-purple-950 dark:text-white">{uiLang === 'fa' ? 'جلد اختصاصی همین داستان' : 'A unique cover for this story'}</p>
                <p className="text-[11px] leading-5 text-slate-500 dark:text-purple-300/80">{uiLang === 'fa' ? 'با زدن «ذخیره»، اگر پیش‌نمایش جلد نساخته باشی، یک جلد AI اختصاصی ۱K برای همین داستان ساخته می‌شود. قیمت استاندارد هر تصویر حدود ۰٫۰۳۳۶ دلار است و مدل تصویر سهمیهٔ رایگان ندارد؛ برای آن صورتحساب Gemini و سرور فعال لازم است. در اندروید باید آدرس سرور را در بخش تنظیمات متصل کنی. اگر ساخت تصویر شکست بخورد، داستان با جلد هنری جایگزین ذخیره می‌شود.' : 'The image is generated from this story’s own title and text. Image generation may incur API charges.'}</p>
              </div>
              <button type="button" disabled={manualCoverLoading || !newTitleEs.trim() || !newBodyEs.trim()} onClick={() => void handleGenerateManualCover()}
                className="min-h-[38px] rounded-xl border border-purple-300 dark:border-purple-700 px-3 py-2 text-xs font-semibold text-purple-800 dark:text-amber-300 inline-flex items-center gap-1.5 disabled:opacity-50">
                {manualCoverLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                {manualCoverLoading ? (uiLang === 'fa' ? 'در حال تصویرسازی…' : 'Creating…') : (uiLang === 'fa' ? 'ساخت کاور اختصاصی' : 'Generate unique cover')}
              </button>
            </div>
            {manualCoverPreview && <img src={manualCoverPreview} alt={uiLang === 'fa' ? 'پیش‌نمایش کاور داستان' : 'Story cover preview'} className="w-full max-h-64 object-contain rounded-xl bg-slate-100 dark:bg-black/20" />}
            {coverGenerationError && <p role="status" className="text-xs text-red-600 dark:text-red-300">{coverGenerationError}</p>}
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={manualCoverLoading} className="min-h-[38px] rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white px-5 py-1.5 text-xs sm:text-sm font-semibold">
              {manualCoverLoading ? (uiLang === 'fa' ? 'در حال ذخیره و ساخت جلد…' : 'Saving and creating cover…') : t.common.save}
            </button>
          </div>
        </form>
      )}

      {!showAddStory && coverGenerationError && (
        <div role="alert" aria-live="polite" className="flex items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 px-3.5 py-3 text-xs leading-relaxed text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/30 dark:text-rose-200">
          <span>{coverGenerationError}</span>
          <button type="button" onClick={() => setCoverGenerationError('')} aria-label={uiLang === 'fa' ? 'بستن پیام خطا' : 'Dismiss error'} className="shrink-0 rounded-lg px-2 py-1 font-bold hover:bg-rose-100 dark:hover:bg-rose-900/50">×</button>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
        {filteredStories.map((story) => {
          const active = readerOpen && activeStory?.id === story.id;
          return (
            <article
              key={story.id}
              className={`group rounded-[22px] border overflow-hidden transition-all flex flex-col bg-white dark:bg-[#17112E] shadow-xs hover:-translate-y-0.5 hover:shadow-md ${
                active
                  ? 'border-purple-600 ring-2 ring-purple-600/25 shadow-sm'
                  : 'border-purple-200/80 dark:border-purple-800/60 hover:border-purple-400 hover:shadow-xs'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  playSfx('pop');
                  stopStoryPlayback();
                  setSelectedStoryId(story.id);
                  setReaderOpen(true);
                }}
                className={`flex-1 flex flex-col w-full ${
                  t.dir === 'rtl' ? 'text-right' : 'text-left'
                }`}
              >
                <div className="relative w-full aspect-[3/4] overflow-hidden">
                  {coverUrls[story.id] || (story.coverImage && !story.coverImage.startsWith('idb://') ? story.coverImage : null) ? (
                    <>
                      <img
                        src={coverUrls[story.id] || story.coverImage}
                        alt={story.titleFa}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#0D061B]/92 via-[#0D061B]/45 to-transparent pointer-events-none" />
                      <div className="absolute inset-x-0 bottom-0 p-3 pointer-events-none">
                        <p dir="ltr" className="font-display-es text-xs sm:text-sm font-extrabold leading-snug text-white line-clamp-2 text-left drop-shadow-md">{story.titleEs}</p>
                      </div>
                    </>
                  ) : (
                    <StoryCoverArt story={story} />
                  )}
                </div>
                <div className="p-2.5 pb-1.5 space-y-0.5 w-full">
                  <p className="text-[10px] text-slate-500 dark:text-purple-300/80">
                    {story.level} · {story.readingMinutes} min
                  </p>
                  <h2 className="text-xs sm:text-sm font-bold text-purple-950 dark:text-white line-clamp-1">
                    {story.titleFa}
                  </h2>
                  <p dir="ltr" className="font-es text-[11px] text-purple-700 dark:text-amber-300 line-clamp-1 text-start">
                    {story.titleEs}
                  </p>
                </div>
              </button>

              <div className="px-2 sm:px-2.5 pb-2.5 pt-1.5 flex items-center justify-between gap-1 border-t border-purple-100/70 dark:border-purple-900/50">
                <button
                  type="button"
                  onClick={() => {
                    playSfx('pop');
                    stopStoryPlayback();
                    setSelectedStoryId(story.id);
                    setReaderOpen(true);
                  }}
                  className="min-h-[34px] text-[11px] font-bold text-purple-700 dark:text-amber-300 hover:underline whitespace-nowrap shrink-0"
                >
                  {uiLang === 'fa' ? 'خواندن' : uiLang === 'es' ? 'Leer' : 'Read'}
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={generatingCoverId !== null}
                    onClick={() => void handleGenerateCoverForStory(story)}
                    title={
                      uiLang === 'fa'
                        ? (story.coverImage || coverUrls[story.id] ? 'تعویض کاور با طرح فانتزی تازه' : 'ساخت کاور فانتزی')
                        : (story.coverImage || coverUrls[story.id] ? 'Replace with a new fantasy cover' : 'Create fantasy cover')
                    }
                    aria-label={
                      uiLang === 'fa'
                        ? (story.coverImage || coverUrls[story.id] ? 'تعویض کاور' : 'ساخت کاور')
                        : (story.coverImage || coverUrls[story.id] ? 'Replace cover' : 'Create cover')
                    }
                    className="min-h-[34px] sm:min-h-[38px] min-w-[34px] inline-flex items-center justify-center gap-1 rounded-xl border border-purple-200/80 dark:border-purple-800/70 px-1.5 sm:px-2 text-[10px] font-semibold text-purple-800 dark:text-amber-200 bg-purple-50/90 dark:bg-purple-950/50 hover:bg-purple-100 dark:hover:bg-purple-900/60 transition-colors disabled:opacity-50"
                  >
                    {generatingCoverId === story.id
                      ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      : (story.coverImage || coverUrls[story.id]
                        ? <RotateCcw className="h-3.5 w-3.5" />
                        : <ImagePlus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />)}
                    <span className="text-[10px] sm:text-[11px]">
                      {uiLang === 'fa' ? (story.coverImage || coverUrls[story.id] ? 'تعویض' : 'کاور') : uiLang === 'es' ? 'Portada' : 'Cover'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedStoryId === story.id) {
                        stopStoryPlayback();
                        setReaderOpen(false);
                      }
                      void deleteStoryCoverBlob(story.id).catch(() => undefined);
                      onDeleteStory(story.id);
                    }}
                    aria-label={`حذف ${story.titleFa}`}
                    className="min-h-[34px] min-w-[30px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Full-Screen Story Reader Dialog */}
      {readerOpen && activeStory && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white dark:bg-[#17112E]">
          <article
            role="dialog"
            aria-modal="true"
            aria-label={activeStory.titleEs}
            className="w-full h-full max-w-none max-h-none rounded-none flex flex-col overflow-hidden bg-white dark:bg-[#17112E]"
          >
            <div className="px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-4 sm:p-5 border-b border-purple-200/80 dark:border-purple-800/70 bg-gradient-to-l from-purple-50/90 via-white to-amber-50/60 dark:from-[#211542] dark:via-[#17112E] dark:to-[#241838] flex flex-col gap-3 shrink-0">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs text-slate-500 dark:text-purple-300/80">
                    {activeStory.level} · {activeStory.readingMinutes} min
                  </p>
                  <h2 dir="ltr" className="font-display-es text-lg sm:text-2xl font-bold text-purple-950 dark:text-white leading-snug text-start">
                    {activeStory.titleEs}
                  </h2>
                  <p className="text-sm font-semibold text-purple-700 dark:text-amber-300">
                    {activeStory.titleFa}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playSfx('pop');
                    stopStoryPlayback();
                    setReaderOpen(false);
                  }}
                  aria-label={uiLang === 'fa' ? 'بستن داستان' : 'Close story'}
                  className="min-h-[40px] min-w-[40px] shrink-0 inline-flex items-center justify-center rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#1E1638] text-slate-600 dark:text-purple-200 hover:text-purple-950 dark:hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 p-1 rounded-xl bg-purple-100/80 dark:bg-[#221942]">
                  <button
                    type="button"
                    onClick={() => setNarrationMode('single')}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold ${
                      narrationMode === 'single'
                        ? 'bg-white dark:bg-[#17112E] text-purple-900 dark:text-amber-300 shadow-xs'
                        : 'text-slate-600 dark:text-purple-200/80'
                    }`}
                  >
                    {uiLang === 'fa' ? 'تک‌صدا' : '1 Voice'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setNarrationMode('dual')}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold ${
                      narrationMode === 'dual'
                        ? 'bg-white dark:bg-[#17112E] text-purple-900 dark:text-amber-300 shadow-xs'
                        : 'text-slate-600 dark:text-purple-200/80'
                    }`}
                  >
                    {uiLang === 'fa' ? 'دوصدا' : '2 Voices'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handlePlayWholeStory}
                  disabled={playingStory}
                  className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap"
                >
                  {playingStory ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                  <span>{uiLang === 'fa' ? 'شنیدن داستان (es-ES)' : 'Listen (es-ES)'}</span>
                </button>

                <AudioPauseBar uiLang={uiLang} showWhenIdle compact hideStop />
                {playingStory && (
                  <button type="button" onClick={stopStoryPlayback} className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300" aria-label={uiLang === 'fa' ? 'توقف داستان' : 'Stop story'}>
                    <X className="h-4 w-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowTranslations((s) => !s)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#1E1638] px-3.5 py-2 text-xs font-semibold text-purple-900 dark:text-purple-200"
                >
                  {showTranslations ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  <span>
                    {showTranslations ? t.common.hideTranslation : t.common.showTranslation}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-6">
              <div className="max-w-4xl mx-auto space-y-4 pb-8">
                {activeStory.paragraphs.map((para, pIdx) => (
                  <div
                    key={pIdx}
                    className={`rounded-2xl border p-4 sm:p-5 space-y-2.5 transition-all ${activeParagraphIndex === pIdx ? 'bg-amber-50/90 dark:bg-amber-950/25 border-amber-400 ring-2 ring-amber-300/40' : 'bg-purple-50/60 dark:bg-[#1E1638] border-purple-200/70 dark:border-purple-800/60'}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p
                        dir="ltr"
                        lang="es"
                        className="font-es text-base sm:text-lg leading-loose text-purple-950 dark:text-purple-50 flex-1"
                      >
                        <ClickableSpanishText
                          text={para.es}
                          onTapWord={onTapWord}
                          sourceLabel={activeStory.titleFa}
                          highlightWordIndex={activeParagraphIndex === pIdx ? activeWordIndex : -1}
                        />
                      </p>
                      <SpeakButton
                        text={para.es}
                        voiceName={para.speaker === 'male' ? 'Puck' : 'Kore'}
                        compact
                        onError={onAudioError}
                        bypassPocketTts
                        onPlayStart={() => {
                          stopStoryPlayback();
                          setActiveParagraphIndex(pIdx);
                          setActiveWordIndex(0);
                        }}
                        onWordBoundary={setActiveWordIndex}
                        onEnded={() => {
                          setActiveParagraphIndex(-1);
                          setActiveWordIndex(-1);
                        }}
                      />
                    </div>
                    {showTranslations && (
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/85 leading-relaxed pt-2 border-t border-purple-200/70 dark:border-purple-800/60">
                        {para.fa}
                      </p>
                    )}
                  </div>
                ))}
                {activeStory.glossary.length > 0 && (
                  <section className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/80 to-white p-4 dark:border-amber-900/60 dark:from-[#2B2034] dark:to-[#1B1330]">
                    <h3 className="mb-3 text-sm font-extrabold text-purple-950 dark:text-amber-200">
                      {uiLang === 'fa' ? 'واژه‌های کلیدی داستان' : uiLang === 'es' ? 'Vocabulario clave' : 'Key vocabulary'}
                    </h3>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {activeStory.glossary.map((entry, index) => (
                        <div key={`${entry.word}-${index}`} className="rounded-xl border border-purple-100 bg-white/80 px-3 py-2 dark:border-purple-900/70 dark:bg-[#140D26]/80">
                          <p dir="ltr" className="font-es text-sm font-bold text-purple-900 dark:text-white">{entry.word}</p>
                          <p className="text-xs text-slate-600 dark:text-purple-200/80">{entry.meaningFa}</p>
                          {entry.pronunciation && <p className="text-[10px] text-amber-700 dark:text-amber-300">{entry.pronunciation}</p>}
                        </div>
                      ))}
                    </div>
                  </section>
                )}
                {readingQuestions.length > 0 && (
                  <section className="pt-3">
                    <div className="rounded-2xl border border-amber-300/70 dark:border-amber-700/60 bg-gradient-to-br from-[#FFF8E8] via-white to-[#F3E9FF] dark:from-[#241A38] dark:via-[#19122E] dark:to-[#211432] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                      <div className="flex items-start gap-3">
                        <span className="h-10 w-10 shrink-0 rounded-xl bg-gradient-to-br from-purple-700 to-fuchsia-600 text-white flex items-center justify-center shadow-sm">
                          <BookOpenCheck className="h-5 w-5" />
                        </span>
                        <div>
                          <h3 className="text-sm font-extrabold text-purple-950 dark:text-white">
                            {uiLang === 'fa' ? 'آزمون درک مطلب داستان' : uiLang === 'es' ? 'Comprensión lectora' : 'Reading comprehension'}
                          </h3>
                          <p className="text-xs leading-relaxed text-slate-600 dark:text-purple-200/80 mt-1">
                            {uiLang === 'fa'
                              ? `${readingQuestions.length} سؤال دربارهٔ اتفاق‌ها و جزئیات داستان؛ بدون کمک گرفتن از ترجمه.`
                              : `${readingQuestions.length} questions about the story's events and details.`}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={openReadingQuiz}
                        className="min-h-[44px] shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-700 via-fuchsia-600 to-amber-500 text-white px-4 py-2 text-xs font-bold shadow-sm hover:brightness-105"
                      >
                        <BookOpenCheck className="h-4 w-4" />
                        {uiLang === 'fa' ? 'شروع سؤال‌ها' : 'Start questions'}
                      </button>
                    </div>
                  </section>
                )}
              </div>
            </div>
          </article>
        </div>
      )}

      {readingQuizOpen && activeStory && (
        <ReadingQuizPage
          story={activeStory}
          uiLang={uiLang}
          onLogMistakes={onLogMistakes}
          onClose={() => setReadingQuizOpen(false)}
        />
      )}
    </div>
  );
};
