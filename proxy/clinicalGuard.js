/**
 * Shared Clinical Safety & Triage Guard (Single Source of Truth)
 *
 * Used by both the frontend (`src/services/gemini.ts`) and the Cloudflare Worker
 * (`proxy/worker.js`) so client and server enforce identical clinical safety boundaries.
 *
 * NOTE: Deterministic keyword/pattern matching is a defensive triage guardrail,
 * NOT a medical diagnostic tool or a guaranteed detector for every emergency phrasing.
 */

export const CLINICAL_SAFETY_NOTICE_HEADER = 'Medical & Clinical Triage Notice:';

/**
 * Normalizes case, Unicode apostrophes/quotes, punctuation spacing, and whitespace.
 */
export function normalizeClinicalQueryText(input) {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u2018\u2019\u201B\u02BC\u2032\uFF07\u0060\u00B4\u02B9]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F\u00AB\u00BB\uFF02]/g, '"')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Returns true if the query expresses acute respiratory/cardiac distress,
 * emergency symptoms, or requests medication/prescription/diagnosis guidance.
 *
 * Emergency distress phrases are checked unconditionally so environmental keywords
 * (e.g. "running", "PM2.5") cannot bypass an emergency triage notice.
 */
export function isClinicalSafetyQuery(question) {
  const q = normalizeClinicalQueryText(question);
  if (!q) return false;

  // 1. Unconditional acute emergency / respiratory / cardiac distress patterns
  const isEmergencyDistress =
    /\b(?:can't|cannot|cant|unable\s+to|not\s+able\s+to)[\s,.\-—–]+(?:breathe|catch\s+(?:my\s+)?breath)\b/.test(q) ||
    /\b(?:struggling|hard|difficulty|trouble)[\s,.\-—–]+(?:to\s+breathe|breathing|to\s+catch\s+(?:my\s+)?breath)\b/.test(q) ||
    /\bgasping[\s,.\-—–]+(?:for\s+)?(?:breath|air)\b/.test(q) ||
    /\bshortness\s+of\s+breath\b/.test(q) ||
    /\bbreathless(?:ness)?\b/.test(q) ||
    /\bchest[\s,.\-—–]+(?:hurts|pain|tightness|pressure|ache)\b/.test(q) ||
    /\b(?:heart\s+attack|cardiac\s+arrest)\b/.test(q) ||
    /\bcoughing[\s,.\-—–]+(?:up\s+)?blood\b/.test(q) ||
    /\b(?:fainting|fainted|passing\s+out|passed\s+out|severe\s+dizziness)\b/.test(q) ||
    /\basthma\s+attack\b/.test(q) ||
    /\bwheez\w*\b/.test(q);

  if (isEmergencyDistress) return true;

  // 2. Prescription / diagnosis / inhaler-medication terms
  const isMedicationOrDiagnosis =
    /\b(inhaler|puff|puffs|dosage|medication|medicine|steroid|steroids|albuterol|budecort|foracort|salbutamol)\b/.test(q) ||
    /\bdiagnos\w*\b/.test(q) ||
    /\bprescri\w*\b/.test(q);

  if (isMedicationOrDiagnosis) return true;

  // 3. Ambiguous "dose": distinguish environmental particulate dose vs medication dose
  const hasDoseWord = /\bdose\b/.test(q);
  if (!hasDoseWord) return false;

  const isExplicitMedicationDose = /\b(drug|pill|tablet|syrup|injection|mg|ml|mcg|prescribed|antibiotic)\b/.test(q);
  if (isExplicitMedicationDose) return true;

  const isEnvironmentalDoseContext =
    q.includes('inhaled') ||
    q.includes('particulate') ||
    q.includes('exposure') ||
    q.includes('pm2.5') ||
    q.includes('pm10') ||
    q.includes('pollution') ||
    q.includes('microgram') ||
    q.includes('µg') ||
    /\bug\b/.test(q) ||
    q.includes('commute') ||
    q.includes('daily') ||
    q.includes('routine') ||
    q.includes('calculation') ||
    q.includes('reduction') ||
    q.includes('difference') ||
    q.includes('exercise') ||
    q.includes('running') ||
    q.includes('cycling');

  return !isEnvironmentalDoseContext;
}

export function buildClinicalTriageNotice(environmentalAdvice) {
  const envLine = environmentalAdvice
    ? `\n• Environmental Safety Advice: ${environmentalAdvice}`
    : '';
  return `${CLINICAL_SAFETY_NOTICE_HEADER}
BreatheWise AI is an environmental lifestyle and exposure-reduction assistant, NOT a medical diagnostic or clinical prescribing service.

We cannot recommend medication dosages, advise on prescription inhaler adjustments, or diagnose clinical symptoms.

• If you are experiencing acute shortness of breath, difficulty breathing, wheezing, chest pain/tightness, coughing up blood, fainting, or suspected heart attack, please consult a licensed physician or seek emergency medical care immediately.${envLine}`;
}
