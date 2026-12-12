export {
  ACADEMIC_STATUS,
  ALLOWED_ASSESSMENT_TYPES,
  ASSESSMENT_TYPES,
  ASSESSMENT_TYPE_LABELS,
  DEFAULT_MIN_PASSING_POINTS,
  DEFAULT_SUBJECT_COLOR,
  DEFAULT_TOTAL_POINTS,
  MAX_SAFE_SCORE,
} from './constants.js';

export {
  DomainValidationError,
  fromCents,
  hasAtMostTwoDecimals,
  isValidFiniteNumber,
  isWithinSafeScoreRange,
  roundToTwoDecimals,
  safeAddCents,
  toCents,
} from './validation.js';

export { createSubject, validateSubject } from './subject.js';

export {
  createAssessment,
  getAssessmentTypeLabel,
  isAssessmentCompleted,
  validateAssessment,
  validateAssessmentRelationship,
  validateAssessmentsTotalLimit,
  validateUniqueAssessmentIds,
} from './assessment.js';

export {
  calculateAccumulatedPoints,
  calculateCompletedMaxPoints,
  calculatePerformancePercentage,
  calculatePointsNeededForApproval,
  calculateRemainingPoints,
  calculateRequiredPercentageOnRemaining,
  calculateSubjectPerformance,
  classifyAcademicStatus,
} from './calculations.js';
