import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { AppTab, UiLanguage } from '../types';
import { playSfx } from '../utils/soundEffects';
import owlHomeImg from '../assets/images/character_celestial_owl_1797662853277.jpg';
import foxGamesImg from '../assets/images/character_explorer_fox_1797662853502.jpg';
import dragonChatImg from '../assets/images/character_velvet_dragon_1797662854447.jpg';
import pandaVocabImg from '../assets/images/character_vocab_panda_1797662854084.jpg';
import otterGrammarImg from '../assets/images/character_grammar_otter_1797662854587.jpg';
import catLibraryImg from '../assets/images/character_storybook_cat_1797662856379.jpg';
import { SongbirdMascot } from './SongbirdMascot';

interface SectionMascotMeta {
  image: string;
  name: Record<UiLanguage, string>;
  role: Record<UiLanguage, string>;
  tip: Record<UiLanguage, string>;
  accentClass: string;
}

const SECTION_MASCOT_MAP: Record<AppTab, SectionMascotMeta> = {
  home: {
    image: owlHomeImg,
    name: { fa: 'جغد اخترشناس', en: 'Celestial Owl', es: 'Búho Astrónomo' },
    role: {
      fa: 'نگهبان مسیر یادگیری و کلمه روز',
      en: 'Keeper of Progress & Daily Word',
      es: 'Guardián del Progreso Diario',
    },
    tip: {
      fa: '«¡Hola! با ۵ دقیقه تمرین روزانه، اسپانیایی اسپانیا ملکه ذهنت می‌شه!»',
      en: '"¡Hola! Five minutes a day turns Castilian Spanish into second nature!"',
      es: '"¡Hola! ¡Con cinco minutos al día dominarás el español de España!"',
    },
    accentClass:
      'from-[#F5EEFF] via-[#FAF6FF] to-[#FFF6E5] dark:from-[#211545] dark:via-[#191134] dark:to-[#281A38]',
  },
  games: {
    image: foxGamesImg,
    name: { fa: 'روباه ماجراجو', en: 'Explorer Fox', es: 'Zorro Explorador' },
    role: {
      fa: 'همراه بازی‌ها و امتحان‌های سطح‌بندی',
      en: 'Quest, Exam & Quiz Champion',
      es: 'Maestro de Retos y Exámenes',
    },
    tip: {
      fa: '«هر پاسخ درست زنجیره‌ات را طلایی‌تر می‌کنه! امتحان سطح رو هم حتماً بزن!»',
      en: '"Every right answer boosts your streak! Try the level or grammar exam too."',
      es: '"¡Cada acierto suma a tu racha dorada! ¿Probamos el examen por nivel?"',
    },
    accentClass:
      'from-[#F7EBFF] via-[#FCF6FF] to-[#FFF4DF] dark:from-[#291544] dark:via-[#1A1135] dark:to-[#2D1A2B]',
  },
  vocab: {
    image: pandaVocabImg,
    name: { fa: 'پاندای سرخ واژه‌چین', en: 'Word-Collector Red Panda', es: 'Panda Rojo Léxico' },
    role: {
      fa: 'گردآورنده واژگان، اسلنگ و افعال اسپانیا',
      en: 'Collector of Words, Slang & Verbs',
      es: 'Coleccionista de Palabras',
    },
    tip: {
      fa: '«از اسپانیاییِ خیابانیِ مادرید تا صرف ۱۶ زمان فعل توی کوله‌ام هست!»',
      en: '"From authentic Madrid slang to 16 verb tenses — tap to listen!"',
      es: '"¡Tengo expresiones de Madrid y 16 tiempos verbales en mi bolsa!"',
    },
    accentClass:
      'from-[#F2EBFF] via-[#FAF6FF] to-[#FFF4E0] dark:from-[#211545] dark:via-[#181133] dark:to-[#2B1C34]',
  },
  grammar: {
    image: otterGrammarImg,
    name: { fa: 'سمور کیمیاگر', en: 'Scholar Otter', es: 'Nutria Erudita' },
    role: {
      fa: 'راهنمای گرامر کاستیلی A1 تا B2',
      en: 'Castilian Grammar Guide A1–B2',
      es: 'Guía de Gramática A1–B2',
    },
    tip: {
      fa: '«ببین! با شناخت تفاوت ser و estar و vosotros، جمله‌هات مثل اهالی اسپانیا می‌شن.»',
      en: '"Spot the patterns from ser/estar to vosotros — clear & bite-sized!"',
      es: '"¡Domina ser, estar y el uso de vosotros paso a paso!"',
    },
    accentClass:
      'from-[#ECEBFF] via-[#F8F5FF] to-[#FFF6E5] dark:from-[#1B1646] dark:via-[#171134] dark:to-[#281E35]',
  },
  conversation: {
    image: dragonChatImg,
    name: { fa: 'اژدهای خوش‌صحبت', en: 'Storyteller Dragon', es: 'Dragón Conversador' },
    role: {
      fa: 'مربی مکالمه زنده و آزاد با لهجه مادرید',
      en: 'Madrid Free & Guided Chat Partner',
      es: 'Compañero de Charla Libre',
    },
    tip: {
      fa: '«مکالمه آزاد یا موضوعی را انتخاب کن؛ آخرش ایرادات رو دقیق برات تحلیل می‌کنم!»',
      en: '"Pick Free Chat or a scenario — I will review your mistakes at the end!"',
      es: '"¡Elige charla libre o temática! Analizo tus errores al terminar."',
    },
    accentClass:
      'from-[#F4ECFF] via-[#FDF4FA] to-[#FFF3DF] dark:from-[#261447] dark:via-[#221238] dark:to-[#2D1A28]',
  },
  audio: {
    image: '',
    name: { fa: 'سهره خوش‌آواز', en: 'Melody Songbird', es: 'Ruiseñor Vocal' },
    role: {
      fa: 'استاد تلفظ طبیعی اسپانیایی (es-ES)',
      en: 'Castilian Voice Specialist',
      es: 'Especialista de Voz (es-ES)',
    },
    tip: {
      fa: '«گوش کن! صدای «ث» در کلماتی مثل cerveza و gracias امضای لهجه اسپانیاست.»',
      en: '"Listen for the soft Castilian /θ/ in cerveza and gracias — pure Spain!"',
      es: '"¡Escucha la distinción castellana en cerveza y gracias!"',
    },
    accentClass:
      'from-[#F1EBFF] via-[#F4F8FF] to-[#FFF5E2] dark:from-[#1E1442] dark:via-[#141A3B] dark:to-[#291E2D]',
  },
  library: {
    image: catLibraryImg,
    name: { fa: 'گربه داستان‌خوان', en: 'Storybook Cat', es: 'Gato Lector' },
    role: {
      fa: 'راوی افسانه‌ها و داستان‌های اسپانیا',
      en: 'Keeper of Interactive Tales',
      es: 'Narrador de Historias',
    },
    tip: {
      fa: '«روی هر داستان بزن تا توی پنجره جدید باز شه و معنی تک‌تک کلمه‌هاش رو ببینی!»',
      en: '"Click any story card to open it in a clean reader modal & tap words!"',
      es: '"¡Pulsa cualquier cuento para abrirlo en pantalla limpia y tocar palabras!"',
    },
    accentClass:
      'from-[#F3EBFF] via-[#FCF4FF] to-[#FFF4E0] dark:from-[#251346] dark:via-[#201138] dark:to-[#2B1D2C]',
  },
  mistakes: {
    image: owlHomeImg,
    name: { fa: 'جغد مرورشناس', en: 'Review Owl', es: 'Búho Corrector' },
    role: {
      fa: 'نگهبان دفتر اشکالات و اصلاح خودکار',
      en: 'Keeper of Corrections & Review',
      es: 'Guardián de Correcciones',
    },
    tip: {
      fa: '«هر اشتباه یک قدم جلوتره! اینجا شکل درست و توضیح فارسی همه ایرادها آماده مروره.»',
      en: '"Every mistake is progress! Review corrections and add external notes anytime."',
      es: '"¡Cada fallo cuenta para mejorar! Repasa tus correcciones cuando quieras."',
    },
    accentClass:
      'from-[#FFF1F2] via-[#FAF5FF] to-[#FFF6E5] dark:from-[#2B142C] dark:via-[#1C1236] dark:to-[#2A1B32]',
  },
};

interface SectionMascotProps {
  section: AppTab;
  uiLang: UiLanguage;
  customMessage?: string;
  badgeText?: string;
}

export const SectionMascot: React.FC<SectionMascotProps> = ({
  section,
  uiLang,
  customMessage,
  badgeText,
}) => {
  const [hopping, setHopping] = useState(false);
  const meta = SECTION_MASCOT_MAP[section];

  const handleTap = () => {
    playSfx('pop');
    setHopping(true);
    setTimeout(() => setHopping(false), 500);
  };

  return (
    <div
      className={`rounded-2xl border border-purple-300/75 dark:border-purple-700/60 bg-gradient-to-l ${meta.accentClass} px-3.5 py-3 flex items-center justify-between gap-3.5 shadow-sm`}
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <button
          type="button"
          onClick={handleTap}
          aria-label={meta.name[uiLang]}
          className="relative shrink-0 h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-2xl border-2 border-amber-300/80 dark:border-amber-400/50 bg-white/95 dark:bg-[#1E1638] p-1 shadow-sm ring-2 ring-purple-300/50 dark:ring-purple-700/40 focus-visible:outline-2 focus-visible:outline-purple-600 cursor-pointer transition-transform hover:scale-105"
        >
          {section === 'audio' ? (
            <SongbirdMascot
              label={meta.name[uiLang]}
              className={`h-full w-full rounded-xl object-cover ${
                hopping ? 'animate-mascot-hop' : 'animate-mascot-float'
              }`}
            />
          ) : (
            <img
              src={meta.image}
              alt={meta.name[uiLang]}
              referrerPolicy="no-referrer"
              className={`h-full w-full rounded-xl object-cover ${
                hopping ? 'animate-mascot-hop' : 'animate-mascot-float'
              }`}
            />
          )}
          <Sparkles className="h-4 w-4 text-amber-500 absolute -top-1.5 -right-1.5 animate-sparkle pointer-events-none drop-shadow-xs" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs sm:text-sm font-bold text-purple-950 dark:text-purple-100">
              {meta.name[uiLang]}
            </span>
            <span className="text-[11px] text-purple-700/85 dark:text-amber-300/85 font-medium">
              · {meta.role[uiLang]}
            </span>
          </div>
          <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed mt-0.5 line-clamp-2">
            {customMessage || meta.tip[uiLang]}
          </p>
        </div>
      </div>

      {badgeText && (
        <span
          dir="ltr"
          className="text-xs font-bold text-amber-800 dark:text-amber-300 tabular-nums shrink-0 bg-white/90 dark:bg-purple-950/80 border border-amber-300/80 dark:border-amber-600/50 rounded-xl px-3 py-1.5 shadow-2xs"
        >
          {badgeText}
        </span>
      )}
    </div>
  );
};
