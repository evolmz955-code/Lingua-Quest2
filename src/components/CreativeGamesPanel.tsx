import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Flame,
  Heart,
  Loader2,
  RotateCcw,
  SearchCheck,
  Sparkles,
  Timer,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import type {
  CefrLevel,
  GrammarLesson,
  NewMistakeInput,
  UiLanguage,
  VerbEntry,
  VocabItem,
} from '../types';
import { GRAMMAR_DEEP_DIVE } from '../data/grammarDeepDive';
import { EXTENDED_GRAMMAR_DEEP_DIVE } from '../data/grammarExtended';
import { playSfx } from '../utils/soundEffects';
import { apiFetch } from '../utils/apiBase';
import { SpeakButton } from './SpeakButton';
import { ClickableSpanishText, type TapWordHandler } from './ClickableSpanishText';

export type CreativeGameMode = 'detective' | 'blitz' | 'quest';

export interface DetectiveCase {
  id: string;
  level: CefrLevel;
  shownEs: string;
  hasError: boolean;
  correctEs: string;
  optionsEs: string[];
  explanationFa: string;
  ruleTipFa: string;
}

const SEEN_DETECTIVE_KEY = 'lq_detective_seen_v1';
const SEEN_DETECTIVE_ES_KEY = 'lq_detective_seen_es_v1';
const SEEN_BLITZ_KEY = 'lq_blitz_seen_v1';
const SEEN_QUEST_KEY = 'lq_quest_seen_v1';

function loadSeenList(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveSeenList(key: string, ids: string[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(ids.slice(-240)));
  } catch {
    // ignore quota errors
  }
}

function shuffleArray<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const DETECTIVE_CASES: DetectiveCase[] = [
  {
    id: 'det-1',
    level: 'A1',
    shownEs: 'Yo gusto mucho el café con leche.',
    hasError: true,
    correctEs: 'Me gusta mucho el café con leche.',
    optionsEs: [
      'Me gusta mucho el café con leche.',
      'Me gustan mucho el café con leche.',
      'Yo me gusto mucho el café con leche.',
    ],
    explanationFa: 'فعل gustar ساختار غیرمستقیم دارد: چون el café مفرد است، باید بگوییم Me gusta.',
    ruleTipFa: 'مفرد ← Me gusta | جمع ← Me gustan.',
  },
  {
    id: 'det-2',
    level: 'A1',
    shownEs: '¿Dónde está la estación de tren?',
    hasError: false,
    correctEs: '¿Dónde está la estación de tren?',
    optionsEs: [
      '¿Dónde está la estación de tren?',
      '¿Dónde es la estación de tren?',
      '¿Dónde están la estación de tren?',
    ],
    explanationFa: 'این جمله کاملاً صحیح است! برای موقعیت مکانی ساختمان‌ها از estar استفاده می‌کنیم.',
    ruleTipFa: 'مکان فیزیکی ← estar | مکان برگزاری یک رویداد ← ser.',
  },
  {
    id: 'det-3',
    level: 'A2',
    shownEs: 'Ayer yo voy al cine con mis amigos.',
    hasError: true,
    correctEs: 'Ayer fui al cine con mis amigos.',
    optionsEs: [
      'Ayer fui al cine con mis amigos.',
      'Ayer iba al cine con mis amigos.',
      'Ayer voy a ir al cine con mis amigos.',
    ],
    explanationFa: 'قید زمان ayer عمل پایان‌یافته در گذشته را نشان می‌دهد؛ پس فعل ir در گذشته ساده می‌شود fui.',
    ruleTipFa: 'ir و ser در گذشته ساده یکسانند: fui, fuiste, fue.',
  },
  {
    id: 'det-4',
    level: 'A2',
    shownEs: 'Estoy muy contento porque hace buen tiempo.',
    hasError: false,
    correctEs: 'Estoy muy contento porque hace buen tiempo.',
    optionsEs: [
      'Estoy muy contento porque hace buen tiempo.',
      'Soy muy contento porque es buen tiempo.',
      'Estoy muy contento porque está buen tiempo.',
    ],
    explanationFa: 'کاملاً طبیعی! برای احساس موقت از estar و برای آب‌وهوا از hacer استفاده می‌شود.',
    ruleTipFa: 'آب‌وهوا با hacer: hace frío, hace calor, hace sol.',
  },
  {
    id: 'det-5',
    level: 'A2',
    shownEs: 'Tengo veinte y dos años y soy de Madrid.',
    hasError: true,
    correctEs: 'Tengo veintidós años y soy de Madrid.',
    optionsEs: [
      'Tengo veintidós años y soy de Madrid.',
      'Soy veintidós años y tengo de Madrid.',
      'Tengo veinte dos años y estoy de Madrid.',
    ],
    explanationFa: 'اعداد ۲۱ تا ۲۹ در اسپانیایی سرهم نوشته می‌شوند: veintidós با آکسان روی ó.',
    ruleTipFa: 'veintiuno, veintidós, veintitrés... همه پیوسته‌اند.',
  },
  {
    id: 'det-6',
    level: 'B1',
    shownEs: 'Espero que tienes un buen viaje a Sevilla.',
    hasError: true,
    correctEs: 'Espero que tengas un buen viaje a Sevilla.',
    optionsEs: [
      'Espero que tengas un buen viaje a Sevilla.',
      'Espero que tienes un buen viaje a Sevilla.',
      'Espero que tendrás un buen viaje a Sevilla.',
    ],
    explanationFa: 'بعد از espero que باید از وجه التزامی (Subjuntivo) استفاده شود: tengas.',
    ruleTipFa: 'espero que / ojalá / quiero que ← همیشه Subjuntivo.',
  },
  {
    id: 'det-7',
    level: 'B1',
    shownEs: 'Llevo tres años viviendo en Valencia.',
    hasError: false,
    correctEs: 'Llevo tres años viviendo en Valencia.',
    optionsEs: [
      'Llevo tres años viviendo en Valencia.',
      'Llevo tres años vivir en Valencia.',
      'Tengo tres años viviendo en Valencia.',
    ],
    explanationFa: 'ساختار بسیار اصیل اسپانیا: llevar + مدت زمان + gerundio.',
    ruleTipFa: 'llevo + [مدت] + [-ando/-iendo] = مدت انجام کار تا امروز.',
  },
  {
    id: 'det-8',
    level: 'B1',
    shownEs: 'Pienso en mi familia cada noche antes de dormir.',
    hasError: false,
    correctEs: 'Pienso en mi familia cada noche antes de dormir.',
    optionsEs: [
      'Pienso en mi familia cada noche antes de dormir.',
      'Pienso sobre mi familia cada noche.',
      'Pienso a mi familia cada noche.',
    ],
    explanationFa: 'درست است! فعل pensar برای «فکر کردن به» حرف اضافه en می‌گیرد.',
    ruleTipFa: 'pensar en = فکر کردن به | pensar de = نظر داشتن درباره.',
  },
  {
    id: 'det-9',
    level: 'B2',
    shownEs: 'Si tuviera más tiempo, aprendería a tocar la guitarra.',
    hasError: false,
    correctEs: 'Si tuviera más tiempo, aprendería a tocar la guitarra.',
    optionsEs: [
      'Si tuviera más tiempo, aprendería a tocar la guitarra.',
      'Si tendría más tiempo, aprendería a tocar la guitarra.',
      'Si tengo más tiempo, aprendería a tocar la guitarra.',
    ],
    explanationFa: 'شرطی نوع دوم بی‌نقص است: بعد از si از Imperfecto de Subjuntivo و سپس Condicional.',
    ruleTipFa: 'بعد از si در شرطی نوع دوم هرگز -ía نیاور.',
  },
  {
    id: 'det-10',
    level: 'A2',
    shownEs: 'La problema es que no encuentro mis llaves.',
    hasError: true,
    correctEs: 'El problema es que no encuentro mis llaves.',
    optionsEs: [
      'El problema es que no encuentro mis llaves.',
      'La problema es que no encuentro mis llaves.',
      'Los problema es que no encuentro mis llaves.',
    ],
    explanationFa: 'کلمه problema با وجود پایان -a مذکر است و با el می‌آید.',
    ruleTipFa: 'el problema, el mapa, el idioma, el día, el tema ← مذکرند.',
  },
  {
    id: 'det-11',
    level: 'A1',
    shownEs: 'Voy a la playa por descansar un poco.',
    hasError: true,
    correctEs: 'Voy a la playa para descansar un poco.',
    optionsEs: [
      'Voy a la playa para descansar un poco.',
      'Voy a la playa por descansar un poco.',
      'Voy en la playa para descansar un poco.',
    ],
    explanationFa: 'برای بیان «هدف» و قبل از مصدر معمولاً از para استفاده می‌شود نه por.',
    ruleTipFa: 'هدف / مقصد ← para | دلیل / مدت / معاوضه ← por.',
  },
  {
    id: 'det-12',
    level: 'A2',
    shownEs: 'Hay una librería muy bonita en el centro.',
    hasError: false,
    correctEs: 'Hay una librería muy bonita en el centro.',
    optionsEs: [
      'Hay una librería muy bonita en el centro.',
      'Está una librería muy bonita en el centro.',
      'Es una librería muy bonita en el centro.',
    ],
    explanationFa: 'درست است! برای بیان وجود یک چیز نامعین (una librería) از hay استفاده می‌شود.',
    ruleTipFa: 'hay + un/una/muchos | estar + el/la/mi.',
  },
  {
    id: 'det-13',
    level: 'A2',
    shownEs: 'Mañana voy a estudiar español por la tarde.',
    hasError: false,
    correctEs: 'Mañana voy a estudiar español por la tarde.',
    optionsEs: [
      'Mañana voy a estudiar español por la tarde.',
      'Mañana voy estudiar español por la tarde.',
      'Mañana voy a estudiar español para la tarde.',
    ],
    explanationFa: 'کاملاً صحیح! ir a + infinitivo و بخش‌های روز با por (por la tarde).',
    ruleTipFa: 'por la mañana / por la tarde / por la noche.',
  },
  {
    id: 'det-14',
    level: 'B1',
    shownEs: 'Cuando era niño, jugué en el parque todos los días.',
    hasError: true,
    correctEs: 'Cuando era niño, jugaba en el parque todos los días.',
    optionsEs: [
      'Cuando era niño, jugaba en el parque todos los días.',
      'Cuando era niño, jugué en el parque todos los días.',
      'Cuando fui niño, jugaba en el parque todos los días.',
    ],
    explanationFa: 'چون عبارت todos los días عادت همیشگی در گذشته است، از Imperfecto (jugaba) استفاده می‌شود.',
    ruleTipFa: 'عادت تکراری در گذشته ← Pretérito Imperfecto.',
  },
  {
    id: 'det-15',
    level: 'B1',
    shownEs: 'No creo que él viene a la cena hoy.',
    hasError: true,
    correctEs: 'No creo que él venga a la cena hoy.',
    optionsEs: [
      'No creo que él venga a la cena hoy.',
      'No creo que él viene a la cena hoy.',
      'No creo que él vendrá a la cena hoy.',
    ],
    explanationFa: 'بعد از افعال عقیدتی منفی (no creo que) باید Subjuntivo بیاید: venga.',
    ruleTipFa: 'creo que + Indicativo | no creo que + Subjuntivo.',
  },
  {
    id: 'det-16',
    level: 'A2',
    shownEs: '¿Me puedes ayudar con esta maleta, por favor?',
    hasError: false,
    correctEs: '¿Me puedes ayudar con esta maleta, por favor?',
    optionsEs: [
      '¿Me puedes ayudar con esta maleta, por favor?',
      '¿Puedes me ayudar con esta maleta, por favor?',
      '¿A mí puedes ayudar con esta maleta, por favor?',
    ],
    explanationFa: 'کاملاً طبیعی! ضمیر me قبل از فعل صرف‌شده قرار می‌گیرد.',
    ruleTipFa: 'Me puedes ayudar = Puedes ayudarme (هر دو درستند).',
  },
  {
    id: 'det-17',
    level: 'B2',
    shownEs: 'Ojalá haga buen tiempo este fin de semana.',
    hasError: false,
    correctEs: 'Ojalá haga buen tiempo este fin de semana.',
    optionsEs: [
      'Ojalá haga buen tiempo este fin de semana.',
      'Ojalá hace buen tiempo este fin de semana.',
      'Ojalá hará buen tiempo este fin de semana.',
    ],
    explanationFa: 'عالی! بعد از ojalá همیشه وجه التزامی می‌آید (haga از فعل hacer).',
    ruleTipFa: 'ojalá همیشه با Subjuntivo به کار می‌رود.',
  },
  {
    id: 'det-18',
    level: 'A1',
    shownEs: 'La agua del río está muy fría hoy.',
    hasError: true,
    correctEs: 'El agua del río está muy fría hoy.',
    optionsEs: [
      'El agua del río está muy fría hoy.',
      'La agua del río está muy fría hoy.',
      'El agua del río está muy frío hoy.',
    ],
    explanationFa: 'کلمه agua مؤنث است اما چون با a مشدد شروع می‌شود، برای خوش‌آوایی el می‌گیرد (صفتش همچنان مؤنث: fría).',
    ruleTipFa: 'el agua fría, el águila rápida, el alma libre.',
  },
  {
    id: 'det-19',
    level: 'B1',
    shownEs: 'Gracias por haberme invitado a tu cumpleaños.',
    hasError: false,
    correctEs: 'Gracias por haberme invitado a tu cumpleaños.',
    optionsEs: [
      'Gracias por haberme invitado a tu cumpleaños.',
      'Gracias para haberme invitado a tu cumpleaños.',
      'Gracias por me haber invitado a tu cumpleaños.',
    ],
    explanationFa: 'ساختار بسیار زیبای تشکر از کاری که انجام شده: gracias por + haber + participio.',
    ruleTipFa: 'تشکر برای دلیل/عمل گذشته همیشه با por می‌آید.',
  },
  {
    id: 'det-20',
    level: 'A2',
    shownEs: 'En España cenamos mucho más tarde que en otros países.',
    hasError: false,
    correctEs: 'En España cenamos mucho más tarde que en otros países.',
    optionsEs: [
      'En España cenamos mucho más tarde que en otros países.',
      'En España cenamos mucho más tarde de en otros países.',
      'En España cenamos muy más tarde que en otros países.',
    ],
    explanationFa: 'درست است! قبل از más/menos برای تأکید «خیلی» از mucho (نه muy) و برای مقایسه از que استفاده می‌شود.',
    ruleTipFa: 'mucho más / mucho menos / mucho mejor.',
  },
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildDynamicDetectivePool(
  grammar: GrammarLesson[],
  verbs: VerbEntry[],
  vocab: VocabItem[]
): DetectiveCase[] {
  const cases: DetectiveCase[] = [...DETECTIVE_CASES];
  const deepMap = { ...GRAMMAR_DEEP_DIVE, ...EXTENDED_GRAMMAR_DEEP_DIVE };

  // Mine real common-mistake pairs from every grammar lesson's deep dive
  for (const lesson of grammar) {
    const deep = deepMap[lesson.id];
    if (!deep?.commonMistakes) continue;
    deep.commonMistakes.forEach((m, idx) => {
      const wrong = m.wrong?.trim();
      const right = m.correct?.trim();
      if (!wrong || !right || wrong === right || wrong.length > 90 || right.length > 90) return;
      cases.push({
        id: `dyn-gr-${lesson.id}-${idx}`,
        level: lesson.level,
        shownEs: wrong,
        hasError: true,
        correctEs: right,
        optionsEs: shuffleArray([right, wrong]),
        explanationFa: m.why || lesson.summaryFa,
        ruleTipFa: `${lesson.titleFa} (${lesson.level})`,
      });
    });
  }

  // Mine full-sentence conjugation traps & valid examples from verbs that have full exampleSentences
  const minedTenses = ['Presente', 'Pretérito Indefinido', 'Pretérito Imperfecto'] as const;
  for (const verb of verbs) {
    for (const tenseName of minedTenses) {
      const forms = (verb.tenses[tenseName] || []).filter((f) => f.form && f.form !== '—');
      const example = verb.exampleSentences?.[tenseName];
      if (!example?.es || forms.length < 4) continue;
      const exEs = example.es.trim();
      const matchedForm = forms.find((f) =>
        new RegExp(`(^|[^a-záéíóúüñ])${escapeRegExp(f.form)}([^a-záéíóúüñ]|$)`, 'i').test(exEs)
      );
      const decoyForm = forms.find(
        (f) => f.form !== matchedForm?.form && f.pronoun !== matchedForm?.pronoun
      );
      if (!matchedForm || !decoyForm) continue;

      const swapWord = (sentence: string, fromWord: string, toWord: string) =>
        sentence.replace(
          new RegExp(`(^|[^a-záéíóúüñ])(${escapeRegExp(fromWord)})([^a-záéíóúüñ]|$)`, 'i'),
          (_, pre, orig, post) => {
            const cased =
              orig[0] === orig[0].toUpperCase()
                ? toWord[0].toUpperCase() + toWord.slice(1)
                : toWord;
            return `${pre}${cased}${post}`;
          }
        );

      const wrongEx = swapWord(exEs, matchedForm.form, decoyForm.form);
      if (wrongEx !== exEs) {
        const makeErrorCase = forms.indexOf(matchedForm) % 2 === 0;
        const altForm = forms.find(
          (f) => f.form !== matchedForm.form && f.form !== decoyForm.form
        );
        const thirdEx = altForm ? swapWord(exEs, matchedForm.form, altForm.form) : '';
        const options = Array.from(new Set([exEs, wrongEx, thirdEx].filter(Boolean)));
        cases.push({
          id: `dyn-vb-${verb.infinitive}-${tenseName}`,
          level: tenseName === 'Presente' ? 'A1' : 'A2',
          shownEs: makeErrorCase ? wrongEx : exEs,
          hasError: makeErrorCase,
          correctEs: exEs,
          optionsEs: shuffleArray(options),
          explanationFa: makeErrorCase
            ? `در زمان ${tenseName}، برای «${matchedForm.pronoun}» صرف صحیح فعل «${verb.infinitive}» (${verb.translationFa}) شکل «${matchedForm.form}» است، نه «${decoyForm.form}».`
            : `این جمله کاملاً صحیح است! صرف فعل «${verb.infinitive}» در زمان ${tenseName} به شکل «${matchedForm.form}» دقیق به کار رفته (${example.fa}).`,
          ruleTipFa: `${matchedForm.pronoun} ← ${matchedForm.form} (${tenseName})`,
        });
      }
    }
  }

  // Mine article-gender agreement cases from vocabulary items starting with el / la
  for (const item of vocab) {
    const clean = item.es.trim();
    if (/^el\s+[a-záéíóúüñ]+$/i.test(clean) && !/^(el\s+agua|el\s+alma|el\s+problema|el\s+día|el\s+mapa)/i.test(clean)) {
      const noun = clean.slice(3).trim();
      const wrong = `Necesito la ${noun} hoy.`;
      const right = `Necesito el ${noun} hoy.`;
      cases.push({
        id: `dyn-gen-el-${item.id}`,
        level: item.level,
        shownEs: wrong,
        hasError: true,
        correctEs: right,
        optionsEs: shuffleArray([right, wrong, `Necesito los ${noun} hoy.`]),
        explanationFa: `کلمه «${clean}» (${item.fa}) مذکر است و باید با حرف تعریف el بیاید نه la.`,
        ruleTipFa: `مذکر مفرد ← el | مثال درست: ${right}`,
      });
    } else if (/^la\s+[a-záéíóúüñ]+$/i.test(clean) && !/^la\s+mano$/i.test(clean)) {
      const noun = clean.slice(3).trim();
      const right = `Busco la ${noun} ahora.`;
      const wrong = `Busco el ${noun} ahora.`;
      cases.push({
        id: `dyn-gen-la-${item.id}`,
        level: item.level,
        shownEs: right,
        hasError: false,
        correctEs: right,
        optionsEs: shuffleArray([right, wrong, `Busco las ${noun} ahora.`]),
        explanationFa: `کاملاً درست است! اسم «${clean}» (${item.fa}) مؤنث است و حرف تعریف la صحیح به کار رفته.`,
        ruleTipFa: `مؤنث مفرد ← la (${clean})`,
      });
    }
  }

  return cases;
}

interface QuestNode {
  id: string;
  sceneTitleFa: string;
  locationEs: string;
  narrationFa: string;
  dialogueEs: string;
  dialogueFa?: string;
  choices: Array<{
    textEs: string;
    translationFa: string;
    feedbackFa: string;
    nextId: string | null;
  }>;
}

const QUEST_STORIES: Array<{
  id: string;
  titleFa: string;
  subtitleFa: string;
  level: CefrLevel;
  nodes: Record<string, QuestNode>;
  startId: string;
}> = [
  {
    id: 'madrid-bookshop',
    titleFa: 'کتاب‌فروشی معلق مادرید',
    subtitleFa: 'راز یک کتاب قدیمی در کوچهٔ نزدیک پارک رتیرو',
    level: 'A2',
    startId: 'n1',
    nodes: {
      n1: {
        id: 'n1',
        sceneTitleFa: 'ورود به کتاب‌فروشی',
        locationEs: 'Librería del Viento · Madrid',
        narrationFa: 'در یک عصر بارانی وارد کتاب‌فروشی قدیمی می‌شوی. فروشنده با لبخند از تو می‌پرسد دنبال چه کتابی هستی.',
        dialogueEs: '¡Buenas tardes! ¿Buscas algún libro en especial o solo vienes a echar un vistazo?',
        dialogueFa: 'عصر بخیر! دنبال کتاب خاصی می‌گردی یا فقط آمدی نگاهی بیندازی؟',
        choices: [
          {
            textEs: 'Busco un libro de leyendas españolas, ¿me recomienda uno?',
            translationFa: 'دنبال کتاب افسانه‌های اسپانیایی هستم، یکی پیشنهاد می‌دهید؟',
            feedbackFa: 'عالی! «¿me recomienda uno?» بسیار مؤدبانه و طبیعی در اسپانیاست.',
            nextId: 'n2',
          },
          {
            textEs: 'Sí, solo miro un poco, muchas gracias.',
            translationFa: 'بله، فقط کمی نگاه می‌کنم، خیلی ممنون.',
            feedbackFa: 'کوتاه، واقعی و خیلی کاربردی در فروشگاه‌های مادرید.',
            nextId: 'n2',
          },
        ],
      },
      n2: {
        id: 'n2',
        sceneTitleFa: 'کلید طلایی لای صفحات',
        locationEs: 'El estante secreto',
        narrationFa: 'او کتابی با جلد مخملی روی میز می‌گذارد و می‌گوید اگر معمایش را حل کنی مال توست.',
        dialogueEs: 'Si resuelves el enigma de la primera página, te lo regalo con mucho gusto.',
        dialogueFa: 'اگر معمای صفحهٔ اول را حل کنی، با کمال میل آن را به تو هدیه می‌دهم.',
        choices: [
          {
            textEs: '¡Qué emocionante! Me encantaría intentarlo.',
            translationFa: 'چه هیجان‌انگیز! خیلی دوست دارم امتحانش کنم.',
            feedbackFa: '«Me encantaría + مصدر» یکی از خوش‌آهنگ‌ترین جملات اسپانیایی است.',
            nextId: null,
          },
          {
            textEs: '¿Podría darme una pequeña pista, por favor?',
            translationFa: 'می‌شود یک راهنمایی کوچک به من بدهید؟',
            feedbackFa: 'شرطی مؤدبانه با «¿Podría...?» بسیار محترمانه و حرفه‌ای است.',
            nextId: null,
          },
        ],
      },
    },
  },
  {
    id: 'barcelona-train',
    titleFa: 'قطار ساحلی زیر نور ماه',
    subtitleFa: 'گفت‌وگو با همسفر در مسیر بارسلونا تا والنسیا',
    level: 'B1',
    startId: 't1',
    nodes: {
      t1: {
        id: 't1',
        sceneTitleFa: 'کنار پنجرهٔ دریا',
        locationEs: 'Estación de Sants · Barcelona',
        narrationFa: 'سوار قطار ساحلی می‌شوی. همسفرت به صندلی خالی کنارت اشاره می‌کند.',
        dialogueEs: 'Perdona, ¿está libre este asiento junto a la ventanilla?',
        dialogueFa: 'ببخشید، این صندلی کنار پنجره خالی است؟',
        choices: [
          {
            textEs: 'Sí, claro, siéntate sin problema.',
            translationFa: 'بله حتماً، راحت بنشین.',
            feedbackFa: 'لحن دوستانه و رایج میان جوانان اسپانیا.',
            nextId: 't2',
          },
          {
            textEs: 'Sí, está libre. ¿También viajas a Valencia?',
            translationFa: 'بله خالی است. تو هم به والنسیا می‌روی؟',
            feedbackFa: 'شروع عالی برای ادامه دادن یک مکالمه طبیعی در سفر!',
            nextId: 't2',
          },
        ],
      },
      t2: {
        id: 't2',
        sceneTitleFa: 'پیشنهاد پائیا در مقصد',
        locationEs: 'Camino al Mediterráneo',
        narrationFa: 'او می‌خواهد بهترین رستوران شهر را برای پائیا معرفی کند.',
        dialogueEs: 'Cuando lleguemos, te recomiendo un sitio increíble para probar la paella auténtica.',
        dialogueFa: 'وقتی رسیدیم، یک جای فوق‌العاده برای امتحان کردن پائیای اصیل به تو معرفی می‌کنم.',
        choices: [
          {
            textEs: '¡Me parece un plan genial! Apunto el nombre ahora mismo.',
            translationFa: 'برنامهٔ فوق‌العاده‌ای است! الان اسمش را یادداشت می‌کنم.',
            feedbackFa: 'عبارت کاملاً اصیل اسپانیایی (es-ES)!',
            nextId: null,
          },
          {
            textEs: 'Qué amable eres, gracias por el consejo.',
            translationFa: 'چقدر مهربان هستی، ممنون از راهنمایی‌ات.',
            feedbackFa: 'گرم، طبیعی و بی‌نقص!',
            nextId: null,
          },
        ],
      },
    },
  },
  {
    id: 'granada-teahouse',
    titleFa: 'چای‌خانهٔ حیاط نارنج گرانادا',
    subtitleFa: 'سفارش دمنوش و گپ دوستانه در محلهٔ تاریخی آلبایسین',
    level: 'A1',
    startId: 'g1',
    nodes: {
      g1: {
        id: 'g1',
        sceneTitleFa: 'عصر در حیاط کاشی‌کاری‌شده',
        locationEs: 'Tetería del Albaicín · Granada',
        narrationFa: 'صدای فوارهٔ آب و بوی بهارنارنج فضا را پر کرده. گارسون با منو نزدیک می‌شود.',
        dialogueEs: '¡Hola! ¿Qué te apetece tomar esta tarde?',
        dialogueFa: 'سلام! امروز عصر دلت می‌خواهد چه چیزی بنوشی؟',
        choices: [
          {
            textEs: 'Me apetece un té con hierbabuena, por favor.',
            translationFa: 'لطفاً یک چای نعنا می‌خواهم.',
            feedbackFa: 'در اسپانیا «Me apetece...» طبیعی‌ترین شکل سفارش و بیان میل است.',
            nextId: 'g2',
          },
          {
            textEs: '¿Qué infusión me recomiendas?',
            translationFa: 'کدام دمنوش را پیشنهاد می‌کنی؟',
            feedbackFa: 'عالی! سؤال کوتاه، خوش‌لحن و بسیار پرکاربرد.',
            nextId: 'g2',
          },
        ],
      },
      g2: {
        id: 'g2',
        sceneTitleFa: 'تماشای غروب آلامبرا',
        locationEs: 'Mirador de San Nicolás',
        narrationFa: 'دوست جدیدت پیشنهاد می‌دهد بعد از چای برای تماشای غروب بالای تپه بروید.',
        dialogueEs: '¿Te vienes a ver el atardecer en el mirador? Hoy el cielo está precioso.',
        dialogueFa: 'میای برویم بالای سکوی تماشا غروب را ببینیم؟ امروز آسمان خیلی زیباست.',
        choices: [
          {
            textEs: '¡Por supuesto! Vamos cuando quieras.',
            translationFa: 'البته که بله! هر وقت بخواهی برویم.',
            feedbackFa: '«¡Por supuesto!» یعنی «حتماً!» با انرژی بالا.',
            nextId: null,
          },
          {
            textEs: 'Sí, en cinco minutos salimos, solo pido la cuenta.',
            translationFa: 'بله، پنج دقیقه دیگر می‌رویم، فقط صورت‌حساب را می‌گیرم.',
            feedbackFa: '«pedir la cuenta» یکی از مهم‌ترین عبارت‌های کافه‌ای اسپانیاست.',
            nextId: null,
          },
        ],
      },
    },
  },
  {
    id: 'seville-tapas',
    titleFa: 'شب تاپاس در سویل',
    subtitleFa: 'چشیدن طعم‌های اصیل اندلس همراه با نوای گیتار',
    level: 'A2',
    startId: 's1',
    nodes: {
      s1: {
        id: 's1',
        sceneTitleFa: 'سفارش روی تراس آفتابی',
        locationEs: 'Barrio de Triana · Sevilla',
        narrationFa: 'میزی پر از طعم‌های تازه در کنار رودخانه. پیشخدمت با انرژی سراغ میزت می‌آید.',
        dialogueEs: 'Buenas noches, ¿vais a compartir unas raciones o pedís tapas sueltas?',
        dialogueFa: 'شب بخیر، قرار است چند پرس اشتراکی سفارش بدهید یا تاپاس تکی می‌گیرید؟',
        choices: [
          {
            textEs: 'Preferimos compartir tres raciones para probar un poco de todo.',
            translationFa: 'ترجیح می‌دهیم سه پرس اشتراکی سفارش دهیم تا همه را امتحان کنیم.',
            feedbackFa: 'دقیقاً فرهنگ واقعی خوردن تاپاس در اسپانیا!',
            nextId: 's2',
          },
          {
            textEs: 'Tráenos unas tapas típicas de la casa, por favor.',
            translationFa: 'لطفاً چند تاپاس مخصوص همین‌جا برایمان بیاورید.',
            feedbackFa: 'سفارش خیلی مطمئن و اسپانیایی!',
            nextId: 's2',
          },
        ],
      },
      s2: {
        id: 's2',
        sceneTitleFa: 'تعریف از غذا',
        locationEs: 'La mesa junto al río',
        narrationFa: 'غذاها با عطر عالی می‌رسند و سرآشپز لبخندزنان می‌پرسد چطور بوده است.',
        dialogueEs: '¿Qué os ha parecido la tortilla de patatas?',
        dialogueFa: 'تورتیای سیب‌زمینی به نظرتان چطور بود؟',
        choices: [
          {
            textEs: '¡Está riquísima! Es la mejor que he probado.',
            translationFa: 'فوق‌العاده خوشمزه است! بهترین چیزی است که امتحان کرده‌ام.',
            feedbackFa: 'در اسپانیا برای تعریف از غذا از «¡Está riquísimo/a!» استفاده می‌کنند.',
            nextId: null,
          },
          {
            textEs: 'Todo está delicioso, muchas gracias.',
            translationFa: 'همه‌چیز بسیار لذیذ است، خیلی ممنون.',
            feedbackFa: 'مودبانه و دقیق — با estar برای طعم غذا در لحظه.',
            nextId: null,
          },
        ],
      },
    },
  },
  {
    id: 'valencia-market',
    titleFa: 'بازار صبح والنسیا',
    subtitleFa: 'خرید میوه تازه و گفت‌وگو با فروشنده‌های پرانرژی',
    level: 'A1',
    startId: 'v1',
    nodes: {
      v1: {
        id: 'v1',
        sceneTitleFa: 'غرفهٔ پرتقال‌های شیرین',
        locationEs: 'Mercado Central · Valencia',
        narrationFa: 'بازار پر از رنگ و نور صبحگاهی است. فروشنده لبخند می‌زند.',
        dialogueEs: '¡Buenos días! Hoy tengo unas naranjas recién cogidas. ¿Cuántas te pongo?',
        dialogueFa: 'روز بخیر! امروز پرتقال‌های تازه‌چیده‌شده دارم. چقدر برایت بگذارم؟',
        choices: [
          {
            textEs: 'Ponme un kilo, por favor. ¿A cuánto están?',
            translationFa: 'لطفاً یک کیلو بدهید. قیمتش چقدر است؟',
            feedbackFa: 'در اسپانیا «Ponme...» و «¿A cuánto están?» بسیار رایجند.',
            nextId: 'v2',
          },
          {
            textEs: 'Dame medio kilo y también unos fresones.',
            translationFa: 'نیم کیلو به من بده و چند توت‌فرنگی درشت هم.',
            feedbackFa: 'طبیعی و روان برای خرید روزمره.',
            nextId: 'v2',
          },
        ],
      },
      v2: {
        id: 'v2',
        sceneTitleFa: 'پرداخت و خداحافظی',
        locationEs: 'Plaza del Mercado',
        narrationFa: 'فروشنده پاکت را می‌بندد و می‌پرسد چطور پرداخت می‌کنی.',
        dialogueEs: 'Son tres euros con cincuenta. ¿Pagas con tarjeta o en efectivo?',
        dialogueFa: 'می‌شود سه یورو و پنجاه سنت. با کارت پرداخت می‌کنی یا نقدی؟',
        choices: [
          {
            textEs: 'Con tarjeta, por favor. ¡Que tengas un buen día!',
            translationFa: 'با کارت لطفاً. روز خوبی داشته باشی!',
            feedbackFa: '«¡Que tengas un buen día!» خداحافظی گرم اسپانیایی با Subjuntivo.',
            nextId: null,
          },
          {
            textEs: 'Aquí tienes en efectivo. ¡Muchas gracias!',
            translationFa: 'بفرمایید نقدی. خیلی ممنون!',
            feedbackFa: 'عبارت دقیق و آماده استفاده در هر فروشگاهی!',
            nextId: null,
          },
        ],
      },
    },
  },
  {
    id: 'toledo-bridge',
    titleFa: 'پل ساعت‌سازان تولدو',
    subtitleFa: 'یافتن آدرس کارگاه قدیمی ساعت‌سازی روی تپه‌های سنگی',
    level: 'B2',
    startId: 'to1',
    nodes: {
      to1: {
        id: 'to1',
        sceneTitleFa: 'کوچه‌های پیچ‌درپیچ',
        locationEs: 'Puente de San Martín · Toledo',
        narrationFa: 'مه عصرگاهی روی پل سنگی نشسته. یک راهنمای محلی به سمت تو می‌آید.',
        dialogueEs: 'Parece que buscas el taller del relojero. Si quieres, te indico el camino más corto.',
        dialogueFa: 'به‌نظر می‌رسد دنبال کارگاه ساعت‌ساز می‌گردی. اگر بخواهی کوتاه‌ترین مسیر را نشانت می‌دهم.',
        choices: [
          {
            textEs: 'Te lo agradecería un montón, porque me he perdido un poco.',
            translationFa: 'بی‌نهایت ممنون می‌شوم چون کمی راهم را گم کرده‌ام.',
            feedbackFa: '«un montón» اصطلاح کاملاً اسپانیایی (es-ES) و دوست‌داشتنی است.',
            nextId: 'to2',
          },
          {
            textEs: 'Sí, por favor. ¿Queda muy lejos de aquí?',
            translationFa: 'بله لطفاً. از اینجا خیلی دور است؟',
            feedbackFa: 'فعل quedar برای فاصله مکانی بسیار طبیعی است.',
            nextId: 'to2',
          },
        ],
      },
      to2: {
        id: 'to2',
        sceneTitleFa: 'راز برج ساعت',
        locationEs: 'El callejón del reloj',
        narrationFa: 'در کارگاه باز است و چرخ‌دنده‌های برنجی زیر نور شمع می‌درخشند.',
        dialogueEs: 'Llegas justo a tiempo: cada noche, al dar las ocho, este reloj cuenta una historia.',
        dialogueFa: 'درست به‌موقع رسیدی: هر شب سر ساعت هشت، این ساعت یک داستان تعریف می‌کند.',
        choices: [
          {
            textEs: 'Ojalá pueda escucharla entera. ¡Qué lugar tan mágico!',
            translationFa: 'کاش بتوانم کامل گوشش بدهم. چه جای جادویی!',
            feedbackFa: 'استفاده بی‌نقص از «ojalá pueda» (Subjuntivo)!',
            nextId: null,
          },
          {
            textEs: 'No me lo perdería por nada del mundo.',
            translationFa: 'به هیچ قیمتی از دستش نمی‌دهم.',
            feedbackFa: 'عبارت سطح بالای B2 و بسیار طبیعی در اسپانیا!',
            nextId: null,
          },
        ],
      },
    },
  },
];

export function computeBlitzScore(basePoints: number, combo: number): number {
  const safeBase = Math.max(0, Math.round(basePoints));
  const multiplier = Math.min(4, Math.max(1, 1 + Math.floor(combo / 3)));
  return safeBase * multiplier;
}

interface BlitzRoundItem {
  id: string;
  promptEs: string;
  answerFa: string;
  optionsFa: string[];
  level: CefrLevel;
}

function buildFreshBlitzPool(vocab: VocabItem[]): BlitzRoundItem[] {
  const source = vocab.filter((v) => v.es && v.fa);
  const seen = new Set(loadSeenList(SEEN_BLITZ_KEY));
  let unseen = shuffleArray(source.filter((v) => !seen.has(v.id)));
  if (unseen.length < Math.min(10, source.length)) {
    saveSeenList(SEEN_BLITZ_KEY, []);
    unseen = shuffleArray(source);
  }
  const orderedSource = [
    ...unseen,
    ...shuffleArray(source.filter((v) => seen.has(v.id))),
  ].slice(0, 45);

  return orderedSource.map((item) => {
    const otherFa = shuffleArray(
      source.filter((cand) => cand.fa.trim() !== item.fa.trim()).map((cand) => cand.fa)
    );
    const distractors: string[] = [];
    for (const fa of otherFa) {
      if (!distractors.includes(fa) && fa !== item.fa) {
        distractors.push(fa);
      }
      if (distractors.length === 3) break;
    }
    return {
      id: item.id,
      promptEs: item.es,
      answerFa: item.fa,
      optionsFa: shuffleArray([item.fa, ...distractors]),
      level: item.level,
    };
  });
}

function pickDetectiveRound(allCases: DetectiveCase[], roundSize = 8): DetectiveCase[] {
  const seen = new Set(loadSeenList(SEEN_DETECTIVE_KEY));
  let unseen = shuffleArray(allCases.filter((c) => !seen.has(c.id)));
  if (unseen.length < Math.min(roundSize, allCases.length)) {
    saveSeenList(SEEN_DETECTIVE_KEY, []);
    unseen = shuffleArray(allCases);
  }
  const picked = unseen.slice(0, Math.min(roundSize, unseen.length)).map((c) => ({
    ...c,
    optionsEs: shuffleArray(c.optionsEs),
  }));
  saveSeenList(
    SEEN_DETECTIVE_KEY,
    [...loadSeenList(SEEN_DETECTIVE_KEY), ...picked.map((p) => p.id)]
  );
  return picked;
}

interface CreativeGamesPanelProps {
  mode: CreativeGameMode;
  uiLang: UiLanguage;
  vocab: VocabItem[];
  grammar?: GrammarLesson[];
  verbs?: VerbEntry[];
  onEarnXp: (xp: number) => void;
  onLogMistake?: (item: NewMistakeInput) => void;
  onTapWord: TapWordHandler;
  onAudioError: (msg: string) => void;
}

export const CreativeGamesPanel: React.FC<CreativeGamesPanelProps> = ({
  mode,
  uiLang,
  vocab,
  grammar = [],
  verbs = [],
  onEarnXp,
  onLogMistake,
  onTapWord,
  onAudioError,
}) => {
  const isFa = uiLang === 'fa';

  // --- Detective State (AI-generated + non-repeating fallback every round!) ---
  const allDetectiveCases = useMemo(
    () => buildDynamicDetectivePool(grammar, verbs, vocab),
    [grammar, verbs, vocab]
  );
  const [detRound, setDetRound] = useState<DetectiveCase[]>([]);
  const [detLoading, setDetLoading] = useState(false);
  const [detIndex, setDetIndex] = useState(0);
  const [detVerdict, setDetVerdict] = useState<'none' | 'ok' | 'fix'>('none');
  const [detPickedOption, setDetPickedOption] = useState<string | null>(null);
  const [detScore, setDetScore] = useState(0);
  const [detDone, setDetDone] = useState(false);
  const detReqTokenRef = useRef(0);

  const generateFreshDetectiveRound = async () => {
    const token = ++detReqTokenRef.current;
    setDetLoading(true);
    setDetIndex(0);
    setDetVerdict('none');
    setDetPickedOption(null);
    setDetScore(0);
    setDetDone(false);

    const seenEs = loadSeenList(SEEN_DETECTIVE_ES_KEY);
    const seenEsSet = new Set(seenEs.map((s) => s.trim().toLowerCase()));
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);

    try {
      const res = await apiFetch('/api/games/detective', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          excludeSentences: seenEs.slice(-30),
          count: 8,
        }),
      });
      if (!res.ok) throw new Error('detective-api-error');
      const data = (await res.json()) as { cases?: DetectiveCase[] };
      const freshCases = Array.isArray(data.cases)
        ? data.cases.filter(
            (c) =>
              c &&
              typeof c.shownEs === 'string' &&
              c.shownEs.trim() &&
              typeof c.correctEs === 'string' &&
              c.correctEs.trim() &&
              Array.isArray(c.optionsEs) &&
              c.optionsEs.length >= 2 &&
              !seenEsSet.has(c.shownEs.trim().toLowerCase())
          )
        : [];
      if (freshCases.length === 0) throw new Error('detective-api-empty');
      if (token !== detReqTokenRef.current) return;

      let roundCases = freshCases.slice(0, 8);
      if (roundCases.length < 8) {
        const offlineFill = pickDetectiveRound(
          allDetectiveCases.filter((c) => !seenEsSet.has(c.shownEs.trim().toLowerCase())),
          8 - roundCases.length
        );
        roundCases = [...roundCases, ...offlineFill];
      }
      saveSeenList(SEEN_DETECTIVE_ES_KEY, [
        ...seenEs,
        ...roundCases.map((c) => c.shownEs.trim()),
      ]);
      setDetRound(roundCases);
    } catch {
      if (token !== detReqTokenRef.current) return;
      const picked = pickDetectiveRound(allDetectiveCases, 8);
      saveSeenList(SEEN_DETECTIVE_ES_KEY, [
        ...seenEs,
        ...picked.map((c) => c.shownEs.trim()),
      ]);
      setDetRound(picked);
    } finally {
      window.clearTimeout(timeoutId);
      if (token === detReqTokenRef.current) {
        setDetLoading(false);
      }
    }
  };

  useEffect(() => {
    if (mode === 'detective' && detRound.length === 0 && !detLoading) {
      void generateFreshDetectiveRound();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // --- Blitz State (fresh shuffled unseen words every replay!) ---
  const [blitzPool, setBlitzPool] = useState<BlitzRoundItem[]>(() => buildFreshBlitzPool(vocab));
  const [blitzRunning, setBlitzRunning] = useState(false);
  const [blitzTimeLeft, setBlitzTimeLeft] = useState(60);
  const [blitzHearts, setBlitzHearts] = useState(3);
  const [blitzCombo, setBlitzCombo] = useState(0);
  const [blitzScore, setBlitzScore] = useState(0);
  const [blitzIndex, setBlitzIndex] = useState(0);
  const [blitzAnswered, setBlitzAnswered] = useState<string | null>(null);
  const [blitzFinished, setBlitzFinished] = useState(false);
  const blitzTimerRef = useRef<number | null>(null);
  const blitzAdvanceTimeoutRef = useRef<number | null>(null);

  // --- Quest State (generates a brand-new story every round, no manual picker!) ---
  type ActiveQuestStory = (typeof QUEST_STORIES)[number];
  const [activeQuest, setActiveQuest] = useState<ActiveQuestStory | null>(null);
  const [questLoading, setQuestLoading] = useState(false);
  const [questNodeId, setQuestNodeId] = useState<string>('s1');
  const [questLastFeedback, setQuestLastFeedback] = useState<{
    feedbackFa: string;
    nextId: string | null;
  } | null>(null);
  const [questCompleted, setQuestCompleted] = useState(false);
  const [questDialogueFaFallback, setQuestDialogueFaFallback] = useState<Record<string, string>>({});
  const questReqTokenRef = useRef(0);

  const pickFallbackQuest = (excludeTitles: string[]): ActiveQuestStory => {
    const excludedSet = new Set(excludeTitles);
    const unseen = QUEST_STORIES.filter((q) => !excludedSet.has(q.titleFa));
    const pool = unseen.length > 0 ? unseen : QUEST_STORIES;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const generateFreshQuest = async () => {
    const token = ++questReqTokenRef.current;
    setQuestLoading(true);
    setQuestCompleted(false);
    setQuestLastFeedback(null);
    const seenTitles = loadSeenList(SEEN_QUEST_KEY);
    const levels: CefrLevel[] = ['A1', 'A2', 'B1', 'B2'];
    const targetLevel = levels[Math.floor(Math.random() * levels.length)];
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);
    try {
      const res = await apiFetch('/api/games/quest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ level: targetLevel, excludeTitles: seenTitles.slice(-16) }),
      });
      if (!res.ok) throw new Error('quest-api-error');
      const data = (await res.json()) as ActiveQuestStory;
      if (!data || !data.nodes || !Object.keys(data.nodes).length) {
        throw new Error('quest-api-empty');
      }
      if (token !== questReqTokenRef.current) return;
      saveSeenList(SEEN_QUEST_KEY, [...seenTitles, data.titleFa].slice(-30));
      setActiveQuest(data);
      setQuestNodeId(data.nodes[data.startId] ? data.startId : Object.keys(data.nodes)[0]);
    } catch {
      if (token !== questReqTokenRef.current) return;
      const fallback = pickFallbackQuest(seenTitles);
      saveSeenList(SEEN_QUEST_KEY, [...seenTitles, fallback.titleFa].slice(-30));
      setActiveQuest(fallback);
      setQuestNodeId(fallback.startId);
    } finally {
      window.clearTimeout(timeoutId);
      if (token === questReqTokenRef.current) {
        setQuestLoading(false);
      }
    }
  };

  useEffect(() => {
    if (mode === 'quest' && !activeQuest && !questLoading) {
      void generateFreshQuest();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  useEffect(() => {
    if (mode !== 'quest' || !activeQuest) return;
    const currentNode = activeQuest.nodes[questNodeId] || activeQuest.nodes[activeQuest.startId];
    const esText = currentNode?.dialogueEs?.trim();
    if (!currentNode || !esText) return;
    if (currentNode.dialogueFa && /[\u0600-\u06FF]/.test(currentNode.dialogueFa)) return;
    const key = `${activeQuest.id}:${questNodeId}`;
    if (questDialogueFaFallback[key]) return;
    let cancelled = false;
    apiFetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: esText, targetLang: 'fa', streamPreview: true }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { translation?: string } | null) => {
        if (cancelled) return;
        const tr = data?.translation?.trim();
        if (tr) {
          setQuestDialogueFaFallback((prev) => (prev[key] === tr ? prev : { ...prev, [key]: tr }));
        }
      })
      .catch(() => {
        // Ignore transient offline fallback errors; dialogueEs remains visible.
      });
    return () => {
      cancelled = true;
    };
  }, [mode, activeQuest, questNodeId, questDialogueFaFallback]);

  useEffect(() => {
    if (mode !== 'blitz' || !blitzRunning) {
      if (blitzTimerRef.current) {
        window.clearInterval(blitzTimerRef.current);
        blitzTimerRef.current = null;
      }
      return;
    }
    blitzTimerRef.current = window.setInterval(() => {
      setBlitzTimeLeft((prev) => {
        if (prev <= 1) {
          setBlitzRunning(false);
          setBlitzFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (blitzTimerRef.current) {
        window.clearInterval(blitzTimerRef.current);
        blitzTimerRef.current = null;
      }
      if (blitzAdvanceTimeoutRef.current) {
        window.clearTimeout(blitzAdvanceTimeoutRef.current);
        blitzAdvanceTimeoutRef.current = null;
      }
    };
  }, [mode, blitzRunning]);

  // ================== MODE 1: DETECTIVE ==================
  if (mode === 'detective') {
    const item = detRound[detIndex];
    const resolved = detVerdict === 'ok' || detPickedOption !== null;
    const casePassed = item
      ? item.hasError
        ? detPickedOption === item.correctEs
        : detVerdict === 'ok'
      : false;

    const startFreshDetectiveRound = () => {
      playSfx('pop');
      void generateFreshDetectiveRound();
    };

    const handleVerdict = (claimsCorrect: boolean) => {
      if (!item || resolved) return;
      if (claimsCorrect) {
        if (!item.hasError) {
          setDetVerdict('ok');
          setDetScore((s) => s + 1);
          playSfx('correct');
          onEarnXp(15);
        } else {
          setDetVerdict('fix');
          playSfx('wrong');
          onLogMistake?.({
            wrongText: item.shownEs,
            correctedText: item.correctEs,
            category: 'grammar',
            sourceLabel: isFa ? 'کارآگاه خطا' : 'Error Detective',
            promptContext: isFa ? 'تشخیص درست/غلط جمله اسپانیایی' : 'Spotting sentence errors',
            explanationFa: item.explanationFa,
            ruleTipFa: item.ruleTipFa,
            level: item.level,
          });
        }
      } else {
        setDetVerdict('fix');
        playSfx('pop');
      }
    };

    const handlePickFix = (optionEs: string) => {
      if (!item || detPickedOption !== null) return;
      setDetPickedOption(optionEs);
      const isRight = optionEs === item.correctEs;
      playSfx(isRight ? 'correct' : 'wrong');
      if (isRight) {
        setDetScore((s) => s + 1);
        onEarnXp(20);
      } else {
        onLogMistake?.({
          wrongText: optionEs,
          correctedText: item.correctEs,
          category: 'grammar',
          sourceLabel: isFa ? 'کارآگاه خطا' : 'Error Detective',
          promptContext: item.shownEs,
          explanationFa: item.explanationFa,
          ruleTipFa: item.ruleTipFa,
          level: item.level,
        });
      }
    };

    if (detLoading || (detRound.length === 0 && !detDone)) {
      return (
        <section className="rounded-3xl border border-purple-200/80 dark:border-purple-800/70 bg-white dark:bg-[#17112E] p-8 sm:p-10 text-center space-y-3 shadow-sm">
          <Loader2 className="mx-auto h-9 w-9 animate-spin text-fuchsia-600 dark:text-amber-300" />
          <h3 className="text-sm sm:text-base font-extrabold text-purple-950 dark:text-white">
            {isFa ? 'در حال ساخت پرونده‌های کاملاً جدید کارآگاه خطا...' : 'Generating fresh Error Detective cases...'}
          </h3>
          <p className="text-xs text-slate-600 dark:text-purple-200/80">
            {isFa
              ? 'هر دور جملات و دام‌های گرامری کاملاً تازه و غیرتکراری برای تو آماده می‌شود.'
              : 'Every round creates unique sentences and grammar traps.'}
          </p>
        </section>
      );
    }

    if (detDone || !item) {
      return (
        <section className="rounded-3xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] p-6 text-center space-y-4">
          <Trophy className="mx-auto h-12 w-12 text-amber-500" />
          <h3 className="text-xl font-black text-purple-950 dark:text-white">
            {isFa ? 'این سری پرونده‌ها تمام شد!' : 'Cases Solved!'}
          </h3>
          <p className="text-sm text-slate-600 dark:text-purple-200 tabular-nums">
            {isFa
              ? `امتیاز تو: ${detScore} از ${detRound.length} (دور بعدی با پرونده‌های کاملاً جدید!)`
              : `Score: ${detScore} / ${detRound.length}`}
          </p>
          <button
            type="button"
            onClick={startFreshDetectiveRound}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-2xl bg-gradient-to-l from-purple-700 to-fuchsia-600 px-5 text-sm font-bold text-white"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{isFa ? 'دور جدید با پرونده‌های تازه' : 'New fresh cases'}</span>
          </button>
        </section>
      );
    }

    return (
      <section className="rounded-3xl border border-purple-200/80 dark:border-purple-800/70 bg-white dark:bg-[#17112E] p-5 sm:p-6 space-y-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SearchCheck className="h-5 w-5 text-fuchsia-600 dark:text-amber-300" />
            <h3 className="text-base sm:text-lg font-extrabold text-purple-950 dark:text-white">
              {isFa ? 'کارآگاه خطا' : 'Error Detective'}
            </h3>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={startFreshDetectiveRound}
              className="text-[11px] font-bold text-purple-700 dark:text-amber-300 hover:underline inline-flex items-center gap-1"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{isFa ? 'پرونده‌های جدید' : 'Shuffle'}</span>
            </button>
            <span className="text-xs font-bold tabular-nums text-slate-600 dark:text-purple-200">
              {detIndex + 1} / {detRound.length} · {item.level}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-purple-200 dark:border-purple-800 bg-[#FCFAFF] dark:bg-[#120C23] p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <p
              dir="ltr"
              lang="es"
              className="font-es text-lg sm:text-xl font-extrabold text-purple-950 dark:text-white leading-relaxed text-start"
            >
              <ClickableSpanishText
                text={item.shownEs}
                onTapWord={onTapWord}
                sourceLabel={isFa ? 'کارآگاه خطا' : 'Error Detective'}
              />
            </p>
            <SpeakButton text={item.correctEs} compact onError={onAudioError} />
          </div>
          <p className="text-xs text-slate-500 dark:text-purple-300/80">
            {isFa
              ? 'به فعل، حرف اضافه، مذکر/مؤنث و املای اسپانیایی دقت کن!'
              : 'Inspect verbs, prepositions, gender agreement and spelling.'}
          </p>
        </div>

        {detVerdict === 'none' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleVerdict(true)}
              className="min-h-[52px] rounded-2xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/35 px-4 text-sm font-extrabold text-emerald-900 dark:text-emerald-100 flex items-center justify-center gap-2 transition-colors"
            >
              <CheckCircle2 className="h-4.5 w-4.5" />
              <span>{isFa ? 'جمله کاملاً صحیح است' : 'Sentence is correct'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleVerdict(false)}
              className="min-h-[52px] rounded-2xl border border-rose-300 dark:border-rose-700 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/35 px-4 text-sm font-extrabold text-rose-900 dark:text-rose-100 flex items-center justify-center gap-2 transition-colors"
            >
              <XCircle className="h-4.5 w-4.5" />
              <span>{isFa ? 'یک اشتباه در جمله هست' : 'There is a mistake'}</span>
            </button>
          </div>
        )}

        {detVerdict === 'fix' && detPickedOption === null && (
          <div className="space-y-2.5">
            <p className="text-xs sm:text-sm font-bold text-purple-900 dark:text-amber-200">
              {item.hasError
                ? isFa
                  ? 'حالا شکل درست جمله را انتخاب کن:'
                  : 'Pick the exact corrected sentence:'
                : isFa
                  ? 'یک بار دیگر شکل صحیح را انتخاب کن:'
                  : 'Pick the accurate form:'}
            </p>
            <div className="space-y-2">
              {item.optionsEs.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handlePickFix(opt)}
                  dir="ltr"
                  className="w-full min-h-[48px] rounded-2xl border border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-[#1E1638] hover:border-purple-600 px-4 py-2.5 font-es text-sm font-bold text-purple-950 dark:text-white text-start transition-colors"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {resolved && (
          <div
            className={`rounded-2xl border p-4 space-y-2 ${
              casePassed
                ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/80 dark:bg-emerald-950/30'
                : 'border-amber-300 dark:border-amber-700 bg-amber-50/80 dark:bg-amber-950/30'
            }`}
          >
            <p className="text-xs sm:text-sm font-extrabold text-purple-950 dark:text-white">
              {casePassed
                ? isFa
                  ? 'آفرین کارآگاه! دقیق تشخیص دادی.'
                  : 'Spot on!'
                : isFa
                  ? 'نکتهٔ طلایی این پرونده:'
                  : 'Key takeaway:'}
            </p>
            <div className="flex items-center justify-between gap-2">
              <p dir="ltr" className="font-es text-sm font-bold text-emerald-800 dark:text-emerald-200">
                {item.correctEs}
              </p>
              <SpeakButton text={item.correctEs} compact onError={onAudioError} />
            </div>
            <p className="text-xs sm:text-sm leading-7 text-slate-700 dark:text-purple-100">
              {item.explanationFa}
            </p>
            <p className="text-xs font-semibold text-purple-800 dark:text-amber-200">
              {item.ruleTipFa}
            </p>
            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  playSfx('pop');
                  if (detIndex + 1 >= detRound.length) {
                    setDetDone(true);
                    playSfx('fanfare');
                  } else {
                    setDetIndex((i) => i + 1);
                    setDetVerdict('none');
                    setDetPickedOption(null);
                  }
                }}
                className="min-h-[42px] rounded-xl bg-gradient-to-l from-purple-700 to-fuchsia-600 px-5 text-xs sm:text-sm font-bold text-white"
              >
                {detIndex + 1 >= detRound.length
                  ? isFa
                    ? 'مشاهده نتیجه'
                    : 'See results'
                  : isFa
                    ? 'پرونده بعدی'
                    : 'Next case'}
              </button>
            </div>
          </div>
        )}
      </section>
    );
  }

  // ================== MODE 2: 60s BLITZ ==================
  if (mode === 'blitz') {
    const startBlitz = () => {
      if (blitzAdvanceTimeoutRef.current) {
        window.clearTimeout(blitzAdvanceTimeoutRef.current);
        blitzAdvanceTimeoutRef.current = null;
      }
      playSfx('pop');
      setBlitzPool(buildFreshBlitzPool(vocab));
      setBlitzTimeLeft(60);
      setBlitzHearts(3);
      setBlitzCombo(0);
      setBlitzScore(0);
      setBlitzIndex(0);
      setBlitzAnswered(null);
      setBlitzFinished(false);
      setBlitzRunning(true);
    };

    const current = blitzPool[blitzIndex % Math.max(1, blitzPool.length)];
    const multiplier = Math.min(4, 1 + Math.floor(blitzCombo / 3));

    const handleBlitzPick = (opt: string) => {
      if (!blitzRunning || !current || blitzAnswered) return;
      setBlitzAnswered(opt);
      saveSeenList(SEEN_BLITZ_KEY, [...loadSeenList(SEEN_BLITZ_KEY), current.id]);
      const ok = opt === current.answerFa;
      let survived = true;
      if (ok) {
        const nextCombo = blitzCombo + 1;
        setBlitzCombo(nextCombo);
        const gain = computeBlitzScore(10, nextCombo);
        setBlitzScore((s) => s + gain);
        playSfx('correct');
        onEarnXp(4);
      } else {
        setBlitzCombo(0);
        const nextHearts = Math.max(0, blitzHearts - 1);
        setBlitzHearts(nextHearts);
        playSfx('wrong');
        onLogMistake?.({
          wrongText: `${current.promptEs} ≠ ${opt}`,
          correctedText: `${current.promptEs} = ${current.answerFa}`,
          category: 'vocab',
          sourceLabel: isFa ? 'دوئل ۶۰ ثانیه‌ای' : '60s Blitz',
          explanationFa: isFa
            ? `معنی درست «${current.promptEs}» در اسپانیایی «${current.answerFa}» است.`
            : `${current.promptEs} means ${current.answerFa}.`,
          level: current.level,
        });
        if (nextHearts <= 0) {
          survived = false;
          setBlitzRunning(false);
          setBlitzFinished(true);
        }
      }
      if (blitzAdvanceTimeoutRef.current) {
        window.clearTimeout(blitzAdvanceTimeoutRef.current);
      }
      blitzAdvanceTimeoutRef.current = window.setTimeout(() => {
        blitzAdvanceTimeoutRef.current = null;
        setBlitzAnswered(null);
        if (survived) {
          setBlitzIndex((i) => i + 1);
        }
      }, 360);
    };

    if (!blitzRunning && !blitzFinished) {
      return (
        <section className="rounded-3xl border border-purple-200/80 dark:border-purple-800/70 bg-gradient-to-br from-purple-700 via-indigo-700 to-violet-800 text-white p-6 sm:p-8 text-center space-y-4 shadow-lg">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-amber-400/20 border border-amber-300/60 flex items-center justify-center">
            <Zap className="h-8 w-8 text-amber-300" />
          </div>
          <h3 className="text-xl sm:text-2xl font-black">
            {isFa ? 'دوئل سریع ۶۰ ثانیه‌ای' : '60-Second Blitz Duel'}
          </h3>
          <p className="text-xs sm:text-sm text-purple-100 max-w-md mx-auto leading-relaxed">
            {isFa
              ? 'هر بار با واژگان تازه و تصادفی! ۶۰ ثانیه وقت و ۳ قلب داری؛ با پاسخ‌های پیاپی درست ضریب امتیاز تا ×۴ بالا می‌رود.'
              : 'Fresh random words every run! 60 seconds, 3 hearts, and up to ×4 combo multiplier.'}
          </p>
          <button
            type="button"
            onClick={startBlitz}
            className="min-h-[48px] inline-flex items-center gap-2 rounded-2xl bg-amber-300 hover:bg-amber-200 px-6 text-sm font-black text-slate-900 shadow-md transition-colors"
          >
            <Zap className="h-4 w-4" />
            <span>{isFa ? 'شروع دوئل!' : 'Start Blitz!'}</span>
          </button>
        </section>
      );
    }

    if (blitzFinished) {
      return (
        <section className="rounded-3xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] p-6 sm:p-8 text-center space-y-4">
          <Trophy className="mx-auto h-12 w-12 text-amber-500" />
          <h3 className="text-xl font-black text-purple-950 dark:text-white">
            {isFa ? 'پایان دوئل!' : 'Time Up!'}
          </h3>
          <p className="text-3xl font-black tabular-nums text-fuchsia-700 dark:text-amber-300">
            {blitzScore}
          </p>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200">
            {isFa
              ? 'عالی بود! دور بعدی با واژگان تازه و ترتیب کاملاً جدید شروع می‌شود.'
              : 'Nice run! Next game draws completely fresh words.'}
          </p>
          <button
            type="button"
            onClick={startBlitz}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-2xl bg-gradient-to-l from-purple-700 to-fuchsia-600 px-5 text-sm font-bold text-white"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{isFa ? 'یک دور با واژگان تازه' : 'Play again (fresh)'}</span>
          </button>
        </section>
      );
    }

    return (
      <section className="rounded-3xl border border-purple-200/80 dark:border-purple-800/70 bg-white dark:bg-[#17112E] p-5 sm:p-6 space-y-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-extrabold">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 text-purple-900 dark:text-white tabular-nums">
              <Timer className="h-4 w-4 text-fuchsia-600 dark:text-amber-300" />
              {blitzTimeLeft}s
            </span>
            <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-300 tabular-nums">
              <Flame className="h-4 w-4" />×{multiplier}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="tabular-nums text-purple-950 dark:text-white">{blitzScore} pts</span>
            <span className="inline-flex items-center gap-0.5">
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  className={`h-4 w-4 ${
                    i < blitzHearts ? 'fill-rose-500 text-rose-500' : 'text-slate-300 dark:text-slate-700'
                  }`}
                />
              ))}
            </span>
          </div>
        </div>

        {current && (
          <>
            <div className="rounded-2xl border border-purple-200 dark:border-purple-800 bg-[#FCFAFF] dark:bg-[#120C23] p-6 text-center space-y-3">
              <p dir="ltr" className="font-display-es text-2xl sm:text-3xl font-extrabold text-purple-950 dark:text-white">
                {current.promptEs}
              </p>
              <div className="flex justify-center">
                <SpeakButton text={current.promptEs} compact onError={onAudioError} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {current.optionsFa.map((opt) => {
                const picked = blitzAnswered === opt;
                const correct = opt === current.answerFa;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={blitzAnswered !== null}
                    onClick={() => handleBlitzPick(opt)}
                    className={`min-h-[52px] rounded-2xl border px-4 py-2.5 text-sm font-bold transition-colors ${
                      blitzAnswered
                        ? correct
                          ? 'bg-emerald-100 border-emerald-500 text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-100'
                          : picked
                            ? 'bg-rose-100 border-rose-500 text-rose-950 dark:bg-rose-950/60 dark:text-rose-100'
                            : 'opacity-55 border-purple-200 dark:border-purple-800'
                        : 'border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-[#1E1638] hover:border-purple-600 text-purple-950 dark:text-white'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </section>
    );
  }

  // ================== MODE 3: INFINITE DYNAMIC QUEST ==================
  const startAnotherFreshQuest = () => {
    playSfx('pop');
    void generateFreshQuest();
  };

  const quest = activeQuest;
  const node = quest ? quest.nodes[questNodeId] || quest.nodes[quest.startId] : null;

  return (
    <section className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#15102B] p-5 sm:p-6 space-y-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Compass className="h-5 w-5 text-purple-700 dark:text-amber-300 shrink-0" />
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-extrabold text-purple-950 dark:text-white truncate">
              {quest && !questLoading
                ? quest.titleFa
                : isFa
                  ? 'ماجراجویی تازه در اسپانیا'
                  : 'New Spanish Quest'}
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={startAnotherFreshQuest}
          disabled={questLoading}
          className="min-h-[38px] rounded-xl border border-purple-200 dark:border-purple-700/70 bg-purple-50/70 dark:bg-[#1E163A] px-3 text-xs font-bold text-purple-800 dark:text-amber-200 hover:border-purple-500 disabled:opacity-50 inline-flex items-center gap-1.5"
        >
          <RotateCcw className={`h-3.5 w-3.5 ${questLoading ? 'animate-spin' : ''}`} />
          <span>{isFa ? 'ماجراجویی جدید' : 'New adventure'}</span>
        </button>
      </div>

      {questLoading || !quest || !node ? (
        <div className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-gradient-to-br from-purple-50/80 via-white to-amber-50/60 dark:from-[#1B1336] dark:via-[#15102B] dark:to-[#221636] p-8 sm:p-10 text-center space-y-3">
          <Loader2 className="mx-auto h-9 w-9 animate-spin text-purple-700 dark:text-amber-300" />
          <h4 className="text-sm sm:text-base font-extrabold text-purple-950 dark:text-white">
            {isFa ? 'در حال خلق یک داستان کاملاً جدید برای تو...' : 'Crafting a brand-new Spanish adventure...'}
          </h4>
          <p className="text-xs text-slate-600 dark:text-purple-200/80">
            {isFa
              ? 'هر بار که بازی را شروع می‌کنی، موقعیت، شخصیت‌ها و مکالمات اسپانیایی جدیدی ساخته می‌شود.'
              : 'Every round creates a unique setting, characters, and Spanish dialogue.'}
          </p>
        </div>
      ) : questCompleted ? (
        <div className="rounded-2xl border border-amber-300/80 dark:border-amber-600/60 bg-amber-50/75 dark:bg-amber-950/30 p-6 text-center space-y-3">
          <Sparkles className="mx-auto h-10 w-10 text-amber-500" />
          <h4 className="text-lg font-black text-purple-950 dark:text-white">
            {isFa ? 'این ماجراجویی را با موفقیت تمام کردی!' : 'Quest Complete!'}
          </h4>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-purple-100">
            {isFa
              ? 'با پاسخ‌های طبیعی اسپانیایی ۵۰ XP گرفتی. یک داستان تازه و متفاوت منتظر توست!'
              : 'You earned 50 XP! Ready for a brand-new story?'}
          </p>
          <button
            type="button"
            onClick={startAnotherFreshQuest}
            className="min-h-[42px] rounded-xl bg-gradient-to-l from-purple-700 via-fuchsia-600 to-amber-500 px-5 text-xs sm:text-sm font-bold text-white shadow-sm"
          >
            {isFa ? 'شروع ماجراجویی جدید' : 'Start New Adventure'}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-purple-200 dark:border-purple-800 bg-gradient-to-br from-[#FBF7FF] via-white to-[#FFF7E6] dark:from-[#211542] dark:via-[#17112E] dark:to-[#241838] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-purple-700 dark:text-amber-300">
              <span>{node.sceneTitleFa}</span>
              <span dir="ltr" className="font-es">{node.locationEs} · {quest.level}</span>
            </div>
            <p className="text-xs sm:text-sm leading-7 text-slate-700 dark:text-purple-100">
              {node.narrationFa}
            </p>
            <div className="rounded-xl bg-white dark:bg-[#120C23] border border-purple-200/80 dark:border-purple-800/70 p-3.5 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <p dir="ltr" className="font-es text-sm sm:text-base font-bold text-purple-950 dark:text-white text-start leading-relaxed flex-1 min-w-0">
                  <ClickableSpanishText
                    text={node.dialogueEs}
                    onTapWord={onTapWord}
                    sourceLabel={quest.titleFa}
                  />
                </p>
                <SpeakButton text={node.dialogueEs} compact onError={onAudioError} />
              </div>
              {(() => {
                const shownDialogueFa =
                  (node.dialogueFa && /[\u0600-\u06FF]/.test(node.dialogueFa) ? node.dialogueFa.trim() : '') ||
                  questDialogueFaFallback[`${quest.id}:${questNodeId}`] ||
                  node.dialogueFa?.trim() ||
                  '';
                return shownDialogueFa ? (
                  <p
                    dir="rtl"
                    data-testid="quest-dialogue-fa"
                    className="border-t border-purple-100 dark:border-purple-800/60 pt-2 text-xs sm:text-sm font-medium leading-6 text-purple-800 dark:text-amber-200 [unicode-bidi:plaintext]"
                  >
                    {shownDialogueFa}
                  </p>
                ) : null;
              })()}
            </div>
          </div>

          {!questLastFeedback ? (
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-purple-900 dark:text-amber-200">
                {isFa ? 'پاسخ خودت را انتخاب کن:' : 'Choose your reply:'}
              </p>
              {node.choices.map((ch) => (
                <button
                  key={ch.textEs}
                  type="button"
                  onClick={() => {
                    playSfx('correct');
                    onEarnXp(15);
                    setQuestLastFeedback({ feedbackFa: ch.feedbackFa, nextId: ch.nextId });
                  }}
                  className="w-full rounded-2xl border border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-[#1E1638] hover:border-purple-600 p-3.5 text-start space-y-1 transition-colors"
                >
                  <p dir="ltr" className="font-es text-sm font-bold text-purple-950 dark:text-white">
                    {ch.textEs}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-purple-200/85">
                    {ch.translationFa}
                  </p>
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50/75 dark:bg-emerald-950/30 p-4 space-y-3">
              <p className="text-xs sm:text-sm leading-7 text-emerald-950 dark:text-emerald-100">
                {questLastFeedback.feedbackFa}
              </p>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    playSfx('pop');
                    if (questLastFeedback.nextId && quest.nodes[questLastFeedback.nextId]) {
                      setQuestNodeId(questLastFeedback.nextId);
                      setQuestLastFeedback(null);
                    } else {
                      onEarnXp(35);
                      setQuestCompleted(true);
                      playSfx('fanfare');
                    }
                  }}
                  className="min-h-[42px] rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 text-xs sm:text-sm font-bold text-white"
                >
                  {questLastFeedback.nextId && quest.nodes[questLastFeedback.nextId]
                    ? isFa
                      ? 'ادامه داستان'
                      : 'Continue'
                    : isFa
                      ? 'پایان و دریافت جایزه'
                      : 'Finish Quest'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
