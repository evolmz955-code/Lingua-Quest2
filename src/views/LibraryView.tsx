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
import acadSciPhysics from '../assets/images/acad_sci_physics_1798428742054.jpg';
import acadSciSpace from '../assets/images/acad_sci_space_1798434446849.jpg';
import acadSciComputing from '../assets/images/acad_sci_computing_1798434447816.jpg';
import acadSciEarth from '../assets/images/acad_sci_earth_1798428741851.jpg';
import acadSciOcean from '../assets/images/acad_sci_ocean_1798434448347.jpg';
import acadSciBotany from '../assets/images/acad_sci_botany_1798434448146.jpg';
import acadSciBiology from '../assets/images/acad_sci_biology_1798428743240.jpg';
import acadLitClassic from '../assets/images/acad_lit_classic_1798428743140.jpg';
import acadLitPoetry from '../assets/images/acad_lit_poetry_1798428744717.jpg';
import acadLitEssay from '../assets/images/acad_lit_essay_1798428744509.jpg';
import acadLitTravel from '../assets/images/acad_lit_travel_1798434449008.jpg';
import acadLitChronicle from '../assets/images/acad_lit_chronicle_1798434448687.jpg';
import {
  Atom,
  BookOpen,
  BookOpenCheck,
  ExternalLink,
  Eye,
  EyeOff,
  Feather,
  FlaskConical,
  Globe,
  ImagePlus,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import type { AcademicCoverCategory, CefrLevel, NewMistakeInput, StoryItem, UiLanguage } from '../types';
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
import { normalizeComparableText, normalizeSpanishEntry } from '../utils/contentDedup';
import { ReadingQuizPage } from '../components/ReadingQuizPage';
import { WebLibrarySearchModal } from '../components/WebLibrarySearchModal';
import { getReadingQuestionsForStory } from '../data/readingQuestions';
import {
  ACADEMIC_COVER_CATEGORIES,
  ACADEMIC_COVER_CATEGORY_META,
  classifyAcademicCoverCategory,
  filterAcademicTexts,
  inferAcademicGenreFromText,
  isAcademicLibraryItem,
  resolveAcademicCoverCategory,
  SCIENTIFIC_LITERARY_TEXTS,
  type AcademicGenreFilter,
} from '../data/scientificLiteraryTexts';
import { isSafeHttpUrl, type WebLibrarySearchKind } from '../utils/webLibraryLogic';
import {
  MAX_LIBRARY_PARAGRAPH_SENTENCES,
  normalizeStoryParagraphs,
} from '../utils/storyParagraphs';

import { getApiBaseUrl } from '../utils/apiBase';

interface LibraryViewProps {
  uiLang: UiLanguage;
  stories: StoryItem[];
  academicTexts?: StoryItem[];
  knownLibraryItems?: StoryItem[];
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

const ACADEMIC_COVER_IMAGES: Record<AcademicCoverCategory, string> = {
  'sci-physics': acadSciPhysics,
  'sci-space': acadSciSpace,
  'sci-computing': acadSciComputing,
  'sci-earth': acadSciEarth,
  'sci-ocean': acadSciOcean,
  'sci-botany': acadSciBotany,
  'sci-biology': acadSciBiology,
  'lit-classic': acadLitClassic,
  'lit-poetry': acadLitPoetry,
  'lit-essay': acadLitEssay,
  'lit-travel': acadLitTravel,
  'lit-chronicle': acadLitChronicle,
};

const ACADEMIC_PLATE_HAS_PAPER_MARGIN: Record<AcademicCoverCategory, boolean> = {
  'sci-physics': false,
  'sci-space': false,
  'sci-computing': false,
  'sci-earth': true,
  'sci-ocean': false,
  'sci-botany': false,
  'sci-biology': true,
  'lit-classic': false,
  'lit-poetry': false,
  'lit-essay': true,
  'lit-travel': false,
  'lit-chronicle': false,
};

function AcademicCoverArt({ story, uiLang }: { story: StoryItem; uiLang: UiLanguage }) {
  const category = resolveAcademicCoverCategory(story);
  const meta = ACADEMIC_COVER_CATEGORY_META[category];
  const coverSrc = ACADEMIC_COVER_IMAGES[category];
  const hasPaperMargin = ACADEMIC_PLATE_HAS_PAPER_MARGIN[category];
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [coverSrc]);

  const categoryLabel =
    uiLang === 'fa' ? meta.labelFa : uiLang === 'es' ? meta.labelEs : meta.labelEn;

  return (
    <div
      data-academic-cover-category={category}
      className={`relative isolate w-full h-full overflow-hidden bg-gradient-to-br ${meta.gradientClass} text-white`}
    >
      {!imageError ? (
        <img
          src={coverSrc}
          alt={`${story.titleFa || story.titleEs} — ${categoryLabel}`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          className={`w-full h-full object-cover transition-transform duration-700 ease-out ${
            hasPaperMargin
              ? 'scale-[1.08] group-hover:scale-[1.12]'
              : 'group-hover:scale-[1.045]'
          }`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center gap-2">
          {meta.genre === 'scientific' ? (
            <Atom className="h-10 w-10 text-cyan-300/90" />
          ) : (
            <Feather className="h-10 w-10 text-amber-300/90" />
          )}
          <span className="text-[11px] font-semibold text-white/80 leading-snug">
            {categoryLabel}
          </span>
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#080B14]/95 via-[#080B14]/55 to-transparent pointer-events-none" />
      <div className="absolute bottom-0 inset-x-0 p-3 flex flex-col gap-1 pointer-events-none">
        <span
          dir={uiLang === 'fa' ? 'rtl' : 'ltr'}
          className="w-full text-start text-[10px] font-semibold tracking-wide text-amber-200/95 line-clamp-1"
        >
          {categoryLabel}
        </span>
        <h3 dir="ltr" className="w-full text-left font-display-es text-xs sm:text-sm font-extrabold leading-tight drop-shadow-md text-white line-clamp-2">
          {story.titleEs}
        </h3>
      </div>
    </div>
  );
}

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
    { test: /cuadro|pintur|galer|arte|تابلو|رنگ|هنر|گالری|نقاش/, src: coverArtGallery },
    { test: /radio|cinta|voz|voces|grabaci|رادیو|نوار|صدا|آرشیو/, src: coverVoiceArchive },
    { test: /taller|llave|carpinter|کارگاه|کلید/, src: coverWorkshopKey },
    { test: /bicicleta|bici|دوچرخه/, src: coverLuciaBicycle },
    { test: /móvil|teléfono|parque|picnic|موبایل|تلفن|پیک‌نیک/, src: coverUnpluggedPark },
    { test: /músic|guitarra|canción|bremen|نوازند|موسیقی|گیتار|آواز/, src: coverMusicLanterns },
    { test: /reloj|toledo|ساعت|تولدو/, src: coverToledoClocktower },
    { test: /aladino|lámpara|genio|desierto|علاءالدین|چراغ|صحرا/, src: coverDesertLamp },
    { test: /fósforo|cerilla|کبریت/, src: coverMatchNotext },
    { test: /reina de las nieves|nieve|invierno|hielo|برف|ملکه|زمستان/, src: coverSnowPalace },
    { test: /estación|andén|ایستگاه|سکو/, src: coverRuralStation },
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
    { test: /jardín|secreto|باغ/, src: coverSecretGarden },
    { test: /bosque|árbol|naturaleza|flor|جنگل|درخت|طبیعت/, src: coverEnchantedForest },
    { test: /plaza|vecin|sombra|escucha|میدان|همسایه|سایه/, src: coverSunnyPlaza },
    { test: /granada|alhambra|patio|fuente|naranj|گرانادا|حیاط|نارنج/, src: storyGranadaCourtyard },
    { test: /mercado|barcelona|boquería|fruta|tapas|بازار|بارسلونا|میوه/, src: storyBarcelonaMarket },
    { test: /librería|biblioteca|libro|کتاب‌فروشی|کتابخانه|کتاب/, src: coverMagicLibrary },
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
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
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
  academicTexts = SCIENTIFIC_LITERARY_TEXTS,
  knownLibraryItems = [],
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
  const [librarySection, setLibrarySection] = useState<'stories' | 'academic'>('stories');
  const [academicGenre, setAcademicGenre] = useState<AcademicGenreFilter>('ALL');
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

  // Manual Story / Academic Text Add State
  const [showAddStory, setShowAddStory] = useState(false);
  const [webSearchOpen, setWebSearchOpen] = useState(false);
  const [newTitleEs, setNewTitleEs] = useState('');
  const [newTitleFa, setNewTitleFa] = useState('');
  const [newLevel, setNewLevel] = useState<CefrLevel>('A1');
  const [newAcademicGenre, setNewAcademicGenre] = useState<'scientific' | 'literary'>('scientific');
  const [newDisciplineFa, setNewDisciplineFa] = useState('');
  const [manualCoverCategoryOverride, setManualCoverCategoryOverride] = useState<AcademicCoverCategory | null>(null);
  const [newBodyEs, setNewBodyEs] = useState('');
  const [newBodyFa, setNewBodyFa] = useState('');

  const allLibraryItems = useMemo(
    () => [...stories, ...academicTexts],
    [stories, academicTexts]
  );

  const savedSourceUrls = useMemo(() => {
    const urls = new Set<string>();
    for (const item of allLibraryItems) {
      if (item.sourceUrl) urls.add(item.sourceUrl);
    }
    return urls;
  }, [allLibraryItems]);

  useEffect(() => {
    let alive = true;
    const createdUrls: string[] = [];
    const loadCovers = async () => {
      const next: Record<string, string> = {};
      for (const story of allLibraryItems) {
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
  }, [allLibraryItems]);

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

  const filteredAcademicTexts = useMemo(
    () =>
      filterAcademicTexts(academicTexts, {
        genre: academicGenre,
        level: levelFilter,
        query: searchQuery,
      }),
    [academicTexts, academicGenre, levelFilter, searchQuery]
  );

  const rawActiveStory =
    allLibraryItems.find((story) => story.id === selectedStoryId) ||
    (librarySection === 'academic' ? filteredAcademicTexts[0] : filteredStories[0]) ||
    stories[0] ||
    academicTexts[0];

  const activeStory = useMemo(
    () =>
      rawActiveStory
        ? {
            ...rawActiveStory,
            paragraphs: normalizeStoryParagraphs(
              rawActiveStory.paragraphs,
              MAX_LIBRARY_PARAGRAPH_SENTENCES
            ),
          }
        : undefined,
    [rawActiveStory]
  );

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

    const isAcademic = librarySection === 'academic';
    const id = isAcademic ? `manual-acad-${Date.now()}` : `manual-st-${Date.now()}`;
    let coverImage: string | undefined;
    let coverBlob = manualCoverBlob;

    // Stories auto-generate a bespoke illustration when none was previewed;
    // academic texts automatically receive a dedicated categorized cover matching their topic.
    if (!isAcademic && !coverBlob) {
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
        const message = 'محتوا ذخیره شد، اما فضای ذخیره‌سازی دستگاه برای نگهداری کاور کافی نبود.';
        setCoverGenerationError(message);
        onAudioError(message);
      }
    }

    const autoAcademicCategory = isAcademic
      ? (manualCoverCategoryOverride ??
          classifyAcademicCoverCategory({
            genre: newAcademicGenre,
            disciplineFa: newDisciplineFa.trim(),
            titleEs: newTitleEs.trim(),
            titleFa: newTitleFa.trim(),
            summaryFa: newBodyFa.trim(),
            paragraphs: esLines.map((es, idx) => ({ es, fa: faLines[idx] || '' })),
          }))
      : undefined;
    const resolvedManualGenre = autoAcademicCategory
      ? ACADEMIC_COVER_CATEGORY_META[autoAcademicCategory].genre
      : newAcademicGenre;

    playSfx('save');
    const story: StoryItem = {
      id,
      level: newLevel,
      ...(isAcademic
        ? {
            genre: resolvedManualGenre,
            coverCategory: autoAcademicCategory,
            disciplineFa:
              newDisciplineFa.trim() ||
              ACADEMIC_COVER_CATEGORY_META[autoAcademicCategory!].labelFa,
            disciplineEs: ACADEMIC_COVER_CATEGORY_META[autoAcademicCategory!].labelEs,
            authorOrSourceFa:
              uiLang === 'fa' ? 'متن افزوده‌شده توسط شما' : 'Added by you',
          }
        : {}),
      titleEs: newTitleEs.trim(),
      titleFa: newTitleFa.trim() || newTitleEs.trim(),
      summaryFa:
        newBodyFa.trim().slice(0, 700) ||
        (isAcademic
          ? 'متن علمی/ادبی افزوده‌شده توسط شما با معنی لمسی کلمات'
          : 'داستان افزوده‌شده توسط شما با معنی لمسی کلمات'),
      readingMinutes: Math.max(1, Math.ceil(esLines.join(' ').trim().split(/\s+/).filter(Boolean).length / 90)),
      coverImage,
      paragraphs: normalizeStoryParagraphs(
        esLines.map((es, idx) => ({
          speaker: 'narrator' as const,
          es,
          fa: faLines[idx] || 'برای ترجمهٔ دقیق روی کلمات ضربه بزن.',
        })),
        MAX_LIBRARY_PARAGRAPH_SENTENCES
      ),
      glossary: [],
      isCustom: true,
    };

    onAddStory(story);
    if (levelFilter !== 'ALL' && levelFilter !== story.level) {
      setLevelFilter('ALL');
    }
    if (isAcademic && academicGenre !== 'ALL' && story.genre && academicGenre !== story.genre) {
      setAcademicGenre('ALL');
    }
    setSelectedStoryId(story.id);
    setReaderOpen(true);
    setNewTitleEs('');
    setNewTitleFa('');
    setNewDisciplineFa('');
    setManualCoverCategoryOverride(null);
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
              <h1 className="text-[13.5px] sm:text-lg font-extrabold text-purple-950 dark:text-white leading-snug tracking-tight whitespace-nowrap truncate">
                {librarySection === 'academic'
                  ? (uiLang === 'fa' ? 'متن‌های علمی و ادبی سطح‌بندی‌شده' : uiLang === 'es' ? 'Textos Científicos y Literarios' : 'Scientific & Literary Library')
                  : t.sections.libraryTitle}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed">
                {librarySection === 'academic'
                  ? (uiLang === 'fa'
                    ? 'متون برگزیده علمی و ادبی از سطح A1 تا B2 همراه با ترجمه فارسی.'
                    : uiLang === 'es'
                      ? 'Lecturas científicas y literarias graduadas de A1 a B2 con glosario y comprensión.'
                      : 'Graded scientific and literary readings from A1 to B2 with audio and comprehension tests.')
                  : t.sections.librarySub}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 w-full lg:w-auto lg:flex lg:flex-row lg:items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setWebSearchOpen(true);
              }}
              className="col-span-2 lg:col-span-1 min-h-[34px] w-full lg:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-300 dark:border-amber-400/50 bg-white/95 dark:bg-[#1E1638] hover:border-purple-500 dark:hover:border-amber-300 text-purple-900 dark:text-amber-300 px-3 sm:px-4 py-1 text-xs font-bold shadow-2xs whitespace-nowrap transition-colors"
            >
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <span>
                {uiLang === 'fa'
                  ? 'جستجو در اینترنت'
                  : uiLang === 'es'
                    ? 'Buscar en la web'
                    : 'Search web'}
              </span>
            </button>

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
                  : librarySection === 'academic'
                    ? uiLang === 'fa'
                      ? 'افزودن متن'
                      : uiLang === 'es'
                        ? 'Añadir texto'
                        : 'Add Text'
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
              buttonLabel={
                librarySection === 'academic'
                  ? uiLang === 'fa'
                    ? 'بارگذاری متن / PDF'
                    : uiLang === 'es'
                      ? 'Subir texto / PDF'
                      : 'Upload Text / PDF'
                  : undefined
              }
              extraBody={
                librarySection === 'academic'
                  ? {
                      libraryMode: 'academic',
                      ...(academicGenre !== 'ALL' ? { academicGenreHint: academicGenre } : {}),
                    }
                  : { libraryMode: 'story' }
              }
              onImported={(payload) => {
                const data = payload as Partial<StoryItem>;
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
                  throw new Error('متن استخراج‌شده کامل نیست و ذخیره نشد.');
                }
                const safeParagraphs = normalizeStoryParagraphs(
                  data.paragraphs.map((paragraph) => ({
                    es: paragraph.es.trim(),
                    fa: paragraph.fa.trim(),
                    speaker: (['male', 'female', 'narrator'].includes(paragraph.speaker || '')
                      ? paragraph.speaker
                      : 'narrator') as 'male' | 'female' | 'narrator',
                  })),
                  MAX_LIBRARY_PARAGRAPH_SENTENCES
                );
                const resolvedTitleFa = typeof data.titleFa === 'string' && data.titleFa.trim()
                  ? data.titleFa.trim()
                  : data.titleEs.trim();
                const resolvedSummaryFa = typeof data.summaryFa === 'string' && data.summaryFa.trim()
                  ? data.summaryFa.trim()
                  : '';
                const isAcademicImport =
                  librarySection === 'academic' ||
                  data.genre === 'scientific' ||
                  data.genre === 'literary';
                const inferredFromContent = inferAcademicGenreFromText({
                  disciplineFa: typeof data.disciplineFa === 'string' ? data.disciplineFa : undefined,
                  disciplineEs: typeof data.disciplineEs === 'string' ? data.disciplineEs : undefined,
                  titleEs: data.titleEs.trim(),
                  titleFa: resolvedTitleFa,
                  summaryFa: resolvedSummaryFa,
                  paragraphs: safeParagraphs,
                });
                const isFallbackGenericDiscipline =
                  !data.disciplineEs ||
                  data.disciplineEs === 'Texto científico' ||
                  data.disciplineEs === 'Texto literario';
                const resolvedAcademicGenre: 'scientific' | 'literary' =
                  academicGenre !== 'ALL' && librarySection === 'academic'
                    ? (data.genre === 'scientific' || data.genre === 'literary' ? data.genre : academicGenre)
                    : !isFallbackGenericDiscipline && (data.genre === 'scientific' || data.genre === 'literary')
                      ? data.genre
                      : inferredFromContent;
                const autoAcademicCategory = isAcademicImport
                  ? classifyAcademicCoverCategory({
                      genre: academicGenre === 'ALL' && isFallbackGenericDiscipline ? undefined : resolvedAcademicGenre,
                      disciplineFa: typeof data.disciplineFa === 'string' ? data.disciplineFa.trim() : undefined,
                      disciplineEs: typeof data.disciplineEs === 'string' ? data.disciplineEs.trim() : undefined,
                      titleEs: data.titleEs.trim(),
                      titleFa: resolvedTitleFa,
                      summaryFa: resolvedSummaryFa,
                      paragraphs: safeParagraphs,
                    })
                  : undefined;
                const finalAcademicGenre = autoAcademicCategory
                  ? ACADEMIC_COVER_CATEGORY_META[autoAcademicCategory].genre
                  : resolvedAcademicGenre;
                const id = isAcademicImport
                  ? `custom-acad-${Date.now()}`
                  : `custom-st-${Date.now()}`;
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
                const safeLevel = (['A1', 'A2', 'B1', 'B2'].includes(String(data.level || ''))
                  ? data.level
                  : 'A2') as CefrLevel;
                const questionFallbackStory: StoryItem = {
                  id,
                  level: safeLevel,
                  titleEs: data.titleEs.trim(),
                  titleFa: resolvedTitleFa,
                  summaryFa: resolvedSummaryFa,
                  readingMinutes: 1,
                  paragraphs: safeParagraphs,
                  glossary: safeGlossary,
                  readingQuestions: [],
                  isCustom: true,
                };
                const completedQuestions = safeQuestions.length >= 3
                  ? safeQuestions
                  : getReadingQuestionsForStory(questionFallbackStory);
                const newStory: StoryItem = {
                  level: safeLevel,
                  ...(isAcademicImport
                    ? {
                        genre: finalAcademicGenre,
                        coverCategory: autoAcademicCategory,
                        disciplineFa: typeof data.disciplineFa === 'string' && data.disciplineFa.trim() && !isFallbackGenericDiscipline
                          ? data.disciplineFa.trim()
                          : ACADEMIC_COVER_CATEGORY_META[autoAcademicCategory!].labelFa,
                        disciplineEs: typeof data.disciplineEs === 'string' && data.disciplineEs.trim() && !isFallbackGenericDiscipline
                          ? data.disciplineEs.trim()
                          : ACADEMIC_COVER_CATEGORY_META[autoAcademicCategory!].labelEs,
                        authorOrSourceFa: typeof data.authorOrSourceFa === 'string' && data.authorOrSourceFa.trim()
                          ? data.authorOrSourceFa.trim()
                          : (uiLang === 'fa' ? 'متن بارگذاری‌شده' : 'Uploaded text'),
                      }
                    : {}),
                  titleEs: data.titleEs.trim(),
                  titleFa: resolvedTitleFa,
                  summaryFa: resolvedSummaryFa ||
                    (isAcademicImport
                      ? (uiLang === 'fa' ? 'متن علمی/ادبی واردشده به کتابخانه' : 'Imported reading text')
                      : (uiLang === 'fa' ? 'داستان واردشده به کتابخانه' : 'Imported reading story')),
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
                const duplicatePool = knownLibraryItems.length > 0
                  ? knownLibraryItems
                  : [...stories, ...(academicTexts || [])];
                const duplicate = duplicatePool.some((existing) => {
                  const sameSpanishTitle = normalizeSpanishEntry(existing.titleEs) === normalizeSpanishEntry(newStory.titleEs);
                  const samePersianTitle = normalizeComparableText(existing.titleFa) === normalizeComparableText(newStory.titleFa);
                  const sameContent =
                    existing.paragraphs.length === newStory.paragraphs.length &&
                    existing.paragraphs.every((paragraph, index) =>
                      normalizeSpanishEntry(paragraph.es) === normalizeSpanishEntry(newStory.paragraphs[index]?.es) &&
                      normalizeComparableText(paragraph.fa) === normalizeComparableText(newStory.paragraphs[index]?.fa)
                    );
                  return sameSpanishTitle || samePersianTitle || sameContent;
                });
                if (duplicate) {
                  throw new Error('این داستان یا متن قبلاً در کتابخانه ذخیره شده است؛ نسخه تکراری اضافه نشد.');
                }
                onAddStory(newStory);
                if (levelFilter !== 'ALL' && levelFilter !== newStory.level) {
                  setLevelFilter('ALL');
                }
                if (isAcademicImport && academicGenre !== 'ALL' && newStory.genre && academicGenre !== newStory.genre) {
                  setAcademicGenre('ALL');
                }
                stopStoryPlayback();
                setSelectedStoryId(newStory.id);
                setReaderOpen(true);
                // Stories keep automatic bespoke AI illustration on PDF upload;
                // academic uploads immediately receive the dedicated categorized cover matching their topic.
                if (!isAcademicImport) {
                  void handleGenerateCoverForStory(newStory);
                }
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

      <div
        role="tablist"
        aria-label={uiLang === 'fa' ? 'بخش‌های کتابخانه' : 'Library sections'}
        className="grid grid-cols-2 gap-1 p-0.5 rounded-xl border border-purple-200/80 dark:border-purple-800/70 bg-purple-100/70 dark:bg-[#221942]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={librarySection === 'stories'}
          onClick={() => {
            playSfx('pop');
            setLibrarySection('stories');
          }}
          className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs sm:text-sm font-bold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
            librarySection === 'stories'
              ? 'bg-white dark:bg-[#17112E] text-purple-900 dark:text-amber-300 shadow-xs'
              : 'text-slate-600 dark:text-purple-200/80 hover:text-purple-950 dark:hover:text-white'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5 shrink-0" />
          <span>{uiLang === 'fa' ? 'داستان‌ها' : uiLang === 'es' ? 'Cuentos' : 'Stories'}</span>
          <span className="text-[11px] opacity-75 tabular-nums">({stories.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={librarySection === 'academic'}
          onClick={() => {
            playSfx('pop');
            setLibrarySection('academic');
          }}
          className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs sm:text-sm font-bold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
            librarySection === 'academic'
              ? 'bg-white dark:bg-[#17112E] text-purple-900 dark:text-amber-300 shadow-xs'
              : 'text-slate-600 dark:text-purple-200/80 hover:text-purple-950 dark:hover:text-white'
          }`}
        >
          <FlaskConical className="h-3.5 w-3.5 shrink-0" />
          <span>{uiLang === 'fa' ? 'متن‌های علمی و ادبی' : uiLang === 'es' ? 'Científicos y Literarios' : 'Scientific & Literary'}</span>
          <span className="text-[11px] opacity-75 tabular-nums">({academicTexts.length})</span>
        </button>
      </div>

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
              librarySection === 'academic'
                ? (uiLang === 'fa' ? 'جستجو در عنوان، موضوع یا نویسندهٔ متون علمی و ادبی...' : 'Search scientific & literary texts...')
                : (uiLang === 'fa' ? 'جستجو در داستان‌های کتابخانه...' : 'Search stories...')
            }
            aria-label={t.sections.libraryTitle}
            className={`appearance-none w-full min-h-[38px] py-1.5 leading-normal rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] text-sm text-slate-900 dark:text-slate-100 ${
              t.dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'
            }`}
          />
        </div>

        {librarySection === 'academic' && (
          <div className="grid grid-cols-3 gap-1 p-0.5 rounded-xl bg-slate-100/90 dark:bg-[#1D1538] border border-purple-200/70 dark:border-purple-800/60">
            {([
              { key: 'ALL', fa: 'همه متون', es: 'Todos', en: 'All Texts', count: academicTexts.length },
              { key: 'scientific', fa: 'متون علمی', es: 'Científicos', en: 'Scientific', count: academicTexts.filter((i) => i.genre === 'scientific').length },
              { key: 'literary', fa: 'متون ادبی', es: 'Literarios', en: 'Literary', count: academicTexts.filter((i) => i.genre === 'literary').length },
            ] as const).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  playSfx('pop');
                  setAcademicGenre(tab.key);
                }}
                className={`min-h-[28px] px-2 py-0.5 rounded-lg text-[11px] sm:text-xs font-bold transition-colors flex items-center justify-center gap-1 whitespace-nowrap ${
                  academicGenre === tab.key
                    ? 'bg-white dark:bg-[#130D26] text-purple-900 dark:text-amber-300 shadow-xs'
                    : 'text-slate-600 dark:text-purple-200/80 hover:text-purple-950 dark:hover:text-white'
                }`}
              >
                {tab.key === 'scientific' && <Atom className="h-3.5 w-3.5 shrink-0" />}
                {tab.key === 'literary' && <Feather className="h-3.5 w-3.5 shrink-0" />}
                <span>{uiLang === 'fa' ? tab.fa : uiLang === 'es' ? tab.es : tab.en}</span>
                <span className="text-[10px] opacity-70 tabular-nums">({tab.count})</span>
              </button>
            ))}
          </div>
        )}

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
          {librarySection === 'academic' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white dark:bg-[#17112E] border border-purple-200 dark:border-purple-800">
                <button
                  type="button"
                  onClick={() => setNewAcademicGenre('scientific')}
                  className={`min-h-[34px] rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                    newAcademicGenre === 'scientific'
                      ? 'bg-purple-700 text-white'
                      : 'text-slate-600 dark:text-purple-200/80'
                  }`}
                >
                  <Atom className="h-3.5 w-3.5" />
                  <span>{uiLang === 'fa' ? 'متن علمی' : 'Scientific'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNewAcademicGenre('literary')}
                  className={`min-h-[34px] rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                    newAcademicGenre === 'literary'
                      ? 'bg-purple-700 text-white'
                      : 'text-slate-600 dark:text-purple-200/80'
                  }`}
                >
                  <Feather className="h-3.5 w-3.5" />
                  <span>{uiLang === 'fa' ? 'متن ادبی' : 'Literary'}</span>
                </button>
              </div>
              <input
                type="text"
                value={newDisciplineFa}
                onChange={(e) => setNewDisciplineFa(e.target.value)}
                placeholder={uiLang === 'fa' ? 'موضوع یا رشته (اختیاری؛ مثلاً فیزیک، شعر معاصر)' : 'Topic / discipline (optional)'}
                className="min-h-[40px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3.5 text-sm text-slate-900 dark:text-white"
              />
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              dir="ltr"
              required
              value={newTitleEs}
              onChange={(e) => { setNewTitleEs(e.target.value); setManualCoverBlob(null); setManualCoverPreview(null); }}
              placeholder={librarySection === 'academic' ? 'El origen de las estrellas' : 'Un paseo por Madrid'}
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
              aria-label={librarySection === 'academic' ? 'Text level' : 'Story level'}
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
          {(() => {
            const isAcademicForm = librarySection === 'academic';
            const autoCategory = isAcademicForm
              ? classifyAcademicCoverCategory({
                  genre: newAcademicGenre,
                  disciplineFa: newDisciplineFa.trim(),
                  titleEs: newTitleEs.trim(),
                  titleFa: newTitleFa.trim(),
                  summaryFa: newBodyFa.trim(),
                  paragraphs: newBodyEs.trim() ? [{ es: newBodyEs.trim(), fa: newBodyFa.trim() }] : [],
                })
              : null;
            const liveCategory = isAcademicForm ? (manualCoverCategoryOverride ?? autoCategory) : null;
            const liveMeta = liveCategory ? ACADEMIC_COVER_CATEGORY_META[liveCategory] : null;
            const liveLabel = liveMeta
              ? (uiLang === 'fa' ? liveMeta.labelFa : uiLang === 'es' ? liveMeta.labelEs : liveMeta.labelEn)
              : '';

            return (
              <div className="rounded-2xl border border-dashed border-purple-300 dark:border-purple-700 bg-white/70 dark:bg-[#17112E]/70 p-3 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {liveCategory && !manualCoverPreview && (
                      <div className="w-12 aspect-[3/4] shrink-0 overflow-hidden rounded-lg border border-purple-200 dark:border-purple-700 bg-slate-900">
                        <img
                          src={ACADEMIC_COVER_IMAGES[liveCategory]}
                          alt={liveLabel}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover ${
                            ACADEMIC_PLATE_HAS_PAPER_MARGIN[liveCategory] ? 'scale-[1.08]' : ''
                          }`}
                        />
                      </div>
                    )}
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-xs font-bold text-purple-950 dark:text-white">
                        {isAcademicForm
                          ? (uiLang === 'fa'
                            ? `${manualCoverCategoryOverride ? 'جلد انتخاب‌شده' : 'جلد خودکار بر اساس موضوع'}: ${liveLabel}`
                            : `${manualCoverCategoryOverride ? 'Selected cover' : 'Auto thematic cover'}: ${liveLabel}`)
                          : (uiLang === 'fa' ? 'جلد اختصاصی همین داستان' : 'A unique cover for this story')}
                      </p>
                      <p className="text-[11px] leading-5 text-slate-500 dark:text-purple-300/80">
                        {isAcademicForm
                          ? (uiLang === 'fa'
                            ? 'برنامه به طور خودکار یکی از ۱۲ جلد تخصصی (فیزیک، نجوم، هوش مصنوعی، زمین، اقیانوس، گیاه‌شناسی، زیست‌شناسی، کلاسیک، شعر، جستار، سفرنامه و نثر توصیفی) را متناسب با موضوع انتخاب می‌کند، یا می‌توانید طرح دلخواه را پایین برگزینید.'
                            : 'Auto-matches one of 12 categorized covers by topic, or pick any cover design below.')
                          : (uiLang === 'fa'
                            ? 'با زدن «ذخیره»، اگر پیش‌نمایش جلد نساخته باشی، یک جلد AI اختصاصی ۱K برای همین محتوا ساخته می‌شود.'
                            : 'The image is generated from this text’s own title and content.')}
                      </p>
                    </div>
                  </div>
                  <button type="button" disabled={manualCoverLoading || !newTitleEs.trim() || !newBodyEs.trim()} onClick={() => void handleGenerateManualCover()}
                    className="min-h-[38px] rounded-xl border border-purple-300 dark:border-purple-700 px-3 py-2 text-xs font-semibold text-purple-800 dark:text-amber-300 inline-flex items-center gap-1.5 disabled:opacity-50 shrink-0">
                    {manualCoverLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                    {manualCoverLoading ? (uiLang === 'fa' ? 'در حال تصویرسازی…' : 'Creating…') : (uiLang === 'fa' ? 'ساخت کاور اختصاصی' : 'Generate unique cover')}
                  </button>
                </div>

                {isAcademicForm && !manualCoverPreview && (
                  <div className="space-y-1.5 pt-2 border-t border-purple-200/70 dark:border-purple-800/60">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-slate-600 dark:text-purple-200/80">
                        {uiLang === 'fa' ? 'انتخاب دستی از ۱۲ طرح جلد تخصصی:' : 'Choose from 12 cover designs:'}
                      </span>
                      {manualCoverCategoryOverride && (
                        <button
                          type="button"
                          onClick={() => setManualCoverCategoryOverride(null)}
                          className="text-[11px] font-bold text-purple-700 dark:text-amber-300 hover:underline whitespace-nowrap"
                        >
                          {uiLang === 'fa' ? 'بازگشت به انتخاب خودکار' : 'Reset to auto'}
                        </button>
                      )}
                    </div>
                    <div className="flex items-stretch gap-2 overflow-x-auto pb-1">
                      {ACADEMIC_COVER_CATEGORIES.map((category) => {
                        const meta = ACADEMIC_COVER_CATEGORY_META[category];
                        const isSelected = liveCategory === category;
                        const label = uiLang === 'fa' ? meta.labelFa : uiLang === 'es' ? meta.labelEs : meta.labelEn;
                        return (
                          <button
                            key={category}
                            type="button"
                            onClick={() => {
                              playSfx('pop');
                              setManualCoverCategoryOverride(category);
                              setNewAcademicGenre(meta.genre);
                            }}
                            title={label}
                            className={`w-[68px] shrink-0 rounded-xl p-1 border transition-all flex flex-col gap-1 text-center ${
                              isSelected
                                ? 'border-purple-600 dark:border-amber-400 bg-purple-50 dark:bg-purple-900/40 ring-2 ring-purple-500/25 dark:ring-amber-400/25'
                                : 'border-purple-200/70 dark:border-purple-800/70 bg-white/70 dark:bg-[#1E1638]/60 hover:border-purple-400'
                            }`}
                          >
                            <div className="w-full aspect-[3/4] rounded-lg overflow-hidden bg-slate-900">
                              <img
                                src={ACADEMIC_COVER_IMAGES[category]}
                                alt={label}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                className={`w-full h-full object-cover ${
                                  ACADEMIC_PLATE_HAS_PAPER_MARGIN[category] ? 'scale-[1.08]' : ''
                                }`}
                              />
                            </div>
                            <span className="text-[9px] leading-tight font-semibold text-purple-950 dark:text-purple-100 line-clamp-2">
                              {label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {manualCoverPreview && <img src={manualCoverPreview} alt={uiLang === 'fa' ? 'پیش‌نمایش کاور' : 'Cover preview'} className="w-full max-h-64 object-contain rounded-xl bg-slate-100 dark:bg-black/20" />}
                {coverGenerationError && <p role="status" className="text-xs text-red-600 dark:text-red-300">{coverGenerationError}</p>}
              </div>
            );
          })()}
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

      {(() => {
        const visibleItems = librarySection === 'academic' ? filteredAcademicTexts : filteredStories;
        if (visibleItems.length === 0) {
          return (
            <div className="rounded-2xl border border-purple-200/80 dark:border-purple-800/70 bg-white/90 dark:bg-[#17112E] p-8 text-center space-y-3">
              <p className="text-sm font-bold text-purple-950 dark:text-white">
                {librarySection === 'academic'
                  ? (uiLang === 'fa' ? 'متنی با این فیلتر پیدا نشد.' : 'No texts match this filter.')
                  : (uiLang === 'fa' ? 'داستانی با این فیلتر پیدا نشد.' : 'No stories match this filter.')}
              </p>
              <button
                type="button"
                onClick={() => {
                  setAcademicGenre('ALL');
                  setLevelFilter('ALL');
                  setSearchQuery('');
                }}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold"
              >
                {librarySection === 'academic'
                  ? (uiLang === 'fa' ? 'نمایش همه متون' : 'Show all texts')
                  : (uiLang === 'fa' ? 'نمایش همه داستان‌ها' : 'Show all stories')}
              </button>
            </div>
          );
        }

        return (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {visibleItems.map((story) => {
              const active = readerOpen && activeStory?.id === story.id;
              const genreTag =
                story.genre === 'scientific'
                  ? (uiLang === 'fa' ? 'علمی' : uiLang === 'es' ? 'Científico' : 'Scientific')
                  : story.genre === 'literary'
                    ? (uiLang === 'fa' ? 'ادبی' : uiLang === 'es' ? 'Literario' : 'Literary')
                    : '';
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
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                          />
                          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#0D061B]/92 via-[#0D061B]/45 to-transparent pointer-events-none" />
                          <div className="absolute inset-x-0 bottom-0 p-3 pointer-events-none">
                            <p dir="ltr" className="font-display-es text-xs sm:text-sm font-extrabold leading-snug text-white line-clamp-2 text-left drop-shadow-md">{story.titleEs}</p>
                          </div>
                        </>
                      ) : isAcademicLibraryItem(story) ? (
                        <AcademicCoverArt story={story} uiLang={uiLang} />
                      ) : (
                        <StoryCoverArt story={story} />
                      )}
                    </div>
                    <div className="p-2.5 pb-1.5 space-y-0.5 w-full">
                      <p className="text-[10px] text-slate-500 dark:text-purple-300/80 line-clamp-1">
                        {story.level}
                        {genreTag ? ` · ${genreTag}` : ''} · {story.readingMinutes} min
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
                          isAcademicLibraryItem(story)
                            ? (uiLang === 'fa'
                              ? (story.coverImage || coverUrls[story.id] ? 'تعویض با کاور اختصاصی تازه' : 'ساخت کاور اختصاصی با هوش مصنوعی')
                              : (story.coverImage || coverUrls[story.id] ? 'Replace with a new custom cover' : 'Create custom cover'))
                            : (uiLang === 'fa'
                              ? (story.coverImage || coverUrls[story.id] ? 'تعویض کاور با طرح فانتزی تازه' : 'ساخت کاور فانتزی')
                              : (story.coverImage || coverUrls[story.id] ? 'Replace with a new fantasy cover' : 'Create fantasy cover'))
                        }
                        aria-label={
                          uiLang === 'fa'
                            ? (story.coverImage || coverUrls[story.id] ? `تعویض کاور ${story.titleFa}` : `ساخت کاور ${story.titleFa}`)
                            : (story.coverImage || coverUrls[story.id] ? `Replace cover ${story.titleEs}` : `Create cover ${story.titleEs}`)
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
        );
      })()}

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
                  <p className="text-xs text-slate-500 dark:text-purple-300/80 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                    <span>
                      {activeStory.genre === 'scientific'
                        ? `${uiLang === 'fa' ? 'متن علمی' : 'Scientific'} · ${activeStory.disciplineFa || activeStory.disciplineEs || ''} · `
                        : activeStory.genre === 'literary'
                          ? `${uiLang === 'fa' ? 'متن ادبی' : 'Literary'} · ${activeStory.disciplineFa || activeStory.disciplineEs || ''} · `
                          : ''}
                      {activeStory.level} · {activeStory.readingMinutes} min
                      {activeStory.authorOrSourceFa ? ` · ${activeStory.authorOrSourceFa}` : ''}
                    </span>
                    {isSafeHttpUrl(activeStory.sourceUrl) && (
                      <a
                        href={activeStory.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-purple-700 dark:text-amber-300 hover:underline whitespace-nowrap"
                      >
                        <ExternalLink className="h-3 w-3 shrink-0" />
                        <span>{uiLang === 'fa' ? 'منبع اصلی' : 'Source'}</span>
                      </a>
                    )}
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
                  <span>
                    {uiLang === 'fa'
                      ? (activeStory.genre === 'scientific' || activeStory.genre === 'literary' ? 'شنیدن متن (es-ES)' : 'شنیدن داستان (es-ES)')
                      : 'Listen (es-ES)'}
                  </span>
                </button>

                <AudioPauseBar uiLang={uiLang} showWhenIdle compact hideStop />
                {playingStory && (
                  <button type="button" onClick={stopStoryPlayback} className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300" aria-label={uiLang === 'fa' ? 'توقف پخش' : 'Stop playback'}>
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
                            {uiLang === 'fa'
                              ? (activeStory.genre === 'scientific' || activeStory.genre === 'literary' ? 'آزمون درک مطلب متن' : 'آزمون درک مطلب داستان')
                              : uiLang === 'es' ? 'Comprensión lectora' : 'Reading comprehension'}
                          </h3>
                          <p className="text-xs leading-relaxed text-slate-600 dark:text-purple-200/80 mt-1">
                            {uiLang === 'fa'
                              ? `${readingQuestions.length} سؤال دربارهٔ مفاهیم و جزئیات متن؛ بدون کمک گرفتن از ترجمه.`
                              : `${readingQuestions.length} questions about key ideas and details in this text.`}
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

      <WebLibrarySearchModal
        isOpen={webSearchOpen}
        uiLang={uiLang}
        initialKind={
          (librarySection === 'academic'
            ? (academicGenre === 'literary' ? 'literary' : 'scientific')
            : 'story') as WebLibrarySearchKind
        }
        initialLevel={levelFilter === 'ALL' ? 'A2' : levelFilter}
        academicCoverImages={ACADEMIC_COVER_IMAGES}
        academicPlateHasPaperMargin={ACADEMIC_PLATE_HAS_PAPER_MARGIN}
        savedSourceUrls={savedSourceUrls}
        onError={onAudioError}
        onClose={() => setWebSearchOpen(false)}
        onSaveItem={(item) => {
          onAddStory(item);
          const isAcad = isAcademicLibraryItem(item);
          setLibrarySection(isAcad ? 'academic' : 'stories');
          if (levelFilter !== 'ALL' && levelFilter !== item.level) {
            setLevelFilter('ALL');
          }
          if (isAcad && academicGenre !== 'ALL' && item.genre && academicGenre !== item.genre) {
            setAcademicGenre('ALL');
          }
          stopStoryPlayback();
          setSelectedStoryId(item.id);
          setWebSearchOpen(false);
          setReaderOpen(true);
        }}
      />
    </div>
  );
};
