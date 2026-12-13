import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpenCheck, CheckCircle2, RotateCcw, Trophy, X, XCircle } from 'lucide-react';
import type { StoryItem, UiLanguage } from '../types';
import { getReadingQuestionsForStory } from '../data/readingQuestions';
import { playSfx } from '../utils/soundEffects';

interface ReadingQuizPageProps { story: StoryItem; uiLang: UiLanguage; onClose: () => void; }

export const ReadingQuizPage: React.FC<ReadingQuizPageProps> = ({ story, uiLang, onClose }) => {
  const questions = useMemo(() => getReadingQuestionsForStory(story), [story]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const isFa = uiLang === 'fa';
  const isEs = uiLang === 'es';
  const dir = isFa ? 'rtl' : 'ltr';
  const correctCount = questions.reduce((count, question) => count + (answers[question.id] === question.correctIndex ? 1 : 0), 0);
  const allAnswered = questions.length > 0 && questions.every((question) => answers[question.id] !== undefined);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const copy = {
    heading: isFa ? 'آزمون درک مطلب' : isEs ? 'Comprensión lectora' : 'Reading comprehension',
    intro: isFa ? 'به متن داستان فکر کن و بهترین پاسخ را انتخاب کن.' : isEs ? 'Lee con atención y elige la mejor respuesta.' : 'Think back to the story and choose the best answer.',
    check: isFa ? 'بررسی پاسخ‌ها' : isEs ? 'Comprobar respuestas' : 'Check answers',
    retry: isFa ? 'دوباره تمرین کن' : isEs ? 'Intentarlo de nuevo' : 'Try again',
    correct: isFa ? 'درست' : isEs ? 'Correcto' : 'Correct',
    incorrect: isFa ? 'نیاز به بازبینی' : isEs ? 'Revisa esta respuesta' : 'Review this answer',
    unanswered: isFa ? 'برای بررسی، به همهٔ سؤال‌ها پاسخ بده.' : 'Answer every question before checking.',
    close: isFa ? 'بازگشت به داستان' : isEs ? 'Volver al cuento' : 'Back to story',
  };

  return (
    <div className="fixed inset-0 z-[70] flex flex-col overflow-hidden bg-[#F8F5FF] dark:bg-[#10091F]" dir={dir}>
      <header className="shrink-0 border-b border-purple-200/80 dark:border-purple-800/70 bg-gradient-to-l from-[#241343] via-[#3F246D] to-[#6B3C87] text-white px-4 py-4 sm:px-6 sm:py-5">
        <div className="mx-auto flex w-full max-w-4xl items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 text-amber-200">
              <BookOpenCheck className="h-5 w-5 shrink-0" />
              <span className="text-xs font-bold tracking-wide">{copy.heading}</span>
              <span className="rounded-full border border-white/25 bg-white/10 px-2 py-0.5 text-[10px]">{story.level}</span>
            </div>
            <h1 dir="ltr" className="font-display-es text-lg sm:text-2xl font-extrabold leading-snug">{story.titleEs}</h1>
            <p className="text-xs sm:text-sm text-purple-100">{story.titleFa}</p>
            <p className="pt-1 text-[11px] leading-relaxed text-purple-100/85">{copy.intro}</p>
          </div>
          <button type="button" onClick={onClose} aria-label={copy.close} className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/10 text-white hover:bg-white/20"><X className="h-5 w-5" /></button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6">
        <div className="mx-auto max-w-3xl space-y-4 pb-8">
          {submitted && (
            <section className="rounded-3xl border border-amber-300/70 bg-gradient-to-br from-[#FFF8E6] via-white to-[#F2E9FF] p-4 sm:p-5 shadow-sm dark:from-[#30213A] dark:via-[#1A1230] dark:to-[#352343] dark:border-amber-700/50">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 shrink-0 rounded-2xl bg-gradient-to-br from-amber-400 to-fuchsia-600 text-white flex items-center justify-center shadow-md"><Trophy className="h-6 w-6" /></div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-purple-800 dark:text-amber-200">{isFa ? 'نتیجهٔ تو' : isEs ? 'Tu resultado' : 'Your result'}</p>
                  <p className="text-xl font-extrabold text-purple-950 dark:text-white tabular-nums">{correctCount} {isFa ? 'از' : 'of'} {questions.length}</p>
                </div>
                <span className="text-2xl font-black text-amber-600 dark:text-amber-300 tabular-nums">{Math.round((correctCount / Math.max(1, questions.length)) * 100)}%</span>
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
              <section key={question.id} className="rounded-2xl border border-purple-200/80 bg-white p-4 sm:p-5 shadow-sm dark:border-purple-800/70 dark:bg-[#1B1330]">
                <div className="flex items-start gap-3">
                  <span className="h-8 w-8 shrink-0 rounded-xl bg-gradient-to-br from-purple-700 to-fuchsia-600 text-white inline-flex items-center justify-center text-xs font-extrabold shadow-sm">{index + 1}</span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-sm font-bold leading-relaxed text-purple-950 dark:text-white">{question.questionFa}</p>
                    <p dir="ltr" lang="es" className="font-es text-sm leading-relaxed text-purple-700 dark:text-amber-200">{question.questionEs}</p>
                  </div>
                  {submitted && (isCorrect ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" /> : <XCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />)}
                </div>
                <div className="mt-4 grid gap-2">
                  {question.options.map((option, optionIndex) => {
                    const chosen = selected === optionIndex;
                    const revealCorrect = submitted && optionIndex === question.correctIndex;
                    const revealWrong = submitted && chosen && !isCorrect;
                    return (
                      <button key={`${question.id}-option-${optionIndex}`} type="button" disabled={submitted} onClick={() => { setAnswers((previous) => ({ ...previous, [question.id]: optionIndex })); playSfx('pop'); }}
                        className={`min-h-[46px] rounded-xl border px-3 py-2 text-start text-xs sm:text-sm leading-relaxed transition-colors disabled:cursor-default ${
                          revealCorrect ? 'border-emerald-500 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/35 dark:text-emerald-100'
                          : revealWrong ? 'border-rose-400 bg-rose-50 text-rose-950 dark:bg-rose-950/35 dark:text-rose-100'
                          : chosen ? 'border-purple-500 bg-purple-50 text-purple-950 ring-2 ring-purple-300/50 dark:bg-purple-950/45 dark:text-white'
                          : 'border-purple-100 bg-[#FCFAFF] text-slate-800 hover:border-purple-300 hover:bg-purple-50/70 dark:border-purple-900 dark:bg-[#120C23] dark:text-purple-100 dark:hover:bg-purple-950/35'
                        }`}>
                        <span className="flex items-start gap-2">
                          <span className="mt-0.5 h-5 w-5 shrink-0 rounded-full border border-current/30 inline-flex items-center justify-center text-[10px] font-bold">{String.fromCharCode(65 + optionIndex)}</span>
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
              <p className="text-[11px] text-slate-500 dark:text-purple-200/70">{allAnswered ? (isFa ? `${questions.length} سؤال آمادهٔ بررسی است.` : 'All questions answered.') : copy.unanswered}</p>
              <button type="button" disabled={!allAnswered} onClick={() => { setSubmitted(true); playSfx('fanfare'); }} className="min-h-[44px] rounded-xl bg-gradient-to-r from-purple-700 via-fuchsia-600 to-amber-500 px-5 text-xs font-bold text-white shadow-sm disabled:opacity-40">{copy.check}</button>
            </div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              <button type="button" onClick={() => { setAnswers({}); setSubmitted(false); playSfx('pop'); }} className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-purple-300 bg-white px-4 text-xs font-bold text-purple-800 dark:border-purple-700 dark:bg-[#1B1330] dark:text-purple-100"><RotateCcw className="h-4 w-4" /> {copy.retry}</button>
              <button type="button" onClick={onClose} className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-700 to-fuchsia-600 px-4 text-xs font-bold text-white">
                {isFa ? 'بازگشت به کتاب' : isEs ? 'Volver al libro' : 'Return to book'}
                {isFa ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
