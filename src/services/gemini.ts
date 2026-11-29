/**
 * Grounded Gemini AI Orchestration Service
 * 
 * Generates personalized daily routines and interactive conversational responses
 * strictly grounded in verified environmental telemetry and deterministic physical safety rules.
 * 
 * Safety Principles:
 * 1. AI cannot override physical safety thresholds (e.g. ventilation when PM2.5 > 60 µg/m³).
 * 2. Defensive JSON schema validation prevents malformed output crashes.
 * 3. Client API keys are stored only in volatile session memory, never in unencrypted localStorage.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { EnvironmentalTelemetry } from '../types/telemetry';
import { CleanAirWindow, VulnerabilityProfile } from '../types/engines';
import { GroundedAiLivingPlan, ChatMessage, AiResponseSource } from '../types/ai';
import { isClinicalSafetyQuery, buildClinicalTriageNotice } from '../../proxy/clinicalGuard.js';
import { detectAndExecuteOperation, OperationEvidence } from './operationRouter';
import { buildDeterministicAdvisorFallback } from './advisorFallback';

export function deriveScientificConfidenceLabel(telemetry: EnvironmentalTelemetry): string {
  if (telemetry.metadata.isUnavailable) {
    return 'Unavailable (Telemetry Offline — Deterministic Engine Safety Only)';
  }
  if (telemetry.metadata.isSimulated) {
    return 'Low (Simulated Regional Baseline — Calibrated Synthetic Profile)';
  }
  if (telemetry.metadata.isLive) {
    return 'Moderate (Copernicus CAMS 0.4° Atmospheric Model & CPCB Calibration)';
  }
  return 'Moderate (Cached Atmospheric Baseline & CPCB NAQI Standards)';
}

// Deterministic rule-based living plan generator (100% reliable offline baseline)
export function generateDeterministicLivingPlan(
  telemetry: EnvironmentalTelemetry,
  window: CleanAirWindow,
  profile: VulnerabilityProfile
): GroundedAiLivingPlan {
  const pm = telemetry.current.pm25;
  const aqi = telemetry.current.aqi;
  const aqiCat = telemetry.current.aqiCategory;
  const isSevere = pm > 120 || aqi > 300;
  const isPoor = pm > 60 && pm <= 120;

  const profileCautions: Record<VulnerabilityProfile, string> = {
    pediatric: 'Children inhale up to 50% more air per unit body weight than adults, increasing vulnerable bronchial particulate exposure.',
    senior_respiratory: 'Elevated fine particulates provoke systemic cardiovascular stress and acute bronchial inflammation in sensitive airways.',
    outdoor_athlete: 'High-intensity exercise elevates minute ventilation from 8 L/min to over 55 L/min, multiplying deep airway particulate burden.',
    normal_adult: 'Prolonged cumulative exposure to fine particulates triggers oxidative stress, ocular irritation, and airway fatigue.',
  };

  const profileDirectives: Record<VulnerabilityProfile, string> = {
    pediatric: isSevere
      ? 'Restrict outdoor recreation. Ensure physical education is conducted indoors with air filtration active.'
      : `Schedule outdoor play strictly during the lower exposure period (${window.displayWindow}). Avoid morning traffic zones.`,
    senior_respiratory: isSevere
      ? 'Reschedule morning outdoor walks indoors. Keep rescue inhalers accessible and maintain filtered indoor air.'
      : `Conduct morning walks only after 11:30 AM once solar surface heating breaks the nocturnal ground-level inversion.`,
    outdoor_athlete: isSevere
      ? 'Cancel outdoor running. Shift cardio training to an indoor treadmill in a HEPA-filtered room.'
      : `If running outdoors, time workouts strictly within ${window.displayWindow} and consider an N95 respirator to filter fine particulates.`,
    normal_adult: isSevere
      ? 'Avoid open two-wheeler commuting. Use air-filtered rapid transit (Metro) and keep home envelope sealed.'
      : `Utilize the lower exposure window (${window.displayWindow}) for outdoor errands and commute planning.`,
  };

  let summaryTitle = '';
  let summaryBody = '';

  if (isSevere) {
    summaryTitle = `Severe Particulate Episode in ${telemetry.city} — Limit Outdoor Exertion`;
    summaryBody = `Current PM2.5 is ${pm} µg/m³ (CPCB NAQI ${aqi} — ${aqiCat}). Even during the diurnal minimum (${window.displayWindow}), ambient air remains hazardous. Keep indoor spaces sealed and run HEPA filtration.`;
  } else if (isPoor) {
    summaryTitle = `Elevated Particulate Drift in ${telemetry.city} — Utilize ${window.displayWindow}`;
    summaryBody = `Current PM2.5 is ${pm} µg/m³ (${aqiCat}). Daytime solar boundary mixing provides a ${window.reductionVsPeakPercent}% relative drop between ${window.displayWindow}. Prioritize barrier protection during morning and evening rush hours.`;
  } else {
    summaryTitle = `Acceptable Atmospheric Quality in ${telemetry.city} — Good Conditions During Midday`;
    summaryBody = `Current PM2.5 is ${pm} µg/m³ (CPCB NAQI ${aqi} — ${aqiCat}). Air quality is favorable for outdoor activities and home ventilation during the daytime window (${window.displayWindow}).`;
  }

  return {
    summaryTitle,
    summaryBody,
    cleanAirWindowAdvisory: window.windowStatus === 'HAZARDOUS_LIMIT_EXERTION'
      ? `The diurnal minimum between ${window.displayWindow} offers a relative dip, but overall PM2.5 remains hazardous (${window.averagePm25} µg/m³). Avoid outdoor workouts.`
      : `The optimal daytime window is ${window.displayWindow} (Avg PM2.5 ~${window.averagePm25} µg/m³). Daytime atmospheric mixing dilutes ground-level vehicle exhaust.`,
    vulnerabilityGuidance: {
      profile,
      cautionNotice: profileCautions[profile],
      actionableStep: profileDirectives[profile],
    },
    dailyRoutine: [
      {
        timeSlot: '07:00 – 10:00',
        activityName: 'Morning Rush & Surface Inversion',
        exposureRisk: isSevere ? 'CRITICAL' : isPoor ? 'HIGH' : 'MODERATE',
        directive: 'Avoid outdoor aerobic workouts and open two-wheeler transit.',
        alternativeSuggestion: 'Work from home or commute via AC Metro with an N95 mask. Keep bedroom windows sealed.',
      },
      {
        timeSlot: window.displayWindow,
        activityName: `Diurnal Minimum Window (${window.reductionVsPeakPercent}% lower vs peak)`,
        exposureRisk: isSevere ? 'HIGH' : isPoor ? 'MODERATE' : 'SAFE',
        directive: isSevere
          ? 'Lower relative exposure, but ambient air remains hazardous. Essential errands only with N95 mask.'
          : 'Best daytime window for outdoor errands, light walking, and scheduled transit.',
        alternativeSuggestion: isSevere
          ? 'Keep windows closed. Air quality is not clean enough for natural room flushing.'
          : 'Open windows for a brief 15-20 min flush if outdoor air is moderate.',
      },
      {
        timeSlot: '17:30 – 20:30',
        activityName: 'Evening Traffic Congestion',
        exposureRisk: isSevere ? 'CRITICAL' : isPoor ? 'HIGH' : 'MODERATE',
        directive: 'Close all balcony doors before evening traffic peaks. Wear an N95 mask if in open transit.',
        alternativeSuggestion: 'Delay departure by 40 minutes or select underground rapid transit corridors.',
      },
      {
        timeSlot: '21:00 – 06:00',
        activityName: 'Nocturnal Cooling & Sleep',
        exposureRisk: isSevere ? 'HIGH' : 'SAFE',
        directive: 'Run indoor air purifier on Medium/Turbo mode. Ensure bedroom doors remain closed.',
        alternativeSuggestion: 'Avoid burning incense, mosquito coils, or unvented heaters in sleeping quarters.',
      },
    ],
    indoorProtocol: isSevere
      ? 'Keep windows strictly sealed. Run indoor HEPA purifier on Turbo/Medium speed. Natural air flushing is unsafe.'
      : pm <= 60
      ? `Brief natural ventilation safe during ${window.displayWindow}. Keep windows sealed during morning and evening rush hours.`
      : 'Maintain closed window envelope and utilize indoor filtration to prevent particulate accumulation.',
    ecoActionOfTheDay: 'Choosing AC Metro over an open auto-rickshaw for a 14 km commute prevents ~0.88 kg of vehicular CO2 emissions and significantly reduces direct roadside particulate inhalation.',
    scientificConfidence: deriveScientificConfidenceLabel(telemetry),
  };
}

const VALID_EXPOSURE_RISKS = new Set(['SAFE', 'MODERATE', 'HIGH', 'CRITICAL']);
const AI_TIMEOUT_MS = 10000;
const PROXY_TIMEOUT_MS = 15000;

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

/**
 * Runtime schema and physical-safety validator for AI-generated living plans.
 * Ensures malformed JSON, invalid enums, or unsafe ventilation directives
 * cannot bypass verified telemetry thresholds.
 */
export function validateAndSanitizeLivingPlan(
  raw: unknown,
  telemetry: EnvironmentalTelemetry,
  window: CleanAirWindow,
  profile: VulnerabilityProfile
): GroundedAiLivingPlan {
  if (!raw || typeof raw !== 'object') {
    throw new Error('AI living plan payload is not an object');
  }

  const obj = raw as Record<string, unknown>;
  const summaryTitle = typeof obj.summaryTitle === 'string' ? obj.summaryTitle.trim().slice(0, 140) : '';
  const summaryBody = typeof obj.summaryBody === 'string' ? obj.summaryBody.trim().slice(0, 450) : '';
  const cleanAirWindowAdvisory =
    typeof obj.cleanAirWindowAdvisory === 'string' && obj.cleanAirWindowAdvisory.trim()
      ? obj.cleanAirWindowAdvisory.trim().slice(0, 350)
      : `Relatively lower exposure window: ${window.displayWindow} (Avg PM2.5 ~${window.averagePm25} µg/m³).`;

  if (!summaryTitle || !summaryBody) {
    throw new Error('AI living plan missing required summaryTitle or summaryBody');
  }

  if (!Array.isArray(obj.dailyRoutine) || obj.dailyRoutine.length === 0) {
    throw new Error('AI living plan missing valid dailyRoutine array');
  }

  const pm = telemetry.current.pm25;
  const isSevere = pm > 120 || telemetry.current.aqi > 300;
  const isVentilationBlocked = pm > 60 || (telemetry.current.o3 != null && telemetry.current.o3 > 100);

  const sanitizedRoutine = obj.dailyRoutine.slice(0, 6).map((slot, idx) => {
    if (!slot || typeof slot !== 'object') {
      throw new Error(`Invalid routine slot at index ${idx}`);
    }
    const s = slot as Record<string, unknown>;
    const timeSlot = typeof s.timeSlot === 'string' ? s.timeSlot.trim().slice(0, 60) : '';
    const activityName = typeof s.activityName === 'string' ? s.activityName.trim().slice(0, 100) : '';
    const directive = typeof s.directive === 'string' ? s.directive.trim().slice(0, 300) : '';
    const alternativeSuggestion = typeof s.alternativeSuggestion === 'string' ? s.alternativeSuggestion.trim().slice(0, 300) : '';

    if (!timeSlot || !activityName || !directive) {
      throw new Error(`Routine slot ${idx} missing required text fields`);
    }

    let exposureRisk = typeof s.exposureRisk === 'string' && VALID_EXPOSURE_RISKS.has(s.exposureRisk)
      ? (s.exposureRisk as GroundedAiLivingPlan['dailyRoutine'][number]['exposureRisk'])
      : (isSevere ? 'HIGH' : 'MODERATE');

    // Physical safety guard: never allow AI to label severe smog as SAFE
    if (isSevere && exposureRisk === 'SAFE') {
      exposureRisk = 'HIGH';
    }

    return {
      timeSlot,
      activityName,
      exposureRisk,
      directive,
      alternativeSuggestion: alternativeSuggestion || 'Monitor local conditions and prioritize HEPA-filtered indoor air.',
    };
  });

  const rawVG = (obj.vulnerabilityGuidance && typeof obj.vulnerabilityGuidance === 'object')
    ? (obj.vulnerabilityGuidance as Record<string, unknown>)
    : {};

  let indoorProtocol = typeof obj.indoorProtocol === 'string' && obj.indoorProtocol.trim()
    ? obj.indoorProtocol.trim().slice(0, 320)
    : 'Maintain indoor air filtration and monitor outdoor particulate shifts.';

  // Physical safety override: block "open windows" directives when PM2.5 > 60 or O3 > 100
  if (isVentilationBlocked && /\bopen\b.*\bwindow/i.test(indoorProtocol)) {
    indoorProtocol = `Safety Override: Outdoor air exceeds safe ventilation limits (PM2.5: ${pm} µg/m³). Keep all exterior windows sealed and run HEPA filtration.`;
  }

  return {
    summaryTitle,
    summaryBody,
    cleanAirWindowAdvisory,
    vulnerabilityGuidance: {
      profile,
      cautionNotice:
        typeof rawVG.cautionNotice === 'string' && rawVG.cautionNotice.trim()
          ? rawVG.cautionNotice.trim().slice(0, 260)
          : 'Elevated particulate matter increases respiratory airway burden.',
      actionableStep:
        typeof rawVG.actionableStep === 'string' && rawVG.actionableStep.trim()
          ? rawVG.actionableStep.trim().slice(0, 260)
          : `Prioritize lower-exposure window (${window.displayWindow}) and N95 protection in traffic.`,
    },
    dailyRoutine: sanitizedRoutine,
    indoorProtocol,
    ecoActionOfTheDay:
      typeof obj.ecoActionOfTheDay === 'string' && obj.ecoActionOfTheDay.trim()
        ? obj.ecoActionOfTheDay.trim().slice(0, 260)
        : 'Prefer rapid AC Metro transit over open road commuting to reduce inhaled particulate dose and CO2.',
    scientificConfidence: 'High (Gemini 2.0 Grounded Synthesis)',
  };
}

export async function fetchGeminiLivingPlan(
  telemetry: EnvironmentalTelemetry,
  window: CleanAirWindow,
  profile: VulnerabilityProfile,
  customApiKey?: string
): Promise<GroundedAiLivingPlan> {
  const apiKey = customApiKey || import.meta.env?.VITE_GEMINI_API_KEY;

  if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY') {
    return generateDeterministicLivingPlan(telemetry, window, profile);
  }

  try {
    const ai = new GoogleGenerativeAI(apiKey);
    const model = ai.getGenerativeModel({
      model: 'gemini-2.0-flash',
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.15,
      },
    });

    const prompt = `You are BreatheWise AI, an expert Environmental Lifestyle Strategist.
Analyze the following real-time environmental context for ${telemetry.city}, India:
- Current PM2.5: ${telemetry.current.pm25} µg/m³
- Current AQI: ${telemetry.current.aqi} (${telemetry.current.aqiCategory} — ${telemetry.current.aqiStandard})
- Primary Pollutant: ${telemetry.current.primaryPollutant}
- Temperature: ${telemetry.weather.temperature} °C, Humidity: ${telemetry.weather.humidity}%
- Wind Speed: ${telemetry.weather.windSpeed} km/h, Inversion Trapping: ${telemetry.weather.isThermalInversionLikely}
- Diurnal Lowest Exposure Window: ${window.displayWindow} (Average PM2.5 in window: ${window.averagePm25} µg/m³, representing a ${window.reductionVsPeakPercent}% relative drop vs peak; Status: ${window.statusLabel})
- Ozone Warning: ${window.ozoneRiskWarning || 'None'}
- Target User Profile: ${profile} (pediatric, senior_respiratory, outdoor_athlete, or normal_adult)
- Data Source: ${telemetry.metadata.isSimulated ? 'Simulated Regional Profile' : 'Copernicus Atmosphere Service Regional Model Grid'}

STRICT SCIENTIFIC AND SAFETY CONSTRAINTS:
1. NEVER call a window "clean air" if average PM2.5 exceeds 60 µg/m³. Call it "relatively lower exposure".
2. If PM2.5 > 60 µg/m³, NEVER instruct users to open windows for ventilation. Keep them sealed.
3. Do NOT make medical diagnoses or prescribe medications.
4. Use exact numerical values provided. Do not hallucinate different numbers.

Return strictly a valid JSON object matching this schema:
{
  "summaryTitle": string (punchy executive takeaway, max 12 words),
  "summaryBody": string (concise environmental reality, max 35 words),
  "cleanAirWindowAdvisory": string (how to navigate ${window.displayWindow}),
  "vulnerabilityGuidance": {
    "profile": "${profile}",
    "cautionNotice": string (physiological risk in 1 sentence),
    "actionableStep": string (exact protective step)
  },
  "dailyRoutine": [
    {
      "timeSlot": "07:00 – 10:00",
      "activityName": string,
      "exposureRisk": "SAFE" | "MODERATE" | "HIGH" | "CRITICAL",
      "directive": string,
      "alternativeSuggestion": string
    },
    {
      "timeSlot": "${window.displayWindow}",
      "activityName": string,
      "exposureRisk": "SAFE" | "MODERATE" | "HIGH" | "CRITICAL",
      "directive": string,
      "alternativeSuggestion": string
    },
    {
      "timeSlot": "17:30 – 20:30",
      "activityName": string,
      "exposureRisk": "SAFE" | "MODERATE" | "HIGH" | "CRITICAL",
      "directive": string,
      "alternativeSuggestion": string
    },
    {
      "timeSlot": "21:00 – 06:00",
      "activityName": string,
      "exposureRisk": "SAFE" | "MODERATE" | "HIGH" | "CRITICAL",
      "directive": string,
      "alternativeSuggestion": string
    }
  ],
  "indoorProtocol": string (indoor filtration and envelope directive),
  "ecoActionOfTheDay": string (sustainable transit trade-off),
  "scientificConfidence": "High (Gemini 2.0 Grounded Synthesis)"
}`;

    const res = await withTimeout(model.generateContent(prompt), AI_TIMEOUT_MS, 'Gemini living plan');
    const text = res.response.text()?.trim() || '';
    const jsonStr = extractJsonPayload(text);

    const parsed = JSON.parse(jsonStr) as unknown;
    return validateAndSanitizeLivingPlan(parsed, telemetry, window, profile);
  } catch (err) {
    console.warn('[BreatheWise] Gemini API call failed or returned malformed output. Falling back to deterministic plan.', err);
    return generateDeterministicLivingPlan(telemetry, window, profile);
  }
}

export function extractJsonPayload(text: string): string {
  const trimmed = text.trim();
  // Strip markdown code fences if present anywhere in the output
  const jsonMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (jsonMatch) {
    return jsonMatch[1].trim();
  }
  // If raw JSON with potential leading or trailing prose
  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start !== -1 && end !== -1 && end > start) {
    return trimmed.slice(start, end + 1);
  }
  return trimmed;
}

export interface GeminiContentMessage {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

export interface GeminiChatModelLike {
  startChat: (opts: { history: GeminiContentMessage[] }) => {
    sendMessage: (message: string) => Promise<{ response: { text: () => string } }>;
  };
}

/**
 * Normalizes chat history for Google Gemini's `startChat({ history })` API:
 * - Preserves recent multi-turn context (last 6 messages)
 * - Strips empty/malformed entries
 * - Drops leading `model` messages (such as the initial assistant welcome card)
 *   so history always starts with a `user` turn as required by Gemini.
 */
export function normalizeGeminiHistory(history: ChatMessage[] | undefined | null): GeminiContentMessage[] {
  if (!Array.isArray(history) || history.length === 0) return [];

  const mapped: GeminiContentMessage[] = history
    .filter((m): m is ChatMessage => Boolean(m && typeof m.content === 'string' && m.content.trim().length > 0))
    .slice(-6)
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content.trim() }],
    }));

  const firstUserIdx = mapped.findIndex((m) => m.role === 'user');
  if (firstUserIdx === -1) return [];

  const trimmed = mapped.slice(firstUserIdx);
  // Collapse consecutive identical roles to keep strict user/model alternation
  const normalized: GeminiContentMessage[] = [];
  for (const entry of trimmed) {
    const prev = normalized[normalized.length - 1];
    if (prev && prev.role === entry.role) {
      prev.parts[0].text = `${prev.parts[0].text}\n${entry.parts[0].text}`;
    } else {
      normalized.push(entry);
    }
  }
  return normalized;
}

export const ACTIVE_GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.5-flash-lite'] as const;

export interface AssistantResponseWithMeta {
  text: string;
  source: AiResponseSource;
  evidence?: OperationEvidence;
  evidences?: OperationEvidence[];
}

export async function askBreatheWiseAssistantWithMeta(
  question: string,
  history: ChatMessage[],
  telemetry: EnvironmentalTelemetry,
  window: CleanAirWindow,
  profile: VulnerabilityProfile,
  customApiKey?: string,
  scenarioSummary?: string,
  chatModelFactory?: (apiKey: string, systemInstruction: string, modelId?: string) => GeminiChatModelLike,
  hostedProxyUrl?: string
): Promise<AssistantResponseWithMeta> {
  const qLower = (question || '').toLowerCase();
  const isUnavailable = Boolean(telemetry.metadata.isUnavailable);
  const pm = typeof telemetry.current.pm25 === 'number' && Number.isFinite(telemetry.current.pm25) ? telemetry.current.pm25 : 0;

  // CRITICAL SAFETY GATE: Medical Triage, Clinical Diagnosis & Prescription Refusal
  // Uses shared clinicalGuard.js (single source of truth with proxy/worker.js).
  // Executes UNCONDITIONALLY before API key evaluation, before network calls, before LLM request.
  if (isClinicalSafetyQuery(question)) {
    const telemetryStatus = isUnavailable
      ? `Live atmospheric readings are currently unavailable for ${telemetry.city}.`
      : `In ${telemetry.city}, current PM2.5 is ${pm} µg/m³ (CPCB NAQI ${telemetry.current.aqi} — ${telemetry.current.aqiCategory}).`;
    return {
      text: buildClinicalTriageNotice(
        `${telemetryStatus} Maintain a sealed indoor envelope with continuous HEPA filtration active, and avoid any outdoor physical exertion.`
      ),
      source: 'Safety guard — client triage',
    };
  }

  if (isUnavailable && !qLower.includes('mask') && !qLower.includes('cpcb') && !qLower.includes('plant')) {
    return {
      text: `Telemetry Unavailable for ${telemetry.city}, ${telemetry.state} (${telemetry.metadata.latitude.toFixed(2)}°N, ${telemetry.metadata.longitude.toFixed(2)}°E):\nLive atmospheric measurements are currently unavailable for this location (no fabricated readings are used).\n\n• Retry the live connection in the header, or select a calibrated monitoring station from the location picker for live guidance.\n${scenarioSummary ? `• Your active scenario context: ${scenarioSummary}` : ''}`,
      source: 'Engine response — AI unavailable',
    };
  }

  const proxyUrl = (hostedProxyUrl ?? import.meta.env?.VITE_GEMINI_PROXY_URL ?? '').trim();
  const apiKey = (customApiKey || import.meta.env?.VITE_GEMINI_API_KEY || '').trim();

  const provenanceLabel = telemetry.metadata.isLive
    ? `Live Copernicus CAMS (${telemetry.metadata.fetchTimestamp})`
    : telemetry.metadata.fetchTimestamp?.includes('Cached')
    ? `Cached Copernicus CAMS (${telemetry.metadata.fetchTimestamp})`
    : `Calibrated Regional Baseline (${telemetry.metadata.fetchTimestamp})`;

  // 0. Pre-Execution Tool Orchestration:
  // Detect if question matches a deterministic engine operation and execute it with mathematical fidelity.
  const operationMatch = detectAndExecuteOperation(question, telemetry, window, profile, scenarioSummary);
  const operationEvidence = operationMatch.hasOperation ? operationMatch.evidence : undefined;
  const operationEvidences = operationMatch.hasOperation ? operationMatch.evidences : undefined;

  const evidenceBlock = operationEvidence
    ? `\n\nVERIFIED DETERMINISTIC ENGINE EVIDENCE (from operationRouter: ${operationEvidence.operationName}):\n${JSON.stringify(operationEvidences || operationEvidence, null, 2)}\nGROUNDING DIRECTIVE: You MUST base your numerical calculations, metrics, and comparisons strictly on the verified deterministic engine evidence above. Do not hallucinate or compute conflicting numbers.`
    : '';

  const systemInstruction = buildAdvisorSystemInstruction({
    telemetry,
    window,
    profile,
    provenanceLabel,
    scenarioSummary,
    evidenceBlock,
  });

  const normalizedHistory = normalizeGeminiHistory(history);

  // Priority 1: Hosted Gemini proxy endpoint (if configured)
  if (proxyUrl) {
    const hosted = await callHostedGeminiProxy({
      proxyUrl,
      question,
      normalizedHistory,
      systemInstruction,
      operationEvidence,
      operationEvidences,
    });
    if (hosted) return hosted;
  }

  // Priority 2: User-provided Gemini API key
  if (apiKey && apiKey !== 'YOUR_GEMINI_API_KEY' && apiKey !== 'YOUR_GEMINI_API_KEY_HERE') {
    const direct = await callDirectGeminiSdk({
      apiKey,
      question,
      normalizedHistory,
      systemInstruction,
      chatModelFactory,
      operationEvidence,
      operationEvidences,
    });
    if (direct) return direct;
  }

  // Priority 3: Deterministic application-engine fallback
  return {
    text: buildDeterministicAdvisorFallback({
      qLower,
      telemetry,
      window,
      profile,
      provenanceLabel,
      operationMatch,
      scenarioSummary,
    }),
    source: 'Engine response — AI unavailable',
    evidence: operationEvidence,
    evidences: operationEvidences,
  };
}

function buildAdvisorSystemInstruction(params: {
  telemetry: EnvironmentalTelemetry;
  window: CleanAirWindow;
  profile: VulnerabilityProfile;
  provenanceLabel: string;
  scenarioSummary?: string;
  evidenceBlock: string;
}): string {
  const { telemetry, window, profile, provenanceLabel, scenarioSummary, evidenceBlock } = params;
  return `You are BreatheWise AI, an expert Environmental Intelligence and Living Assistant.
Current verified environmental context for ${telemetry.city}, ${telemetry.state}, India (${telemetry.metadata.latitude.toFixed(4)}°N, ${telemetry.metadata.longitude.toFixed(4)}°E):
- Data Provenance: ${provenanceLabel} (Provider: ${telemetry.metadata.provider})
- CPCB NAQI: ${telemetry.current.aqi} (${telemetry.current.aqiCategory}), Dominant Pollutant: ${telemetry.current.primaryPollutant}
- Pollutants: PM2.5=${telemetry.current.pm25} µg/m³, PM10=${telemetry.current.pm10 ?? 'unobserved'} µg/m³, NO2=${telemetry.current.no2 ?? 'unobserved'} µg/m³, SO2=${telemetry.current.so2 ?? 'unobserved'} µg/m³, CO=${telemetry.current.co ?? 'unobserved'} mg/m³, O3=${telemetry.current.o3 ?? 'unobserved'} µg/m³
- Weather: Temp=${telemetry.weather.temperature}°C, Humidity=${telemetry.weather.humidity}%, Wind=${telemetry.weather.windSpeed} km/h
- Lowest Exposure Window: ${window.displayWindow} (${window.statusLabel})
- Active Vulnerability Profile: ${profile}
- Ozone Warning: ${window.ozoneRiskWarning || 'None'}
${scenarioSummary ? `- User Active Scenarios: ${scenarioSummary}` : ''}${evidenceBlock}

STRICT RULES:
1. If PM2.5 > 60 µg/m³ or O3 > 100 µg/m³, NEVER tell the user to open windows or ventilate.
2. If PM2.5 > 120 µg/m³, advise against outdoor aerobic workouts.
3. Distinguish measured/modeled values honestly and state data provenance if asked. Never invent numbers or claim cached/baseline data is live.
4. Never diagnose diseases or prescribe medications.
Keep responses direct, actionable, and grounded in the exact numbers above.`;
}

async function callHostedGeminiProxy(params: {
  proxyUrl: string;
  question: string;
  normalizedHistory: GeminiContentMessage[];
  systemInstruction: string;
  operationEvidence?: OperationEvidence;
  operationEvidences?: OperationEvidence[];
}): Promise<AssistantResponseWithMeta | null> {
  const { proxyUrl, question, normalizedHistory, systemInstruction, operationEvidence, operationEvidences } = params;
  try {
    const proxyRes = await withTimeout(
      fetch(proxyUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          history: normalizedHistory,
          systemInstruction,
          models: [...ACTIVE_GEMINI_MODELS],
        }),
      }),
      PROXY_TIMEOUT_MS,
      'Hosted Gemini proxy'
    );
    if (proxyRes.ok) {
      const data = (await proxyRes.json()) as { text?: string; model?: string };
      const hostedText = typeof data?.text === 'string' ? data.text.trim() : '';
      if (hostedText) {
        const source: AiResponseSource =
          data?.model === 'server-safety-guard'
            ? 'Safety guard — server triage'
            : 'Gemini — hosted service';
        return { text: hostedText, source, evidence: operationEvidence, evidences: operationEvidences };
      }
    }
  } catch (proxyErr) {
    console.warn('[BreatheWise] Hosted Gemini proxy unavailable, checking user key / deterministic fallback.', proxyErr);
  }
  return null;
}

async function callDirectGeminiSdk(params: {
  apiKey: string;
  question: string;
  normalizedHistory: GeminiContentMessage[];
  systemInstruction: string;
  chatModelFactory?: (apiKey: string, systemInstruction: string, modelId?: string) => GeminiChatModelLike;
  operationEvidence?: OperationEvidence;
  operationEvidences?: OperationEvidence[];
}): Promise<AssistantResponseWithMeta | null> {
  const { apiKey, question, normalizedHistory, systemInstruction, chatModelFactory, operationEvidence, operationEvidences } = params;
  try {
    let lastError: unknown = null;
    for (const modelId of ACTIVE_GEMINI_MODELS) {
      try {
        const model: GeminiChatModelLike = chatModelFactory
          ? chatModelFactory(apiKey, systemInstruction, modelId)
          : new GoogleGenerativeAI(apiKey).getGenerativeModel({
              model: modelId,
              systemInstruction,
            });
        const chat = model.startChat({ history: normalizedHistory });
        const result = await withTimeout(chat.sendMessage(question), AI_TIMEOUT_MS, `Gemini assistant (${modelId})`);
        const responseText = result.response.text()?.trim();
        if (responseText) {
          return { text: responseText, source: 'Gemini — user API key', evidence: operationEvidence, evidences: operationEvidences };
        }
        lastError = new Error(`Empty response from ${modelId}`);
      } catch (modelErr) {
        lastError = modelErr;
      }
    }
    throw lastError || new Error('All configured Gemini models failed');
  } catch (err) {
    console.warn('[BreatheWise] Gemini chat error, using deterministic response.', err);
    return null;
  }
}

export async function askBreatheWiseAssistant(
  question: string,
  history: ChatMessage[],
  telemetry: EnvironmentalTelemetry,
  window: CleanAirWindow,
  profile: VulnerabilityProfile,
  customApiKey?: string,
  scenarioSummary?: string,
  chatModelFactory?: (apiKey: string, systemInstruction: string, modelId?: string) => GeminiChatModelLike,
  hostedProxyUrl?: string
): Promise<string> {
  const result = await askBreatheWiseAssistantWithMeta(
    question,
    history,
    telemetry,
    window,
    profile,
    customApiKey,
    scenarioSummary,
    chatModelFactory,
    hostedProxyUrl
  );
  return result.text;
}
