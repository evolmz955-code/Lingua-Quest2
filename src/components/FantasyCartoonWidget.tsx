import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCw, Sparkles } from 'lucide-react';
import type { CefrLevel, GrammarLesson, UiLanguage, VocabItem } from '../types';
import {
  buildWidgetCards,
  getWidgetThemeMeta,
  type WidgetDeckSource,
  type WidgetThemeId,
} from '../utils/flashcardWidget';
import { getLocalDateKey } from '../utils/linguaLogic';
import { playSfx } from '../utils/soundEffects';
import { SpeakButton } from './SpeakButton';

interface FantasyCartoonWidgetProps {
  uiLang: UiLanguage;
  userLevel: CefrLevel;
  vocab: VocabItem[];
  grammar: GrammarLesson[];
  learnedVocabIds: string[];
  completedLessons: string[];
  widgetTheme: WidgetThemeId;
  widgetSource: WidgetDeckSource;
  onAudioError: (msg: string) => void;
}

const THEME_CARTOON_VARS: Record<
  WidgetThemeId,
  {
    outerLip: string;
    skyGradient: string;
    cardRim: string;
    owlRing: string;
    starFill: string;
    cloudFill: string;
    btnAccent: string;
    btnAccentBorder: string;
    btnSecondary: string;
    bannerBg: string;
    bannerBorder: string;
  }
> = {
  royal: {
    outerLip: 'shadow-[0_10px_0_#240E4D,0_20px_36px_-10px_rgba(76,29,149,0.55)] border-[#FBBF24]',
    skyGradient: 'from-[#2A145E] via-[#4C249E] to-[#1D0C44]',
    cardRim: 'border-[#FCD34D] shadow-[0_6px_0_rgba(30,11,64,0.45)]',
    owlRing: 'bg-gradient-to-br from-[#FDE68A] to-[#F59E0B] border-[#451A03]',
    starFill: '#FDE047',
    cloudFill: '#8B5CF6',
    btnAccent:
      'bg-gradient-to-b from-[#FBBF24] to-[#D97706] border-[#78350F] border-b-[4px] text-[#3B1704] hover:brightness-105',
    btnAccentBorder: 'border-amber-900',
    btnSecondary:
      'bg-[#3E207E] hover:bg-[#4F2BA0] border-[#A78BFA]/70 border-b-[4px] text-white',
    bannerBg: 'bg-[#1F0F47]/90',
    bannerBorder: 'border-[#FBBF24]/70',
  },
  emerald: {
    outerLip: 'shadow-[0_10px_0_#042921,0_20px_36px_-10px_rgba(5,150,105,0.5)] border-[#6EE7B7]',
    skyGradient: 'from-[#073A2F] via-[#0F6E58] to-[#052921]',
    cardRim: 'border-[#6EE7B7] shadow-[0_6px_0_rgba(4,41,33,0.45)]',
    owlRing: 'bg-gradient-to-br from-[#A7F3D0] to-[#10B981] border-[#022C22]',
    starFill: '#FDE68A',
    cloudFill: '#34D399',
    btnAccent:
      'bg-gradient-to-b from-[#FCD34D] to-[#F59E0B] border-[#78350F] border-b-[4px] text-[#3B1704] hover:brightness-105',
    btnAccentBorder: 'border-amber-900',
    btnSecondary:
      'bg-[#0E5645] hover:bg-[#136C57] border-[#6EE7B7]/70 border-b-[4px] text-white',
    bannerBg: 'bg-[#052820]/90',
    bannerBorder: 'border-[#6EE7B7]/70',
  },
  crimson: {
    outerLip: 'shadow-[0_10px_0_#38081F,0_20px_36px_-10px_rgba(225,29,72,0.5)] border-[#FDA4AF]',
    skyGradient: 'from-[#420C27] via-[#7E1B4B] to-[#2B0719]',
    cardRim: 'border-[#FDA4AF] shadow-[0_6px_0_rgba(56,8,31,0.45)]',
    owlRing: 'bg-gradient-to-br from-[#FDE68A] to-[#FB7185] border-[#4C0519]',
    starFill: '#FDE047',
    cloudFill: '#FB7185',
    btnAccent:
      'bg-gradient-to-b from-[#FDE047] to-[#F59E0B] border-[#78350F] border-b-[4px] text-[#3B1704] hover:brightness-105',
    btnAccentBorder: 'border-amber-900',
    btnSecondary:
      'bg-[#67153D] hover:bg-[#7F1D4C] border-[#FDA4AF]/70 border-b-[4px] text-white',
    bannerBg: 'bg-[#2B0719]/90',
    bannerBorder: 'border-[#FDA4AF]/70',
  },
  sapphire: {
    outerLip: 'shadow-[0_10px_0_#082147,0_20px_36px_-10px_rgba(2,132,199,0.5)] border-[#7DD3FC]',
    skyGradient: 'from-[#0D2B5C] via-[#1953A8] to-[#081C3E]',
    cardRim: 'border-[#7DD3FC] shadow-[0_6px_0_rgba(8,33,71,0.45)]',
    owlRing: 'bg-gradient-to-br from-[#BAE6FD] to-[#38BDF8] border-[#082F49]',
    starFill: '#FDE047',
    cloudFill: '#38BDF8',
    btnAccent:
      'bg-gradient-to-b from-[#FBBF24] to-[#D97706] border-[#78350F] border-b-[4px] text-[#3B1704] hover:brightness-105',
    btnAccentBorder: 'border-amber-900',
    btnSecondary:
      'bg-[#134287] hover:bg-[#1952A6] border-[#7DD3FC]/70 border-b-[4px] text-white',
    bannerBg: 'bg-[#081C3E]/90',
    bannerBorder: 'border-[#7DD3FC]/70',
  },
  amber: {
    outerLip: 'shadow-[0_10px_0_#3A1B05,0_20px_36px_-10px_rgba(217,119,6,0.55)] border-[#FDE68A]',
    skyGradient: 'from-[#422006] via-[#78390E] to-[#2B1404]',
    cardRim: 'border-[#FDE68A] shadow-[0_6px_0_rgba(58,27,5,0.45)]',
    owlRing: 'bg-gradient-to-br from-[#FEF08A] to-[#F59E0B] border-[#451A03]',
    starFill: '#FEF08A',
    cloudFill: '#FBBF24',
    btnAccent:
      'bg-gradient-to-b from-[#FEF08A] to-[#F59E0B] border-[#78350F] border-b-[4px] text-[#3B1704] hover:brightness-105',
    btnAccentBorder: 'border-amber-900',
    btnSecondary:
      'bg-[#622F0C] hover:bg-[#7A3B10] border-[#FDE68A]/70 border-b-[4px] text-white',
    bannerBg: 'bg-[#2B1404]/90',
    bannerBorder: 'border-[#FDE68A]/70',
  },
};

export const FantasyCartoonWidget: React.FC<FantasyCartoonWidgetProps> = ({
  uiLang,
  userLevel,
  vocab,
  grammar,
  learnedVocabIds,
  completedLessons,
  widgetTheme,
  widgetSource,
  onAudioError,
}) => {
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [owlHop, setOwlHop] = useState(false);

  const isFa = uiLang === 'fa';
  const isEs = uiLang === 'es';
  const dir = isFa ? 'rtl' : 'ltr';
  const todayKey = getLocalDateKey();
  const themeMeta = useMemo(() => getWidgetThemeMeta(widgetTheme), [widgetTheme]);
  const cartoon = THEME_CARTOON_VARS[widgetTheme] ?? THEME_CARTOON_VARS.royal;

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

  const triggerFlip = () => {
    if (!activeCard) return;
    playSfx('pop');
    setFlipped((prev) => !prev);
    setOwlHop(true);
    setTimeout(() => setOwlHop(false), 450);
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
      aria-label={isFa ? 'پیش‌نمایش ویجت فانتزی و کارتونی' : 'Fantasy Cartoon Widget Preview'}
      className={`relative overflow-hidden rounded-[32px] border-[3px] bg-gradient-to-br ${cartoon.skyGradient} ${cartoon.outerLip} p-4 sm:p-5 text-white select-none`}
    >
      {/* Storybook Cartoon Sky Decorations (Puffy Clouds & Twinkling Bottom Stars) */}
      <svg
        viewBox="0 0 480 280"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        {/* Puffy cartoon clouds */}
        <g opacity="0.24" fill={cartoon.cloudFill}>
          <circle cx="52" cy="246" r="34" />
          <circle cx="92" cy="252" r="28" />
          <circle cx="20" cy="256" r="24" />
          <circle cx="425" cy="248" r="36" />
          <circle cx="385" cy="256" r="26" />
          <circle cx="462" cy="254" r="24" />
        </g>

        {/* Subtle twinkling stars along lower edges clear of top header text */}
        <path
          d="M28 190 L30 195 L35 197 L30 199 L28 204 L26 199 L21 197 L26 195 Z"
          fill={cartoon.starFill}
          opacity="0.55"
        />
        <path
          d="M452 186 L454 191 L459 193 L454 195 L452 200 L450 195 L445 193 L450 191 Z"
          fill={cartoon.starFill}
          opacity="0.55"
        />
        <circle cx="330" cy="244" r="3.5" fill={cartoon.starFill} opacity="0.55" />
        <circle cx="152" cy="248" r="2.5" fill="#FFFFFF" opacity="0.5" />
      </svg>

      {/* Top Cartoon Ribbon Header with Mascot Owl */}
      <div className="relative z-10 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              playSfx('pop');
              setOwlHop(true);
              setTimeout(() => setOwlHop(false), 450);
            }}
            aria-label={isFa ? 'جغد جادویی ویجت' : 'Widget Cartoon Owl'}
            className={`h-12 w-12 rounded-2xl border-[2.5px] ${cartoon.owlRing} p-1 shadow-md shrink-0 cursor-pointer transition-transform hover:scale-105`}
          >
            <img
              src="/mascots/owl.png"
              alt={isFa ? 'جغد ویجت' : 'Widget Owl'}
              className={`h-full w-full object-contain ${
                owlHop ? 'animate-mascot-hop' : 'animate-mascot-float'
              }`}
            />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0 animate-sparkle" />
              <span className="text-xs font-extrabold tracking-wide text-amber-200 truncate drop-shadow-2xs">
                {activeCard?.tag || (isFa ? `کارت جادویی · ${userLevel}` : `Magic Card · ${userLevel}`)}
              </span>
            </div>
            <p className="text-[11px] font-semibold text-white/85 truncate drop-shadow-2xs">
              {isFa ? themeMeta.labelFa : themeMeta.labelEn}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            dir="ltr"
            className={`px-2.5 py-1 rounded-xl border ${cartoon.bannerBg} ${cartoon.bannerBorder} text-[11px] font-black text-amber-200 tabular-nums`}
          >
            {cards.length > 0 ? `${safeIndex + 1} / ${cards.length}` : '0 / 0'}
          </span>
          {activeCard && <SpeakButton text={activeCard.es} compact onError={onAudioError} />}
        </div>
      </div>

      {/* Storybook 3D Flip Flashcard Stage */}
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
                  ? 'برگرداندن کارت جادویی'
                  : 'لمس برای دیدن معنی فارسی'
                : 'Flip storybook flashcard'
            }
            className="perspective-1200 min-h-[190px] cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300 rounded-[24px]"
          >
            <div
              className={`relative w-full min-h-[190px] transition-transform duration-500 ease-out transform-style-3d ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* FRONT FACE — Enchanted Storybook Cover */}
              <div
                className={`absolute inset-0 backface-hidden rounded-[24px] border-[3px] ${cartoon.cardRim} bg-gradient-to-br from-[#FFFDF7] via-[#FFF6DC] to-[#FDE68A] text-[#24104B] p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-2.5`}
              >
                {/* Storybook inner dotted frame & cartoon corner sparkles */}
                <div className="pointer-events-none absolute inset-2 rounded-[17px] border-2 border-dashed border-amber-500/45" />
                <Sparkles className="pointer-events-none absolute top-3.5 left-4 h-3.5 w-3.5 text-amber-500/65" />
                <Sparkles className="pointer-events-none absolute bottom-3.5 right-4 h-3.5 w-3.5 text-purple-500/50" />

                <p
                  dir="ltr"
                  className="font-display-es text-2xl sm:text-3xl font-extrabold text-[#24104B] leading-tight break-words max-w-full"
                >
                  {activeCard.es}
                </p>

                {activeCard.pron && (
                  <p className="text-[11px] font-bold text-purple-800/80">{activeCard.pron}</p>
                )}

                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-amber-800 bg-amber-200/75 border border-amber-400/70 rounded-xl px-3 py-1 mt-1">
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>
                    {isFa
                      ? 'لمس کن تا برگرده!'
                      : isEs
                        ? '¡Toca para girar!'
                        : 'Tap card to flip!'}
                  </span>
                </span>
              </div>

              {/* BACK FACE — Illuminated Manuscript Meaning */}
              <div
                className={`absolute inset-0 backface-hidden rotate-y-180 rounded-[24px] border-[3px] ${cartoon.cardRim} bg-gradient-to-br from-[#FFFBEB] via-[#FEF3C7] to-[#FDE68A] text-[#24104B] p-4 flex flex-col items-center justify-center text-center gap-2 overflow-y-auto`}
              >
                <div className="pointer-events-none absolute inset-2 rounded-[17px] border-2 border-dashed border-purple-500/35" />

                <p dir="ltr" className="font-es text-xs font-extrabold text-purple-800">
                  {activeCard.es}
                </p>

                <p className="text-base sm:text-lg font-black text-[#24104B] leading-snug">
                  {activeCard.fa}
                </p>

                {activeCard.exEs && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="w-full rounded-2xl bg-white/85 border-2 border-amber-300/80 px-3 py-2 space-y-1 shadow-2xs"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <p dir="ltr" className="font-es text-xs font-bold text-purple-950 leading-relaxed">
                        {activeCard.exEs}
                      </p>
                      <SpeakButton text={activeCard.exEs} compact onError={onAudioError} />
                    </div>
                    {activeCard.exFa && (
                      <p className="text-[11px] font-semibold text-slate-700 leading-relaxed">
                        {activeCard.exFa}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="min-h-[190px] rounded-[24px] border-[3px] border-amber-200/40 bg-black/20 flex items-center justify-center text-xs text-white/85">
            {isFa ? 'کارتی برای نمایش پیدا نشد.' : 'No cards available.'}
          </div>
        )}
      </div>

      {/* Chunky 3D Cartoon Game Push-Buttons */}
      <div className="relative z-10 mt-3.5 grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => stepCard(-1)}
          disabled={cards.length <= 1}
          className={`min-h-[44px] rounded-2xl border-2 px-3 inline-flex items-center justify-center gap-1 text-xs font-black transition-all active:translate-y-[2px] active:border-b-2 disabled:opacity-40 ${cartoon.btnSecondary}`}
        >
          <ChevronRight className={`h-4 w-4 ${dir === 'rtl' ? '' : 'rotate-180'}`} />
          <span>{isFa ? 'قبلی' : isEs ? 'Ant.' : 'Prev'}</span>
        </button>

        <button
          type="button"
          onClick={triggerFlip}
          disabled={!activeCard}
          className={`min-h-[44px] rounded-2xl border-2 px-3 inline-flex items-center justify-center gap-1.5 text-xs font-black transition-all active:translate-y-[2px] active:border-b-2 disabled:opacity-40 ${cartoon.btnAccent}`}
        >
          <RotateCw className="h-3.5 w-3.5" />
          <span>
            {flipped
              ? isFa
                ? 'کلمه'
                : 'Word'
              : isFa
                ? 'ترجمه'
                : isEs
                  ? 'Ver'
                  : 'Flip'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => stepCard(1)}
          disabled={cards.length <= 1}
          className={`min-h-[44px] rounded-2xl border-2 px-3 inline-flex items-center justify-center gap-1 text-xs font-black transition-all active:translate-y-[2px] active:border-b-2 disabled:opacity-40 ${cartoon.btnSecondary}`}
        >
          <span>{isFa ? 'بعدی' : isEs ? 'Sig.' : 'Next'}</span>
          <ChevronLeft className={`h-4 w-4 ${dir === 'rtl' ? '' : 'rotate-180'}`} />
        </button>
      </div>
    </div>
  );
};
