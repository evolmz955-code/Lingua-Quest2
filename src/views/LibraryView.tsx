import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import catImage from '../assets/images/mascot_cat_library_1796706763557.jpg';
import {
  BookOpen,
  CheckCircle2,
  CircleHelp,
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
import { getReadingQuestionsForStory } from '../data/readingQuestions';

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
    { test: /lluvia|llover|bosque|árbol|naturaleza|río|agua|verde|zorro/, title: 'Naturaleza', bg: 'from-[#123D36] via-[#397A60] to-[#C1A66D]', accent: 'text-[#F1FFE9]', glow: 'bg-[#D1F2AC]', icon: CloudRain },
    { test: /misterio|secreto|reloj|carta|archivo|fantasma|desapare|espejo/, title: 'Misterio', bg: 'from-[#11172B] via-[#3D456D] to-[#9A79A9]', accent: 'text-[#F1F1FF]', glow: 'bg-[#D6C8FF]', icon: MoonStar },
    { test: /cuento|princesa|reina|castillo|mágic|genio|dragón|bosque/, title: 'Fábula', bg: 'from-[#6F3C22] via-[#B77A42] to-[#E8C486]', accent: 'text-[#FFF6DF]', glow: 'bg-[#FFE6A5]', icon: Feather },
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
  const artScene = theme.title === 'Mar & misterio' ? (
    <g>
      <path d="M0 265 Q55 245 105 265 T215 265 T330 258 V390 H0Z" fill="#06334B" opacity=".72"/>
      <path d="M0 292 Q45 275 90 292 T180 292 T270 286 T360 292" fill="none" stroke="#C8F5F5" strokeWidth="3" opacity=".8"/>
      <path d="M220 88 L242 88 L252 220 L208 220Z" fill="#FFF1D4"/>
      <path d="M214 120 L248 120 L244 145 L214 145Z" fill="#D8795F"/>
      <path d="M207 220 L254 220 L266 236 L195 236Z" fill="#F6D59D"/>
      <path d="M220 86 L242 86 L237 66 L225 66Z" fill="#F6D59D"/>
      <path d="M225 63 L237 63 L237 54 L225 54Z" fill="#E9FBFF"/>
      <path d="M25 280 L105 280 L89 307 L43 307Z" fill="#3C243D"/>
      <path d="M64 166 V278 M65 175 L65 235 L104 235Z" fill="#FFF4D8"/>
      <path d="M65 177 L65 241 L32 241Z" fill="#E8B16F"/>
      <path d="M17 310 Q80 297 140 312 T270 310 T370 315" fill="none" stroke="#8CE0DE" strokeWidth="2" opacity=".8"/>
    </g>
  ) : theme.title === 'Naturaleza' ? (
    <g>
      <path d="M0 270 Q70 220 140 275 T280 260 T360 270 V390 H0Z" fill="#153F39" opacity=".8"/>
      <path d="M30 310 Q85 268 142 300 Q195 330 260 290 L330 325 V390 H0Z" fill="#102F2D" opacity=".72"/>
      <path d="M52 255 L64 115 L77 255Z M42 190 L64 80 L86 190Z" fill="#163E36"/>
      <path d="M95 266 L113 134 L131 266Z M84 205 L113 94 L141 205Z" fill="#225A48"/>
      <path d="M260 264 L276 108 L293 264Z M249 185 L276 70 L304 185Z" fill="#194B3D"/>
      <path d="M0 340 Q85 300 150 333 T300 330 T380 325" fill="none" stroke="#D2E7A8" strokeWidth="3" opacity=".7"/>
      <path d="M154 302 Q165 280 187 292 L201 305 L188 322 L163 321Z" fill="#C77B43"/>
      <path d="M160 295 L165 279 L177 293 M184 294 L197 283 L198 305" fill="#C77B43"/>
      <circle cx="191" cy="301" r="2.5" fill="#1C1A28"/>
      <path d="M154 315 Q137 322 130 315" fill="none" stroke="#F0C48C" strokeWidth="4" strokeLinecap="round"/>
    </g>
  ) : theme.title === 'Fábula' ? (
    <g>
      <path d="M0 292 Q90 242 165 287 T330 280 V390 H0Z" fill="#573421" opacity=".72"/>
      <path d="M46 270 V180 H84 V148 H104 V180 H135 V270Z" fill="#F5D29A"/>
      <path d="M65 148 L94 112 L123 148Z" fill="#9A4F3F"/>
      <path d="M151 270 V155 H181 V126 H203 V155 H233 V270Z" fill="#FFE3B3"/>
      <path d="M145 155 L191 100 L239 155Z" fill="#8C3D54"/>
      <path d="M255 270 V196 H291 V270Z" fill="#E7C38E"/>
      <path d="M248 197 L273 165 L300 197Z" fill="#A64D49"/>
      <path d="M175 270 V218 Q191 186 208 218 V270Z" fill="#593044"/>
      <path d="M90 390 Q106 325 155 307 Q211 290 261 390" fill="#B56B56"/>
      <path d="M103 390 Q125 332 163 321 Q206 313 239 390" fill="none" stroke="#F8D49C" strokeWidth="3" opacity=".8"/>
      <path d="M30 300 Q18 266 38 253 Q59 249 65 282 M285 302 Q288 263 309 250 Q329 266 317 302" fill="#28483B"/>
    </g>
  ) : theme.title === 'Misterio' || theme.title === 'Viaje interior' ? (
    <g>
      <path d="M0 286 Q80 235 156 280 T310 270 V390 H0Z" fill="#211A3F" opacity=".78"/>
      <path d="M117 285 V130 Q160 78 203 130 V285Z" fill="#24203E" stroke="#D9C5E8" strokeWidth="3"/>
      <path d="M132 285 V151 Q160 114 188 151 V285Z" fill="#4B3A68"/>
      <path d="M143 178 H177 V217 H143Z" fill="#F3D28B" opacity=".88"/>
      <path d="M151 178 V217 M169 178 V217 M143 197 H177" stroke="#70516C" strokeWidth="3"/>
      <path d="M151 285 V239 Q160 220 169 239 V285Z" fill="#17152E"/>
      <circle cx="257" cy="91" r="31" fill="#F7E8C4" opacity=".9"/>
      <circle cx="270" cy="78" r="30" fill="#67518D"/>
      <path d="M0 320 Q72 290 126 316 T251 317 T355 310" stroke="#D6B6E9" strokeWidth="2" fill="none" opacity=".5"/>
      <path d="M30 350 Q100 310 150 342 T260 344 T340 330" stroke="#EACB9D" strokeWidth="2" fill="none" opacity=".55"/>
    </g>
  ) : theme.title === 'Arte & memoria' ? (
    <g>
      <path d="M0 292 Q80 254 163 292 T320 280 V390 H0Z" fill="#542841" opacity=".78"/>
      <path d="M76 100 L244 100 L244 288 L76 288Z" fill="#EAD2B0" stroke="#8D4B4F" strokeWidth="10"/>
      <path d="M92 116 L228 116 L228 270 L92 270Z" fill="#29485B"/>
      <path d="M96 247 Q130 164 160 206 T224 152 V270 H96Z" fill="#D97860"/>
      <circle cx="148" cy="165" r="28" fill="#F4C86F"/>
      <path d="M110 252 Q150 217 184 244 T228 238 V270 H110Z" fill="#4E8C74"/>
      <path d="M57 290 L82 82 L95 82 L83 290 M238 290 L252 82 L265 82 L251 290" stroke="#F2D09A" strokeWidth="7" strokeLinecap="round"/>
      <path d="M44 300 H274" stroke="#F3D19A" strokeWidth="5" strokeLinecap="round"/>
    </g>
  ) : (
    <g>
      <path d="M0 292 Q80 245 154 288 T320 278 V390 H0Z" fill="#25234D" opacity=".78"/>
      <path d="M41 292 Q70 250 111 247 Q155 246 176 289" fill="none" stroke="#F1D49E" strokeWidth="5" strokeLinecap="round"/>
      <path d="M78 260 L98 210 L118 260 M188 283 L219 208 L252 283" fill="#9DC8BE" opacity=".8"/>
      <path d="M112 292 Q145 265 174 292" fill="none" stroke="#FBE8C3" strokeWidth="4"/>
      <path d="M128 291 L160 272 L191 291 L160 314Z" fill="#EED9B8" stroke="#7D5B77" strokeWidth="3"/>
      <path d="M160 273 V313" stroke="#A77D83" strokeWidth="2"/>
    </g>
  );
  return (
    <div className={`relative w-full h-full overflow-hidden bg-gradient-to-br ${theme.bg} text-white isolate`}>
      <div className="absolute inset-0 opacity-25" style={{ backgroundImage: 'radial-gradient(circle at 16% 12%, rgba(255,255,255,.9), transparent 25%), radial-gradient(circle at 88% 78%, rgba(255,255,255,.7), transparent 28%)' }} />
      <div className={`absolute -top-8 ${composition === 2 ? '-left-8' : '-right-8'} h-28 w-28 rounded-full blur-2xl opacity-30 ${theme.glow}`} />
      <div className="absolute inset-[7px] rounded-[14px] border border-white/35 pointer-events-none z-20" />
      <div className="absolute top-2.5 inset-x-3 z-10 flex items-center justify-between gap-1.5">
        <span className="text-[8px] uppercase tracking-[0.2em] font-extrabold text-white/85 truncate">✦ {theme.title} ✦</span>
        <span className="rounded-md border border-white/35 bg-black/20 backdrop-blur-sm px-1.5 py-0.5 text-[9px] font-bold tracking-wider">{story.level}</span>
      </div>
      <svg viewBox="0 0 320 390" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Illustrated cover for ${story.titleEs}`} className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id={`cover-shade-${story.id}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity=".08" />
            <stop offset="100%" stopColor="#110A24" stopOpacity=".3" />
          </linearGradient>
        </defs>
        <g opacity=".56" fill="#FFF4D8">
          <circle cx="42" cy="76" r="2.5" /><circle cx="274" cy="76" r="2" />
          <circle cx="83" cy="129" r="1.7" /><circle cx="228" cy="117" r="2.2" />
          <path d="M160 45 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z" />
          <path d="M38 169 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z" />
          <path d="M275 180 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z" />
        </g>
        {artScene}
        <rect x="0" y="0" width="320" height="390" fill={`url(#cover-shade-${story.id})`} />
      </svg>
      <div className={`absolute bottom-0 inset-x-0 z-10 p-2.5 sm:p-3 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col gap-0.5 ${titleAlign}`}>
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
  const [readingAnswers, setReadingAnswers] = useState<Record<number, number>>({});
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
    if (!readerOpen) return;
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
  }, [readerOpen]);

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
  const activeReadingQuestions = activeStory ? getReadingQuestionsForStory(activeStory) : [];

  const requestStoryCover = async (input: {
    titleEs: string;
    titleFa: string;
    summaryFa: string;
    excerpt: string;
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
        body: JSON.stringify(input),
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
      });
      await saveStoryCoverBlob(story.id, blob);
      setCoverUrls((previous) => {
        const oldUrl = previous[story.id];
        if (oldUrl) URL.revokeObjectURL(oldUrl);
        return { ...previous, [story.id]: URL.createObjectURL(blob) };
      });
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
                if (data && data.titleEs && Array.isArray(data.paragraphs)) {
                  const newStory: StoryItem = {
                    ...data,
                    level: (['A1', 'A2', 'B1', 'B2'].includes(data.level)
                      ? data.level
                      : 'A2') as CefrLevel,
                    readingMinutes: Math.max(1, Math.ceil(data.paragraphs.map((paragraph) => paragraph.es).join(' ').trim().split(/\s+/).filter(Boolean).length / 90)),
                    id: `custom-st-${Date.now()}`,
                    isCustom: true,
                  };
                  onAddStory(newStory);
                  stopStoryPlayback();
                  setSelectedStoryId(newStory.id);
                  setReaderOpen(true);
                }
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
                  {true && (
                    <button type="button" disabled={generatingCoverId === story.id}
                      onClick={() => void handleGenerateCoverForStory(story)}
                      title={uiLang === 'fa' ? 'ساخت یا تعویض کاور' : 'Generate or replace cover'}
                      className="min-h-[30px] inline-flex items-center gap-1 rounded-lg px-1.5 text-[10px] font-semibold text-purple-700 dark:text-amber-300 bg-purple-50 dark:bg-purple-950/40 disabled:opacity-50">
                      {generatingCoverId === story.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <ImagePlus className="h-3 w-3" />}
                    </button>
                  )}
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
                {activeReadingQuestions.length ? (
                  <section className="rounded-2xl border border-amber-300/80 dark:border-amber-700/70 bg-gradient-to-br from-amber-50 via-white to-purple-50 dark:from-amber-950/25 dark:via-[#1E1638] dark:to-purple-950/30 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center gap-2 text-purple-950 dark:text-amber-200">
                      <CircleHelp className="h-5 w-5" />
                      <h3 className="font-bold">{uiLang === 'fa' ? 'درک مطلب داستان' : uiLang === 'es' ? 'Comprensión lectora' : 'Reading comprehension'}</h3>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-purple-200/80">{uiLang === 'fa' ? 'بعد از خواندن داستان، به پرسش‌ها پاسخ بده و نتیجه‌ات را ببین.' : 'Answer the questions after reading the story.'}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setReadingAnswers({});
                        setReadingQuizSubmitted(false);
                        setReadingQuizOpen(true);
                        playSfx('pop');
                      }}
                      className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-700 to-fuchsia-700 hover:from-purple-800 hover:to-fuchsia-800 text-white px-5 py-2.5 text-sm font-bold shadow-sm"
                    >
                      <BookOpen className="h-4 w-4" />
                      {uiLang === 'fa' ? 'شروع آزمون درک مطلب' : uiLang === 'es' ? 'Hacer el cuestionario' : 'Start comprehension quiz'}
                    </button>
                  </section>
                ) : null}
              </div>
            </div>
          </article>
        </div>
      )}
      {readingQuizOpen && activeStory && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-[#FBF9FF] dark:bg-[#100B20]">
          <header className="shrink-0 border-b border-purple-200 dark:border-purple-800 bg-white/95 dark:bg-[#17112E]/95 px-4 py-4 sm:px-6">
            <div className="max-w-3xl mx-auto flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-purple-600 dark:text-amber-300">{activeStory.level} · {uiLang === 'fa' ? 'تمرین خواندن' : 'Reading practice'}</p>
                <h2 className="font-display-es text-lg sm:text-2xl font-bold text-purple-950 dark:text-white" dir="ltr">{activeStory.titleEs}</h2>
                <p className="text-sm text-purple-700 dark:text-purple-200">{uiLang === 'fa' ? 'آزمون درک مطلب' : 'Reading comprehension'}</p>
              </div>
              <button type="button" onClick={() => setReadingQuizOpen(false)} aria-label={uiLang === 'fa' ? 'بازگشت به داستان' : 'Back to story'} className="min-h-[42px] min-w-[42px] rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#21183B] inline-flex items-center justify-center text-purple-800 dark:text-purple-100">
                <X className="h-5 w-5" />
              </button>
            </div>
          </header>
          <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
            <div className="max-w-3xl mx-auto space-y-4 pb-10">
              {activeReadingQuestions.map((question, qIndex) => (
                <section key={qIndex} className="rounded-2xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#1B1431] p-4 sm:p-5 space-y-3 shadow-sm">
                  <div className="flex items-start gap-2">
                    <span className="h-7 w-7 shrink-0 rounded-lg bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-amber-200 flex items-center justify-center text-xs font-extrabold">{qIndex + 1}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-purple-950 dark:text-white">{question.questionFa}</p>
                      <p dir="ltr" lang="es" className="text-sm text-slate-600 dark:text-purple-200/85 mt-1">{question.questionEs}</p>
                    </div>
                  </div>
                  <div className="grid gap-2">
                    {question.options.map((option, optionIndex) => {
                      const selected = readingAnswers[qIndex] === optionIndex;
                      const correct = question.correctIndex === optionIndex;
                      const resultStyle = readingQuizSubmitted
                        ? correct ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200' : selected ? 'border-red-400 bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-200' : 'border-purple-100 dark:border-purple-900 text-slate-600 dark:text-purple-200'
                        : selected ? 'border-purple-600 bg-purple-50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-100 ring-1 ring-purple-300' : 'border-purple-100 dark:border-purple-900 text-slate-700 dark:text-purple-100 hover:border-purple-400';
                      return (
                        <button key={optionIndex} type="button" disabled={readingQuizSubmitted} onClick={() => setReadingAnswers((prev) => ({ ...prev, [qIndex]: optionIndex }))} className={`min-h-[44px] rounded-xl border px-3 py-2.5 text-start text-sm transition-colors flex items-center justify-between gap-2 ${resultStyle}`}>
                          <span dir="ltr">{option}</span>
                          {readingQuizSubmitted && correct ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : selected && !readingQuizSubmitted ? <span className="h-2.5 w-2.5 rounded-full bg-purple-600 shrink-0" /> : null}
                        </button>
                      );
                    })}
                  </div>
                  {readingQuizSubmitted && <p className="text-xs leading-relaxed text-slate-600 dark:text-purple-200/85 border-t border-purple-100 dark:border-purple-900 pt-2">{question.explanationFa}</p>}
                </section>
              ))}
              {readingQuizSubmitted && (
                <div className="rounded-2xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 p-4 text-center space-y-1">
                  <p className="text-xs font-semibold text-amber-800 dark:text-amber-200">{uiLang === 'fa' ? 'نتیجهٔ تو' : 'Your score'}</p>
                  <p className="text-2xl font-extrabold text-purple-950 dark:text-white tabular-nums">{activeReadingQuestions.filter((q, i) => readingAnswers[i] === q.correctIndex).length} / {activeReadingQuestions.length}</p>
                  <p className="text-xs text-slate-600 dark:text-purple-200/80">{uiLang === 'fa' ? 'پاسخ‌های درست با سبز مشخص شده‌اند. توضیح هر سؤال را بخوان.' : 'Review the correct answers and explanations above.'}</p>
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-2">
                {!readingQuizSubmitted ? (
                  <button type="button" disabled={Object.keys(readingAnswers).length !== activeReadingQuestions.length} onClick={() => { setReadingQuizSubmitted(true); playSfx('correct'); }} className="min-h-[46px] flex-1 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-40 text-white font-bold text-sm px-4 py-3">
                    {uiLang === 'fa' ? 'ثبت پاسخ‌ها و دیدن نتیجه' : 'Submit answers'}
                  </button>
                ) : (
                  <button type="button" onClick={() => { setReadingQuizOpen(false); setReaderOpen(false); }} className="min-h-[46px] flex-1 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-sm px-4 py-3">
                    {uiLang === 'fa' ? 'پایان و بازگشت به کتابخانه' : 'Finish and return to library'}
                  </button>
                )}
                <button type="button" onClick={() => setReadingQuizOpen(false)} className="min-h-[46px] rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#21183B] text-purple-800 dark:text-purple-100 font-semibold text-sm px-4 py-3">
                  {uiLang === 'fa' ? 'بازگشت به داستان' : 'Back to story'}
                </button>
              </div>
            </div>
          </main>
        </div>
      )}
    </div>
  );
};
