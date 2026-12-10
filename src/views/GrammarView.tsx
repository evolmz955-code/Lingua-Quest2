import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Trash2, XCircle } from 'lucide-react';
import type { CefrLevel, GrammarLesson, UiLanguage } from '../types';
import { getUiStrings } from '../utils/i18n';
import { playSfx } from '../utils/soundEffects';
import {
  ClickableSpanishText,
  type TapWordHandler,
} from '../components/ClickableSpanishText';
import { SectionMascot } from '../components/SectionMascot';
import { SpeakButton } from '../components/SpeakButton';
import { PdfImportCard } from '../components/PdfImportCard';
import { GRAMMAR_DEEP_DIVE } from '../data/grammarDeepDive';

interface GrammarViewProps {
  uiLang: UiLanguage;
  lessons: GrammarLesson[];
  completedLessons: string[];
  hiddenCount: number;
  onCompleteLesson: (lessonId: string) => void;
  onAddGrammarLesson: (lesson: GrammarLesson) => void;
  onDeleteLesson: (id: string) => void;
  onRestoreDefaults: () => void;
  onTapWord: TapWordHandler;
  onAudioError: (msg: string) => void;
}

export const GrammarView: React.FC<GrammarViewProps> = ({
  uiLang,
  lessons,
  completedLessons,
  hiddenCount,
  onCompleteLesson,
  onAddGrammarLesson,
  onDeleteLesson,
  onRestoreDefaults,
  onTapWord,
  onAudioError,
}) => {
  const t = getUiStrings(uiLang);
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [selectedId, setSelectedId] = useState<string>(lessons[0]?.id || '');
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [revealedPractice, setRevealedPractice] = useState<Record<string, boolean>>({});

  const filteredLessons = useMemo(() => {
    if (levelFilter === 'ALL') return lessons;
    return lessons.filter((l) => l.level === levelFilter);
  }, [lessons, levelFilter]);

  const activeLesson =
    filteredLessons.find((l) => l.id === selectedId) || filteredLessons[0] || lessons[0];

  const activeDeepDive = activeLesson ? GRAMMAR_DEEP_DIVE[activeLesson.id] : undefined;
  const lessonExamples = activeLesson
    ? [...activeLesson.examples, ...(activeDeepDive?.examples || [])]
    : [];

  useEffect(() => {
    setQuizAnswers({});
    setRevealedPractice({});
  }, [activeLesson?.id]);

  const handleSelectLesson = (id: string) => {
    playSfx('pop');
    setSelectedId(id);
    setQuizAnswers({});
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-purple-950 dark:text-white">
            {t.sections.grammarTitle}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/80">
            {t.sections.grammarSub}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={onRestoreDefaults}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-purple-300 dark:border-purple-700 bg-white/90 dark:bg-[#1E1638] px-3 py-1.5 text-xs font-semibold text-purple-800 dark:text-amber-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>
                {uiLang === 'fa'
                  ? `بازیابی درس‌ها (${hiddenCount})`
                  : `Restore (${hiddenCount})`}
              </span>
            </button>
          )}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-purple-100/80 dark:bg-[#221942]">
            {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  playSfx('pop');
                  setLevelFilter(lvl);
                }}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  levelFilter === lvl
                    ? 'bg-white dark:bg-[#17112E] text-purple-800 dark:text-amber-300 shadow-xs'
                    : 'text-slate-600 dark:text-purple-200/80'
                }`}
              >
                {lvl === 'ALL' ? t.common.allLevels : lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      <SectionMascot
        section="grammar"
        uiLang={uiLang}
        badgeText={`${completedLessons.length}/${lessons.length}`}
      />

      <PdfImportCard
        targetModule="grammar"
        uiLang={uiLang}
        title={
          uiLang === 'fa'
            ? 'ساخت درس گرامر از فایل PDF شما'
            : uiLang === 'es'
              ? 'Crear lección de gramática desde PDF'
              : 'Build Grammar Lesson from PDF'
        }
        description={
          uiLang === 'fa'
            ? 'یک فایل PDF آموزشی گرامر اسپانیایی بارگذاری کنید تا به‌صورت خودکار درس تعاملی با مثال صوتی و آزمون ساخته شود.'
            : 'Upload a Spanish grammar PDF to auto-generate an interactive lesson with Spain Spanish audio and quiz.'
        }
        onImported={(payload) => {
          const data = payload as Omit<GrammarLesson, 'id'>;
          if (data && data.titleFa && Array.isArray(data.examples)) {
            const newLesson: GrammarLesson = {
              ...data,
              level: (['A1', 'A2', 'B1', 'B2'].includes(data.level) ? data.level : 'A2') as CefrLevel,
              id: `custom-gr-${Date.now()}`,
              isCustom: true,
            };
            onAddGrammarLesson(newLesson);
            setSelectedId(newLesson.id);
            setQuizAnswers({});
          }
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <aside className="lg:col-span-4 space-y-2.5">
          {filteredLessons.map((lesson) => {
            const active = activeLesson?.id === lesson.id;
            const done = completedLessons.includes(lesson.id);
            return (
              <div
                key={lesson.id}
                className={`w-full rounded-2xl border p-3.5 transition-colors flex items-start justify-between gap-2 ${
                  active
                    ? 'border-purple-600 bg-purple-100/70 dark:bg-purple-950/60 dark:border-amber-400/70'
                    : 'border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] hover:border-purple-400'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelectLesson(lesson.id)}
                  className={`flex-1 min-w-0 space-y-1 ${
                    t.dir === 'rtl' ? 'text-right' : 'text-left'
                  }`}
                >
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-purple-300/80">
                    <span>
                      {lesson.level}
                      {lesson.isCustom ? ' · PDF' : ''}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-purple-700 dark:text-amber-300 font-semibold">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        ✓
                      </span>
                    )}
                  </div>
                  <h2 className="text-sm font-bold text-purple-950 dark:text-white">
                    {lesson.titleFa}
                  </h2>
                  <p className="font-es text-xs text-slate-500 dark:text-purple-300/80">
                    {lesson.titleEs}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteLesson(lesson.id)}
                  aria-label={`حذف ${lesson.titleFa}`}
                  className="min-h-[34px] min-w-[34px] shrink-0 inline-flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </aside>

        {activeLesson && (
          <section className="lg:col-span-8 rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-6 space-y-5">
            <div className="space-y-2 pb-4 border-b border-purple-200/70 dark:border-purple-800/60">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="text-xs font-semibold text-purple-700 dark:text-amber-300">
                  {activeLesson.level} ·{' '}
                  <ClickableSpanishText
                    text={activeLesson.titleEs}
                    onTapWord={onTapWord}
                    sourceLabel={activeLesson.titleFa}
                  />
                </span>
                <div className="flex items-center gap-2">
                  <SpeakButton
                    text={activeLesson.titleEs}
                    label={t.common.pronounce}
                    compact
                    onError={onAudioError}
                  />
                  <button
                    type="button"
                    onClick={() => onDeleteLesson(activeLesson.id)}
                    aria-label={`حذف درس ${activeLesson.titleFa}`}
                    className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-xl border border-purple-200 dark:border-purple-800 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-purple-950 dark:text-white">
                {activeLesson.titleFa}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/90 leading-relaxed">
                {activeLesson.explanationFa}
              </p>
            </div>

            {activeDeepDive && (
              <div className="rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/20 p-4 sm:p-5 space-y-4">
                <div className="space-y-1">
                  <h3 className="text-sm sm:text-base font-bold text-purple-950 dark:text-white">
                    {uiLang === 'fa' ? 'آموزش کامل و مرحله‌به‌مرحله' : uiLang === 'es' ? 'Explicación completa' : 'Full step-by-step lesson'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-purple-200/80">
                    {uiLang === 'fa' ? 'مفهوم، ساختار، تفاوت‌ها و نکته‌های مهم را به‌ترتیب بخوان؛ بعد تمرین‌ها را بدون دیدن جواب حل کن.' : 'Study the concept, structure and common contrasts, then solve the exercises before revealing the answers.'}
                  </p>
                </div>
                {activeDeepDive.sections.map((section, index) => (
                  <div key={index} className="rounded-xl bg-white/80 dark:bg-[#17112E] border border-purple-100 dark:border-purple-900/70 p-3.5 space-y-2">
                    <h4 className="text-xs sm:text-sm font-bold text-purple-800 dark:text-amber-300">{index + 1}. {section.title}</h4>
                    <p className="text-xs sm:text-sm leading-7 text-slate-700 dark:text-purple-100/90 whitespace-pre-line">{section.body}</p>
                    {section.pattern && (
                      <p dir="ltr" className="font-es text-sm font-bold text-purple-900 dark:text-amber-200 bg-purple-50 dark:bg-purple-950/50 rounded-lg p-2">{section.pattern}</p>
                    )}
                  </div>
                ))}
                {activeDeepDive.commonMistakes.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs sm:text-sm font-bold text-purple-950 dark:text-white">
                      {uiLang === 'fa' ? 'اشتباه‌های رایج و اصلاح آن‌ها' : 'Common mistakes and corrections'}
                    </h4>
                    {activeDeepDive.commonMistakes.map((mistake, index) => (
                      <div key={index} className="rounded-xl border border-rose-200 dark:border-rose-900/70 bg-white/70 dark:bg-[#17112E] p-3 space-y-1.5">
                        <p dir="ltr" className="font-es text-xs text-rose-700 dark:text-rose-300 line-through">{mistake.wrong}</p>
                        <p dir="ltr" className="font-es text-sm font-bold text-emerald-700 dark:text-emerald-300">{mistake.correct}</p>
                        <p className="text-xs leading-6 text-slate-600 dark:text-purple-200/80">{mistake.why}</p>
                      </div>
                    ))}
                  </div>
                )}
                {activeDeepDive.practice.length > 0 && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs sm:text-sm font-bold text-purple-950 dark:text-white">
                      {uiLang === 'fa' ? 'تمرین تشریحی؛ اول خودت جواب بده' : 'Open practice — answer before revealing'}
                    </h4>
                    {activeDeepDive.practice.map((item, index) => {
                      const practiceKey = activeLesson.id + ':' + index;
                      const revealed = Boolean(revealedPractice[practiceKey]);
                      return (
                        <div key={practiceKey} className="rounded-xl border border-purple-200 dark:border-purple-800 bg-white/80 dark:bg-[#17112E] p-3.5 space-y-2">
                          <p className="text-xs font-semibold text-slate-700 dark:text-purple-100">{index + 1}. {item.question}</p>
                          {item.prompt && <p dir="ltr" className="font-es text-sm font-bold text-purple-800 dark:text-amber-200">{item.prompt}</p>}
                          <button
                            type="button"
                            onClick={() => setRevealedPractice((current) => ({ ...current, [practiceKey]: !current[practiceKey] }))}
                            className="min-h-[34px] rounded-lg border border-purple-300 dark:border-purple-700 px-3 py-1.5 text-[11px] font-semibold text-purple-800 dark:text-amber-200"
                          >
                            {revealed ? (uiLang === 'fa' ? 'پنهان کردن پاسخ' : 'Hide answer') : (uiLang === 'fa' ? 'نمایش پاسخ و دلیل' : 'Reveal answer and explanation')}
                          </button>
                          {revealed && (
                            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-3 space-y-1.5">
                              <p dir="ltr" className="font-es text-sm font-bold text-emerald-800 dark:text-emerald-200">{item.answer}</p>
                              <p className="text-xs text-emerald-900 dark:text-emerald-100">{item.translation}</p>
                              <p className="text-xs leading-6 text-slate-600 dark:text-purple-200/80">{item.explanation}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2.5">
              <h3 className="text-sm sm:text-base font-bold text-purple-950 dark:text-white">
                {uiLang === 'fa' ? 'الگوهای کلیدی' : uiLang === 'es' ? 'Reglas clave' : 'Key Patterns'}
              </h3>
              <div className="divide-y divide-purple-200/70 dark:divide-purple-800/60 rounded-2xl border border-purple-200/80 dark:border-purple-800/60 overflow-hidden">
                {activeLesson.rules.map((r, i) => (
                  <div
                    key={i}
                    className="p-3.5 bg-purple-50/40 dark:bg-[#1E1638]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                        {r.label}
                      </span>
                      <p className="font-es text-sm sm:text-base font-bold text-purple-950 dark:text-white">
                        <ClickableSpanishText
                          text={r.formulaEs}
                          onTapWord={onTapWord}
                          sourceLabel={activeLesson.titleFa}
                        />
                      </p>
                      <p className="text-xs text-slate-600 dark:text-purple-200/80">
                        {r.meaningFa}
                      </p>
                    </div>
                    <SpeakButton text={r.formulaEs} compact onError={onAudioError} />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-sm sm:text-base font-bold text-purple-950 dark:text-white">
                {uiLang === 'fa'
                  ? 'مثال‌های کاربردی با صدا و ترجمه'
                  : uiLang === 'es'
                    ? 'Ejemplos con audio de España'
                    : 'Examples with Spain Audio'}
              </h3>
              <div className="space-y-2.5">
                {lessonExamples.map((ex, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-es text-sm sm:text-base font-semibold text-purple-950 dark:text-white">
                        <ClickableSpanishText
                          text={ex.es}
                          onTapWord={onTapWord}
                          sourceLabel={activeLesson.titleFa}
                        />
                      </p>
                      <SpeakButton text={ex.es} compact onError={onAudioError} />
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-purple-700 dark:text-amber-300">
                      {ex.fa}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-purple-300/80">{ex.noteFa}</p>
                  </div>
                ))}
              </div>
            </div>

            {activeLesson.quiz.length > 0 && (
              <div className="space-y-3.5 pt-4 border-t border-purple-200/70 dark:border-purple-800/60">
                <h3 className="text-sm sm:text-base font-bold text-purple-950 dark:text-white">
                  {uiLang === 'fa'
                    ? 'تمرین سریع این درس'
                    : uiLang === 'es'
                      ? 'Práctica rápida'
                      : 'Lesson Quick Check'}
                </h3>
                {activeLesson.quiz.map((q, qIdx) => {
                  const chosen = quizAnswers[qIdx];
                  const answered = chosen !== undefined;
                  return (
                    <div
                      key={qIdx}
                      className="rounded-2xl bg-purple-50/50 dark:bg-[#1E1638] border border-purple-200/80 dark:border-purple-800/60 p-4 space-y-2.5"
                    >
                      <p className="text-xs sm:text-sm font-semibold text-purple-950 dark:text-white">
                        {q.questionFa}
                      </p>
                      <p className="font-es text-sm sm:text-base font-bold text-purple-700 dark:text-amber-300">
                        <ClickableSpanishText
                          text={q.promptEs}
                          onTapWord={onTapWord}
                          sourceLabel={activeLesson.titleFa}
                        />
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isCorrect = optIdx === q.correctIndex;
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={answered}
                              onClick={() => {
                                const next = { ...quizAnswers, [qIdx]: optIdx };
                                setQuizAnswers(next);
                                playSfx(isCorrect ? 'correct' : 'wrong');
                                if (Object.keys(next).length >= activeLesson.quiz.length) {
                                  onCompleteLesson(activeLesson.id);
                                }
                              }}
                              className={`min-h-[42px] rounded-xl border px-3 py-1.5 font-es text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 transition-colors ${
                                !answered
                                  ? 'bg-white dark:bg-[#17112E] border-purple-200 dark:border-purple-800 hover:border-purple-600'
                                  : isCorrect
                                    ? 'bg-gradient-to-r from-purple-100 to-amber-50 dark:from-purple-950/70 dark:to-amber-950/40 border-purple-600 text-purple-950 dark:text-amber-200'
                                    : isSelected
                                      ? 'bg-red-50 dark:bg-red-950/60 border-red-500 text-red-800 dark:text-red-200'
                                      : 'bg-white dark:bg-[#17112E] border-purple-200 dark:border-purple-900 opacity-60'
                              }`}
                            >
                              <span>{opt}</span>
                              {answered && isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                              {answered && isSelected && !isCorrect && (
                                <XCircle className="h-4 w-4 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <p className="text-xs text-slate-600 dark:text-purple-200/90">
                          {q.explanationFa}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};
