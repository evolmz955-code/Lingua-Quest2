import React, { useEffect, useMemo, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  Eye,
  Lightbulb,
  Loader2,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { CefrLevel, NewMistakeInput, UiLanguage, VocabItem } from '../types';
import { apiFetch } from '../utils/apiBase';
import { playSfx } from '../utils/soundEffects';
import { scoreGameRound } from '../utils/linguaLogic';
import {
  buildPictureGameDeck,
  buildVocabItemFromPictureWord,
  CURATED_PICTURE_WORDS,
  normalizeWordKey,
  type PictureSceneCategory,
  type PictureWordRawItem,
} from '../utils/pictureGameLogic';
import { ClickableSpanishText, type TapWordHandler } from './ClickableSpanishText';
import { SpeakButton } from './SpeakButton';

interface PictureGuessGameProps {
  uiLang: UiLanguage;
  vocab: VocabItem[];
  learnedVocabIds: string[];
  availableVocabCategories: string[];
  onEarnXp: (xp: number) => void;
  onLogMistake?: (item: NewMistakeInput) => void;
  onAddVocabItem?: (item: VocabItem) => void;
  onTapWord: TapWordHandler;
  onAudioError: (msg: string) => void;
}

const PICTURE_SEEN_STORAGE_KEY = 'lq_picture_seen_v1';
const PICTURE_AI_POOL_KEY = 'lq_picture_ai_pool_v1';
const ALL_LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2'];

function loadSeenPictureState(): { ids: string[]; words: string[] } {
  if (typeof window === 'undefined') return { ids: [], words: [] };
  try {
    const raw = window.localStorage.getItem(PICTURE_SEEN_STORAGE_KEY);
    if (!raw) return { ids: [], words: [] };
    const parsed = JSON.parse(raw);
    return {
      ids: Array.isArray(parsed?.ids) ? parsed.ids : [],
      words: Array.isArray(parsed?.words) ? parsed.words : [],
    };
  } catch {
    return { ids: [], words: [] };
  }
}

function saveSeenPictureState(state: { ids: string[]; words: string[] }): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      PICTURE_SEEN_STORAGE_KEY,
      JSON.stringify({
        ids: state.ids.slice(-240),
        words: state.words.slice(-240),
      })
    );
  } catch {
    // ignore storage errors
  }
}

function loadAiPicturePool(): PictureWordRawItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PICTURE_AI_POOL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAiPicturePool(items: PictureWordRawItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PICTURE_AI_POOL_KEY, JSON.stringify(items.slice(-60)));
  } catch {
    // ignore storage errors
  }
}

import { renderA1A2PictureScene } from './PictureScenesA1A2';
import { renderB1B2PictureScene } from './PictureScenesB1B2';
import {
  getCachedPictureImage,
  normalizePictureWordKey,
  setCachedPictureImage,
} from '../utils/pictureImageCache';

import picParaguasFantasy from '../assets/images/pic_paraguas_fantasy_1797921219767.jpg';
import picBicicletaFantasy from '../assets/images/pic_bicicleta_fantasy_1797921219991.jpg';
import picFaroFantasy from '../assets/images/pic_faro_fantasy_1797921220940.jpg';
import picVolcanFantasy from '../assets/images/pic_volcan_fantasy_1797921222166.jpg';
import picLlaveSolo from '../assets/images/pic_llave_solo_1797921874213.jpg';
import picRelojSolo from '../assets/images/pic_reloj_solo_1797921875012.jpg';
import picEspejoSolo from '../assets/images/pic_espejo_solo_1797921876693.jpg';
import picBrujulaSolo from '../assets/images/pic_brujula_solo_1797921876797.jpg';
import picTelescopioSolo from '../assets/images/pic_telescopio_solo_1797921878503.jpg';
import picManzanaSolo from '../assets/images/pic_manzana_solo_1797921876951.jpg';

interface BundledArtMeta {
  src: string;
  objectClass?: string;
}

const BUNDLED_FANTASY_IMAGES: Record<string, BundledArtMeta> = {
  paraguas: { src: picParaguasFantasy, objectClass: 'object-cover object-center' },
  bicicleta: { src: picBicicletaFantasy, objectClass: 'object-cover object-center' },
  faro: { src: picFaroFantasy, objectClass: 'object-cover object-center' },
  volcan: { src: picVolcanFantasy, objectClass: 'object-cover object-center' },
  llave: { src: picLlaveSolo, objectClass: 'object-cover object-center' },
  reloj: { src: picRelojSolo, objectClass: 'object-cover object-center' },
  espejo: { src: picEspejoSolo, objectClass: 'object-cover object-center' },
  brujula: { src: picBrujulaSolo, objectClass: 'object-cover object-center' },
  telescopio: { src: picTelescopioSolo, objectClass: 'object-cover object-center' },
  manzana: { src: picManzanaSolo, objectClass: 'object-cover object-center' },
};

const inFlightImageRequests = new Map<string, Promise<PictureFetchResult>>();
let imageQuotaCooldownUntil = 0;

interface PictureFetchResult {
  url: string | null;
  quotaExceeded?: boolean;
  errorFa?: string;
}

function getBundledArtForWord(word: PictureWordRawItem): BundledArtMeta | null {
  if (word.sceneKey && BUNDLED_FANTASY_IMAGES[word.sceneKey]) {
    return BUNDLED_FANTASY_IMAGES[word.sceneKey];
  }
  const stripped = normalizePictureWordKey(word.es).replace(/^v2_fantasy_/, '');
  return BUNDLED_FANTASY_IMAGES[stripped] || null;
}

async function fetchAndCachePictureImage(
  word: PictureWordRawItem,
  forceRefresh = false
): Promise<PictureFetchResult> {
  const bundled = getBundledArtForWord(word);
  if (bundled && !forceRefresh) return { url: bundled.src };

  const cacheKey = normalizePictureWordKey(word.es);
  if (!forceRefresh) {
    const cached = await getCachedPictureImage(word.es);
    if (cached) return { url: cached };
  }

  if (!forceRefresh && Date.now() < imageQuotaCooldownUntil) {
    return {
      url: null,
      quotaExceeded: true,
      errorFa: 'سهمیه تولید تصویر هوش مصنوعی موقتاً تکمیل است.',
    };
  }

  const existing = !forceRefresh ? inFlightImageRequests.get(cacheKey) : undefined;
  if (existing) return existing;

  const reqPromise = (async (): Promise<PictureFetchResult> => {
    try {
      const res = await apiFetch('/api/games/picture-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          wordEs: word.es,
          wordFa: word.fa,
          visualHintFa: word.visualHintFa,
          sceneCategory: word.sceneCategory,
          level: word.level,
          forceRefresh,
        }),
      });
      if (res.status === 429) {
        imageQuotaCooldownUntil = Date.now() + 10 * 60_000;
        const payload = (await res.json().catch(() => null)) as { error?: string } | null;
        return {
          url: null,
          quotaExceeded: true,
          errorFa:
            payload?.error ||
            'تولید تصویر جدید هوش مصنوعی نیازمند سهمیه یا پلن فعال API است.',
        };
      }
      if (!res.ok) {
        return { url: null, errorFa: 'ساخت تصویر جدید انجام نشد.' };
      }
      const data = (await res.json()) as { imageBase64?: string; mimeType?: string };
      if (!data?.imageBase64) return { url: null, errorFa: 'تصویری دریافت نشد.' };
      const dataUrl = `data:${data.mimeType || 'image/jpeg'};base64,${data.imageBase64}`;
      await setCachedPictureImage(word.es, dataUrl);
      return { url: dataUrl };
    } catch {
      return { url: null, errorFa: 'ارتباط با سرویس تصویر برقرار نشد.' };
    } finally {
      inFlightImageRequests.delete(cacheKey);
    }
  })();

  inFlightImageRequests.set(cacheKey, reqPromise);
  return reqPromise;
}

const SCENE_BACKDROP_THEMES: Record<
  PictureSceneCategory,
  { sky: string; ground: string; accent: string }
> = {
  object: { sky: '#1e1b4b', ground: '#312e81', accent: '#f59e0b' },
  nature: { sky: '#0f172a', ground: '#14532d', accent: '#34d399' },
  food: { sky: '#2a1610', ground: '#78350f', accent: '#fbbf24' },
  travel: { sky: '#0c192c', ground: '#1e3a5f', accent: '#38bdf8' },
  animal: { sky: '#0e241b', ground: '#14532d', accent: '#fbbf24' },
  city: { sky: '#17153b', ground: '#2e236c', accent: '#f59e0b' },
  science: { sky: '#0f172a', ground: '#1e293b', accent: '#38bdf8' },
  music: { sky: '#2e1065', ground: '#4c1d95', accent: '#f59e0b' },
};

const PictureIllustration: React.FC<{ word: PictureWordRawItem; uiLang: UiLanguage }> = ({
  word,
  uiLang,
}) => {
  const bundled = getBundledArtForWord(word);
  const [imageUrl, setImageUrl] = useState<string | null>(bundled?.src || null);
  const [loading, setLoading] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadImageOnDemand = async (forceRefresh = true) => {
    const quickBundled = !forceRefresh ? getBundledArtForWord(word) : null;
    if (quickBundled) {
      setImageUrl(quickBundled.src);
      setLoading(false);
      setStatusMessage(null);
      return;
    }
    if (loading) return;
    setLoading(true);
    setStatusMessage(null);
    const result = await fetchAndCachePictureImage(word, forceRefresh);
    if (result.url) {
      setImageUrl(result.url);
      setStatusMessage(null);
    } else {
      setStatusMessage(
        result.errorFa ||
          (uiLang === 'fa'
            ? 'سهمیه تولید تصویر هوش مصنوعی موقتاً تکمیل است.'
            : 'AI image quota is currently unavailable.')
      );
    }
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    const quickBundled = getBundledArtForWord(word);
    if (quickBundled) {
      setImageUrl(quickBundled.src);
      setLoading(false);
      setStatusMessage(null);
      return;
    }
    setImageUrl(null);
    setLoading(false);
    setStatusMessage(null);
    // Check IndexedDB cache only; never auto-call /api/games/picture-image on mount to avoid 429 quota errors on free-tier keys.
    void getCachedPictureImage(word.es).then((cachedUrl) => {
      if (!active || !cachedUrl) return;
      setImageUrl(cachedUrl);
    });
    return () => {
      active = false;
    };
  }, [word.id, word.es]);

  const fallbackSvg =
    renderA1A2PictureScene(word.sceneKey) || renderB1B2PictureScene(word.sceneKey);
  const theme = SCENE_BACKDROP_THEMES[word.sceneCategory] || SCENE_BACKDROP_THEMES.object;
  const imgClass = bundled?.objectClass || 'object-cover object-center';

  return (
    <div
      className="relative w-full max-w-[560px] mx-auto aspect-[16/9] overflow-hidden rounded-3xl shadow-lg border border-purple-200/90 dark:border-amber-500/30"
      style={{
        background: `linear-gradient(135deg, ${theme.sky}, ${theme.ground})`,
      }}
    >
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={uiLang === 'fa' ? 'تصویر راهنمای حدس کلمه' : 'Vocabulary guessing illustration'}
          referrerPolicy="no-referrer"
          className={`w-full h-full ${imgClass} transition-opacity duration-500 opacity-100`}
        />
      ) : loading ? (
        <div className="relative w-full h-full flex flex-col items-center justify-center gap-3 overflow-hidden">
          {fallbackSvg && (
            <div className="absolute inset-0 opacity-25 blur-sm scale-105 pointer-events-none">
              {fallbackSvg}
            </div>
          )}
          <div className="relative z-10 flex flex-col items-center gap-2.5 px-4 text-center">
            <div className="h-11 w-11 rounded-2xl bg-black/40 backdrop-blur-md border border-amber-300/40 flex items-center justify-center shadow-lg">
              <Loader2 className="h-5 w-5 animate-spin text-amber-300" />
            </div>
            <p className="text-xs font-bold text-amber-100/95 drop-shadow">
              {uiLang === 'fa'
                ? 'در حال نقاشی تصویر فانتزی-واقع‌گرایانه...'
                : 'Painting semi-realistic fantasy scene...'}
            </p>
          </div>
        </div>
      ) : fallbackSvg ? (
        <div className="relative w-full h-full">
          <div className="w-full h-full">{fallbackSvg}</div>
          <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => void loadImageOnDemand(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-black/60 hover:bg-black/75 backdrop-blur-md px-3 py-1.5 text-[11px] font-bold text-amber-200 border border-amber-300/40 transition-colors"
            >
              <Sparkles className="h-3 w-3" />
              <span>{uiLang === 'fa' ? 'تولید تصویر AI' : 'Generate AI Art'}</span>
            </button>
            {statusMessage && (
              <span className="rounded-lg bg-black/70 backdrop-blur-md px-2.5 py-1 text-[10px] font-semibold text-amber-100 border border-white/20">
                {statusMessage}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="relative w-full h-full flex flex-col items-center justify-center gap-3 px-4 text-center">
          <div className="h-24 w-24 rounded-3xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-6xl select-none shadow-xl">
            {word.emoji || '✨'}
          </div>
          <button
            type="button"
            onClick={() => void loadImageOnDemand(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-black/55 hover:bg-black/75 px-3 py-1.5 text-[11px] font-bold text-amber-200 border border-amber-300/40 transition-colors"
          >
            <Sparkles className="h-3 w-3" />
            <span>{uiLang === 'fa' ? 'تولید تصویر AI' : 'Generate AI Art'}</span>
          </button>
          {statusMessage && (
            <p className="max-w-xs text-[11px] font-semibold text-amber-100/95 bg-black/45 rounded-lg px-2.5 py-1 border border-white/15">
              {statusMessage}
            </p>
          )}
        </div>
      )}

      <span className="pointer-events-none absolute top-3 right-3 z-10 rounded-lg bg-black/50 backdrop-blur-sm px-2.5 py-0.5 text-[11px] font-extrabold text-white border border-white/25 shadow-sm">
        {word.level}
      </span>
    </div>
  );
};

export const PictureGuessGame: React.FC<PictureGuessGameProps> = ({
  uiLang,
  vocab,
  learnedVocabIds,
  availableVocabCategories,
  onEarnXp,
  onLogMistake,
  onAddVocabItem,
  onTapWord,
  onAudioError,
}) => {
  const [selectedLevels, setSelectedLevels] = useState<CefrLevel[]>([...ALL_LEVELS]);
  const [roundSeed, setRoundSeed] = useState<number>(() => Math.floor(Math.random() * 89000) + 100);
  const [seenState, setSeenState] = useState<{ ids: string[]; words: string[] }>(() =>
    loadSeenPictureState()
  );
  const [aiWordsPool, setAiWordsPool] = useState<PictureWordRawItem[]>(() => loadAiPicturePool());
  const [aiLoading, setAiLoading] = useState(false);

  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showVisualHint, setShowVisualHint] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [finished, setFinished] = useState(false);
  const [savedWordKeys, setSavedWordKeys] = useState<string[]>([]);

  const deck = useMemo(() => {
    const seenIdSet = new Set(seenState.ids);
    const seenWordSet = new Set(seenState.words.map(normalizeWordKey));
    const nonBundledIds = [...aiWordsPool, ...CURATED_PICTURE_WORDS]
      .filter((item) => !getBundledArtForWord(item))
      .map((item) => item.id);
    const hasUnseenBundled = CURATED_PICTURE_WORDS.some(
      (item) =>
        Boolean(getBundledArtForWord(item)) &&
        selectedLevels.includes(item.level) &&
        !seenIdSet.has(item.id) &&
        !seenWordSet.has(normalizeWordKey(item.es))
    );

    const fullDeck = buildPictureGameDeck({
      extraCards: aiWordsPool,
      vocab,
      learnedVocabIds,
      levels: selectedLevels,
      limit: 20,
      seed: roundSeed,
      excludeIds: seenState.ids,
      excludeWords: seenState.words,
    });

    if (!hasUnseenBundled) return fullDeck.slice(0, 8);

    const bundledPriorityDeck = buildPictureGameDeck({
      extraCards: aiWordsPool,
      vocab,
      learnedVocabIds,
      levels: selectedLevels,
      limit: 8,
      seed: roundSeed + 101,
      excludeIds: [...seenState.ids, ...nonBundledIds],
      excludeWords: seenState.words,
    });
    const unseenBundledOnly = bundledPriorityDeck.filter(
      (q) =>
        Boolean(getBundledArtForWord(q.word)) &&
        !seenIdSet.has(q.id) &&
        !seenWordSet.has(normalizeWordKey(q.word.es))
    );
    const usedIds = new Set(unseenBundledOnly.map((q) => q.id));
    return [...unseenBundledOnly, ...fullDeck.filter((q) => !usedIds.has(q.id))].slice(0, 8);
  }, [aiWordsPool, vocab, learnedVocabIds, selectedLevels, roundSeed, seenState]);

  // Count how many unseen curated+AI words remain so we can offer or auto-fetch more AI new words
  const remainingUnseenCount = useMemo(() => {
    const seenIdSet = new Set(seenState.ids);
    const seenWordSet = new Set(seenState.words.map(normalizeWordKey));
    const combined = [...aiWordsPool, ...CURATED_PICTURE_WORDS];
    return combined.filter(
      (item) => !seenIdSet.has(item.id) && !seenWordSet.has(normalizeWordKey(item.es))
    ).length;
  }, [aiWordsPool, seenState]);

  const currentQ = deck[index];

  const isAlreadyInVocab = useMemo(() => {
    if (!currentQ) return false;
    const key = normalizeWordKey(currentQ.word.es);
    return (
      savedWordKeys.includes(key) ||
      vocab.some((v) => normalizeWordKey(v.es) === key)
    );
  }, [currentQ, savedWordKeys, vocab]);

  const recordCurrentDeckAsSeen = () => {
    if (deck.length === 0) return;
    const nextIds = Array.from(new Set([...seenState.ids, ...deck.map((q) => q.id)]));
    const nextWords = Array.from(
      new Set([...seenState.words, ...deck.map((q) => normalizeWordKey(q.word.es))])
    );
    const updated = { ids: nextIds, words: nextWords };
    setSeenState(updated);
    saveSeenPictureState(updated);
  };

  const handleFetchAiWords = async (startNewRound = false) => {
    if (aiLoading) return;
    setAiLoading(true);
    try {
      const excludeWords = Array.from(
        new Set([
          ...CURATED_PICTURE_WORDS.map((w) => w.es),
          ...aiWordsPool.map((w) => w.es),
          ...vocab.slice(0, 40).map((v) => v.es),
          ...seenState.words,
        ])
      );
      const res = await apiFetch('/api/games/picture-word', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          levels: selectedLevels,
          count: 8,
          excludeWords: excludeWords.slice(-60),
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { words?: PictureWordRawItem[] };
        if (Array.isArray(data.words) && data.words.length > 0) {
          const existingKeys = new Set(aiWordsPool.map((w) => normalizeWordKey(w.es)));
          const fresh = data.words.filter(
            (w) => w?.es && !existingKeys.has(normalizeWordKey(w.es))
          );
          if (fresh.length > 0) {
            const nextPool = [...fresh, ...aiWordsPool].slice(0, 60);
            setAiWordsPool(nextPool);
            saveAiPicturePool(nextPool);
          }
        }
      }
    } catch {
      // Offline resilient: curated bank continues smoothly
    } finally {
      setAiLoading(false);
      if (startNewRound) {
        setIndex(0);
        setSelectedOption(null);
        setShowVisualHint(false);
        setCorrectCount(0);
        setStreak(0);
        setBestStreak(0);
        setFinished(false);
        setRoundSeed((s) => s + Math.floor(Math.random() * 999) + 17);
      }
    }
  };

  // Proactively replenish unseen new words via AI if pool runs low
  useEffect(() => {
    if (remainingUnseenCount <= 8 && !aiLoading) {
      void handleFetchAiWords(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingUnseenCount]);

  const toggleLevel = (lvl: CefrLevel) => {
    playSfx('pop');
    setSelectedLevels((prev) => {
      if (prev.includes(lvl)) {
        if (prev.length === 1) return prev;
        return prev.filter((l) => l !== lvl);
      }
      return ALL_LEVELS.filter((item) => item === lvl || prev.includes(item));
    });
    setIndex(0);
    setSelectedOption(null);
    setShowVisualHint(false);
    setFinished(false);
  };

  const handleSelectOption = (optIdx: number) => {
    if (!currentQ || selectedOption !== null) return;
    setSelectedOption(optIdx);
    const isRight = optIdx === currentQ.correctIndex;
    if (isRight) {
      playSfx('correct');
      const nextStreak = streak + 1;
      setCorrectCount((c) => c + 1);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
    } else {
      playSfx('wrong');
      setStreak(0);
      if (onLogMistake) {
        onLogMistake({
          wrongText: currentQ.options[optIdx] || '',
          correctedText: currentQ.word.es,
          category: 'vocab',
          sourceLabel: 'حدس کلمه با تصویر',
          promptContext: `${currentQ.word.fa} (${currentQ.word.visualHintFa})`,
          explanationFa: `تصویر نشان‌دهنده «${currentQ.word.es}» یعنی «${currentQ.word.fa}» بود.`,
          level: currentQ.word.level,
        });
      }
    }
  };

  const handleSaveToVocab = () => {
    if (!currentQ || !onAddVocabItem || isAlreadyInVocab) return;
    playSfx('save');
    const item = buildVocabItemFromPictureWord(currentQ.word, availableVocabCategories);
    onAddVocabItem(item);
    setSavedWordKeys((prev) => [...prev, normalizeWordKey(currentQ.word.es)]);
  };

  const handleNext = () => {
    if (index + 1 >= deck.length) {
      const summary = scoreGameRound(correctCount, deck.length, bestStreak);
      onEarnXp(summary.xpEarned + 20);
      recordCurrentDeckAsSeen();
      playSfx('fanfare');
      setFinished(true);
    } else {
      playSfx('pop');
      setIndex((i) => i + 1);
      setSelectedOption(null);
      setShowVisualHint(false);
    }
  };

  const handlePlayFreshRound = () => {
    playSfx('pop');
    if (!finished) {
      recordCurrentDeckAsSeen();
    }
    setIndex(0);
    setSelectedOption(null);
    setShowVisualHint(false);
    setCorrectCount(0);
    setStreak(0);
    setBestStreak(0);
    setFinished(false);
    setRoundSeed((s) => s + Math.floor(Math.random() * 5000) + 37);
  };

  if (!currentQ && !finished) {
    return null;
  }

  const summary = scoreGameRound(correctCount, deck.length, bestStreak);

  return (
    <div className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-6 space-y-5 shadow-xs">
      {/* Level Filter & Fresh New Words Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-purple-200/70 dark:border-purple-800/60">
        <div className="flex flex-wrap items-center gap-1.5">
          {ALL_LEVELS.map((lvl) => {
            const active = selectedLevels.includes(lvl);
            return (
              <button
                key={lvl}
                type="button"
                aria-pressed={active}
                onClick={() => toggleLevel(lvl)}
                className={`min-h-[36px] px-3 rounded-xl text-xs font-extrabold border transition-colors ${
                  active
                    ? 'bg-purple-700 text-white border-purple-700'
                    : 'bg-purple-50/70 dark:bg-[#1E1638] border-purple-200 dark:border-purple-800 text-purple-900 dark:text-purple-200'
                }`}
              >
                {lvl}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          disabled={aiLoading}
          onClick={() => void handleFetchAiWords(true)}
          className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-amber-300 dark:border-amber-600/60 bg-amber-50 dark:bg-amber-950/40 px-3 text-xs font-bold text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50 disabled:opacity-60"
        >
          {aiLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
          <span>{uiLang === 'fa' ? 'کلمات جدیدتر (AI)' : 'More New Words (AI)'}</span>
        </button>
      </div>

      {finished ? (
        <div className="py-4 text-center space-y-4">
          <Trophy className="h-11 w-11 text-amber-500 mx-auto" />
          <h3 className="text-lg sm:text-xl font-bold text-purple-950 dark:text-white">
            {uiLang === 'fa' ? summary.badgeFa : 'Picture Round Complete!'}
          </h3>
          <div className="flex items-center justify-center gap-5 text-xs sm:text-sm font-semibold tabular-nums">
            <span>
              {correctCount} / {deck.length} ({summary.accuracy}%)
            </span>
            <span dir="ltr" className="text-purple-700 dark:text-amber-300">
              +{summary.xpEarned + 20} XP
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-purple-300/80 max-w-md mx-auto leading-relaxed">
            {uiLang === 'fa'
              ? 'کلمات این دور در سابقه ثبت شدند تا در دورهای بعدی واژگان جدید و غیرتکراری یاد بگیرید.'
              : 'Completed words are tracked so future rounds introduce brand-new vocabulary.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handlePlayFreshRound}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-5 py-2 text-xs sm:text-sm font-bold"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{uiLang === 'fa' ? 'دور جدید با کلمات تازه' : 'Next Fresh Round'}</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-4 text-xs font-medium text-slate-500 dark:text-purple-300/80 tabular-nums">
            <span>
              {index + 1} / {deck.length}
            </span>
            <span>
              {correctCount} · Streak: {streak}
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-purple-100 dark:bg-[#221942] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-600 to-amber-500 transition-all"
              style={{ width: `${Math.round(((index + 1) / deck.length) * 100)}%` }}
            />
          </div>

          {/* Visual Illustration Card */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-xs sm:text-sm font-bold text-purple-900 dark:text-amber-300 flex items-center gap-1.5">
                <Eye className="h-4 w-4 shrink-0" />
                <span>
                  {uiLang === 'fa'
                    ? 'با توجه به تصویر، واژه اسپانیایی درست را حدس بزنید:'
                    : 'Guess the Spanish word shown in the picture:'}
                </span>
              </p>

              <button
                type="button"
                onClick={() => {
                  playSfx('pop');
                  setShowVisualHint((v) => !v);
                }}
                className="min-h-[34px] inline-flex items-center gap-1 rounded-xl border border-purple-200 dark:border-purple-800 px-2.5 text-[11px] font-semibold text-purple-800 dark:text-purple-200 hover:bg-purple-50 dark:hover:bg-purple-900/40"
              >
                <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                <span>{showVisualHint ? 'بستن سرنخ' : 'سرنخ تصویری'}</span>
              </button>
            </div>

            <PictureIllustration word={currentQ.word} uiLang={uiLang} />

            {showVisualHint && (
              <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/35 border border-amber-300/80 dark:border-amber-700/60 px-3.5 py-2 text-xs text-amber-900 dark:text-amber-200">
                {currentQ.word.visualHintFa}
              </div>
            )}
          </div>

          {/* 4 Word Choices */}
          <div dir="ltr" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {currentQ.options.map((opt, optIdx) => {
              const answered = selectedOption !== null;
              const isSelected = selectedOption === optIdx;
              const isCorrect = optIdx === currentQ.correctIndex;
              return (
                <button
                  key={`${currentQ.id}-${opt}`}
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelectOption(optIdx)}
                  className={`min-h-[50px] rounded-2xl border px-4 py-2.5 font-es text-sm sm:text-base font-bold flex items-center justify-between gap-3 transition-colors text-left ${
                    !answered
                      ? 'border-purple-200 dark:border-purple-800 bg-white dark:bg-[#1C1436] hover:border-purple-600 text-purple-950 dark:text-purple-50'
                      : isCorrect
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/45 text-emerald-900 dark:text-emerald-200'
                        : isSelected
                          ? 'border-red-500 bg-red-50 dark:bg-red-950/45 text-red-900 dark:text-red-200'
                          : 'border-purple-200/60 dark:border-purple-900 opacity-55 text-slate-500'
                  }`}
                >
                  <span>{opt}</span>
                  {answered && isCorrect && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-300 shrink-0" />
                  )}
                  {answered && isSelected && !isCorrect && (
                    <XCircle className="h-4 w-4 text-red-600 dark:text-red-300 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* New Word Learning Card (revealed after answering!) */}
          {selectedOption !== null && (
            <div className="rounded-2xl border border-purple-300/80 dark:border-amber-500/40 bg-gradient-to-br from-purple-50/90 via-white to-amber-50/80 dark:from-[#1E1638] dark:to-[#24163D] p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span dir="ltr" className="font-es text-lg font-extrabold text-purple-950 dark:text-white">
                      {currentQ.word.es}
                    </span>
                    <span className="text-xs font-bold text-amber-700 dark:text-amber-300">
                      ({currentQ.word.pronunciation})
                    </span>
                    <span className="text-[11px] font-bold text-purple-700 dark:text-purple-200">
                      · {currentQ.word.level}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-800 dark:text-purple-100">
                    {uiLang === 'fa' ? 'معنی: ' : 'Meaning: '}
                    {currentQ.word.fa}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <SpeakButton text={currentQ.word.es} label={uiLang === 'fa' ? 'تلفظ' : 'Speak'} compact onError={onAudioError} />
                  {onAddVocabItem && (
                    <button
                      type="button"
                      disabled={isAlreadyInVocab}
                      onClick={handleSaveToVocab}
                      className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-colors ${
                        isAlreadyInVocab
                          ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                          : 'bg-purple-700 hover:bg-purple-800 text-white'
                      }`}
                    >
                      {isAlreadyInVocab ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5" />
                          <span>{uiLang === 'fa' ? 'در واژگان ذخیره شد' : 'Saved'}</span>
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="h-3.5 w-3.5" />
                          <span>{uiLang === 'fa' ? 'افزودن به واژگان' : 'Save Word'}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-white/80 dark:bg-[#140E28]/80 border border-purple-200/70 dark:border-purple-800/60 p-3 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p dir="ltr" className="font-es text-xs sm:text-sm font-semibold text-purple-950 dark:text-white">
                    <ClickableSpanishText
                      text={currentQ.word.exampleEs}
                      onTapWord={onTapWord}
                      sourceLabel="حدس کلمه با تصویر"
                    />
                  </p>
                  <SpeakButton text={currentQ.word.exampleEs} compact onError={onAudioError} />
                </div>
                <p className="text-xs text-slate-600 dark:text-purple-200/85">
                  {currentQ.word.exampleFa}
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="min-h-[42px] rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-5 py-2 text-xs sm:text-sm font-bold"
                >
                  {index + 1 >= deck.length
                    ? uiLang === 'fa'
                      ? 'مشاهده نتیجه'
                      : 'See Results'
                    : uiLang === 'fa'
                      ? 'کلمه بعدی'
                      : 'Next Word'}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
