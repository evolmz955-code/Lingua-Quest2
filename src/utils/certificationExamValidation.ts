export type CertificationTaskFormat = 'multiple-choice' | 'matching' | 'gap-fill';

export interface CertificationExamTaskLike {
  taskNumber: number;
  titleFa: string;
  titleEs: string;
  instructionsFa: string;
  stimulusEs: string;
  taskFormat: CertificationTaskFormat;
  optionBankEs: string[];
  items: Array<{
    promptFa: string;
    promptEs: string;
    options: string[];
    correctIndex: number;
    explanationFa: string;
    optionGroup?: number;
  }>;
  minWords: number;
  maxWords: number;
  followUpsEs: string[];
  preparationSeconds: number;
}

export const SIELE_SHARED_BANK_SIZES: Record<string, number> = {
  'reading-3': 3,
  'reading-4': 10,
  'listening-1': 15,
  'listening-3': 11,
};

export function expectedTaskFormatForCertification(
  family: 'DELE' | 'SIELE',
  section: 'reading' | 'listening' | 'writing' | 'speaking',
  taskIndex: number
): CertificationTaskFormat {
  if (family !== 'SIELE') return 'multiple-choice';
  if (section === 'reading' && (taskIndex === 2 || taskIndex === 3)) return 'matching';
  if (section === 'reading' && taskIndex === 4) return 'gap-fill';
  if (section === 'listening' && (taskIndex === 0 || taskIndex === 2)) return 'matching';
  return 'multiple-choice';
}

function validateObjectiveTask(
  task: CertificationExamTaskLike,
  index: number,
  params: {
    family: 'DELE' | 'SIELE';
    section: 'reading' | 'listening';
    expectedItems: number;
    expectedFormat: CertificationTaskFormat;
    expectedBankSize: number;
  }
): string | null {
  if (task.taskFormat !== params.expectedFormat) {
    return `قالب تکلیف ${index + 1} باید ${params.expectedFormat} باشد اما ${task.taskFormat} تولید شد.`;
  }
  if (task.items.length !== params.expectedItems) {
    return `تعداد سؤال‌های تکلیف ${index + 1} برابر ${task.items.length} است؛ ${params.expectedItems} سؤال لازم بود.`;
  }
  if (task.taskFormat === 'matching') {
    if (!params.expectedBankSize || task.optionBankEs.length !== params.expectedBankSize) {
      return `بانک گزینه‌های تکلیف ${index + 1} باید دقیقاً ${params.expectedBankSize} گزینه داشته باشد (الان ${task.optionBankEs.length}).`;
    }
  } else if (task.optionBankEs.length > 0) {
    return `تکلیف ${index + 1} نباید بانک گزینهٔ مشترک داشته باشد.`;
  }

  const isGroupedReadingMatch =
    params.family === 'SIELE' && params.section === 'reading' && index === 3;
  if (isGroupedReadingMatch) {
    const firstGroup = task.items.filter((item) => item.optionGroup === 1);
    const secondGroup = task.items.filter((item) => item.optionGroup === 2);
    if (firstGroup.length !== 4 || secondGroup.length !== 4) {
      return `تکلیف ${index + 1} باید ۴ جای خالی برای متن اول و ۴ جای خالی برای متن دوم داشته باشد.`;
    }
    if (
      new Set(firstGroup.map((item) => item.correctIndex)).size !== 4 ||
      new Set(secondGroup.map((item) => item.correctIndex)).size !== 4
    ) {
      return `پاسخ‌های صحیح در گروه‌های تکلیف ${index + 1} تکراری هستند.`;
    }
  }

  if (
    params.family === 'SIELE' &&
    params.section === 'listening' &&
    (index === 0 || index === 2) &&
    new Set(task.items.map((item) => item.correctIndex)).size !== task.items.length
  ) {
    return `پاسخ‌های صحیح در تکلیف ${index + 1} تکراری هستند.`;
  }

  for (let itemIndex = 0; itemIndex < task.items.length; itemIndex++) {
    const item = task.items[itemIndex];
    if (!item.promptFa?.trim()) {
      return `متن فارسی سؤال ${itemIndex + 1} در تکلیف ${index + 1} خالی است.`;
    }
    if (!Array.isArray(item.options)) {
      return `آرایهٔ گزینه‌های سؤال ${itemIndex + 1} در تکلیف ${index + 1} نامعتبر است.`;
    }
    const maxIndex =
      task.taskFormat === 'matching'
        ? isGroupedReadingMatch
          ? 4
          : task.optionBankEs.length - 1
        : 2;
    if (task.taskFormat === 'matching') {
      if (item.options.length !== 0) {
        return `سؤال ${itemIndex + 1} در تکلیف ${index + 1} نباید گزینهٔ محلی داشته باشد.`;
      }
      if (isGroupedReadingMatch && item.optionGroup !== 1 && item.optionGroup !== 2) {
        return `گروه گزینهٔ سؤال ${itemIndex + 1} در تکلیف ${index + 1} مشخص نیست.`;
      }
    } else if (
      item.options.length !== 3 ||
      new Set(item.options.map((option) => String(option).trim())).size !== 3
    ) {
      return `سؤال ${itemIndex + 1} در تکلیف ${index + 1} باید دقیقاً ۳ گزینهٔ متفاوت داشته باشد.`;
    }
    if (
      !Number.isInteger(item.correctIndex) ||
      item.correctIndex < 0 ||
      item.correctIndex > maxIndex
    ) {
      return `شمارهٔ گزینهٔ درست در سؤال ${itemIndex + 1} از تکلیف ${index + 1} خارج از محدوده است.`;
    }
  }

  return null;
}

export function normalizeAndValidateCertificationTasks(
  rawTasks: Array<Partial<CertificationExamTaskLike>>,
  params: {
    family: 'DELE' | 'SIELE';
    section: 'reading' | 'listening' | 'writing' | 'speaking';
    taskCount: number;
    distribution: number[];
    itemCount: number;
  }
): CertificationExamTaskLike[] {
  if (!Array.isArray(rawTasks) || rawTasks.length !== params.taskCount) {
    throw new Error('مدل تعداد تکلیف‌های موردنیاز را تولید نکرد؛ دوباره تلاش کنید.');
  }

  const normalized: CertificationExamTaskLike[] = rawTasks.map((task, index) => {
    const expectedFormat = expectedTaskFormatForCertification(params.family, params.section, index);
    const expectedBankSize =
      params.family === 'SIELE'
        ? SIELE_SHARED_BANK_SIZES[`${params.section}-${index + 1}`] || 0
        : 0;

    const rawBank = Array.isArray(task.optionBankEs)
      ? task.optionBankEs.map((value) => String(value).trim()).filter(Boolean)
      : [];
    const rawItems = Array.isArray(task.items) ? task.items : [];

    // Resolve taskFormat safely when SIELE objective tasks match their official bank/option shape
    let taskFormat: CertificationTaskFormat =
      params.family === 'DELE'
        ? 'multiple-choice'
        : task.taskFormat === 'matching' || task.taskFormat === 'gap-fill'
          ? task.taskFormat
          : 'multiple-choice';
    if (
      params.family === 'SIELE' &&
      (params.section === 'reading' || params.section === 'listening') &&
      taskFormat !== expectedFormat
    ) {
      if (expectedFormat === 'matching' && rawBank.length === expectedBankSize) {
        taskFormat = 'matching';
      } else if (expectedFormat === 'gap-fill' && rawBank.length === 0) {
        taskFormat = 'gap-fill';
      }
    }

    const isGroupedReadingMatch =
      params.family === 'SIELE' && params.section === 'reading' && index === 3;

    let items: CertificationExamTaskLike['items'];
    if (params.family === 'DELE' && (params.section === 'reading' || params.section === 'listening')) {
      items = rawItems.map((item) => {
        const options = Array.isArray(item.options)
          ? item.options.map((value) => String(value).trim()).filter(Boolean)
          : [];
        const rawCorrectIndex = Number(item.correctIndex);
        const correctAnswer =
          Number.isInteger(rawCorrectIndex) && rawCorrectIndex >= 0
            ? options[rawCorrectIndex] || rawBank[rawCorrectIndex] || ''
            : '';
        if (!correctAnswer) {
          return {
            promptFa: String(item.promptFa || '').trim(),
            promptEs: String(item.promptEs || '').trim(),
            options,
            correctIndex: rawCorrectIndex,
            explanationFa: String(item.explanationFa || '').trim(),
          };
        }
        const distinctDistractors = [
          ...new Set(options.filter((option) => option && option !== correctAnswer)),
        ];
        const fallbackDistractors =
          params.section === 'reading'
            ? ['No aparece en el texto', 'No se menciona en el texto']
            : ['No aparece en la grabación', 'No se menciona en la conversación'];
        const normalizedOptions = [correctAnswer, ...distinctDistractors];
        for (const fallback of fallbackDistractors) {
          if (normalizedOptions.length >= 3) break;
          if (!normalizedOptions.includes(fallback)) normalizedOptions.push(fallback);
        }
        return {
          promptFa: String(item.promptFa || '').trim(),
          promptEs: String(item.promptEs || '').trim(),
          options: normalizedOptions.slice(0, 3),
          correctIndex: 0,
          explanationFa: String(item.explanationFa || '').trim(),
        };
      });
    } else if (params.family === 'SIELE' && taskFormat === 'matching') {
      const cleaned = rawItems.map((item) => ({
        promptFa: String(item.promptFa || '').trim(),
        promptEs: String(item.promptEs || '').trim(),
        // Models occasionally echo the shared bank inside item.options; drop local options when bank matches spec
        options: rawBank.length === expectedBankSize ? [] : (Array.isArray(item.options) ? item.options.map((v) => String(v).trim()).filter(Boolean) : []),
        correctIndex: Number(item.correctIndex),
        explanationFa: String(item.explanationFa || '').trim(),
        optionGroup:
          item.optionGroup === 1 || item.optionGroup === 2 ? item.optionGroup : undefined,
      }));

      if (isGroupedReadingMatch && cleaned.length === 8) {
        const g1Count = cleaned.filter((item) => item.optionGroup === 1).length;
        const g2Count = cleaned.filter((item) => item.optionGroup === 2).length;
        const needsGroupInference = g1Count !== 4 || g2Count !== 4;
        if (needsGroupInference) {
          const globalLow = cleaned.filter((item) => item.correctIndex >= 0 && item.correctIndex <= 4).length;
          const globalHigh = cleaned.filter((item) => item.correctIndex >= 5 && item.correctIndex <= 9).length;
          const useGlobalSplit = globalLow === 4 && globalHigh === 4;
          items = cleaned.map((item, itemIndex) => {
            const inferredGroup = useGlobalSplit
              ? item.correctIndex >= 5
                ? 2
                : 1
              : itemIndex < 4
                ? 1
                : 2;
            const adjustedIndex =
              inferredGroup === 2 && item.correctIndex >= 5 && item.correctIndex <= 9
                ? item.correctIndex - 5
                : item.correctIndex;
            return {
              ...item,
              optionGroup: inferredGroup,
              correctIndex: adjustedIndex,
            };
          });
        } else {
          items = cleaned.map((item) => ({
            ...item,
            correctIndex:
              item.optionGroup === 2 && item.correctIndex >= 5 && item.correctIndex <= 9
                ? item.correctIndex - 5
                : item.correctIndex,
          }));
        }
      } else {
        items = cleaned.map(({ optionGroup: _ignored, ...rest }) => rest);
      }
    } else {
      items = rawItems.map((item) => ({
        promptFa: String(item.promptFa || '').trim(),
        promptEs: String(item.promptEs || '').trim(),
        options: Array.isArray(item.options)
          ? item.options.map((value) => String(value).trim()).filter(Boolean)
          : [],
        correctIndex: Number(item.correctIndex),
        explanationFa: String(item.explanationFa || '').trim(),
      }));
    }

    const optionBankEs =
      params.family === 'DELE'
        ? []
        : taskFormat === 'matching'
          ? rawBank
          : [];

    return {
      taskNumber: index + 1,
      titleFa: String(task.titleFa || 'تکلیف ' + (index + 1)).trim(),
      titleEs: String(task.titleEs || 'Tarea ' + (index + 1)).trim(),
      instructionsFa: String(task.instructionsFa || '').trim(),
      stimulusEs: String(task.stimulusEs || '').trim(),
      taskFormat,
      optionBankEs,
      items,
      minWords: Math.max(0, Math.min(1000, Number(task.minWords) || 0)),
      maxWords: Math.max(0, Math.min(1200, Number(task.maxWords) || 0)),
      followUpsEs: Array.isArray(task.followUpsEs)
        ? task.followUpsEs.filter((value) => typeof value === 'string').slice(0, 8)
        : [],
      preparationSeconds: Math.max(0, Math.min(900, Number(task.preparationSeconds) || 0)),
    };
  });

  if (params.section === 'reading' || params.section === 'listening') {
    const actualItems = normalized.reduce((sum, task) => sum + task.items.length, 0);
    if (actualItems !== params.itemCount) {
      throw new Error(
        `سؤالات تولیدشده معتبر نیستند: تعداد سؤال‌ها ${actualItems} است؛ ${params.itemCount} سؤال لازم بود. لطفاً دوباره تلاش کنید.`
      );
    }
    for (let index = 0; index < normalized.length; index++) {
      const reason = validateObjectiveTask(normalized[index], index, {
        family: params.family,
        section: params.section,
        expectedItems: params.distribution[index],
        expectedFormat: expectedTaskFormatForCertification(params.family, params.section, index),
        expectedBankSize:
          params.family === 'SIELE'
            ? SIELE_SHARED_BANK_SIZES[`${params.section}-${index + 1}`] || 0
            : 0,
      });
      if (reason) {
        throw new Error(`سؤالات تولیدشده معتبر نیستند: ${reason} لطفاً دوباره تلاش کنید.`);
      }
    }
  } else if (
    normalized.some(
      (task) =>
        task.items.length > 0 ||
        task.optionBankEs.length > 0 ||
        task.taskFormat !== 'multiple-choice' ||
        !task.instructionsFa ||
        (!task.stimulusEs && !task.followUpsEs.length)
    )
  ) {
    throw new Error('تکلیف تشریحی تولیدشده کامل نیست؛ دوباره تلاش کنید.');
  }

  return normalized;
}
