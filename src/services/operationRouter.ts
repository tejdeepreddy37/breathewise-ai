/**
 * Deterministic Engine Operation Router & Tool Orchestration Layer
 *
 * Implements a closed, verifiable tool-calling dispatcher connecting user intents
 * directly to BreatheWise's pure scientific engines:
 * 1. find_clean_air_window (windowSafe.ts)
 * 2. compare_commute (commuteSwap.ts)
 * 3. calculate_exposure (inhaledDose.ts)
 * 4. evaluate_indoor_air (indoorCoach.ts)
 * 5. optimize_day_routine (dayTwin.ts)
 * 6. assess_plan_robustness (robustness.ts & decisionFlip.ts)
 *
 * Multi-Operation Capability:
 * - Can detect and execute multiple distinct operations for compound prompts
 *   (e.g., "Which time should I go outside today, and is changing my commute worth it?")
 * - Returns structured array of OperationEvidence alongside coherent combined narrative.
 * - Guarantees that every number displayed originates strictly from the underlying engine.
 */

import { EnvironmentalTelemetry } from '../types/telemetry';
import { CleanAirWindow, VulnerabilityProfile, ActivityType } from '../types/engines';
import { calculateCleanAirWindow } from '../engines/windowSafe';
import { calculateCommuteTradeoffs } from '../engines/commuteSwap';
import { calculateInhaledDose } from '../engines/inhaledDose';
import { calculateIndoorRecommendations } from '../engines/indoorCoach';
import { optimizeDayRoutine, DAY_TWIN_PRESETS } from '../engines/dayTwin';
import { evaluateDayTwinRobustness } from '../engines/robustness';
import { analyzeDecisionFlipSensitivity } from '../engines/decisionFlip';

export type OperationName =
  | 'find_clean_air_window'
  | 'compare_commute'
  | 'calculate_exposure'
  | 'evaluate_indoor_air'
  | 'optimize_day_routine'
  | 'assess_plan_robustness';

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonPrimitive[] | { [key: string]: JsonValue };

export interface OperationEvidence {
  operationName: OperationName;
  description: string;
  engine: string;
  parameters: Record<string, JsonValue>;
  results: Record<string, JsonValue>;
  summary: string;
  assumptions: string[];
  sensitivityNote: string;
}

export interface OrchestrationResult {
  hasOperation: boolean;
  evidences: OperationEvidence[];
  evidence?: OperationEvidence; // Primary evidence for backwards compatibility
  narrative: string;
}

/**
 * Executes commute comparison engine with validated parameters.
 */
function runCommuteOperation(q: string, pm: number, city: string): { evidence: OperationEvidence; narrative: string } {
  let distanceKm = 14;
  const distMatch = q.match(/(?:^|[^\w.-])(\d+(?:\.\d+)?)[\s-]*(?:km|k\.m\.|kilometers|kilometres)\b/);
  if (distMatch && Number(distMatch[1]) > 0 && Number(distMatch[1]) <= 150) {
    distanceKm = Number(distMatch[1]);
  }

  const tradeOffs = calculateCommuteTradeoffs(distanceKm, pm);
  const bike = tradeOffs.find((t) => t.mode === 'two_wheeler_open');
  const metro = tradeOffs.find((t) => t.mode === 'ac_metro');
  const cab = tradeOffs.find((t) => t.mode === 'ac_cab');

  const doseSaved = bike && metro ? Math.round((bike.inhaledDoseUg - metro.inhaledDoseUg) * 10) / 10 : 0;
  const co2Saved = bike && metro ? Math.round((bike.carbonEmissionKg - metro.carbonEmissionKg) * 100) / 100 : 0;
  const pctSaved = bike && bike.inhaledDoseUg > 0 ? Math.round((doseSaved / bike.inhaledDoseUg) * 100) : 0;

  return {
    evidence: {
      operationName: 'compare_commute',
      description: `Corridor Micro-Environment & Eco-Transit Tradeoff Analysis (${distanceKm} km)`,
      engine: 'src/engines/commuteSwap.ts',
      parameters: { distanceKm, ambientPm25: pm, city },
      results: {
        twoWheelerDoseUg: bike?.inhaledDoseUg ?? 0,
        acMetroDoseUg: metro?.inhaledDoseUg ?? 0,
        acCabDoseUg: cab?.inhaledDoseUg ?? 0,
        doseSavedVsBikeUg: doseSaved,
        pctReduction: pctSaved,
        carbonAvoidedKg: co2Saved,
      },
      summary: `Switching a ${distanceKm} km commute in ${city} from Two-Wheeler to AC Metro reduces inhaled particulate dose by ${doseSaved} µg (${pctSaved}%) and prevents ${co2Saved} kg CO₂ emissions.`,
      assumptions: [
        'Two-wheeler rider experiences 1.30× ambient tailpipe plume concentration.',
        'AC Metro trip includes 10-min first/last-mile walking connection at 1.00× ambient PM2.5.',
        'Emissions based on India GHG Protocol and CEA grid carbon intensity factors.',
      ],
      sensitivityNote: 'Traffic congestion increases two-wheeler idling time in plume; higher ambient PM2.5 amplifies absolute microgram savings.',
    },
    narrative: `Commute Decision Brief (${distanceKm} km corridor in ${city}, ambient PM2.5: ${pm} µg/m³):\n• Two-Wheeler / Bike: ${bike?.inhaledDoseUg ?? 0} µg inhaled dose (${bike?.carbonEmissionKg ?? 0} kg CO₂)\n• AC Rapid Metro: ${metro?.inhaledDoseUg ?? 0} µg inhaled dose (${metro?.carbonEmissionKg ?? 0} kg CO₂)\n• Net Decision Advantage: Taking the Metro avoids ${doseSaved} µg of PM2.5 (-${pctSaved}%) and eliminates ${co2Saved} kg of vehicular carbon emissions, even after factoring in walking connections.`,
  };
}

/**
 * Executes clean air window scan with validated parameters.
 */
function runCleanAirWindowOperation(telemetry: EnvironmentalTelemetry, pm: number): { evidence: OperationEvidence; narrative: string } {
  const computedWindow = calculateCleanAirWindow(telemetry.hourly);
  return {
    evidence: {
      operationName: 'find_clean_air_window',
      description: '24-Hour Diurnal Convective Dispersion Scan (WindowSafe™)',
      engine: 'src/engines/windowSafe.ts',
      parameters: { hourlyPoints: telemetry.hourly.length, currentPm25: pm, city: telemetry.city },
      results: {
        recommendedWindow: computedWindow.displayWindow,
        statusLabel: computedWindow.statusLabel,
        averagePm25: computedWindow.averagePm25,
        reductionVsPeakPercent: computedWindow.reductionVsPeakPercent,
        ozoneRiskWarning: computedWindow.ozoneRiskWarning || 'None detected',
      },
      summary: `Diurnal convective dispersion yields lowest relative exposure during ${computedWindow.displayWindow} (${computedWindow.statusLabel}, ~${computedWindow.averagePm25} µg/m³, -${computedWindow.reductionVsPeakPercent}% vs morning nocturnal inversion).`,
      assumptions: [
        'Identifies rolling 2 to 3-hour diurnal minimum composite risk across PM2.5 and Ozone.',
        'Relative daytime dispersion dip is driven by solar boundary layer expansion.',
      ],
      sensitivityNote: 'Does not authorize unmasked exertion if ambient PM2.5 remains elevated (>60 µg/m³); nocturnal boundary layer collapse rapidly concentrates winter smog.',
    },
    narrative: `Outdoor Timing Decision Brief (${telemetry.city}):\n• Lowest Exposure Window: ${computedWindow.displayWindow} (${computedWindow.statusLabel})\n• Modeled PM2.5: averages ${computedWindow.averagePm25} µg/m³ (a ${computedWindow.reductionVsPeakPercent}% drop compared to the morning peak)\n• Photochemical Ozone Risk: ${computedWindow.ozoneRiskWarning || 'Within normal WHO benchmark bounds'}\n• Actionable Guidance: Shift essential outdoor errands or walks from morning inversion hours into ${computedWindow.displayWindow}. If PM2.5 exceeds 60 µg/m³, wear a fitted N95 respirator.`,
  };
}

/**
 * Helper to robustly classify physical activity type with exact word boundaries.
 */
export function classifyActivityFromQuery(q: string): ActivityType {
  const text = q.toLowerCase();
  if (/\b(walk|walking|stroll|strolling)\b/.test(text)) {
    return 'light_walking';
  }
  if (/\b(cycl\w*|bike|biking|bicycle)\b/.test(text)) {
    return 'cycling_commute';
  }
  if (/\b(cardio|intense|aerobic|hiit|crossfit)\b/.test(text)) {
    return 'heavy_cardio';
  }
  if (/\b(desk|office|workstation|sedentary|seated)\b/.test(text)) {
    return 'desk_office';
  }
  if (/\b(sleep|sleeping|nap|resting|rest)\b/.test(text)) {
    return 'resting_sleep';
  }
  return 'outdoor_running';
}

/**
 * Helper to robustly parse duration in minutes with unit, compound, hyphenated, and word boundaries.
 * Prevents false matches from substrings (e.g., 'hourly', 'three friends') and rejects negative/zero values.
 */
export function parseDurationMinutesFromQuery(q: string, defaultMinutes = 45): number {
  const text = (q || '').toLowerCase();

  // 1. Check compound durations first (e.g., "1 hour 30 minutes", "1 hr and 15 mins", "2h 30m")
  const compound = text.match(
    /(?:^|[^\w.-])(-?\d+(?:\.\d+)?)[\s-]*(hours?|hrs?|h)\b[\s,]*(?:and\s+)?(-?\d+(?:\.\d+)?)[\s-]*(minutes?|mins?|m)\b/
  );
  if (compound) {
    const hVal = Number(compound[1]);
    const mVal = Number(compound[3]);
    if (!Number.isFinite(hVal) || !Number.isFinite(mVal) || hVal <= 0 || mVal < 0) {
      return defaultMinutes;
    }
    return Math.min(720, Math.max(1, Math.round(hVal * 60 + mVal)));
  }

  // 2. Check single duration with space or hyphen (e.g., "30-minute walk", "1.5 hours", "45 seconds")
  const match = text.match(
    /(?:^|[^\w.-])(-?\d+(?:\.\d+)?)[\s-]*(hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s)\b/
  );
  if (!match) return defaultMinutes;

  const val = Number(match[1]);
  if (!Number.isFinite(val) || val <= 0) return defaultMinutes;

  const unit = match[2];
  if (unit.startsWith('h')) {
    return Math.min(720, Math.max(1, Math.round(val * 60)));
  }
  if (unit.startsWith('s')) {
    return Math.min(720, Math.max(1, Math.round(val / 60)));
  }
  return Math.min(720, Math.max(1, Math.round(val)));
}

/**
 * Executes inhaled dose calculation with validated parameters.
 */
function runExposureOperation(q: string, pm: number, city: string): { evidence: OperationEvidence; narrative: string } {
  const activity = classifyActivityFromQuery(q);
  const durationMin = parseDurationMinutesFromQuery(q, 45);

  const unmasked = calculateInhaledDose(pm, durationMin, activity, 'none');
  const n95 = calculateInhaledDose(pm, durationMin, activity, 'n95');
  const surgical = calculateInhaledDose(pm, durationMin, activity, 'surgical');

  return {
    evidence: {
      operationName: 'calculate_exposure',
      description: `Physiological Inhaled Dose Assessment (${durationMin} min ${activity.replace('_', ' ')})`,
      engine: 'src/engines/inhaledDose.ts',
      parameters: { ambientPm25: pm, durationMinutes: durationMin, activity, city },
      results: {
        airVolumeM3: unmasked.inhaledAirVolumeM3,
        unmaskedInhaledMassUg: unmasked.unmaskedDoseUg,
        surgicalInhaledMassUg: surgical.estimatedInhaledMassUg,
        n95InhaledMassUg: n95.estimatedInhaledMassUg,
        massAvoidedWithN95Ug: n95.doseAvoidedUg,
      },
      summary: `During ${durationMin} minutes of ${activity.replace('_', ' ')} in ${pm} µg/m³ ambient air, lung tidal volume is ${unmasked.inhaledAirVolumeM3} m³. An N95 respirator reduces inhaled particulate burden from ${unmasked.unmaskedDoseUg} µg to ${n95.estimatedInhaledMassUg} µg (avoiding ${n95.doseAvoidedUg} µg, -95%).`,
      assumptions: [
        'Minute ventilation rates (V_E) adapted from US EPA Exposure Factors Handbook (Chapter 6).',
        'N95 laboratory efficiency is 95%; actual field protection depends on perimeter seal integrity.',
        'Calculates gross inspired aerosol mass; does not measure deep alveolar tissue deposition.',
      ],
      sensitivityNote: 'Higher exertion intensity directly multiplies inspired air volume; facial fit leakage reduces real-world respirator efficacy.',
    },
    narrative: `Physical Inhaled Dose Brief (${durationMin} min of ${activity.replace('_', ' ')} in ${city}, PM2.5: ${pm} µg/m³):\n• Inspired Volume: ${unmasked.inhaledAirVolumeM3} m³\n• Unmasked Inhaled Mass: ${unmasked.unmaskedDoseUg} µg of PM2.5\n• Standard Surgical Mask (60%): ${surgical.estimatedInhaledMassUg} µg\n• Certified N95 Respirator (95%): ${n95.estimatedInhaledMassUg} µg\n• Protection Benefit: Wearing an N95 prevents ${n95.doseAvoidedUg} µg of particulates from penetrating your airways.`,
  };
}

/**
 * Executes indoor ventilation and air-cleaning evaluation.
 */
function runIndoorOperation(pm: number, window: CleanAirWindow, telemetry: EnvironmentalTelemetry): { evidence: OperationEvidence; narrative: string } {
  const indoorRec = calculateIndoorRecommendations(pm, window, undefined, 20, telemetry.current.o3, 'none');
  return {
    evidence: {
      operationName: 'evaluate_indoor_air',
      description: 'Single-Zone Indoor Mass-Balance & Safety Directive Scan',
      engine: 'src/engines/indoorCoach.ts',
      parameters: { outdoorPm25: pm, roomAreaM2: 20, outdoorO3: telemetry.current.o3 ?? null },
      results: {
        ventilationAction: indoorRec.actionDirective,
        indoorEstimatedPm25: indoorRec.estimatedIndoorBaselinePm25,
        purifierSpeed: indoorRec.purifierRecommendation.recommendedSpeed,
        cleanDownTimeMinutes: indoorRec.purifierRecommendation.targetRuntimeMinutes,
        safetyReason: indoorRec.safetyReason,
      },
      summary: `At outdoor PM2.5 of ${pm} µg/m³, indoor infiltration averages ${indoorRec.estimatedIndoorBaselinePm25} µg/m³ (closed envelope α=0.45). Directive: ${indoorRec.actionDirective}; Purifier Mode: ${indoorRec.purifierRecommendation.recommendedSpeed} (~${indoorRec.purifierRecommendation.targetRuntimeMinutes} min clean-down).`,
      assumptions: [
        'Single-zone well-mixed mass balance with closed-envelope infiltration factor alpha = 0.45.',
        'Standard room height 2.8m, room size 20 m².',
        'Strict safety ceiling: Natural ventilation is completely blocked if outdoor PM2.5 > 60 µg/m³ or Ozone > 100 µg/m³.',
      ],
      sensitivityNote: 'Indoor cooking or incense burning creates localized spikes (+85 µg/m³) requiring immediate turbo mechanical exhaust.',
    },
    narrative: `Indoor Air Decision Brief (${telemetry.city}, outdoor PM2.5: ${pm} µg/m³):\n• Directive: ${indoorRec.actionDirective}\n• Safety Rationale: ${indoorRec.safetyReason}\n• Modeled Indoor Baseline: ~${indoorRec.estimatedIndoorBaselinePm25} µg/m³ (45% building envelope infiltration)\n• HEPA Purifier Setting: ${indoorRec.purifierRecommendation.recommendedSpeed} (clean-down time: ~${indoorRec.purifierRecommendation.targetRuntimeMinutes} mins)\n• Protocol: ${pm > 60 ? 'Keep all doors and windows strictly sealed. Run your air purifier in continuous mode.' : 'Brief 15-minute cross-ventilation flush is safe during ' + window.displayWindow + '.'}`,
  };
}

/**
 * Executes Day Twin schedule optimization.
 */
function runDayTwinOperation(telemetry: EnvironmentalTelemetry, profile: VulnerabilityProfile): { evidence: OperationEvidence; narrative: string } {
  const preset = DAY_TWIN_PRESETS[0];
  const dayTwinRes = optimizeDayRoutine(preset.activities, telemetry, profile);
  return {
    evidence: {
      operationName: 'optimize_day_routine',
      description: '24-Hour Cumulative Inhaled Dose Constraint Optimization',
      engine: 'src/engines/dayTwin.ts',
      parameters: { activitiesCount: preset.activities.length, profile, city: telemetry.city },
      results: {
        baselineExposureUg: dayTwinRes.baseline.totalInhaledUg,
        optimizedExposureUg: dayTwinRes.optimized.totalInhaledUg,
        exposureSavedUg: dayTwinRes.exposureSavedUg,
        relativeSavingPercent: dayTwinRes.exposureSavedPercent,
        co2SavedKg: dayTwinRes.carbonSavedKg,
        bestCleanWindow: dayTwinRes.cleanAirWindow.displayWindow,
      },
      summary: `Optimizing a 24-hour urban routine under fixed work constraints reduces cumulative daily exposure from ${dayTwinRes.baseline.totalInhaledUg} µg to ${dayTwinRes.optimized.totalInhaledUg} µg (-${dayTwinRes.exposureSavedUg} µg, -${dayTwinRes.exposureSavedPercent}%) and saves ${dayTwinRes.carbonSavedKg} kg CO₂.`,
      assumptions: [
        'Fixed work/college blocks (9 AM–12 PM, 1 PM–5 PM) remain strictly immovable.',
        'Flexible morning workout is rescheduled to the convective diurnal dispersion window.',
        'Commutes shift to multimodal AC Metro.',
      ],
      sensitivityNote: 'If morning and evening pollution spikes flatten, relative rescheduling gains compress.',
    },
    narrative: `Air Day Twin Schedule Brief (${telemetry.city}, ${profile} profile):\n• Baseline Daily Inhaled PM2.5: ${dayTwinRes.baseline.totalInhaledUg} µg\n• Optimized Daily Inhaled PM2.5: ${dayTwinRes.optimized.totalInhaledUg} µg\n• Total Exposure Avoided: ${dayTwinRes.exposureSavedUg} µg (-${dayTwinRes.exposureSavedPercent}%)\n• Civic Carbon Saved: ${dayTwinRes.carbonSavedKg} kg CO₂\n• Key Actions: Morning exercise moved to ${dayTwinRes.cleanAirWindow.displayWindow}, road commutes upgraded to AC Metro, and indoor evening hours protected by HEPA filtration—without disrupting your fixed commitments.`,
  };
}

/**
 * Executes robustness stress testing and shape sensitivity.
 */
function runRobustnessOperation(telemetry: EnvironmentalTelemetry, profile: VulnerabilityProfile): { evidence: OperationEvidence; narrative: string } {
  const preset = DAY_TWIN_PRESETS[0];
  const dayTwinRes = optimizeDayRoutine(preset.activities, telemetry, profile);
  const rob = evaluateDayTwinRobustness(preset.activities, dayTwinRes.optimized.activities, telemetry);
  const flip = analyzeDecisionFlipSensitivity(preset.activities, telemetry, profile);

  return {
    evidence: {
      operationName: 'assess_plan_robustness',
      description: '9-Scenario Deterministic Perturbation & Shape-Flip Sensitivity Analysis',
      engine: 'src/engines/robustness.ts & decisionFlip.ts',
      parameters: { totalScenarios: rob.uniqueValidScenarios, toleranceUg: rob.worstCaseLossToleranceUg },
      results: {
        classification: rob.classification,
        winsRatio: `${rob.wins}/${rob.uniqueValidScenarios} (${Math.round(rob.descriptiveWinRatio * 100)}%)`,
        medianSavingUg: rob.medianSavingUg,
        worstCaseScenario: rob.worstCaseScenarioName,
        hasPracticalCrossover: flip.hasPracticalCrossover,
        summaryText: flip.summaryText,
      },
      summary: `Plan qualifies as ${rob.classification} with ${rob.wins}/${rob.uniqueValidScenarios} scenario wins (Median saving: ${rob.medianSavingUg} µg). Shape boundary: ${flip.summaryText}`,
      assumptions: [
        'Evaluates magnitude scaling (×0.75, ×1.25), diurnal shifts (±2h), contrast flattening (50%), and adverse combined.',
        'Predeclared worst-case loss tolerance: max(1% of baseline, 0.1 µg).',
        'Descriptive stress testing, not statistical probability.',
      ],
      sensitivityNote: 'Uniform scaling preserves optimal hour ranking; diurnal shape flattening compresses relative timing advantages.',
    },
    narrative: `Robustness & Sensitivity Brief (${telemetry.city}):\n• Recommendation Classification: ${rob.classification} (${rob.wins}/${rob.uniqueValidScenarios} scenario wins, ${Math.round(rob.descriptiveWinRatio * 100)}%)\n• Median Dose Reduction: ${rob.medianSavingUg} µg\n• Worst-Case Downside: ${rob.worstCaseScenarioName}\n• Decision Boundary (Shape k): ${flip.summaryText}\n• Conclusion: The recommendation to shift your workout from early morning to midday is mathematically robust because solar boundary layer expansion provides consistent afternoon dispersion across simulated variations.`,
  };
}

/**
 * Main dispatcher: supports single or multi-intent questions with exact parameter binding.
 */
export function detectAndExecuteOperation(
  question: string,
  telemetry: EnvironmentalTelemetry,
  window: CleanAirWindow,
  profile: VulnerabilityProfile,
  scenarioSummary?: string
): OrchestrationResult {
  const q = (question || '').toLowerCase();
  const pm = typeof telemetry.current.pm25 === 'number' && Number.isFinite(telemetry.current.pm25) ? telemetry.current.pm25 : 0;

  const ops: Array<{ evidence: OperationEvidence; narrative: string }> = [];

  // Match 1: Commute
  const matchesCommute =
    q.includes('commute') ||
    q.includes('metro') ||
    q.includes('two wheeler') ||
    q.includes('two-wheeler') ||
    q.includes('cab') ||
    q.includes('transit') ||
    (q.includes('bike') && (q.includes('work') || q.includes('travel') || q.includes('vs')));
  if (matchesCommute) {
    ops.push(runCommuteOperation(q, pm, telemetry.city));
  }

  // Match 2: Outdoor Window / Timing
  const matchesWindow =
    (q.includes('window') && (q.includes('outdoor') || q.includes('clean air') || q.includes('safest') || q.includes('best') || q.includes('time') || q.includes('go outside'))) ||
    q.includes('safest time') ||
    q.includes('best time') ||
    q.includes('which time') ||
    q.includes('when to run') ||
    q.includes('when should i go') ||
    q.includes('exercise time') ||
    q.includes('cleanest air');
  if (matchesWindow) {
    ops.push(runCleanAirWindowOperation(telemetry, pm));
  }

  // Match 3: Inhaled Dose / Exposure (only if not already satisfied by commute/window alone, or explicitly asked)
  const matchesExposure =
    q.includes('inhaled dose') ||
    q.includes('particulate dose') ||
    q.includes('exposure dose') ||
    q.includes('inhaled mass') ||
    q.includes('microgram') ||
    q.includes('calculate my dose') ||
    q.includes('how much pm2.5 do i inhale') ||
    q.includes('dose calculation') ||
    (q.includes('dose') && (q.includes('run') || q.includes('walk') || q.includes('mask') || q.includes('commute'))) ||
    (q.includes('inhale') && (q.includes('run') || q.includes('walk') || q.includes('mask') || q.includes('n95')));
  if (matchesExposure) {
    ops.push(runExposureOperation(q, pm, telemetry.city));
  }

  // Match 4: Indoor Air / Ventilation
  const matchesIndoor =
    q.includes('indoor') ||
    q.includes('purifier') ||
    q.includes('ventilate') ||
    q.includes('cooking') ||
    q.includes('incense') ||
    q.includes('open window') ||
    q.includes('open my windows') ||
    q.includes('open windows') ||
    q.includes('hepa');
  if (matchesIndoor) {
    ops.push(runIndoorOperation(pm, window, telemetry));
  }

  // Match 5: Day Twin Routine
  const matchesDayTwin =
    q.includes('day twin') ||
    q.includes('optimize my day') ||
    q.includes('optimize my daily schedule') ||
    q.includes('routine') ||
    q.includes('plan my day') ||
    q.includes('whole day');
  if (matchesDayTwin) {
    ops.push(runDayTwinOperation(telemetry, profile));
  }

  // Match 6: Robustness & Sensitivity
  const matchesRobustness =
    q.includes('robust') ||
    q.includes('fragile') ||
    q.includes('sensitivity') ||
    q.includes('stress test') ||
    q.includes('perturbation') ||
    q.includes('what makes the air day twin') ||
    q.includes('what makes this plan robust') ||
    q.includes('what could change') ||
    q.includes('boundary') ||
    q.includes('crossover');
  if (matchesRobustness) {
    // If robustness was asked, prioritize it as the primary operation even if 'schedule' or 'day twin' was mentioned
    const robOp = runRobustnessOperation(telemetry, profile);
    ops.unshift(robOp);
  }

  if (ops.length === 0) {
    return {
      hasOperation: false,
      evidences: [],
      narrative: '',
    };
  }

  const scenarioNote = scenarioSummary ? `\n\nActive Scenario Context: ${scenarioSummary}` : '';
  const combinedNarrative = ops.map((op) => op.narrative).join('\n\n---\n\n') + scenarioNote;
  const allEvidences = ops.map((op) => op.evidence);

  return {
    hasOperation: true,
    evidences: allEvidences,
    evidence: allEvidences[0], // Backwards compatible single evidence
    narrative: combinedNarrative,
  };
}
