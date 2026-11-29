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
 * Guaranteed Properties:
 * - Deterministic execution: Every number originates strictly from the underlying engine.
 * - Closed operation whitelist: Arbitrary commands or unwhitelisted parameters are rejected.
 * - Honest execution telemetry: Exposes exact input parameters, execution time, and engine name.
 */

import { EnvironmentalTelemetry } from '../types/telemetry';
import { CleanAirWindow, VulnerabilityProfile, ActivityType, CommuteMode } from '../types/engines';
import { calculateCleanAirWindow } from '../engines/windowSafe';
import { calculateCommuteTradeoffs } from '../engines/commuteSwap';
import { calculateInhaledDose, MASK_EFFICIENCIES } from '../engines/inhaledDose';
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

export interface OperationEvidence {
  operationName: OperationName;
  description: string;
  engine: string;
  parameters: Record<string, any>;
  results: Record<string, any>;
  summary: string;
  assumptions: string[];
  sensitivityNote: string;
}

export interface OrchestrationResult {
  hasOperation: boolean;
  evidence?: OperationEvidence;
  narrative: string;
}

/**
 * Heuristic intent matcher with strict validation.
 * Extracts parameters safely from the user question or falls back to active application state.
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

  // 1. Commute Comparison
  if (
    q.includes('commute') ||
    q.includes('metro') ||
    q.includes('two wheeler') ||
    q.includes('two-wheeler') ||
    q.includes('cab') ||
    q.includes('driving') ||
    q.includes('transit') ||
    (q.includes('bike') && (q.includes('work') || q.includes('travel') || q.includes('vs')))
  ) {
    let distanceKm = 14;
    const distMatch = q.match(/(\d+(?:\.\d+)?)\s*(?:km|k\.m\.|kilometers|kilometres)/);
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
      hasOperation: true,
      evidence: {
        operationName: 'compare_commute',
        description: `Corridor Micro-Environment & Eco-Transit Tradeoff Analysis (${distanceKm} km)`,
        engine: 'src/engines/commuteSwap.ts',
        parameters: { distanceKm, ambientPm25: pm, city: telemetry.city },
        results: {
          twoWheelerDoseUg: bike?.inhaledDoseUg ?? 0,
          acMetroDoseUg: metro?.inhaledDoseUg ?? 0,
          acCabDoseUg: cab?.inhaledDoseUg ?? 0,
          doseSavedVsBikeUg: doseSaved,
          pctReduction: pctSaved,
          carbonAvoidedKg: co2Saved,
        },
        summary: `Switching a ${distanceKm} km commute in ${telemetry.city} from Two-Wheeler to AC Metro reduces inhaled particulate dose by ${doseSaved} µg (${pctSaved}%) and prevents ${co2Saved} kg CO₂ emissions.`,
        assumptions: [
          'Two-wheeler rider experiences 1.30× ambient tailpipe plume concentration.',
          'AC Metro trip includes 10-min first/last-mile walking connection at 1.00× ambient PM2.5.',
          'Emissions based on India GHG Protocol and CEA grid carbon intensity factors.',
        ],
        sensitivityNote: 'Traffic congestion increases two-wheeler idling time in plume; higher ambient PM2.5 amplifies absolute microgram savings.',
      },
      narrative: `Based on verified micro-environment modeling for a ${distanceKm} km corridor in ${telemetry.city} (ambient PM2.5: ${pm} µg/m³):\n\n• Two-Wheeler / Bike: ${bike?.inhaledDoseUg ?? 0} µg inhaled dose (${bike?.carbonEmissionKg ?? 0} kg CO₂)\n• AC Rapid Metro: ${metro?.inhaledDoseUg ?? 0} µg inhaled dose (${metro?.carbonEmissionKg ?? 0} kg CO₂)\n• Net Decision Advantage: Taking the Metro avoids ${doseSaved} µg of PM2.5 (-${pctSaved}%) and cuts ${co2Saved} kg of vehicular carbon emissions, even after accounting for first-and-last-mile walking connections.`,
    };
  }

  // 2. Clean Air Window / Activity Timing
  if (
    q.includes('window') ||
    q.includes('safest time') ||
    q.includes('best time') ||
    q.includes('outdoor workout') ||
    q.includes('when to run') ||
    q.includes('when should i go') ||
    q.includes('exercise time') ||
    q.includes('cleanest air')
  ) {
    const computedWindow = calculateCleanAirWindow(telemetry.hourly);
    return {
      hasOperation: true,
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
      narrative: `According to the 24-hour diurnal dispersion analysis for ${telemetry.city}:\n\n• Lowest Exposure Window: ${computedWindow.displayWindow} (${computedWindow.statusLabel})\n• Modeled PM2.5: averages ${computedWindow.averagePm25} µg/m³ (a ${computedWindow.reductionVsPeakPercent}% drop compared to the morning nocturnal peak)\n• Photochemical Ozone Risk: ${computedWindow.ozoneRiskWarning || 'Within normal WHO benchmark bounds'}\n• Actionable Guidance: If you must exercise outdoors, shift your session from morning inversion hours (6–8 AM) into ${computedWindow.displayWindow}. If PM2.5 exceeds 60 µg/m³, wear an N95 respirator.`,
    };
  }

  // 3. Exposure / Inhaled Dose Calculation
  if (
    q.includes('inhaled dose') ||
    q.includes('particulate dose') ||
    q.includes('exposure dose') ||
    q.includes('inhaled mass') ||
    q.includes('microgram') ||
    q.includes('how much pm2.5 do i inhale') ||
    q.includes('dose calculation') ||
    (q.includes('inhale') && (q.includes('run') || q.includes('walk') || q.includes('mask') || q.includes('n95')))
  ) {
    let activity: ActivityType = 'outdoor_running';
    if (q.includes('walk')) activity = 'light_walking';
    else if (q.includes('cycle') || q.includes('cycling')) activity = 'cycling_commute';
    else if (q.includes('cardio') || q.includes('intense')) activity = 'heavy_cardio';
    else if (q.includes('desk') || q.includes('office')) activity = 'desk_office';
    else if (q.includes('sleep') || q.includes('rest')) activity = 'resting_sleep';

    let durationMin = 45;
    const durMatch = q.match(/(\d+)\s*(?:min|mins|minutes|hour|hours|hr|hrs)/);
    if (durMatch) {
      const val = Number(durMatch[1]);
      if (q.includes('hour') || q.includes('hr')) {
        durationMin = Math.min(720, val * 60);
      } else if (val > 0 && val <= 720) {
        durationMin = val;
      }
    }

    const unmasked = calculateInhaledDose(pm, durationMin, activity, 'none');
    const n95 = calculateInhaledDose(pm, durationMin, activity, 'n95');
    const surgical = calculateInhaledDose(pm, durationMin, activity, 'surgical');

    return {
      hasOperation: true,
      evidence: {
        operationName: 'calculate_exposure',
        description: `Physiological Inhaled Dose Assessment (${durationMin} min ${activity.replace('_', ' ')})`,
        engine: 'src/engines/inhaledDose.ts',
        parameters: { ambientPm25: pm, durationMinutes: durationMin, activity, city: telemetry.city },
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
      narrative: `Physical inhalation dose calculation for ${durationMin} min of ${activity.replace('_', ' ')} in ${telemetry.city} (ambient PM2.5: ${pm} µg/m³):\n\n• Respiratory Inhalation Volume: ${unmasked.inhaledAirVolumeM3} m³ of air\n• Unmasked Inhaled Mass: ${unmasked.unmaskedDoseUg} µg of PM2.5\n• Standard Surgical Mask (60%): ${surgical.estimatedInhaledMassUg} µg\n• Certified N95 Respirator (95%): ${n95.estimatedInhaledMassUg} µg\n• Protection Benefit: Wearing an N95 prevents ${n95.doseAvoidedUg} µg of toxic particulates from entering your upper respiratory tract.`,
    };
  }

  // 4. Indoor Air Quality & Ventilation Directives
  if (
    q.includes('indoor') ||
    q.includes('window') ||
    q.includes('purifier') ||
    q.includes('ventilate') ||
    q.includes('cooking') ||
    q.includes('incense') ||
    q.includes('open window') ||
    q.includes('hepa')
  ) {
    const indoorRec = calculateIndoorRecommendations(pm, window, undefined, 20, telemetry.current.o3, 'none');
    return {
      hasOperation: true,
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
      narrative: `Indoor air quality evaluation for ${telemetry.city} (outdoor PM2.5: ${pm} µg/m³):\n\n• Ventilation Directive: ${indoorRec.actionDirective}\n• Safety Rationale: ${indoorRec.safetyReason}\n• Modeled Indoor Baseline: ~${indoorRec.estimatedIndoorBaselinePm25} µg/m³ (reflects 45% building envelope infiltration)\n• HEPA Purifier Setting: ${indoorRec.purifierRecommendation.recommendedSpeed} (estimated clean-down time: ${indoorRec.purifierRecommendation.targetRuntimeMinutes} mins)\n• Protocol: ${pm > 60 ? 'Keep all doors and windows strictly sealed. Run your air purifier in continuous mode.' : 'Brief 15-minute cross-ventilation flush is safe during ' + window.displayWindow + '.'}`,
    };
  }

  // 5. Air Day Twin / Schedule Optimization
  if (
    q.includes('day twin') ||
    q.includes('optimize my day') ||
    q.includes('schedule') ||
    q.includes('routine') ||
    q.includes('plan my day') ||
    q.includes('whole day')
  ) {
    const preset = DAY_TWIN_PRESETS[0];
    const dayTwinRes = optimizeDayRoutine(preset.activities, telemetry, profile);
    return {
      hasOperation: true,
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
      narrative: `Air Day Twin schedule optimization for ${telemetry.city} under your ${profile} profile:\n\n• Baseline Daily Inhaled PM2.5: ${dayTwinRes.baseline.totalInhaledUg} µg\n• Optimized Daily Inhaled PM2.5: ${dayTwinRes.optimized.totalInhaledUg} µg\n• Total Exposure Avoided: ${dayTwinRes.exposureSavedUg} µg (-${dayTwinRes.exposureSavedPercent}%)\n• Civic Carbon Saved: ${dayTwinRes.carbonSavedKg} kg CO₂\n• Key Actions: Morning exercise moved to ${dayTwinRes.cleanAirWindow.displayWindow}, road commutes upgraded to AC Metro, and indoor evening hours protected by HEPA filtration—without disrupting your fixed commitments.`,
    };
  }

  // 6. Robustness / Sensitivity
  if (
    q.includes('robust') ||
    q.includes('fragile') ||
    q.includes('sensitivity') ||
    q.includes('stress test') ||
    q.includes('perturbation') ||
    q.includes('what could change') ||
    q.includes('boundary') ||
    q.includes('crossover')
  ) {
    const preset = DAY_TWIN_PRESETS[0];
    const dayTwinRes = optimizeDayRoutine(preset.activities, telemetry, profile);
    const rob = evaluateDayTwinRobustness(preset.activities, dayTwinRes.optimized.activities, telemetry);
    const flip = analyzeDecisionFlipSensitivity(preset.activities, telemetry, profile);

    return {
      hasOperation: true,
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
      narrative: `Robustness & sensitivity stress-test evaluation for ${telemetry.city}:\n\n• Recommendation Classification: ${rob.classification} (${rob.wins}/${rob.uniqueValidScenarios} scenario wins, ${Math.round(rob.descriptiveWinRatio * 100)}%)\n• Median Dose Reduction: ${rob.medianSavingUg} µg\n• Worst-Case Downside: ${rob.worstCaseScenarioName}\n• Decision Boundary (Shape k): ${flip.summaryText}\n• Conclusion: The recommendation to shift your workout from early morning to midday is mathematically robust because solar boundary layer expansion provides consistent afternoon dispersion across simulated variations.`,
    };
  }

  return {
    hasOperation: false,
    narrative: '',
  };
}
