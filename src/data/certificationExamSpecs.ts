export type CertificationFamily = 'DELE' | 'SIELE';
export type CertificationLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'ALL';
export type CertificationSection = 'reading' | 'listening' | 'writing' | 'speaking';

export interface CertificationSectionSpec {
  key: CertificationSection;
  titleFa: string;
  titleEs: string;
  durationMinutes: number;
  durationMinMinutes?: number;
  taskCount: number;
  itemCount: number;
  itemDistribution: number[];
  scoreMax: number;
  preparationMinutes?: number;
}

export interface CertificationExamSpec {
  family: CertificationFamily;
  level: CertificationLevel;
  totalMinutes: number;
  sections: CertificationSectionSpec[];
}

const DELE: Record<Exclude<CertificationLevel, 'ALL' | 'C1'>, Omit<CertificationExamSpec, 'family' | 'level'>> = {
  A1: {
    totalMinutes: 105,
    sections: [
      { key: 'reading', titleFa: 'درک مطلب', titleEs: 'Comprensión de lectura', durationMinutes: 45, taskCount: 4, itemCount: 25, itemDistribution: [5, 6, 6, 8], scoreMax: 25 },
      { key: 'listening', titleFa: 'درک شنیداری', titleEs: 'Comprensión auditiva', durationMinutes: 25, taskCount: 4, itemCount: 25, itemDistribution: [5, 5, 8, 7], scoreMax: 25 },
      { key: 'writing', titleFa: 'بیان و تعامل نوشتاری', titleEs: 'Expresión e interacción escritas', durationMinutes: 25, taskCount: 2, itemCount: 2, itemDistribution: [1, 1], scoreMax: 25 },
      { key: 'speaking', titleFa: 'بیان و تعامل شفاهی', titleEs: 'Expresión e interacción orales', durationMinutes: 10, taskCount: 3, itemCount: 3, itemDistribution: [1, 1, 1], scoreMax: 25, preparationMinutes: 10 },
    ],
  },
  A2: {
    totalMinutes: 157,
    sections: [
      { key: 'reading', titleFa: 'درک مطلب', titleEs: 'Comprensión de lectura', durationMinutes: 60, taskCount: 4, itemCount: 25, itemDistribution: [5, 8, 6, 6], scoreMax: 25 },
      { key: 'listening', titleFa: 'درک شنیداری', titleEs: 'Comprensión auditiva', durationMinutes: 40, taskCount: 4, itemCount: 25, itemDistribution: [6, 6, 6, 7], scoreMax: 25 },
      { key: 'writing', titleFa: 'بیان و تعامل نوشتاری', titleEs: 'Expresión e interacción escritas', durationMinutes: 45, taskCount: 2, itemCount: 2, itemDistribution: [1, 1], scoreMax: 25 },
      { key: 'speaking', titleFa: 'بیان و تعامل شفاهی', titleEs: 'Expresión e interacción orales', durationMinutes: 12, taskCount: 3, itemCount: 3, itemDistribution: [1, 1, 1], scoreMax: 25, preparationMinutes: 12 },
    ],
  },
  B1: {
    totalMinutes: 185,
    sections: [
      { key: 'reading', titleFa: 'درک مطلب', titleEs: 'Comprensión de lectura', durationMinutes: 70, taskCount: 5, itemCount: 30, itemDistribution: [6, 6, 6, 6, 6], scoreMax: 25 },
      { key: 'listening', titleFa: 'درک شنیداری', titleEs: 'Comprensión auditiva', durationMinutes: 40, taskCount: 5, itemCount: 30, itemDistribution: [6, 6, 6, 6, 6], scoreMax: 25 },
      { key: 'writing', titleFa: 'بیان و تعامل نوشتاری', titleEs: 'Expresión e interacción escritas', durationMinutes: 60, taskCount: 2, itemCount: 2, itemDistribution: [1, 1], scoreMax: 25 },
      { key: 'speaking', titleFa: 'بیان و تعامل شفاهی', titleEs: 'Expresión e interacción orales', durationMinutes: 15, taskCount: 4, itemCount: 4, itemDistribution: [1, 1, 1, 1], scoreMax: 25, preparationMinutes: 15 },
    ],
  },
  B2: {
    totalMinutes: 210,
    sections: [
      { key: 'reading', titleFa: 'درک مطلب', titleEs: 'Comprensión de lectura', durationMinutes: 70, taskCount: 4, itemCount: 36, itemDistribution: [6, 10, 6, 14], scoreMax: 25 },
      { key: 'listening', titleFa: 'درک شنیداری', titleEs: 'Comprensión auditiva', durationMinutes: 40, taskCount: 5, itemCount: 30, itemDistribution: [6, 6, 6, 6, 6], scoreMax: 25 },
      { key: 'writing', titleFa: 'بیان و تعامل نوشتاری', titleEs: 'Expresión e interacción escritas', durationMinutes: 80, taskCount: 2, itemCount: 2, itemDistribution: [1, 1], scoreMax: 25 },
      { key: 'speaking', titleFa: 'بیان و تعامل شفاهی', titleEs: 'Expresión e interacción orales', durationMinutes: 20, taskCount: 3, itemCount: 3, itemDistribution: [1, 1, 1], scoreMax: 25, preparationMinutes: 20 },
    ],
  },
};

const SIELE: Omit<CertificationExamSpec, 'family' | 'level'> = {
  totalMinutes: 185,
  sections: [
    { key: 'reading', titleFa: 'درک مطلب', titleEs: 'Comprensión de lectura', durationMinutes: 60, taskCount: 5, itemCount: 38, itemDistribution: [5, 5, 8, 8, 12], scoreMax: 250 },
    { key: 'listening', titleFa: 'درک شنیداری', titleEs: 'Comprensión auditiva', durationMinutes: 55, taskCount: 6, itemCount: 38, itemDistribution: [5, 5, 8, 8, 6, 6], scoreMax: 250 },
    { key: 'writing', titleFa: 'بیان و تعامل نوشتاری', titleEs: 'Expresión e interacción escritas', durationMinutes: 50, taskCount: 2, itemCount: 2, itemDistribution: [1, 1], scoreMax: 250 },
    { key: 'speaking', titleFa: 'بیان و تعامل شفاهی', titleEs: 'Expresión e interacción orales', durationMinutes: 20, durationMinMinutes: 15, taskCount: 5, itemCount: 5, itemDistribution: [1, 1, 1, 1, 1], scoreMax: 250 },
  ],
};

export function getCertificationExamSpec(family: CertificationFamily, level: CertificationLevel = 'A2'): CertificationExamSpec {
  if (family === 'SIELE') return { family, level: 'ALL', ...SIELE };
  const safeLevel = level === 'ALL' || level === 'C1' ? 'A2' : level;
  return { family, level: safeLevel, ...DELE[safeLevel] };
}

export function getCertificationTaskDistribution(family: CertificationFamily, level: CertificationLevel, section: CertificationSection): number[] {
  return getCertificationExamSpec(family, level).sections.find((item) => item.key === section)?.itemDistribution || [];
}

export function getCertificationTaskTotal(family: CertificationFamily, level: CertificationLevel, section: CertificationSection): number {
  return getCertificationExamSpec(family, level).sections.find((item) => item.key === section)?.itemCount || 0;
}


export interface DeleSectionMark {
  key: CertificationSection;
  points: number;
}

export function getDeleQualification(marks: DeleSectionMark[]): {
  group1: number;
  group2: number;
  passed: boolean;
} {
  const scoreFor = (key: CertificationSection) => marks.find((item) => item.key === key)?.points || 0;
  const group1 = scoreFor('reading') + scoreFor('writing');
  const group2 = scoreFor('listening') + scoreFor('speaking');
  return {
    group1,
    group2,
    passed: group1 >= 30 && group2 >= 30,
  };
}
