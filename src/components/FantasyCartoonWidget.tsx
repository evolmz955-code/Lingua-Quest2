import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Flame, RotateCw, Sparkles } from 'lucide-react';
import type { CefrLevel, GrammarLesson, UiLanguage, VocabItem } from '../types';
import {
  buildCustomWidgetPalette,
  buildWidgetCards,
  getWidgetThemeMeta,
  type WidgetDeckSource,
  type WidgetThemeId,
} from '../utils/flashcardWidget';
import { getLocalDateKey } from '../utils/linguaLogic';
import { playSfx } from '../utils/soundEffects';
import { SpeakButton } from './SpeakButton';
import owlMascotImg from '../assets/images/character_celestial_owl_1797662853277.jpg';

interface FantasyCartoonWidgetProps {
  uiLang: UiLanguage;
  userLevel: CefrLevel;
  vocab: VocabItem[];
  grammar: GrammarLesson[];
  learnedVocabIds: string[];
  completedLessons: string[];
  widgetTheme: WidgetThemeId;
  widgetSource: WidgetDeckSource;
  customColorHex?: string | null;
  onAudioError: (msg: string) => void;
}

const PRESET_SWATCH_FALLBACK: Record<WidgetThemeId, string> = {
  royal: '#7C3AED',
  emerald: '#10B981',
  crimson: '#E11D48',
  sapphire: '#0284C7',
  amber: '#D97706',
  orchid: '#C026D3',
  aurora: '#0D9488',
};

const MOTIVATIONAL_LINES_FA = [
  'هر روز یک واژه جدید، یک قدم نزدیک‌تر به مکالمه روان!',
  'تمرین کوتاه اما پیوسته، راز تسلط بر اسپانیایی است.',
  'با هر مرور، مسیر یادگیری تو درخشان‌تر می‌شود!',
  'تو می‌تونی! همین امروز با انرژی ادامه بده.',
  'سه دقیقه تمرین امروز؟ فردا خودت از پیشرفتت شگفت‌زده می‌شی!',
];

const MOTIVATIONAL_LINES_EN = [
  'One new word a day brings fluent Spanish closer!',
  'Short, consistent reviews beat long cramming sessions.',
  'Every flip sharpens your recall — keep going!',
  'You are building real momentum today.',
];

const MOTIVATIONAL_LINES_ES = [
  '¡Cada día una palabra más cerca de hablar con soltura!',
  'La constancia diaria es la clave para dominar el español.',
  '¡Sigue así! Cada repaso cuenta.',
];

export const FantasyCartoonWidget: React.FC<FantasyCartoonWidgetProps> = ({
  uiLang,
  userLevel,
  vocab,
  grammar,
  learnedVocabIds,
  completedLessons,
  widgetTheme,
  widgetSource,
  customColorHex,
  onAudioError,
}) => {
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const isFa = uiLang === 'fa';
  const isEs = uiLang === 'es';
  const dir = isFa ? 'rtl' : 'ltr';
  const todayKey = getLocalDateKey();
  const themeMeta = useMemo(() => getWidgetThemeMeta(widgetTheme), [widgetTheme]);

  const activeHex = useMemo(
    () =>
      customColorHex && /^#[0-9a-fA-F]{6}$/.test(customColorHex)
        ? customColorHex
        : PRESET_SWATCH_FALLBACK[widgetTheme] || '#7C3AED',
    [customColorHex, widgetTheme]
  );
  const palette = useMemo(() => buildCustomWidgetPalette(activeHex), [activeHex]);

  const cards = useMemo(
    () =>
      buildWidgetCards({
        vocab,
        grammar,
        userLevel,
        source: widgetSource,
        learnedVocabIds,
        completedLessons,
        dateKey: todayKey,
      }),
    [vocab, grammar, userLevel, widgetSource, learnedVocabIds, completedLessons, todayKey]
  );

  const safeIndex = cards.length > 0 ? cardIndex % cards.length : 0;
  const activeCard = cards[safeIndex];
  const progressPct = cards.length > 0 ? Math.round(((safeIndex + 1) / cards.length) * 100) : 0;

  const motivationalLine = useMemo(() => {
    const list = isFa ? MOTIVATIONAL_LINES_FA : isEs ? MOTIVATIONAL_LINES_ES : MOTIVATIONAL_LINES_EN;
    return list[safeIndex % list.length];
  }, [isFa, isEs, safeIndex]);

  const triggerFlip = () => {
    if (!activeCard) return;
    playSfx('pop');
    setFlipped((prev) => !prev);
  };

  const stepCard = (delta: number) => {
    if (cards.length <= 1) return;
    playSfx('pop');
    setFlipped(false);
    setCardIndex((prev) => (prev + delta + cards.length) % cards.length);
  };

  return (
    <div
      dir={dir}
      aria-label={isFa ? 'پیش‌نمایش ویجت مدرن روزانه' : 'Modern Daily Study Widget Preview'}
      style={{
        backgroundImage: `linear-gradient(145deg, ${palette.cardTintTop} 0%, #FFFFFF 55%, ${palette.cardTintBottom} 100%)`,
        borderColor: `${palette.baseHex}33`,
        boxShadow: `0 18px 40px -20px ${palette.baseHex}44, 0 2px 8px -2px rgba(15, 23, 42, 0.06)`,
      }}
      className="relative overflow-hidden rounded-3xl border p-4 sm:p-5 text-slate-900 select-none transition-all duration-300"
    >
      {/* Subtle Modern Ambient Accent Halo */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: `${palette.baseHex}1C` }}
        className="pointer-events-none absolute -top-16 -right-14 h-44 w-44 rounded-full blur-3xl"
      />
      <div
        aria-hidden="true"
        style={{ backgroundColor: `${palette.skyMid}16` }}
        className="pointer-events-none absolute -bottom-16 -left-12 h-40 w-40 rounded-full blur-3xl"
      />

      {/* Sleek Encouraging Header */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            style={{
              backgroundImage: `linear-gradient(135deg, ${palette.baseHex}, ${palette.skyTop})`,
              boxShadow: `0 6px 14px -6px ${palette.baseHex}88`,
            }}
            className="h-10 w-10 rounded-2xl p-1 shrink-0 flex items-center justify-center"
          >
            <img
              src={owlMascotImg}
              alt={isFa ? 'همراه یادگیری' : 'Study companion'}
              referrerPolicy="no-referrer"
              className="h-full w-full rounded-xl object-cover bg-white/95"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                style={{ color: palette.baseHex }}
                className="text-xs font-extrabold tracking-tight truncate"
              >
                {activeCard?.tag || (isFa ? `مرور امروز · ${userLevel}` : `Daily Review · ${userLevel}`)}
              </span>
              <Flame style={{ color: palette.baseHex }} className="h-3.5 w-3.5 shrink-0" />
            </div>
            <p className="text-[11px] font-medium text-slate-600 truncate">
              {motivationalLine}
            </p>
          </div>
        </div>

        <span
          dir="ltr"
          style={{ color: palette.baseHex }}
          className="text-xs font-black tabular-nums shrink-0"
        >
          {cards.length > 0 ? `${safeIndex + 1} / ${cards.length}` : '0 / 0'}
        </span>
      </div>

      {/* Minimal Sleek Progress Track */}
      <div className="relative z-10 mt-3 flex items-center gap-2.5">
        <div className="h-1.5 flex-1 rounded-full bg-slate-200/80 overflow-hidden">
          <div
            style={{
              width: `${progressPct}%`,
              backgroundImage: `linear-gradient(90deg, ${palette.baseHex}, ${palette.skyTop})`,
            }}
            className="h-full rounded-full transition-all duration-300 ease-out"
          />
        </div>
        <span className="text-[10.5px] font-semibold text-slate-500 shrink-0 tabular-nums">
          {customColorHex
            ? isFa
              ? 'رنگ دلخواه'
              : 'Custom'
            : isFa
              ? themeMeta.labelFa
              : themeMeta.labelEn}
        </span>
      </div>

      {/* Clean Modern Elevated 3D Flip Card */}
      <div className="relative z-10 mt-3.5">
        {activeCard ? (
          <div
            role="button"
            tabIndex={0}
            onClick={triggerFlip}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerFlip();
              }
            }}
            aria-label={
              isFa
                ? flipped
                  ? 'برگرداندن کارت'
                  : 'لمس برای مشاهده معنی فارسی'
                : 'Flip flashcard'
            }
            className="perspective-1200 min-h-[196px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-500 rounded-2xl"
          >
            <div
              className={`relative w-full min-h-[196px] transition-transform duration-500 ease-out transform-style-3d ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* FRONT FACE — Crisp modern typography & prominent pronunciation */}
              <div
                style={{
                  borderColor: `${palette.baseHex}24`,
                  boxShadow: `0 10px 28px -14px ${palette.baseHex}35`,
                }}
                className="absolute inset-0 backface-hidden rounded-2xl border bg-white/95 backdrop-blur-sm px-5 py-5 flex flex-col items-center justify-center text-center gap-2.5"
              >
                <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-400">
                  <Sparkles style={{ color: palette.baseHex }} className="h-3.5 w-3.5 opacity-80" />
                  <span>{isFa ? 'کلمه روز تو' : isEs ? 'Palabra del día' : "Today's focus"}</span>
                </div>

                <p
                  dir="ltr"
                  className="font-display-es text-2xl sm:text-[30px] font-extrabold tracking-tight text-slate-900 leading-tight break-words max-w-full"
                >
                  {activeCard.es}
                </p>

                {activeCard.pron && (
                  <p className="text-xs font-medium text-slate-500">{activeCard.pron}</p>
                )}

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="relative z-10 flex items-center justify-center pt-1"
                >
                  <SpeakButton
                    text={activeCard.es}
                    label={isFa ? 'شنیدن تلفظ' : isEs ? 'Escuchar' : 'Pronounce'}
                    onError={onAudioError}
                  />
                </div>

                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400 pt-0.5">
                  <RotateCw className="h-3 w-3" />
                  <span>
                    {isFa
                      ? 'لمس کنید تا معنی نمایش داده شود'
                      : isEs
                        ? 'Toca para ver el significado'
                        : 'Tap to reveal meaning'}
                  </span>
                </span>
              </div>

              {/* BACK FACE — Clear meaning & example sentence */}
              <div
                style={{
                  borderColor: `${palette.baseHex}30`,
                  backgroundImage: `linear-gradient(160deg, #FFFFFF 0%, ${palette.cardTintTop} 100%)`,
                  boxShadow: `0 10px 28px -14px ${palette.baseHex}35`,
                }}
                className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border px-4 py-4 flex flex-col items-center justify-center text-center gap-2 overflow-y-auto"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center justify-center gap-2"
                >
                  <p dir="ltr" style={{ color: palette.baseHex }} className="font-es text-xs font-bold">
                    {activeCard.es}
                  </p>
                  <SpeakButton text={activeCard.es} compact onError={onAudioError} />
                </div>

                <p className="text-lg font-extrabold text-slate-900 leading-snug">
                  {activeCard.fa}
                </p>

                {activeCard.exEs && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    style={{ borderColor: `${palette.baseHex}22` }}
                    className="w-full rounded-xl bg-white/90 border px-3 py-2 space-y-1"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <p dir="ltr" className="font-es text-xs font-semibold text-slate-800 leading-relaxed">
                        {activeCard.exEs}
                      </p>
                      <SpeakButton text={activeCard.exEs} compact onError={onAudioError} />
                    </div>
                    {activeCard.exFa && (
                      <p className="text-[11px] font-medium text-slate-600 leading-relaxed">
                        {activeCard.exFa}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="min-h-[196px] rounded-2xl border border-slate-200 bg-white/80 flex items-center justify-center text-xs text-slate-500">
            {isFa ? 'کارتی برای نمایش پیدا نشد.' : 'No cards available.'}
          </div>
        )}
      </div>

      {/* Clean Modern Flat-Tactile Controls */}
      <div className="relative z-10 mt-3.5 grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => stepCard(-1)}
          disabled={cards.length <= 1}
          style={{ borderColor: `${palette.baseHex}28`, color: palette.baseHex }}
          className="min-h-[42px] rounded-xl border bg-white/90 hover:bg-white px-3 inline-flex items-center justify-center gap-1 text-xs font-bold transition-colors disabled:opacity-40"
        >
          <ChevronRight className={`h-4 w-4 ${dir === 'rtl' ? '' : 'rotate-180'}`} />
          <span>{isFa ? 'قبلی' : isEs ? 'Ant.' : 'Prev'}</span>
        </button>

        <button
          type="button"
          onClick={triggerFlip}
          disabled={!activeCard}
          style={{
            backgroundImage: `linear-gradient(135deg, ${palette.baseHex}, ${palette.skyTop})`,
            boxShadow: `0 6px 16px -8px ${palette.baseHex}99`,
          }}
          className="min-h-[42px] rounded-xl px-3 inline-flex items-center justify-center gap-1.5 text-xs font-bold text-white transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-40"
        >
          <RotateCw className="h-3.5 w-3.5" />
          <span>
            {flipped
              ? isFa
                ? 'کلمه'
                : 'Word'
              : isFa
                ? 'مشاهده معنی'
                : isEs
                  ? 'Significado'
                  : 'Flip'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => stepCard(1)}
          disabled={cards.length <= 1}
          style={{ borderColor: `${palette.baseHex}28`, color: palette.baseHex }}
          className="min-h-[42px] rounded-xl border bg-white/90 hover:bg-white px-3 inline-flex items-center justify-center gap-1 text-xs font-bold transition-colors disabled:opacity-40"
        >
          <span>{isFa ? 'بعدی' : isEs ? 'Sig.' : 'Next'}</span>
          <ChevronLeft className={`h-4 w-4 ${dir === 'rtl' ? '' : 'rotate-180'}`} />
        </button>
      </div>
    </div>
  );
};
