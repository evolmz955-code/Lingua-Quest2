import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import catImage from '../assets/images/mascot_cat_library_1796706763557.jpg';
import {
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  Trophy,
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
import type { CefrLevel, StoryItem, UiLanguage } from '../types';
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
import { getApiBaseUrl } from '../utils/apiBase';

interface LibraryViewProps {
  uiLang: UiLanguage;
  stories: StoryItem[];
  hiddenCount: number;
  onAddStory: (story: StoryItem) => void;
  onUpdateStory: (story: StoryItem) => void;
  onDeleteStory: (id: string) => void;
  onRestoreDefaults: () => void;
  onTapWord: TapWordHandler;
  onAudioError: (msg: string) => void;
}


function StoryCoverArt({ story }: { story: StoryItem }) {
  const context = (
    story.titleEs + ' ' + story.titleFa + ' ' + story.summaryFa + ' ' +
    story.paragraphs.slice(0, 3).map((paragraph) => paragraph.es).join(' ')
  ).toLocaleLowerCase();
  type CoverTheme = {
    title: string;
    bg: string;
    accent: string;
    glow: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    test?: RegExp;
  };
  const themes: CoverTheme[] = [
    { test: /arte|cuadro|pintura|galer|color|restaur/, title: 'Arte & memoria', bg: 'from-[#722E53] via-[#C45A52] to-[#F0B66A]', accent: 'text-[#FFF1D6]', glow: 'bg-[#FFE0A4]', icon: Palette },
    { test: /mar|faro|puerto|costa|olas|barcelona|barco|acantilado/, title: 'Mar & misterio', bg: 'from-[#062E48] via-[#176A8A] to-[#79C5CF]', accent: 'text-[#E9FCFF]', glow: 'bg-[#A4F0EC]', icon: Waves },
    { test: /estrella|noche|luna|cielo|mapa|decisi|astr/, title: 'Viaje interior', bg: 'from-[#191B4B] via-[#4D4385] to-[#C17CB6]', accent: 'text-[#F7EFFF]', glow: 'bg-[#E8BCFF]', icon: Compass },
    { test: /lluvia|llover|bosque|árbol|naturaleza|río|agua|verde/, title: 'Naturaleza', bg: 'from-[#123D36] via-[#397A60] to-[#C1A66D]', accent: 'text-[#F1FFE9]', glow: 'bg-[#D1F2AC]', icon: CloudRain },
    { test: /misterio|secreto|reloj|carta|archivo|fantasma|desapare/, title: 'Misterio', bg: 'from-[#11172B] via-[#3D456D] to-[#9A79A9]', accent: 'text-[#F1F1FF]', glow: 'bg-[#D6C8FF]', icon: MoonStar },
    { test: /cuento|princesa|reina|castillo|mágic|genio|dragón/, title: 'Fábula', bg: 'from-[#6F3C22] via-[#B77A42] to-[#E8C486]', accent: 'text-[#FFF6DF]', glow: 'bg-[#FFE6A5]', icon: Feather },
  ];
  const matchedTheme = themes.find((item) => item.test?.test(context));
  const fallback: CoverTheme[] = [
    { title: 'Pequeños encuentros', bg: 'from-[#50304F] via-[#9A557A] to-[#E6A77D]', accent: 'text-[#FFF0F7]', glow: 'bg-[#FFD6E8]', icon: Sparkles },
    { title: 'Nuevos caminos', bg: 'from-[#243B61] via-[#3F7792] to-[#A4BFA4]', accent: 'text-[#F1FBFF]', glow: 'bg-[#D0F4E8]', icon: Compass },
    { title: 'Recuerdos', bg: 'from-[#653E32] via-[#B16F55] to-[#E9C18F]', accent: 'text-[#FFF6E9]', glow: 'bg-[#FFE1B8]', icon: Feather },
  ];
  const seed = story.id.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const theme = matchedTheme || fallback[seed % fallback.length];
  const Icon = theme.icon;
  const composition = seed % 3;
  const titleAlign = composition === 1 ? 'items-start text-left' : composition === 2 ? 'items-end text-right' : 'items-center text-center';
  const titleWidth = composition === 0 ? 'max-w-[92%]' : 'max-w-[82%]';
  return (
    <div className={`relative w-full h-full overflow-hidden bg-gradient-to-br ${theme.bg} text-white isolate`}>
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 18% 16%, rgba(255,255,255,.9), transparent 25%), radial-gradient(circle at 88% 78%, rgba(255,255,255,.65), transparent 28%)' }} />
      <div className={`absolute -top-10 ${composition === 2 ? '-left-10' : '-right-10'} h-32 w-32 rounded-full border border-white/25`} />
      <div className="absolute inset-[7px] rounded-[14px] border border-white/35 pointer-events-none" />
      <div className={`absolute top-[12%] ${composition === 1 ? 'left-[8%]' : composition === 2 ? 'right-[8%]' : 'left-1/2 -translate-x-1/2'} opacity-[0.14] ${theme.accent}`}>
        <Icon className="h-24 w-24" strokeWidth={0.8} />
      </div>
      <div className="absolute top-2.5 inset-x-3 flex items-center justify-between gap-1.5">
        <span className="text-[8px] uppercase tracking-[0.2em] font-extrabold text-white/85 truncate">{theme.title}</span>
        <span className="rounded-md border border-white/35 bg-black/20 backdrop-blur-sm px-1.5 py-0.5 text-[9px] font-bold tracking-wider">{story.level}</span>
      </div>
      <div className="absolute inset-x-0 top-[23%] flex justify-center">
        <div className="relative h-14 w-14 sm:h-16 sm:w-16 rounded-full border border-white/60 bg-white/15 backdrop-blur-md shadow-lg flex items-center justify-center">
          <div className="absolute inset-1.5 rounded-full border border-white/30" />
          <Icon className={`relative h-7 w-7 sm:h-8 sm:w-8 ${theme.accent}`} strokeWidth={1.3} />
        </div>
      </div>
      <div className={`absolute bottom-0 inset-x-0 p-2.5 sm:p-3 bg-gradient-to-t from-black/65 via-black/20 to-transparent flex flex-col gap-0.5 ${titleAlign}`}>
        <h3 dir="ltr" className={`font-display-es text-xs sm:text-sm font-extrabold leading-tight drop-shadow text-white line-clamp-2 ${titleWidth}`}>{story.titleEs}</h3>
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
  onTapWord,
  onAudioError,
}) => {
  const t = getUiStrings(uiLang);
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStoryId, setSelectedStoryId] = useState<string>(stories[0]?.id || '');
  const [readerOpen, setReaderOpen] = useState(false);
  const [readingQuizOpen, setReadingQuizOpen] = useState(false);
  const [readingAnswers, setReadingAnswers] = useState<Record<string, number>>({});
  const [readingQuizSubmitted, setReadingQuizSubmitted] = useState(false);
  const [showTranslations, setShowTranslations] = useState(true);
  const [narrationMode, setNarrationMode] = useState<'single' | 'dual'>('dual');
  const [playingStory, setPlayingStory] = useState(false);
  const [activeParagraphIndex, setActiveParagraphIndex] = useState(-1);
  const [activeWordIndex, setActiveWordIndex] = useState(-1);
  const [coverUrls, setCoverUrls] = useState<Record<string, string>>({});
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
        if (story.coverImage && !story.coverImage.startsWith('idb://')) continue;
        try {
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
    filteredStories.find((s) => s.id === selectedStoryId) || filteredStories[0] || stories[0];

  const readingQuestions = useMemo(() => {
    if (!activeStory) return [];
    const provided = (activeStory.readingQuestions || []).filter((question) =>
      Boolean(
        question.questionFa?.trim() &&
        question.questionEs?.trim() &&
        Array.isArray(question.options) &&
        question.options.length >= 3 &&
        question.correctIndex >= 0 &&
        question.correctIndex < question.options.length
      )
    );
    if (provided.length >= 3) return provided.slice(0, 5);

    // Every fallback question is grounded in an actual paragraph of this story.
    const paragraphs = activeStory.paragraphs
      .map((paragraph, index) => ({ paragraph, index }))
      .filter(({ paragraph }) => paragraph.es.trim() && paragraph.fa.trim());
    if (paragraphs.length < 2) return provided;

    const targetPositions = Array.from(new Set([
      0,
      Math.floor((paragraphs.length - 1) / 2),
      paragraphs.length - 1,
    ]));
    const directions = [
      { fa: 'در آغاز داستان، چه اتفاقی می‌افتد؟', es: '¿Qué ocurre al principio de la historia?' },
      { fa: 'در بخش میانی داستان، چه چیزی تغییر می‌کند یا آشکار می‌شود؟', es: '¿Qué cambia o se descubre en la parte central?' },
      { fa: 'در پایان داستان، نتیجه چه می‌شود؟', es: '¿Cómo termina la historia?' },
    ];
    const hash = activeStory.id.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
    return targetPositions.map((target, questionIndex) => {
      const wrongPositions = paragraphs
        .map((_, index) => index)
        .filter((index) => index !== target);
      const distractors = wrongPositions
        .slice()
        .sort((a, b) => ((a + hash + questionIndex) % paragraphs.length) - ((b + hash + questionIndex) % paragraphs.length))
        .slice(0, 2);
      const choiceIndexes = [target, ...distractors];
      const rotated = choiceIndexes
        .map((index, order) => ({ index, order, key: (index + hash + questionIndex * 3) % 7 }))
        .sort((a, b) => a.key - b.key || a.order - b.order);
      const options = rotated.map(({ index }) => {
        const text = paragraphs[index].paragraph.es.replace(/\s+/g, ' ').trim();
        return text.length > 138 ? text.slice(0, 135).trimEnd() + '…' : text;
      });
      return {
        id: activeStory.id + '-reading-' + questionIndex,
        questionFa: directions[questionIndex]?.fa || 'کدام جمله با متن داستان هماهنگ است؟',
        questionEs: directions[questionIndex]?.es || '¿Qué frase coincide con la historia?',
        options,
        correctIndex: rotated.findIndex(({ index }) => index === target),
        explanationFa: paragraphs[target].paragraph.fa,
      };
    });
  }, [activeStory]);

  const openReadingQuiz = () => {
    stopStoryPlayback();
    setReadingAnswers({});
    setReadingQuizSubmitted(false);
    setReadingQuizOpen(true);
  };

  const readingQuizScore = readingQuestions.reduce(
    (score, question) => score + (readingAnswers[question.id] === question.correctIndex ? 1 : 0),
    0
  );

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
                src={catImage}
                alt={uiLang === 'fa' ? 'گربه داستان‌خوان' : 'Storybook Cat'}
                className={`h-full w-full rounded-xl object-cover ${
                  catHop ? 'animate-mascot-hop' : 'animate-mascot-float'
                }`}
              />
              <Sparkles className="h-4 w-4 text-amber-500 absolute -top-1.5 -right-1.5 animate-sparkle pointer-events-none" />
            </button>

            <div className="space-y-1 min-w-0 flex-1">
              <h1 className="text-base sm:text-lg font-extrabold text-purple-950 dark:text-white leading-snug [text-wrap:balance]">
                {t.sections.libraryTitle} ({stories.length})
              </h1>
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
                  !data.paragraphs.every((paragraph) => paragraph.es?.trim() && paragraph.fa?.trim())
                ) {
                  throw new Error('داستان استخراج‌شده کامل نیست و ذخیره نشد.');
                }
                const newStory: StoryItem = {
                  ...data,
                  level: (['A1', 'A2', 'B1', 'B2'].includes(data.level)
                    ? data.level
                    : 'A2') as CefrLevel,
                  readingMinutes: Math.max(
                    1,
                    Math.ceil(data.paragraphs.map((paragraph) => paragraph.es).join(' ').trim().split(/\s+/).filter(Boolean).length / 90)
                  ),
                  id: `custom-st-${Date.now()}`,
                  isCustom: true,
                };
                onAddStory(newStory);
                stopStoryPlayback();
                setSelectedStoryId(newStory.id);
                setReaderOpen(true);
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
            className={`appearance-none w-full min-h-[42px] py-2 leading-normal rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] text-sm text-slate-900 dark:text-slate-100 ${
              t.dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'
            }`}
          />
        </div>

        <div className="grid grid-cols-[1.45fr_1fr_1fr_1fr_1fr] sm:inline-grid sm:grid-cols-[auto_repeat(4,minmax(44px,1fr))] gap-1 p-0.5 rounded-xl bg-purple-100/80 dark:bg-[#221942] w-full sm:w-auto">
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

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3">
        {filteredStories.map((story) => {
          const active = readerOpen && activeStory?.id === story.id;
          return (
            <article
              key={story.id}
              className={`rounded-2xl border overflow-hidden transition-all flex flex-col bg-white dark:bg-[#17112E] ${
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
                <div className="h-36 sm:h-40 w-full relative overflow-hidden">
                  {coverUrls[story.id] || (story.coverImage && !story.coverImage.startsWith('idb://') ? story.coverImage : null) ? (
                    <>
                      <img
                        src={coverUrls[story.id] || story.coverImage}
                        alt={story.titleFa}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#160D2D]/90 via-[#160D2D]/15 to-transparent pointer-events-none" />
                      <div className="absolute inset-x-0 bottom-0 p-2.5 pointer-events-none">
                        <div className="text-[8px] font-bold tracking-[0.2em] text-amber-200/90 mb-0.5">{story.level}</div>
                        <p dir="ltr" className="font-display-es text-xs sm:text-sm font-extrabold leading-snug text-white line-clamp-2 text-left drop-shadow-sm">{story.titleEs}</p>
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

              <div className="px-2.5 pb-2.5 pt-1 flex items-center justify-between gap-1.5 border-t border-purple-100/70 dark:border-purple-900/50">
                <button
                  type="button"
                  onClick={() => {
                    playSfx('pop');
                    stopStoryPlayback();
                    setSelectedStoryId(story.id);
                    setReaderOpen(true);
                  }}
                  className="text-[11px] font-semibold text-purple-700 dark:text-amber-300 hover:underline truncate"
                >
                  {uiLang === 'fa' ? 'خواندن ←' : uiLang === 'es' ? 'Leer →' : 'Read →'}
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={generatingCoverId === story.id}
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
                    className="min-h-[30px] min-w-[30px] inline-flex items-center justify-center gap-1 rounded-lg px-1.5 text-[10px] font-semibold text-purple-700 dark:text-amber-300 bg-purple-50 dark:bg-purple-950/40 disabled:opacity-50"
                  >
                    {generatingCoverId === story.id
                      ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      : (story.coverImage || coverUrls[story.id]
                        ? <RotateCcw className="h-3.5 w-3.5" />
                        : <ImagePlus className="h-3.5 w-3.5" />)}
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
                    className="min-h-[30px] min-w-[30px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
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
            <div className="p-4 sm:p-5 border-b border-purple-200/80 dark:border-purple-800/70 bg-gradient-to-l from-purple-50/90 via-white to-amber-50/60 dark:from-[#211542] dark:via-[#17112E] dark:to-[#241838] flex flex-col gap-3 shrink-0">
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

            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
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
                {readingQuestions.length > 0 && (
                  <section className="pt-3">
                    <div className="rounded-2xl border border-amber-300/70 dark:border-amber-700/60 bg-gradient-to-br from-[#FFF8E8] via-white to-[#F3E9FF] dark:from-[#241A38] dark:via-[#19122E] dark:to-[#211432] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                      <div className="flex items-start gap-3">
                        <span className="h-10 w-10 shrink-0 rounded-xl bg-gradient-to-br from-purple-700 to-fuchsia-600 text-white flex items-center justify-center shadow-sm">
                          <BookOpenCheck className="h-5 w-5" />
                        </span>
                        <div>
                          <h3 className="text-sm font-extrabold text-purple-950 dark:text-white">
                            {uiLang === 'fa' ? 'آزمون درک مطلب داستان' : 'Reading comprehension'}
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
        <div className="fixed inset-0 z-[70] flex flex-col bg-[#FBF9FF] dark:bg-[#10091F]">
          <header className="shrink-0 border-b border-purple-200 dark:border-purple-800 bg-white/90 dark:bg-[#17112E]/95 backdrop-blur-md px-4 py-3 sm:px-6">
            <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-amber-600 dark:text-amber-300 tracking-wider">
                  {activeStory.level} · {uiLang === 'fa' ? 'درک مطلب' : 'READING'}
                </p>
                <h2 dir="ltr" className="font-display-es text-base sm:text-lg font-extrabold text-purple-950 dark:text-white truncate">
                  {activeStory.titleEs}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setReadingQuizOpen(false)}
                aria-label={uiLang === 'fa' ? 'بستن آزمون' : 'Close quiz'}
                className="min-h-[42px] min-w-[42px] shrink-0 rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#24183D] text-purple-800 dark:text-purple-200 inline-flex items-center justify-center"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-3 py-5 sm:px-5 sm:py-7">
            <div className="max-w-3xl mx-auto space-y-4 pb-8">
              <div className="rounded-2xl border border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50 via-white to-amber-50 dark:from-[#21163C] dark:via-[#17112E] dark:to-[#2B2038] p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpenCheck className="h-5 w-5 text-purple-700 dark:text-amber-300" />
                    <h3 className="font-extrabold text-sm text-purple-950 dark:text-white">
                      {uiLang === 'fa' ? 'چقدر از داستان را به خاطر سپردی؟' : 'How much did you understand?'}
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-purple-700 dark:text-amber-300 tabular-nums">
                    {Object.keys(readingAnswers).length}/{readingQuestions.length}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-purple-100 dark:bg-[#342451] overflow-hidden mt-3">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-purple-700 via-fuchsia-600 to-amber-400 transition-all"
                    style={{ width: `${(Object.keys(readingAnswers).length / Math.max(1, readingQuestions.length)) * 100}%` }}
                  />
                </div>
              </div>

              {readingQuestions.map((question, index) => (
                <section key={question.id} className="rounded-2xl border border-purple-200/80 dark:border-purple-800/70 bg-white dark:bg-[#19122F] p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-purple-700 dark:text-amber-300">
                      {uiLang === 'fa' ? `سؤال ${index + 1}` : `Question ${index + 1}`}
                    </span>
                    {readingQuizSubmitted && (
                      <span className={readingAnswers[question.id] === question.correctIndex ? 'text-emerald-600 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-300'}>
                        {readingAnswers[question.id] === question.correctIndex ? <CheckCircle2 className="h-4 w-4" /> : <X className="h-4 w-4" />}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-purple-950 dark:text-white leading-relaxed">{question.questionFa}</h3>
                  <p dir="ltr" lang="es" className="font-es text-sm text-purple-700 dark:text-amber-200 leading-relaxed">{question.questionEs}</p>
                  <div className="space-y-2">
                    {question.options.map((option, optionIndex) => {
                      const selected = readingAnswers[question.id] === optionIndex;
                      const correct = readingQuizSubmitted && question.correctIndex === optionIndex;
                      const wrongSelected = readingQuizSubmitted && selected && !correct;
                      return (
                        <button
                          key={optionIndex}
                          type="button"
                          disabled={readingQuizSubmitted}
                          onClick={() => setReadingAnswers((prev) => ({ ...prev, [question.id]: optionIndex }))}
                          className={`w-full min-h-[48px] rounded-xl border px-3 py-2 flex items-center gap-3 text-left transition-colors disabled:cursor-default ${
                            correct
                              ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35'
                              : wrongSelected
                                ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/35'
                                : selected
                                  ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/40'
                                  : 'border-purple-100 dark:border-purple-800 bg-purple-50/50 dark:bg-[#21183A] hover:border-purple-300'
                          }`}
                        >
                          <span className={`h-6 w-6 shrink-0 rounded-full border text-[11px] font-bold flex items-center justify-center ${
                            selected || correct ? 'border-purple-600 bg-purple-700 text-white' : 'border-purple-300 dark:border-purple-600 text-purple-700 dark:text-purple-200'
                          }`}>
                            {String.fromCharCode(65 + optionIndex)}
                          </span>
                          <span dir="ltr" lang="es" className="font-es text-sm leading-relaxed text-purple-950 dark:text-purple-50 flex-1">{option}</span>
                          {correct && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-300" />}
                        </button>
                      );
                    })}
                  </div>
                  {readingQuizSubmitted && (
                    <p className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/25 p-3 text-xs leading-relaxed text-slate-700 dark:text-amber-100">
                      <strong>{uiLang === 'fa' ? 'توضیح:' : 'Explanation:'}</strong> {question.explanationFa}
                    </p>
                  )}
                </section>
              ))}

              {!readingQuizSubmitted ? (
                <button
                  type="button"
                  disabled={Object.keys(readingAnswers).length !== readingQuestions.length}
                  onClick={() => setReadingQuizSubmitted(true)}
                  className="w-full min-h-[50px] rounded-xl bg-gradient-to-r from-purple-700 via-fuchsia-600 to-amber-500 text-white font-extrabold text-sm shadow-md disabled:opacity-40"
                >
                  {uiLang === 'fa' ? 'ثبت پاسخ‌ها و دیدن نتیجه' : 'Check my answers'}
                </button>
              ) : (
                <div className="rounded-2xl border border-amber-300/70 dark:border-amber-700/70 bg-gradient-to-br from-amber-50 via-white to-purple-50 dark:from-[#32233D] dark:via-[#211630] dark:to-[#19112B] p-5 text-center space-y-3">
                  <Trophy className="h-8 w-8 mx-auto text-amber-500" />
                  <p className="text-xl font-extrabold text-purple-950 dark:text-white tabular-nums">
                    {readingQuizScore} / {readingQuestions.length}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-purple-200/80">
                    {uiLang === 'fa' ? 'پاسخ‌های درستت را با توضیح هر سؤال مرور کن.' : 'Review each explanation above.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setReadingAnswers({});
                      setReadingQuizSubmitted(false);
                    }}
                    className="min-h-[44px] rounded-xl border border-purple-300 dark:border-purple-700 bg-white dark:bg-[#261A40] px-4 text-xs font-bold text-purple-800 dark:text-amber-200"
                  >
                    {uiLang === 'fa' ? 'دوباره تمرین کن' : 'Try again'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
