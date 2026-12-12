export const DEFAULT_TOTAL_POINTS = 100;
export const DEFAULT_MIN_PASSING_POINTS = 60;
export const DEFAULT_SUBJECT_COLOR = '#2563eb';
export const MAX_SAFE_SCORE = Math.floor(Number.MAX_SAFE_INTEGER / 100);

export const ASSESSMENT_TYPES = Object.freeze({
  EXAM: 'prova',
  ASSIGNMENT: 'trabalho',
  EXERCISE: 'exercicio',
  SEMINAR: 'seminario',
  PROJECT: 'projeto',
  PRACTICAL_ACTIVITY: 'atividade_pratica',
  OTHER: 'outros',
});

export const ASSESSMENT_TYPE_LABELS = Object.freeze({
  [ASSESSMENT_TYPES.EXAM]: 'Prova',
  [ASSESSMENT_TYPES.ASSIGNMENT]: 'Trabalho',
  [ASSESSMENT_TYPES.EXERCISE]: 'Exercício',
  [ASSESSMENT_TYPES.SEMINAR]: 'Seminário',
  [ASSESSMENT_TYPES.PROJECT]: 'Projeto',
  [ASSESSMENT_TYPES.PRACTICAL_ACTIVITY]: 'Atividade prática',
  [ASSESSMENT_TYPES.OTHER]: 'Outros',
});

export const ALLOWED_ASSESSMENT_TYPES = Object.freeze(Object.values(ASSESSMENT_TYPES));

export const ACADEMIC_STATUS = Object.freeze({
  APPROVED: 'APROVADO',
  FAILED_BY_SCORE: 'REPROVADO_POR_PONTUACAO',
  INFEASIBLE: 'APROVACAO_INVIAVEL',
  IN_PROGRESS: 'EM_ANDAMENTO',
});
