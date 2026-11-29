import type { DayActivity, DayTwinOptimizationResult } from "./dayTwin";
import type { RobustnessAnalysisResult } from "./robustness";
import type { DecisionFlipAnalysisResult } from "./decisionFlip";
import type { ObservationAnchorResult } from "./observationAnchor";

export const DAY_TWIN_CONTEXTUAL_PROMPTS: readonly string[] = [
  "Why did you move my workout?",
  "What makes this plan robust?",
  "What could cause this recommendation to change?",
  "Why did the plan change after I entered my reading?",
];

export interface DayTwinContextualInsight {
  title: string;
  metrics: Array<{ label: string; value: string }>;
  explanation: string;
}

export function formatHourLabel(h: number): string {
  const norm = ((h % 24) + 24) % 24;
  if (norm === 0) return "12 AM";
  if (norm === 12) return "12 PM";
  return norm > 12 ? `${norm - 12} PM` : `${norm} AM`;
}

export interface BuildContextualInsightParams {
  selectedQuestionIdx: number | null;
  result: DayTwinOptimizationResult;
  originalResult: DayTwinOptimizationResult;
  robustness: RobustnessAnalysisResult;
  decisionFlip: DecisionFlipAnalysisResult;
  activeAnchor: ObservationAnchorResult | null;
  lastRejectedObs: { pm25Text: string; hour: number; reason: string } | null;
  activities: DayActivity[];
  city: string;
  modeledAt6Am: number;
  planChangedAfterObs: boolean;
}

export function buildDayTwinContextualInsight(
  params: BuildContextualInsightParams
): DayTwinContextualInsight | null {
  const {
    selectedQuestionIdx,
    result,
    originalResult,
    robustness,
    decisionFlip,
    activeAnchor,
    lastRejectedObs,
    activities,
    city,
    modeledAt6Am,
    planChangedAfterObs,
  } = params;
  const telemetry = { city };
  const formatHr = formatHourLabel;

    if (selectedQuestionIdx === null) return null;

    if (!result.hasValidData) {
      return {
        title: 'Data Availability Notice',
        metrics: [
          { label: 'City', value: telemetry.city },
          { label: 'Data Status', value: result.dataQualityLabel },
        ],
        explanation:
          result.dataLimitationNote ||
          'Hourly air-quality telemetry is currently unavailable, so exposure comparisons and schedule recommendations cannot be computed.',
      };
    }

    if (selectedQuestionIdx === 0) {
      const workoutDecision = result.decisions.find((d) => {
        const act = activities.find((a) => a.id === d.activityId);
        return act?.category === 'exercise';
      });
      const baseWorkout = result.baseline.activities.find((a) => a.category === 'exercise');
      const optWorkout = result.optimized.activities.find((a) => a.category === 'exercise');

      if (!workoutDecision || !baseWorkout || !optWorkout) {
        return {
          title: 'Workout Timing Analysis',
          metrics: [
            { label: 'Best Clean Window', value: result.cleanAirWindow.displayWindow },
            { label: 'Baseline Exposure', value: `${result.baseline.totalInhaledUg} µg` },
          ],
          explanation:
            'Your current routine preset does not include a flexible outdoor workout block. You can switch presets or unlock an outdoor activity as flexible to evaluate cleaner time slots.',
        };
      }

      return {
        title: 'Workout Timing Decision',
        metrics: [
          { label: 'Baseline Slot', value: `${formatHr(baseWorkout.startHour)} – ${formatHr(baseWorkout.endHour)}` },
          { label: 'Optimized Slot', value: `${formatHr(optWorkout.startHour)} – ${formatHr(optWorkout.endHour)}` },
          {
            label: 'Workout Delta',
            value: workoutDecision.exposureDeltaUg > 0 ? `-${workoutDecision.exposureDeltaUg} µg` : '0 µg',
          },
          { label: 'Cleanest Window', value: result.cleanAirWindow.displayWindow },
        ],
        explanation: `${workoutDecision.whatChanged}. ${workoutDecision.whyChanged} (${workoutDecision.evidence}; ${workoutDecision.tradeOff}).`,
      };
    }

    if (selectedQuestionIdx === 1) {
      return {
        title: 'Plan Robustness Summary',
        metrics: [
          { label: 'Classification', value: robustness.classification },
          { label: 'Scenario Wins', value: `${robustness.wins}/${robustness.uniqueValidScenarios}` },
          { label: 'Median Saving', value: `${robustness.medianSavingUg} µg` },
          {
            label: 'Worst-Case Loss',
            value: `${robustness.worstCaseLossUg} µg (tol. ${robustness.worstCaseLossToleranceUg} µg)`,
          },
        ],
        explanation: `${robustness.classificationReason} Evaluated across magnitude scaling (×0.75–1.25), diurnal shifts (±2h, 50% flat), and combined stress scenarios.`,
      };
    }

    if (selectedQuestionIdx === 2) {
      const flipBadge = decisionFlip.hasPracticalCrossover
        ? `Flip @ k≈${decisionFlip.transitions.find((t) => !t.isPracticallyNegligible)?.kCrossover}`
        : 'Stable [0.1–1.5]';
      const movableCount = activities.filter((a) => a.movable).length;

      return {
        title: 'Recommendation Sensitivity',
        metrics: [
          { label: 'Diurnal Boundary', value: flipBadge },
          { label: 'Daily Mean PM₂.₅', value: `${decisionFlip.dailyMeanPm25} µg/m³` },
          { label: 'Flexible Blocks', value: `${movableCount}/${activities.length}` },
          { label: 'Anchored Reading', value: activeAnchor?.valid ? `${activeAnchor.observedPm25} µg/m³` : 'None' },
        ],
        explanation: `${decisionFlip.summaryText} Locking or unlocking flexible activities, changing commute/mask constraints, or entering a bounded local PM₂.₅ reading at a high-exposure hour can also shift the optimal schedule.`,
      };
    }

    // Question 4 (index 3): "Why did the plan change after I entered my reading?"
    if (lastRejectedObs) {
      return {
        title: 'Observation Impact',
        metrics: [
          { label: 'Entered Reading', value: `${lastRejectedObs.pm25Text} @ ${formatHr(lastRejectedObs.hour)}` },
          { label: 'Validation Status', value: 'Rejected' },
          { label: 'Adjustment Applied', value: 'Not applied' },
          { label: 'Decision Impact', value: 'No change' },
        ],
        explanation: `Your entered reading (${lastRejectedObs.pm25Text} at ${formatHr(lastRejectedObs.hour)}) was rejected and not applied: ${lastRejectedObs.reason} Because the observation fell outside accepted validation bounds, the modeled profile and recommended routine did not change from that reading.`,
      };
    }

    if (!activeAnchor?.valid) {
      return {
        title: 'Observation Impact',
        metrics: [
          { label: 'Entered Reading', value: 'None applied' },
          { label: 'Modeled Reference', value: `${Math.round(modeledAt6Am)} µg/m³ @ 6 AM` },
          { label: 'Adjustment Applied', value: '1.00× (baseline)' },
          { label: 'Decision Impact', value: 'No comparison yet' },
        ],
        explanation:
          'No local observation has been applied yet. Enter a PM₂.₅ reading (1–1000 µg/m³, within 0.33×–3.0× of the modeled hour) or select one of the demo inputs in Anchor Local Reading to compare the before-and-after schedule and exposure.',
      };
    }

    const optExposureDiff = Number((result.optimized.totalInhaledUg - originalResult.optimized.totalInhaledUg).toFixed(1));
    const baseExposureDiff = Number((result.baseline.totalInhaledUg - originalResult.baseline.totalInhaledUg).toFixed(1));
    const optDiffLabel = `${optExposureDiff > 0 ? '+' : ''}${optExposureDiff} µg`;
    const baseDiffLabel = `${baseExposureDiff > 0 ? '+' : ''}${baseExposureDiff} µg`;

    const scheduleShifts: string[] = [];
    result.optimized.activities.forEach((optAct) => {
      const origAct = originalResult.optimized.activities.find((o) => o.id === optAct.id);
      if (!origAct) return;
      if (origAct.startHour !== optAct.startHour) {
        scheduleShifts.push(
          `${optAct.title}: moved from ${formatHr(origAct.startHour)}–${formatHr(origAct.endHour)} to ${formatHr(optAct.startHour)}–${formatHr(optAct.endHour)}`
        );
      } else if (origAct.commuteMode !== optAct.commuteMode) {
        scheduleShifts.push(`${optAct.title}: mode changed (${origAct.commuteMode} → ${optAct.commuteMode})`);
      }
    });

    if (planChangedAfterObs && scheduleShifts.length > 0) {
      return {
        title: 'Observation Impact',
        metrics: [
          { label: 'Previous Modeled', value: `${activeAnchor.modeledAtHour} µg/m³ @ ${formatHr(activeAnchor.hour)}` },
          { label: 'Entered Reading', value: `${activeAnchor.observedPm25} µg/m³ @ ${formatHr(activeAnchor.hour)}` },
          { label: 'Adjustment Applied', value: `${activeAnchor.ratio.toFixed(2)}× localized` },
          { label: 'Decision Impact', value: `Plan changed (${optDiffLabel})` },
        ],
        explanation: `Your reading adjusted the localized pollution profile around ${formatHr(activeAnchor.hour)} by ${activeAnchor.ratio.toFixed(2)}× (baseline exposure ${originalResult.baseline.totalInhaledUg} µg → ${result.baseline.totalInhaledUg} µg, ${baseDiffLabel}; optimized ${originalResult.optimized.totalInhaledUg} µg → ${result.optimized.totalInhaledUg} µg, ${optDiffLabel}). That shift changed the lowest-exposure feasible schedule: ${scheduleShifts.join('; ')}, while keeping fixed commitments unchanged.`,
      };
    }

    return {
      title: 'Observation Impact',
      metrics: [
        { label: 'Previous Modeled', value: `${activeAnchor.modeledAtHour} µg/m³ @ ${formatHr(activeAnchor.hour)}` },
        { label: 'Entered Reading', value: `${activeAnchor.observedPm25} µg/m³ @ ${formatHr(activeAnchor.hour)}` },
        { label: 'Adjustment Applied', value: `${activeAnchor.ratio.toFixed(2)}× localized` },
        { label: 'Decision Impact', value: `Routine unchanged (${optDiffLabel})` },
      ],
      explanation: `Your reading adjusted the modeled profile around ${formatHr(activeAnchor.hour)} by ${activeAnchor.ratio.toFixed(2)}× and updated total estimated exposure (baseline ${originalResult.baseline.totalInhaledUg} µg → ${result.baseline.totalInhaledUg} µg, ${baseDiffLabel}; optimized ${originalResult.optimized.totalInhaledUg} µg → ${result.optimized.totalInhaledUg} µg, ${optDiffLabel}). However, the recommended routine did not change because your existing optimized schedule remained the lowest-exposure feasible option under your constraints (Robustness: ${robustness.classification}).`,
    };

}
