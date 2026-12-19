import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpenCheck, CheckCircle2, RotateCcw, Trophy, X } from 'lucide-react';
import type { NewMistakeInput, StoryItem, UiLanguage } from '../types';
import { getReadingQuestionsForStory } from '../data/readingQuestions';
import { playSfx } from '../utils/soundEffects';

interface ReadingQuizPageProps {
  story: StoryItem;
  uiLang: UiLanguage;
  onLogMistakes?: (items: NewMistakeInput[]) => void;
  onClose: () => void;
}

export const ReadingQuizPage: React.FC<ReadingQuizPageProps> = ({
  story,
  uiLang,
  onLogMistakes,
  onClose,
}) => {
  const questions = useMemo(() => getReadingQuestionsForStory(story), [story]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const isFa = uiLang === 'fa';
  const isEs = uiLang === 'es';
  const correctCount = questions.filter((question) => answers[question.id] === question.correctIndex).length;
  const allAnswered = questions.length > 0 && questions.every((question) => answers[question.id] !== undefined);

  const copy = {
    heading: isFa ? 'آزمون درک مطلب' : isEs ? 'Comprensión lectora' : 'Reading comprehension',
    intro: isFa ? 'به متن داستان فکر کن و بهترین پاسخ را انتخاب کن.' : isEs ? 'Recuerda el texto y elige la mejor respuesta.' : 'Think back to the story and choose the best answer.',
    check: isFa ? 'بررسی پاسخ‌ها' : isEs ? 'Comprobar respuestas' : 'Check answers',
    retry: isFa ? 'دوباره تمرین کن' : isEs ? 'Intentarlo de nuevo' : 'Try again',
    correct: isFa ? 'درست' : isEs ? 'Correcto' : 'Correct',
    incorrect: isFa ? 'نیاز به بازبینی' : isEs ? 'Revisa esta respuesta' : 'Review this answer',
    unanswered: isFa ? 'برای بررسی، به همهٔ سؤال‌ها پاسخ بده.' : isEs ? 'Responde a todas las preguntas.' : 'Answer every question before checking.',
    close: isFa ? 'بازگشت به داستان' : isEs ? 'Volver al cuento' : 'Back to story',
  };

  return (
    <div className="fixed inset-0 z-[70] flex flex-col overflow-hidden bg-[#F8F5FF] dark:bg-[#10091F]" dir={isFa ? 'rtl' : 'ltr'}>
      <header className="shrink-0 border-b border-purple-200/80 dark:border-purple-800/70 bg-gradient-to-l from-[#241343] via-[#3F246D] to-[#6B3C87] px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-4 text-white sm:px-6 sm:py-5">
        <div className="mx-auto flex w-full max-w-4xl items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 text-amber-200">
              <BookOpenCheck className="h-5 w-5 shrink-0" />
              <span className="text-xs font-bold">{copy.heading}</span>
              <span className="rounded-full border border-white/25 bg-white/10 px-2 py-0.5 text-[10px]">{story.level}</span>
            </div>
            <h1 dir="ltr" className="font-display-es text-lg font-extrabold leading-snug sm:text-2xl">{story.titleEs}</h1>
            <p className="text-xs text-purple-100 sm:text-sm">{story.titleFa}</p>
            <p className="pt-1 text-[11px] leading-relaxed text-purple-100/85">{copy.intro}</p>
          </div>
          <button type="button" onClick={onClose} aria-label={copy.close} className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-white/25 bg-white/10 text-white hover:bg-white/20">
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-3 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-6">
        <div className="mx-auto max-w-3xl space-y-4 pb-8">
          {submitted && (
            <section className="rounded-3xl border border-amber-300/70 bg-gradient-to-br from-[#FFF8E6] via-white to-[#F2E9FF] p-4 shadow-sm dark:border-amber-700/50 dark:from-[#30213A] dark:via-[#1A1230] dark:to-[#352343] sm:p-5">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-fuchsia-600 text-white shadow-md"><Trophy className="h-6 w-6" /></div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-purple-800 dark:text-amber-200">{isFa ? 'نتیجهٔ تو' : isEs ? 'Tu resultado' : 'Your result'}</p>
                  <p className="text-xl font-extrabold tabular-nums text-purple-950 dark:text-white">{correctCount} {isFa ? 'از' : 'of'} {questions.length}</p>
                </div>
                <span className="text-2xl font-black tabular-nums text-amber-600 dark:text-amber-300">{Math.round((correctCount / Math.max(1, questions.length)) * 100)}%</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-purple-100 dark:bg-purple-950/70">
                <div className="h-full rounded-full bg-gradient-to-r from-fuchsia-600 to-amber-400 transition-all" style={{ width: `${(correctCount / Math.max(1, questions.length)) * 100}%` }} />
              </div>
            </section>
          )}

          {questions.map((question, index) => {
            const selected = answers[question.id];
            const isCorrect = selected === question.correctIndex;
            return (
              <section key={question.id} className="rounded-2xl border border-purple-200/80 bg-white p-4 shadow-sm dark:border-purple-800/70 dark:bg-[#1B1330] sm:p-5">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-700 to-fuchsia-600 text-xs font-extrabold text-white shadow-sm">{index + 1}</span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-sm font-bold leading-relaxed text-purple-950 dark:text-white">{question.questionFa}</p>
                    <p dir="ltr" lang="es" className="font-es text-sm leading-relaxed text-purple-700 dark:text-amber-200">{question.questionEs}</p>
                  </div>
                  {submitted && <CheckCircle2 className={`h-5 w-5 shrink-0 ${isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}`} />}
                </div>

                <div className="mt-4 grid gap-2">
                  {question.options.map((option, optionIndex) => {
                    const chosen = selected === optionIndex;
                    const correctOption = submitted && optionIndex === question.correctIndex;
                    const wrongChoice = submitted && chosen && !isCorrect;
                    return (
                      <button
                        key={`${question.id}-option-${optionIndex}`}
                        type="button"
                        disabled={submitted}
                        onClick={() => {
                          setAnswers((previous) => ({ ...previous, [question.id]: optionIndex }));
                          playSfx('pop');
                        }}
                        className={`min-h-[46px] rounded-xl border px-3 py-2 text-start text-xs leading-relaxed transition-colors disabled:cursor-default sm:text-sm ${
                          correctOption ? 'border-emerald-500 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/35 dark:text-emerald-100'
                          : wrongChoice ? 'border-rose-400 bg-rose-50 text-rose-950 dark:bg-rose-950/35 dark:text-rose-100'
                          : chosen ? 'border-purple-500 bg-purple-50 text-purple-950 ring-2 ring-purple-300/50 dark:bg-purple-950/45 dark:text-white'
                          : 'border-purple-100 bg-[#FCFAFF] text-slate-800 hover:border-purple-300 hover:bg-purple-50/70 dark:border-purple-900 dark:bg-[#120C23] dark:text-purple-100 dark:hover:bg-purple-950/35'
                        }`}
                      >
                        <span className="flex items-start gap-2">
                          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current/30 text-[10px] font-bold">{String.fromCharCode(65 + optionIndex)}</span>
                          <span dir="ltr" className="font-es">{option}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <div className="mt-3 rounded-xl border border-purple-100 bg-purple-50/80 px-3 py-2.5 text-xs leading-relaxed dark:border-purple-900 dark:bg-purple-950/25">
                    <p className={`font-bold ${isCorrect ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>{isCorrect ? copy.correct : copy.incorrect}</p>
                    <p className="mt-1 text-slate-700 dark:text-purple-100">{question.explanationFa}</p>
                  </div>
                )}
              </section>
            );
          })}

          {!submitted ? (
            <div className="sticky bottom-2 flex flex-col gap-2 rounded-2xl border border-purple-200/70 bg-white/95 p-3 shadow-lg backdrop-blur dark:border-purple-800 dark:bg-[#1B1330]/95 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[11px] text-slate-500 dark:text-purple-200/70">{allAnswered ? (isFa ? `${questions.length} سؤال آمادهٔ بررسی است.` : isEs ? 'Ya has respondido a todas las preguntas.' : 'All questions answered.') : copy.unanswered}</p>
              <button
                type="button"
                disabled={!allAnswered}
                onClick={() => {
                  setSubmitted(true);
                  playSfx('fanfare');
                  if (onLogMistakes) {
                    const wrongItems: NewMistakeInput[] = questions
                      .filter((q) => answers[q.id] !== q.correctIndex)
                      .map((q) => ({
                        wrongText: q.options[answers[q.id]] || '',
                        correctedText: q.options[q.correctIndex] || '',
                        category: 'reading' as const,
                        sourceLabel: story.titleFa,
                        promptContext: q.questionEs || q.questionFa,
                        explanationFa: q.explanationFa || '',
                        level: story.level,
                      }));
                    if (wrongItems.length > 0) {
                      onLogMistakes(wrongItems);
                    }
                  }
                }}
                className="min-h-[44px] rounded-xl bg-gradient-to-r from-purple-700 via-fuchsia-600 to-amber-500 px-5 text-xs font-bold text-white shadow-sm disabled:opacity-40"
              >
                {copy.check}
              </button>
            </div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              <button type="button" onClick={() => { setAnswers({}); setSubmitted(false); playSfx('pop'); }} className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-purple-300 bg-white px-4 text-xs font-bold text-purple-800 dark:border-purple-700 dark:bg-[#1B1330] dark:text-purple-100"><RotateCcw className="h-4 w-4" /> {copy.retry}</button>
              <button type="button" onClick={onClose} className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-700 to-fuchsia-600 px-4 text-xs font-bold text-white">
                {copy.close}
                {isFa ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
