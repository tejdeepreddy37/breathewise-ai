export const CLINICAL_SAFETY_NOTICE_HEADER: string;
export function normalizeClinicalQueryText(input: string): string;
export function isClinicalSafetyQuery(question: string): boolean;
export function buildClinicalTriageNotice(environmentalAdvice?: string): string;
