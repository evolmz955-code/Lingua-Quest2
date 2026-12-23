import React, { useMemo, useState } from 'react';
import {
  Apple, Armchair, Backpack, Banana, Bike, Bird, BookOpen, BusFront, Camera,
  CarFront, Cat, Cherry, CloudRain, Coffee, Dog, Flower2, Footprints, Guitar,
  House, KeyRound, LampDesk, Moon, Mountain, Palette, Plane, Shirt, ShoppingBag,
  Snowflake, Smartphone, Sun, TrainFront, TreePine, Umbrella, Waves, Watch,
  Wind, Utensils, Fish, Pill, Stethoscope, DoorOpen, Pencil, type LucideIcon,
  Trophy, Sparkles, RotateCcw, ArrowRight, CheckCircle2, XCircle,
} from 'lucide-react';
import type { CefrLevel, NewMistakeInput, UiLanguage } from '../types';

type PictureWord = {
  id: string;
  es: string;
  fa: string;
  level: CefrLevel;
  icon: LucideIcon;
  category: string;
  palette: number;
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

const PALETTES = [
  { bg: 'from-[#FDE7D5] via-[#F9D8C6] to-[#EACAF0]', glow: 'bg-[#F4A261]/30', ink: 'text-[#57365E]', chip: 'bg-[#FFF6EF]/90' },
  { bg: 'from-[#D9ECFF] via-[#D7E6FA] to-[#E6D8FF]', glow: 'bg-[#7C9DDB]/30', ink: 'text-[#334B7A]', chip: 'bg-[#F4F8FF]/90' },
  { bg: 'from-[#FCE5EE] via-[#F6DCEB] to-[#DED9FA]', glow: 'bg-[#DE8CAE]/30', ink: 'text-[#74395F]', chip: 'bg-[#FFF5F9]/90' },
  { bg: 'from-[#D9F1E8] via-[#D6EBDD] to-[#D9E7FA]', glow: 'bg-[#65B89B]/30', ink: 'text-[#2D6255]', chip: 'bg-[#F2FFF8]/90' },
  { bg: 'from-[#F9EDC9] via-[#F5E3C2] to-[#F4D6DF]', glow: 'bg-[#E3B44E]/30', ink: 'text-[#79552D]', chip: 'bg-[#FFFBEB]/90' },
  { bg: 'from-[#E4E0FF] via-[#DCDDF8] to-[#D7ECF2]', glow: 'bg-[#9388D8]/30', ink: 'text-[#51457E]', chip: 'bg-[#F8F7FF]/90' },
];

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
  onEarnXp: (xp: number) => void;
  onLogMistake?: (item: NewMistakeInput) => void;
}

export const PictureWordGame: React.FC<PictureWordGameProps> = ({ uiLang, onEarnXp, onLogMistake }) => {
  const [round, setRound] = useState<PicturePrompt[]>(() => createRound());
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = round[index];
  const palette = useMemo(() => PALETTES[current?.palette ?? 0], [current?.palette]);
  const PictureIcon = current?.icon;

  const startNewRound = () => {
    let seen: string[] = [];
    try {
      seen = JSON.parse(window.localStorage.getItem('lq_picture_word_seen_v1') || '[]') as string[];
    } catch { /* ignore invalid history */ }
    const next = createRound([...seen, ...round.map((item) => item.id)]);
    const ids = next.map((item) => item.id);
    try {
      window.localStorage.setItem('lq_picture_word_seen_v1', JSON.stringify([...seen, ...round.map((item) => item.id), ...ids].slice(-30)));
    } catch { /* ignore storage quota errors */ }
    setRound(next);
    setIndex(0);
    setSelected(null);
    setScore(0);
    setCorrect(0);
    setMistakes(0);
    setFinished(false);
  };

  const answer = (choice: string) => {
    if (selected || !current) return;
    setSelected(choice);
    if (choice === current.es) {
      setCorrect((value) => value + 1);
      setScore((value) => value + 10);
    } else {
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
    if (index + 1 >= round.length) {
      setFinished(true);
      onEarnXp(score + (selected === current?.es ? 0 : 0));
      return;
    }
    setIndex((value) => value + 1);
    setSelected(null);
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

      <div className={'relative overflow-hidden rounded-[26px] border border-white/70 dark:border-white/10 bg-gradient-to-br ' + palette.bg + ' min-h-[245px] sm:min-h-[290px] flex items-center justify-center'}>
        <div className={'absolute -top-14 -right-10 h-48 w-48 rounded-full blur-3xl ' + palette.glow} />
        <div className="absolute -bottom-16 -left-8 h-44 w-44 rounded-full bg-white/40 blur-3xl" />
        <div className="absolute top-5 left-6 text-white/80"><Sparkles className="h-7 w-7" /></div>
        <div className="absolute bottom-7 right-8 text-white/80"><Sparkles className="h-5 w-5" /></div>
        <div className="relative flex flex-col items-center gap-4 px-5 py-7">
          <div className="h-32 w-32 sm:h-40 sm:w-40 rounded-[34px] bg-white/65 shadow-[0_20px_55px_-25px_rgba(54,34,86,0.42)] ring-1 ring-white/80 flex items-center justify-center">
            {PictureIcon && <PictureIcon className={'h-[78px] w-[78px] sm:h-[96px] sm:w-[96px] ' + palette.ink} strokeWidth={1.35} />}
          </div>
          <span className={'rounded-full px-3 py-1 text-[11px] font-bold text-slate-700 shadow-sm ' + palette.chip}>{current?.category}</span>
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
            <div className="text-xs text-slate-600 dark:text-purple-200">
              {current.es} = {current.fa}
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
