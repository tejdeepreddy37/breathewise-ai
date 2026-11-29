/**
 * Air Day Twin — Deterministic 24-Hour Personal Exposure Optimization Engine
 *
 * Reuses BreatheWise's verified scientific engines without duplicating math:
 * - inhaledDose.ts (US EPA minute ventilation + NIOSH mask efficiency)
 * - commuteSwap.ts (corridor micro-environment & carbon emission model)
 * - indoorCoach.ts (single-zone infiltration alpha & WindowSafe ceilings)
 * - windowSafe.ts (diurnal convective dispersion window)
 * - cpcbAqi.ts (official Indian CPCB NAQI sub-index calculation)
 */

import { EnvironmentalTelemetry } from '../types/telemetry';
import { ActivityType, CleanAirWindow, CommuteMode, VulnerabilityProfile } from '../types/engines';
import { calculateInhaledDose, MASK_EFFICIENCIES } from './inhaledDose';
import { calculateCommuteTradeoffs } from './commuteSwap';
import { calculateIndoorRecommendations } from './indoorCoach';
import { calculateCleanAirWindow } from './windowSafe';
import { calculateCpcbAqi } from './cpcbAqi';

export type DayActivityCategory = 'sleep' | 'exercise' | 'commute' | 'indoor_work' | 'errands' | 'home';
export type DayEnvironment = 'indoor' | 'outdoor' | 'commute';

export interface DayActivity {
  id: string;
  title: string;
  category: DayActivityCategory;
  startHour: number; // 0..23
  endHour: number;   // 1..24, endHour > startHour
  environment: DayEnvironment;
  activityIntensity: ActivityType;
  commuteMode?: CommuteMode;
  commuteDistanceKm?: number;
  maskType: keyof typeof MASK_EFFICIENCIES;
  purifierOn?: boolean;
  movable: boolean;
  allowedWindow?: [number, number];
  constraintNote: string;
}

export interface DayRoutinePreset {
  id: string;
  name: string;
  description: string;
  activities: DayActivity[];
}

export interface HourlyExposureSlot {
  hour: number;
  label: string;
  ambientPm25: number;
  cpcbAqi: number;
  provenance: 'modeled_cams' | 'calibrated_baseline' | 'interpolated';
  baselineInhaledUg: number;
  optimizedInhaledUg: number;
  baselineActivityTitle: string;
  optimizedActivityTitle: string;
}

export interface DayDecisionAttribution {
  activityId: string;
  activityTitle: string;
  changed: boolean;
  whatChanged: string;
  whyChanged: string;
  evidence: string;
  exposureDeltaUg: number; // positive = µg saved
  tradeOff: string;
  uncertainty: string;
}

export interface EvaluatedActivityResult extends DayActivity {
  inhaledUg: number;
  averageAmbientPm25: number;
  carbonKg: number;
}

export interface DayTwinSummaryMetrics {
  activities: EvaluatedActivityResult[];
  totalInhaledUg: number;
  totalCarbonKg: number;
  topContributorTitle: string;
  topContributorUg: number;
  peakRiskHour: number;
  peakRiskUg: number;
}

export interface DayTwinOptimizationResult {
  hasValidData: boolean;
  dataQualityLabel: string;
  dataLimitationNote: string;
  noMeaningfulImprovement: boolean;
  zeroImprovementReason: string | null;
  cleanAirWindow: CleanAirWindow;
  baseline: DayTwinSummaryMetrics;
  optimized: DayTwinSummaryMetrics;
  alternativePlan: {
    label: string;
    description: string;
    totalInhaledUg: number;
    exposureSavedUg: number;
    exposureSavedPercent: number;
  };
  exposureSavedUg: number;
  exposureSavedPercent: number;
  carbonSavedKg: number;
  hourlySeries: HourlyExposureSlot[];
  decisions: DayDecisionAttribution[];
  assumptions: string[];
  validationError: string | null;
}

export { DAY_TWIN_PRESETS } from "../data/dayTwinPresets";

function formatHourShort(h: number): string {
  const norm = ((h % 24) + 24) % 24;
  if (norm === 0) return '12 AM';
  if (norm === 12) return '12 PM';
  return norm > 12 ? `${norm - 12} PM` : `${norm} AM`;
}

export function validateDaySchedule(activities: DayActivity[]): string | null {
  if (!Array.isArray(activities) || activities.length === 0) {
    return 'Schedule must contain at least one activity.';
  }
  const occupied = new Array<string | null>(24).fill(null);
  for (const act of activities) {
    if (!Number.isInteger(act.startHour) || !Number.isInteger(act.endHour) || act.startHour < 0 || act.endHour > 24 || act.endHour <= act.startHour) {
      return `Invalid time bounds on "${act.title}" (${act.startHour}:00–${act.endHour}:00).`;
    }
    for (let h = act.startHour; h < act.endHour; h++) {
      if (occupied[h]) {
        return `Schedule overlap at ${formatHourShort(h)} between "${occupied[h]}" and "${act.title}".`;
      }
      occupied[h] = act.title;
    }
  }
  return null;
}

interface HourlyEnvPoint {
  hour: number;
  pm25: number;
  o3: number;
  cpcbAqi: number;
  provenance: 'modeled_cams' | 'calibrated_baseline' | 'interpolated';
}

function buildHourlyProfile(telemetry: EnvironmentalTelemetry): {
  valid: boolean;
  points: HourlyEnvPoint[];
  provenanceLabel: string;
} {
  if (telemetry.metadata.isUnavailable || !Array.isArray(telemetry.hourly) || telemetry.hourly.length < 2) {
    return { valid: false, points: [], provenanceLabel: 'Unavailable' };
  }

  const baseProvenance: 'modeled_cams' | 'calibrated_baseline' = telemetry.metadata.isSimulated
    ? 'calibrated_baseline'
    : 'modeled_cams';

  const byHour = new Map<number, { pm25: number; o3: number; cpcbAqi: number }>();
  for (const pt of telemetry.hourly) {
    if (pt && Number.isFinite(pt.hour) && typeof pt.pm25 === 'number' && Number.isFinite(pt.pm25) && pt.pm25 >= 0) {
      const h = ((Math.round(pt.hour) % 24) + 24) % 24;
      const o3 = typeof pt.o3 === 'number' && Number.isFinite(pt.o3) && pt.o3 >= 0 ? pt.o3 : 0;
      const aqi =
        typeof pt.cpcbAqi === 'number' && Number.isFinite(pt.cpcbAqi)
          ? pt.cpcbAqi
          : calculateCpcbAqi({ pm25: pt.pm25, o3 }).aqi;
      byHour.set(h, { pm25: pt.pm25, o3, cpcbAqi: aqi });
    }
  }

  if (byHour.size < 2) {
    return { valid: false, points: [], provenanceLabel: 'Unavailable' };
  }

  const knownHours = Array.from(byHour.keys()).sort((a, b) => a - b);
  const points: HourlyEnvPoint[] = [];

  for (let h = 0; h < 24; h++) {
    const exact = byHour.get(h);
    if (exact) {
      points.push({ hour: h, ...exact, provenance: baseProvenance });
    } else {
      // Nearest-neighbor deterministic fallback for sparse hourly arrays
      let nearest = knownHours[0];
      let bestDist = 24;
      for (const kh of knownHours) {
        const d = Math.abs(kh - h);
        if (d < bestDist) {
          bestDist = d;
          nearest = kh;
        }
      }
      const ref = byHour.get(nearest)!;
      points.push({ hour: h, ...ref, provenance: 'interpolated' });
    }
  }

  return {
    valid: true,
    points,
    provenanceLabel: telemetry.metadata.isSimulated
      ? 'Calibrated Offline Diurnal Baseline (Simulated)'
      : 'Open-Meteo / CAMS Global 0.4° (~45 km) Model',
  };
}

function evaluateActivity(
  act: DayActivity,
  hourlyEnv: HourlyEnvPoint[]
): { evaluated: EvaluatedActivityResult; hourlyUg: number[] } {
  const durationHours = act.endHour - act.startHour;
  const hourlyUg = new Array<number>(24).fill(0);
  let totalUg = 0;
  let totalCarbonKg = 0;
  let pmSum = 0;

  for (let h = act.startHour; h < act.endHour; h++) {
    const env = hourlyEnv[h];
    pmSum += env.pm25;

    if (act.environment === 'commute' && act.commuteMode) {
      const dist = act.commuteDistanceKm ?? 14;
      const trades = calculateCommuteTradeoffs(dist, env.pm25);
      const match = trades.find((t) => t.mode === act.commuteMode) || trades[0];
      // Spread total trip dose/carbon evenly across the commute block hours
      const maskEff = MASK_EFFICIENCIES[act.maskType] ?? 0;
      const adjustedDose = +(match.inhaledDoseUg * (1 - maskEff) / durationHours).toFixed(2);
      hourlyUg[h] = adjustedDose;
      totalUg += adjustedDose;
      totalCarbonKg += match.carbonEmissionKg / durationHours;
    } else if (act.environment === 'indoor') {
      // Closed concrete envelope infiltration alpha = 0.45 (matches indoorCoach.ts);
      // HEPA purifier reduces steady-state indoor particulate by ~78% when active (~4.5 ACH)
      const alpha = 0.45;
      const purifierFactor = act.purifierOn ? 0.22 : 1.0;
      const indoorPm25 = Math.max(2, env.pm25 * alpha * purifierFactor);
      const dose = calculateInhaledDose(indoorPm25, 60, act.activityIntensity, act.maskType);
      hourlyUg[h] = dose.estimatedInhaledMassUg;
      totalUg += dose.estimatedInhaledMassUg;
    } else {
      const dose = calculateInhaledDose(env.pm25, 60, act.activityIntensity, act.maskType);
      hourlyUg[h] = dose.estimatedInhaledMassUg;
      totalUg += dose.estimatedInhaledMassUg;
    }
  }

  return {
    evaluated: {
      ...act,
      inhaledUg: +totalUg.toFixed(1),
      averageAmbientPm25: Math.round(pmSum / Math.max(1, durationHours)),
      carbonKg: +totalCarbonKg.toFixed(2),
    },
    hourlyUg,
  };
}

function summarizeDay(
  activities: DayActivity[],
  hourlyEnv: HourlyEnvPoint[]
): { metrics: DayTwinSummaryMetrics; perHourTotals: number[]; perHourTitle: string[] } {
  const evaluatedList: EvaluatedActivityResult[] = [];
  const perHourTotals = new Array<number>(24).fill(0);
  const perHourTitle = new Array<string>(24).fill('Free / Unscheduled');
  let totalInhaledUg = 0;
  let totalCarbonKg = 0;
  let topTitle = activities[0]?.title || 'None';
  let topUg = -1;

  for (const act of activities) {
    const { evaluated, hourlyUg } = evaluateActivity(act, hourlyEnv);
    evaluatedList.push(evaluated);
    totalInhaledUg += evaluated.inhaledUg;
    totalCarbonKg += evaluated.carbonKg;
    if (evaluated.inhaledUg > topUg) {
      topUg = evaluated.inhaledUg;
      topTitle = evaluated.title;
    }
    for (let h = act.startHour; h < act.endHour; h++) {
      perHourTotals[h] = +hourlyUg[h].toFixed(1);
      perHourTitle[h] = act.title;
    }
  }

  let peakRiskHour = 0;
  let peakRiskUg = -1;
  for (let h = 0; h < 24; h++) {
    if (perHourTotals[h] > peakRiskUg) {
      peakRiskUg = perHourTotals[h];
      peakRiskHour = h;
    }
  }

  return {
    metrics: {
      activities: [...evaluatedList].sort((a, b) => a.startHour - b.startHour),
      totalInhaledUg: +totalInhaledUg.toFixed(1),
      totalCarbonKg: +totalCarbonKg.toFixed(2),
      topContributorTitle: topTitle,
      topContributorUg: +Math.max(0, topUg).toFixed(1),
      peakRiskHour,
      peakRiskUg: +Math.max(0, peakRiskUg).toFixed(1),
    },
    perHourTotals,
    perHourTitle,
  };
}

export function evaluateScheduleOnTelemetry(
  activities: DayActivity[],
  telemetry: EnvironmentalTelemetry
): {
  valid: boolean;
  error: string | null;
  totalInhaledUg: number;
  totalCarbonKg: number;
  activities: EvaluatedActivityResult[];
} {
  const validationError = validateDaySchedule(activities);
  if (validationError) {
    return { valid: false, error: validationError, totalInhaledUg: 0, totalCarbonKg: 0, activities: [] };
  }
  const profileResult = buildHourlyProfile(telemetry);
  if (!profileResult.valid) {
    return { valid: false, error: 'Hourly environmental profile unavailable', totalInhaledUg: 0, totalCarbonKg: 0, activities: [] };
  }
  const summary = summarizeDay(activities, profileResult.points);
  return {
    valid: true,
    error: null,
    totalInhaledUg: summary.metrics.totalInhaledUg,
    totalCarbonKg: summary.metrics.totalCarbonKg,
    activities: summary.metrics.activities,
  };
}

export function buildNormalized24hPm25(telemetry: EnvironmentalTelemetry): number[] | null {
  const profileResult = buildHourlyProfile(telemetry);
  if (!profileResult.valid) return null;
  return profileResult.points.map((p) => p.pm25);
}

export function withTransformedPm25Profile(
  telemetry: EnvironmentalTelemetry,
  pm25ByHour: number[],
  metaOverride?: Partial<EnvironmentalTelemetry['metadata']>
): EnvironmentalTelemetry {
  const baseProfile = buildHourlyProfile(telemetry);
  const hourly = Array.from({ length: 24 }, (_, h) => {
    const existing = telemetry.hourly?.find((p) => ((Math.round(p.hour) % 24) + 24) % 24 === h);
    const basePt = baseProfile.points[h];
    const nextPm = Math.max(0, Math.round((pm25ByHour[h] ?? 0) * 10) / 10);
    const o3Val = existing?.o3 ?? basePt?.o3 ?? 0;
    const no2Val = existing?.no2 ?? null;
    const pm10Val = existing?.pm10 ?? null;
    const aqiRes = calculateCpcbAqi({ pm25: Math.round(nextPm), pm10: pm10Val, no2: no2Val, o3: o3Val });
    return {
      time: existing?.time || `2026-11-27T${String(h).padStart(2, '0')}:00`,
      hour: h,
      pm25: nextPm,
      pm10: pm10Val,
      no2: no2Val,
      o3: o3Val,
      usAqi: existing?.usAqi ?? aqiRes.aqi,
      cpcbAqi: aqiRes.aqi,
      boundaryLayerHeight: existing?.boundaryLayerHeight ?? null,
    };
  });

  const firstPm = Math.round(pm25ByHour[0] ?? telemetry.current.pm25 ?? 0);
  const currentAqi = calculateCpcbAqi({
    pm25: firstPm,
    pm10: telemetry.current.pm10,
    no2: telemetry.current.no2,
    so2: telemetry.current.so2,
    o3: telemetry.current.o3,
    co: telemetry.current.co,
  });

  return {
    ...telemetry,
    current: {
      ...telemetry.current,
      pm25: firstPm,
      aqi: currentAqi.aqi,
      aqiCategory: currentAqi.category,
      primaryPollutant: currentAqi.primaryPollutant,
    },
    hourly,
    metadata: {
      ...telemetry.metadata,
      ...metaOverride,
    },
  };
}

/**
 * DAY TWIN THRESHOLD ARCHITECTURE & CLASSIFICATION RATIONALE:
 *
 * 1. AMBIENT AIR HEALTH BENCHMARK (Published Guideline):
 *    - WHO_24H_PM25_BENCHMARK_UG_M3 = 15.0 µg/m³
 *    - Source: World Health Organization (WHO) 2021 Global Air Quality Guidelines (24-hour mean limit).
 *    - Quantity: Ambient particulate concentration (µg/m³).
 *
 * 2. PRACTICAL SIGNIFICANCE THRESHOLD (Product Engineering Heuristic):
 *    - NEGLIGIBLE_EXPOSURE_SAVING_UG = 10.0 µg/day
 *    - Quantity: Cumulative 24-hour inhaled PM2.5 mass (µg).
 *    - Rationale: In clean ambient air (≤15 µg/m³), personal exposure is already low (~10–25 µg/day).
 *      A schedule shift saving <10 µg represents minor absolute mass (comparable to domestic boiling or candle aerosol),
 *      even if the mathematical relative percentage appears high. Identified as a product heuristic,
 *      not a clinical disease-prevention cutoff.
 *
 * 3. TRANSIT MODE REPLACEMENT THRESHOLDS (Engineering Heuristics):
 *    - MIN_COMMUTE_SAVING_CLEAN_AIR_UG = 5.0 µg
 *    - MIN_COMMUTE_SAVING_POLLUTED_AIR_UG = 2.0 µg
 *    - Quantity: Inhaled particulate mass saved during a single commute trip (µg).
 *    - Rationale: Prevents recommending transit route disruption for negligible particulate savings
 *      when ambient air is already clean.
 *
 * 4. NUMERICAL RESOLUTION FLOOR (Numerical Tolerance):
 *    - MIN_ACTIONABLE_SAVING_UG = 1.0 µg
 *    - Quantity: Mass delta (µg). Below 1.0 µg, changes are within modeled sensor/microenvironment error margins.
 *
 * 5. SEVERE SMOG THRESHOLD (Public Health High-Exertion Warning):
 *    - SEVERE_SMOG_EXERCISE_THRESHOLD_UG_M3 = 120.0 µg/m³
 *    - Source: CPCB NAQI "Very Poor" / "Severe" boundary for outdoor aerobic exertion.
 */
export const WHO_24H_PM25_BENCHMARK_UG_M3 = 15.0;
export const NEGLIGIBLE_EXPOSURE_SAVING_UG = 10.0;
export const MIN_COMMUTE_SAVING_CLEAN_AIR_UG = 5.0;
export const MIN_COMMUTE_SAVING_POLLUTED_AIR_UG = 2.0;
export const MIN_ACTIONABLE_SAVING_UG = 1.0;
export const SEVERE_SMOG_EXERCISE_THRESHOLD_UG_M3 = 120.0;

function formatHighPollutionExerciseCaveat(pm25: number): string {
  return pm25 > SEVERE_SMOG_EXERCISE_THRESHOLD_UG_M3
    ? ` Severe smog (>${Math.round(SEVERE_SMOG_EXERCISE_THRESHOLD_UG_M3)} µg/m³) persists — shift exercise indoors with HEPA or wear an N95.`
    : '';
}

function buildUnavailableDayTwinResult(
  inputActivities: DayActivity[],
  cleanAirWindow: CleanAirWindow,
  validationError: string | null
): DayTwinOptimizationResult {
  const emptyMetrics: DayTwinSummaryMetrics = {
    activities: inputActivities.map((a) => ({
      ...a,
      inhaledUg: 0,
      averageAmbientPm25: 0,
      carbonKg: 0,
    })),
    totalInhaledUg: 0,
    totalCarbonKg: 0,
    topContributorTitle: "Unavailable",
    topContributorUg: 0,
    peakRiskHour: 0,
    peakRiskUg: 0,
  };

  return {
    hasValidData: false,
    dataQualityLabel: validationError ? "Invalid Schedule" : "Telemetry Unavailable",
    dataLimitationNote:
      validationError ||
      "Hourly atmospheric telemetry is unavailable for this location. Air Day Twin will not fabricate exposure reductions without real data.",
    noMeaningfulImprovement: true,
    zeroImprovementReason: validationError || "Missing hourly atmospheric telemetry.",
    cleanAirWindow,
    baseline: emptyMetrics,
    optimized: emptyMetrics,
    alternativePlan: {
      label: "Unavailable",
      description: "Cannot compute alternative plan without valid schedule and hourly data.",
      totalInhaledUg: 0,
      exposureSavedUg: 0,
      exposureSavedPercent: 0,
    },
    exposureSavedUg: 0,
    exposureSavedPercent: 0,
    carbonSavedKg: 0,
    hourlySeries: [],
    decisions: [],
    assumptions: [],
    validationError,
  };
}

function findFreeHourSlots(
  working: DayActivity[],
  excludeId: string,
  duration: number,
  minHour: number,
  maxHour: number
): number[] {
  const occupied = new Array<boolean>(24).fill(false);
  for (const act of working) {
    if (act.id === excludeId) continue;
    for (let h = act.startHour; h < act.endHour; h++) {
      occupied[h] = true;
    }
  }
  const candidates: number[] = [];
  for (let s = Math.max(0, minHour); s <= Math.min(24 - duration, maxHour - duration); s++) {
    let free = true;
    for (let h = s; h < s + duration; h++) {
      if (occupied[h]) {
        free = false;
        break;
      }
    }
    if (free) candidates.push(s);
  }
  return candidates;
}

function optimizeOutdoorBlock(
  working: DayActivity[],
  index: number,
  hourlyEnv: HourlyEnvPoint[],
  decisions: DayDecisionAttribution[]
): void {
  const act = working[index];
  const origEval = evaluateActivity(act, hourlyEnv).evaluated;
  if (!act.movable) {
    const safetyCaveat = formatHighPollutionExerciseCaveat(origEval.averageAmbientPm25);
    decisions.push({
      activityId: act.id,
      activityTitle: act.title,
      changed: false,
      whatChanged: "Kept at original time",
      whyChanged: `Marked as fixed (${act.constraintNote}).${safetyCaveat}`,
      evidence: `Ambient PM2.5 averages ${origEval.averageAmbientPm25} µg/m³ (${origEval.inhaledUg} µg inhaled).`,
      exposureDeltaUg: 0,
      tradeOff: "None — constraint preserved.",
      uncertainty: "Regional 0.4° (~45 km) grid model.",
    });
    return;
  }

  const [minH, maxH] = act.allowedWindow || [6, 21];
  const dur = act.endHour - act.startHour;
  let bestStart = act.startHour;
  let bestUg = origEval.inhaledUg;
  let swapPartnerIdx: number | null = null;

  const freeStarts = findFreeHourSlots(working, act.id, dur, minH, maxH);
  for (const s of freeStarts) {
    const candidate: DayActivity = { ...act, startHour: s, endHour: s + dur };
    const candUg = evaluateActivity(candidate, hourlyEnv).evaluated.inhaledUg;
    if (candUg + 0.5 < bestUg) {
      bestUg = candUg;
      bestStart = s;
      swapPartnerIdx = null;
    }
  }

  for (let j = 0; j < working.length; j++) {
    if (index === j) continue;
    const partner = working[j];
    if (!partner.movable || partner.environment === "commute") continue;
    const partnerDur = partner.endHour - partner.startHour;
    if (partnerDur !== dur) continue;
    if (partner.startHour < minH || partner.endHour > maxH) continue;
    const [pMin, pMax] = partner.allowedWindow || [0, 24];
    if (act.startHour < pMin || act.endHour > pMax) continue;

    const candAct: DayActivity = { ...act, startHour: partner.startHour, endHour: partner.endHour };
    const candPartner: DayActivity = { ...partner, startHour: act.startHour, endHour: act.endHour };
    const beforePair = origEval.inhaledUg + evaluateActivity(partner, hourlyEnv).evaluated.inhaledUg;
    const afterPair =
      evaluateActivity(candAct, hourlyEnv).evaluated.inhaledUg +
      evaluateActivity(candPartner, hourlyEnv).evaluated.inhaledUg;

    if (beforePair - afterPair > 1.0 && beforePair - afterPair > origEval.inhaledUg - bestUg) {
      bestUg = evaluateActivity(candAct, hourlyEnv).evaluated.inhaledUg;
      bestStart = partner.startHour;
      swapPartnerIdx = j;
    }
  }

  const deltaUg = +(origEval.inhaledUg - bestUg).toFixed(1);
  if (bestStart !== act.startHour && deltaUg >= 1.0) {
    const oldWindow = `${formatHourShort(act.startHour)}–${formatHourShort(act.endHour)}`;
    const newWindow = `${formatHourShort(bestStart)}–${formatHourShort(bestStart + dur)}`;
    if (swapPartnerIdx !== null) {
      const partner = working[swapPartnerIdx];
      working[swapPartnerIdx] = { ...partner, startHour: act.startHour, endHour: act.endHour };
    }
    working[index] = { ...act, startHour: bestStart, endHour: bestStart + dur };
    const newAvgPm = evaluateActivity(working[index], hourlyEnv).evaluated.averageAmbientPm25;
    const safetyCaveat = formatHighPollutionExerciseCaveat(newAvgPm);

    decisions.push({
      activityId: act.id,
      activityTitle: act.title,
      changed: true,
      whatChanged: `Moved from ${oldWindow} to ${newWindow}`,
      whyChanged: `Shifted out of higher-pollution hours (${origEval.averageAmbientPm25} µg/m³) into cleaner diurnal dispersion window (${newAvgPm} µg/m³).${safetyCaveat}`,
      evidence: `PM2.5 drops from ${origEval.averageAmbientPm25} to ${newAvgPm} µg/m³ across ${dur}h at ${act.activityIntensity.replace(/_/g, " ")}.`,
      exposureDeltaUg: deltaUg,
      tradeOff: swapPartnerIdx !== null ? `Swaps slot with ${working[swapPartnerIdx].title}.` : "Uses an open flexible daytime slot.",
      uncertainty: "Assumes planned activity intensity and diurnal model curve hold.",
    });
  } else {
    const safetyCaveat = formatHighPollutionExerciseCaveat(origEval.averageAmbientPm25);
    decisions.push({
      activityId: act.id,
      activityTitle: act.title,
      changed: false,
      whatChanged: "Kept at original time",
      whyChanged: `No feasible alternative slot within your constraints offered a meaningful (>1 µg) exposure drop.${safetyCaveat}`,
      evidence: `Original slot (${origEval.averageAmbientPm25} µg/m³) is already near-optimal within [${formatHourShort(minH)}–${formatHourShort(maxH)}].`,
      exposureDeltaUg: 0,
      tradeOff: "None.",
      uncertainty: "Regional hourly CAMS resolution.",
    });
  }
}

function optimizeCommuteBlock(
  working: DayActivity[],
  index: number,
  hourlyEnv: HourlyEnvPoint[],
  decisions: DayDecisionAttribution[]
): void {
  const act = working[index];
  const origEval = evaluateActivity(act, hourlyEnv).evaluated;
  if (!act.movable || act.commuteMode === "ac_metro" || act.commuteMode === "work_from_home") {
    decisions.push({
      activityId: act.id,
      activityTitle: act.title,
      changed: false,
      whatChanged: "Commute mode unchanged",
      whyChanged: act.movable
        ? "Already using low-exposure transit mode."
        : `Commute constrained (${act.constraintNote}).`,
      evidence: `Current mode inhales ~${origEval.inhaledUg} µg PM2.5 (${origEval.carbonKg} kg CO₂).`,
      exposureDeltaUg: 0,
      tradeOff: "None.",
      uncertainty: "Corridor micro-environment infiltration factors.",
    });
    return;
  }

  const candidate: DayActivity = { ...act, commuteMode: "ac_metro" };
  const metroEval = evaluateActivity(candidate, hourlyEnv).evaluated;
  const deltaUg = +(origEval.inhaledUg - metroEval.inhaledUg).toFixed(1);
  const minCommuteSavingUg = origEval.averageAmbientPm25 <= WHO_24H_PM25_BENCHMARK_UG_M3
    ? MIN_COMMUTE_SAVING_CLEAN_AIR_UG
    : MIN_COMMUTE_SAVING_POLLUTED_AIR_UG;

  if (deltaUg >= minCommuteSavingUg && origEval.inhaledUg > 0 && deltaUg / origEval.inhaledUg >= 0.05) {
    working[index] = candidate;
    decisions.push({
      activityId: act.id,
      activityTitle: act.title,
      changed: true,
      whatChanged: `Switched ${(act.commuteMode || "transit").replace(/_/g, " ")} → Rapid AC Metro`,
      whyChanged: "Avoids direct road-level tailpipe exhaust plume while keeping your exact departure window.",
      evidence: `Inhaled PM2.5 drops from ${origEval.inhaledUg} µg to ${metroEval.inhaledUg} µg (and saves ${+(origEval.carbonKg - metroEval.carbonKg).toFixed(2)} kg CO₂).`,
      exposureDeltaUg: deltaUg,
      tradeOff:
        "Includes ~10 min first/last-mile walking connection; assumes rapid AC Metro corridor is locally available along your route (not verified from live transit schedules).",
      uncertainty: "Infiltration factors (0.32–1.30×) are modeled corridor averages.",
    });
  } else {
    decisions.push({
      activityId: act.id,
      activityTitle: act.title,
      changed: false,
      whatChanged: "Commute unchanged",
      whyChanged: "Available transit alternatives did not demonstrate a practically meaningful exposure benefit for this distance/pollution level.",
      evidence: `Absolute difference was ${deltaUg} µg (${origEval.inhaledUg} µg vs ${metroEval.inhaledUg} µg).`,
      exposureDeltaUg: 0,
      tradeOff: "None.",
      uncertainty: "Corridor infiltration averages.",
    });
  }
}

function optimizeIndoorBlock(
  working: DayActivity[],
  index: number,
  hourlyEnv: HourlyEnvPoint[],
  cleanAirWindow: CleanAirWindow,
  decisions: DayDecisionAttribution[]
): void {
  const act = working[index];
  const origEval = evaluateActivity(act, hourlyEnv).evaluated;
  const indoorSafety = calculateIndoorRecommendations(
    origEval.averageAmbientPm25,
    cleanAirWindow,
    act.startHour,
    15,
    hourlyEnv[act.startHour]?.o3 ?? 0,
    "none"
  );

  if (origEval.averageAmbientPm25 > 30) {
    const candidate: DayActivity = { ...act, purifierOn: true };
    const purEval = evaluateActivity(candidate, hourlyEnv).evaluated;
    const deltaUg = +(origEval.inhaledUg - purEval.inhaledUg).toFixed(1);
    if (deltaUg >= 1.0) {
      working[index] = candidate;
      decisions.push({
        activityId: act.id,
        activityTitle: act.title,
        changed: true,
        whatChanged: `Activated HEPA Purifier (${indoorSafety.windowAction === "SEAL_COMPLETELY" ? "Windows Sealed" : "Controlled Ventilation"})`,
        whyChanged: `${indoorSafety.safetyReason}`,
        evidence: `Indoor inhaled PM2.5 across ${act.endHour - act.startHour}h drops from ${origEval.inhaledUg} µg to ${purEval.inhaledUg} µg.`,
        exposureDeltaUg: deltaUg,
        tradeOff: "Requires HEPA purifier power (~30–50W); keep windows closed when PM2.5 > 60 µg/m³.",
        uncertainty: "Assumes closed concrete envelope (α = 0.45) and ~4.5 ACH HEPA CADR.",
      });
      return;
    }
  }

  decisions.push({
    activityId: act.id,
    activityTitle: act.title,
    changed: false,
    whatChanged: act.movable ? "Schedule kept" : "Fixed indoor block",
    whyChanged: `${act.constraintNote}; ${indoorSafety.safetyReason}`,
    evidence: `Modeled indoor baseline averages ${Math.round(origEval.averageAmbientPm25 * 0.45)} µg/m³ (${origEval.inhaledUg} µg inhaled).`,
    exposureDeltaUg: 0,
    tradeOff: "None.",
    uncertainty: "Envelope infiltration α = 0.45.",
  });
}

function buildAlternativeN95Plan(
  inputActivities: DayActivity[],
  hourlyEnv: HourlyEnvPoint[],
  baselineTotalUg: number
): DayTwinOptimizationResult["alternativePlan"] {
  const n95AltActivities = inputActivities.map((a) =>
    a.environment === "outdoor" || a.environment === "commute" ? { ...a, maskType: "n95" as const } : a
  );
  const altSummary = summarizeDay(n95AltActivities, hourlyEnv);
  const altSavedUg = +Math.max(0, baselineTotalUg - altSummary.metrics.totalInhaledUg).toFixed(1);
  const altSavedPct =
    baselineTotalUg > 0 ? Math.round((altSavedUg / baselineTotalUg) * 100) : 0;

  return {
    label: "Original Schedule + N95 Barrier",
    description: "Keep all original times & transit modes, wearing a fitted N95 respirator during outdoor/commute blocks.",
    totalInhaledUg: altSummary.metrics.totalInhaledUg,
    exposureSavedUg: altSavedUg,
    exposureSavedPercent: altSavedPct,
  };
}

function buildHourlyExposureSeries(
  hourlyEnv: HourlyEnvPoint[],
  baselineSummary: ReturnType<typeof summarizeDay>,
  optimizedSummary: ReturnType<typeof summarizeDay>
): HourlyExposureSlot[] {
  return hourlyEnv.map((env, h) => ({
    hour: h,
    label: formatHourShort(h),
    ambientPm25: env.pm25,
    cpcbAqi: env.cpcbAqi,
    provenance: env.provenance,
    baselineInhaledUg: baselineSummary.perHourTotals[h] ?? 0,
    optimizedInhaledUg: optimizedSummary.perHourTotals[h] ?? 0,
    baselineActivityTitle: baselineSummary.perHourTitle[h] ?? "Unscheduled",
    optimizedActivityTitle: optimizedSummary.perHourTitle[h] ?? "Unscheduled",
  }));
}

export function optimizeDayRoutine(
  inputActivities: DayActivity[],
  telemetry: EnvironmentalTelemetry,
  profile: VulnerabilityProfile = "normal_adult"
): DayTwinOptimizationResult {
  const validationError = validateDaySchedule(inputActivities);
  const cleanAirWindow = calculateCleanAirWindow(telemetry.hourly || []);
  const profileResult = buildHourlyProfile(telemetry);

  if (validationError || !profileResult.valid) {
    return buildUnavailableDayTwinResult(inputActivities, cleanAirWindow, validationError);
  }

  const hourlyEnv = profileResult.points;
  const baselineSummary = summarizeDay(inputActivities, hourlyEnv);
  const working: DayActivity[] = inputActivities.map((a) => ({ ...a }));
  const decisions: DayDecisionAttribution[] = [];

  for (let i = 0; i < working.length; i++) {
    const act = working[i];
    if (act.environment === "outdoor") {
      optimizeOutdoorBlock(working, i, hourlyEnv, decisions);
    } else if (act.environment === "commute" && act.commuteMode) {
      optimizeCommuteBlock(working, i, hourlyEnv, decisions);
    } else if (act.environment === "indoor" && (act.category === "sleep" || act.category === "home") && !act.purifierOn) {
      optimizeIndoorBlock(working, i, hourlyEnv, cleanAirWindow, decisions);
    } else if (!act.movable) {
      const origEval = evaluateActivity(act, hourlyEnv).evaluated;
      decisions.push({
        activityId: act.id,
        activityTitle: act.title,
        changed: false,
        whatChanged: "Fixed schedule preserved",
        whyChanged: act.constraintNote,
        evidence: `Contributes ${origEval.inhaledUg} µg indoors across ${act.endHour - act.startHour}h.`,
        exposureDeltaUg: 0,
        tradeOff: "None — immovable constraint.",
        uncertainty: "Indoor envelope α = 0.45.",
      });
    }
  }

  const optimizedSummary = summarizeDay(working, hourlyEnv);
  const exposureSavedUg = +Math.max(0, baselineSummary.metrics.totalInhaledUg - optimizedSummary.metrics.totalInhaledUg).toFixed(1);
  const exposureSavedPercent =
    baselineSummary.metrics.totalInhaledUg > 0
      ? Math.round((exposureSavedUg / baselineSummary.metrics.totalInhaledUg) * 100)
      : 0;
  const carbonSavedKg = +Math.max(0, baselineSummary.metrics.totalCarbonKg - optimizedSummary.metrics.totalCarbonKg).toFixed(2);

  const meanAmbientPm25 =
    hourlyEnv.reduce((sum, p) => sum + p.pm25, 0) / Math.max(1, hourlyEnv.length);
  const isCleanLowPollutionDay =
    meanAmbientPm25 <= WHO_24H_PM25_BENCHMARK_UG_M3 && exposureSavedUg < NEGLIGIBLE_EXPOSURE_SAVING_UG;
  const noMeaningfulImprovement = exposureSavedUg < MIN_ACTIONABLE_SAVING_UG || isCleanLowPollutionDay;

  return {
    hasValidData: true,
    dataQualityLabel: profileResult.provenanceLabel,
    dataLimitationNote: telemetry.metadata.isSimulated
      ? "Using Calibrated Offline Diurnal Baseline (simulated regional curve, not live physical sensors)."
      : "Derived from Open-Meteo / CAMS Global 0.4° (~45 km) atmospheric model (interpolated to hourly), not local ground-station sensors.",
    noMeaningfulImprovement,
    zeroImprovementReason: isCleanLowPollutionDay
      ? `Ambient PM2.5 averages ${meanAmbientPm25.toFixed(1)} µg/m³ (meeting the ≤15 µg/m³ WHO 24h benchmark). The ${exposureSavedUg} µg/day absolute reduction is an engineering heuristic treated as practically negligible despite relative percentage shifts.`
      : noMeaningfulImprovement
      ? "Ambient PM2.5 is already low or fixed constraints prevent a >1 µg reduction today."
      : null,
    cleanAirWindow,
    baseline: baselineSummary.metrics,
    optimized: optimizedSummary.metrics,
    alternativePlan: buildAlternativeN95Plan(inputActivities, hourlyEnv, baselineSummary.metrics.totalInhaledUg),
    exposureSavedUg,
    exposureSavedPercent,
    carbonSavedKg,
    hourlySeries: buildHourlyExposureSeries(hourlyEnv, baselineSummary, optimizedSummary),
    decisions,
    assumptions: [
      `Profile: ${profile.replace(/_/g, " ")} (EPA minute ventilation 6–55 L/min by activity)`,
      "Indoor closed-envelope infiltration α = 0.45; HEPA purifier active ≈ 78% steady-state PM2.5 reduction",
      "WindowSafe™ safety ceiling: natural ventilation blocked when PM2.5 > 60 µg/m³ or O3 > 100 µg/m³",
    ],
    validationError: null,
  };
}
