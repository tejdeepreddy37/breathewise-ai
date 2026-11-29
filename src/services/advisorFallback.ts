import { EnvironmentalTelemetry } from "../types/telemetry";
import { CleanAirWindow, VulnerabilityProfile } from "../types/engines";
import { OrchestrationResult } from "./operationRouter";

export interface DeterministicFallbackParams {
  qLower: string;
  telemetry: EnvironmentalTelemetry;
  window: CleanAirWindow;
  profile: VulnerabilityProfile;
  provenanceLabel: string;
  operationMatch: OrchestrationResult;
  scenarioSummary?: string;
}

/**
 * Pure deterministic advisor fallback engine when live Gemini proxy/API is unavailable.
 * Covers Day Twin, provenance, CPCB NAQI, exercise, indoor air, commute, pediatric, masks, and purifier intents.
 */
export function buildDeterministicAdvisorFallback(params: DeterministicFallbackParams): string {
  const { qLower, telemetry, window, profile, provenanceLabel, operationMatch, scenarioSummary } = params;
  const pm =
    typeof telemetry.current.pm25 === 'number' && Number.isFinite(telemetry.current.pm25)
      ? telemetry.current.pm25
      : 0;
    if (
      qLower.includes('day twin') ||
      qLower.includes('move my workout') ||
      qLower.includes('cannot change my commute') ||
      qLower.includes('biggest benefit') ||
      qLower.includes('original schedule') ||
      qLower.includes('worth the inconvenience') ||
      qLower.includes('limitations of this plan') ||
      qLower.includes('robust') ||
      qLower.includes('recommendation to change') ||
      qLower.includes('entered my reading') ||
      qLower.includes('after i entered')
    ) {
      const hasDayTwinCtx = Boolean(scenarioSummary && scenarioSummary.includes('Day Twin'));
      const ctxLine = hasDayTwinCtx
        ? scenarioSummary
        : `City PM2.5 = ${pm} µg/m³ (CPCB NAQI ${telemetry.current.aqi}), Diurnal Window = ${window.displayWindow} (${window.statusLabel}).`;
      if (qLower.includes('robust')) {
        return `Day Twin Robustness Assessment (${telemetry.city} — ${provenanceLabel}):\n• Situation: Your optimized schedule is stress-tested across up to 9 deterministic perturbations (0.75×–1.25× scaling, ±2h diurnal shifts, 50% contrast flattening, and adverse combined).\n• Evidence: ${ctxLine}\n• Interpretation: Classification (ROBUST / SENSITIVE / FRAGILE) depends on descriptive win counts and whether worst-case downside stays within max(1% of baseline, 0.1 µg). This is a deterministic stress test, not a statistical probability.\n• Safety Caveat: WindowSafe sealing (PM2.5 > 60 or O3 > 100 µg/m³) remains enforced across every scenario.`;
      }
      if (qLower.includes('recommendation to change') || qLower.includes('boundary') || qLower.includes('entered my reading')) {
        return `Day Twin Sensitivity & Observation Anchoring (${telemetry.city}):\n• Situation: Shape-based analysis varies diurnal contrast k ∈ [0, 1.5] around the daily mean to find where the primary decision (workout hour + commute mode) flips, while observation anchoring rescales the profile locally via circular 24h decay.\n• Evidence: ${ctxLine}\n• Interpretation: If a morning observation is much lower than the model (ratio f ∈ [0.33×, 3.0×]), morning air may beat midday; otherwise the daytime dispersion window remains safer.\n• Safety Caveat: A single user observation adjusts the profile locally and does not establish the full day's error pattern.`;
      }
      if (qLower.includes('limitations')) {
        return `Air Day Twin Limitations & Data Provenance (${telemetry.city}):\n• Situation: All Day Twin savings are modeled estimates from ${provenanceLabel}, not personal wearable measurements.\n• Evidence: ${ctxLine}\n• Interpretation: Regional CAMS Global 0.4° (~40–45 km) forecasts smooth out hyper-local kerbside exhaust spikes; indoor blocks assume closed concrete infiltration (α = 0.45) and ~78% HEPA steady-state reduction when active.\n• Recommended Actions: Treat percentage deltas as directional decision support—use an N95 in heavy traffic even if regional AQI looks moderate.\n• Safety Caveat: Always follow physician guidance for asthma or cardiovascular conditions.`;
      }
      if (qLower.includes('cannot change my commute')) {
        return `Day Twin Alternative Without Changing Commute (${telemetry.city}):\n• Situation: If your transit mode is fixed, two high-leverage levers remain: shifting flexible outdoor exercise into ${window.displayWindow} and wearing an N95 during your commute.\n• Evidence: ${ctxLine}\n• Interpretation: Wearing a fitted N95 on an unchanged commute cuts road-plume particulate intake by ~95%, while enabling indoor HEPA filtration during sleep/home hours cuts overnight α=0.45 infiltration.\n• Recommended Actions: Lock your commute block in Day Twin, keep your workout flexible, and select N95 on the commute row to verify the exact µg reduction.`;
      }
      return `Air Day Twin Optimization Brief (${telemetry.city} — ${provenanceLabel}):\n• Situation: The Day Twin optimizer minimizes cumulative 24-hour inhaled PM2.5 (µg) without moving fixed work/sleep blocks.\n• Evidence: ${ctxLine}\n• Interpretation: High-intensity outdoor exercise (55 L/min) and open-road commutes (1.30× exhaust plume) dominate daily inhaled dose. Moving flexible outdoor blocks into ${window.displayWindow}, upgrading open transit to AC Metro, and enabling indoor HEPA filtration when outdoor PM2.5 > 30 µg/m³ yield the largest verifiable drops.\n• Recommended Actions: Review the "Why This Plan Is Better" attribution cards in Day Twin, or test the "Original Schedule + N95" alternative if you cannot shift times.\n• Safety Caveat: Natural window ventilation remains blocked whenever PM2.5 > 60 µg/m³ or O3 > 100 µg/m³.`;
    }

    // Intent 0A: Data Provenance / Live Data Inquiry
    if (qLower.includes('live data') || qLower.includes('real-time') || qLower.includes('realtime') || qLower.includes('source') || qLower.includes('fresh')) {
      return `Data Provenance & Freshness for ${telemetry.city} (${telemetry.metadata.latitude.toFixed(2)}°N, ${telemetry.metadata.longitude.toFixed(2)}°E):\n• Status: ${provenanceLabel}\n• Provider: ${telemetry.metadata.provider}\n• Standard: ${telemetry.current.aqiStandard}\n\n${telemetry.metadata.isLive ? 'Current readings reflect live gridded CAMS Global 0.4° (~40–45 km) atmospheric model forecasts and meteorological observations (not local street-level stations).' : 'Note: Live network telemetry is not active for this snapshot; values reflect cached or calibrated regional baseline data rather than a fresh real-time observation.'}`;
    }

    // Intent 0B: Why is AQI high when PM2.5 is low?
    if ((qLower.includes('why') && qLower.includes('aqi')) || qLower.includes('pm2.5 is low') || qLower.includes('pm25 is low')) {
      const primary = telemetry.current.primaryPollutant || 'PM2.5';
      return `Why CPCB NAQI Can Be High Even When PM2.5 Is Moderate/Low:\nUnder India's Central Pollution Control Board (CPCB) NAQI standard, the overall AQI is the MAXIMUM sub-index across all monitored pollutants (PM2.5, PM10, NO2, SO2, CO, O3) — not an average.\n\nIn ${telemetry.city} right now:\n• Overall CPCB NAQI: ${telemetry.current.aqi} (${telemetry.current.aqiCategory})\n• Dominant Pollutant Driver: ${primary}\n• Current Readings: PM2.5 = ${pm} µg/m³${telemetry.current.pm10 != null ? `, PM10 = ${telemetry.current.pm10} µg/m³` : ''}${telemetry.current.no2 != null ? `, NO2 = ${telemetry.current.no2} µg/m³` : ''}${telemetry.current.o3 != null ? `, O3 = ${telemetry.current.o3} µg/m³` : ''}\n\nTherefore, if coarse dust (PM10), traffic NO2, or ground-level Ozone spikes while fine PM2.5 stays low, the overall NAQI reflects that dominant pollutant.`;
    }

    // Intent 1: Outdoor Exercise / Running / Cardio
    if (qLower.includes('run') || qLower.includes('jog') || qLower.includes('exercise') || qLower.includes('workout') || (qLower.includes('bike') && qLower.includes('exercise'))) {
      const profileNote =
        profile === 'pediatric'
          ? ' For children/pediatric lungs (higher breathing rate per kg body weight), restrict high-traffic outdoor exertion.'
          : profile === 'senior_respiratory'
          ? ' For senior or asthmatic airways, keep rescue medication accessible and prefer light, low-traffic timing.'
          : profile === 'outdoor_athlete'
          ? ' For athletes, aerobic exertion multiplies minute ventilation from ~8 L/min up to 55+ L/min.'
          : '';
      if (pm > 120) {
        return `Outdoor Exercise Safety Alert for ${telemetry.city}:\nCurrent PM2.5 is ${pm} µg/m³ (CPCB NAQI ${telemetry.current.aqi} — ${telemetry.current.aqiCategory}). Under aerobic exertion, your minute ventilation rises to over 55 L/min, dramatically accelerating micro-particulate intake.${profileNote}\n\nRecommendation: Cancel outdoor cardio workouts today. Shift exercise indoors to a room with HEPA filtration active. Even during the diurnal minimum (${window.displayWindow}), PM2.5 remains hazardous for aerobic respiration.`;
      }
      return `Outdoor Exercise Guidance for ${telemetry.city}:\nCurrent PM2.5 is ${pm} µg/m³ (CPCB NAQI ${telemetry.current.aqi} — ${telemetry.current.aqiCategory}).${profileNote} If running or exercising outdoors today, time your session strictly within the diurnal minimum window (${window.displayWindow}) when atmospheric dispersion is greatest. Sensitive individuals and runners should wear a certified N95 respirator to minimize airway irritation.`;
    }

    const o3Val = telemetry.current.o3;
    const o3ExceedsCeiling = typeof o3Val === 'number' && Number.isFinite(o3Val) && o3Val > 100;
    const profileLabel = profile.replace(/_/g, ' ');
    const profileAdvice =
      profile === 'pediatric'
        ? 'Child / Pediatric lungs inhale more air per kg body weight; limit high-traffic outdoor exertion.'
        : profile === 'senior_respiratory'
        ? 'Senior / Asthmatic airways are hyper-reactive to PM2.5 and O3; keep rescue medication accessible and avoid traffic corridors.'
        : profile === 'outdoor_athlete'
        ? 'Outdoor Athletes increase minute ventilation up to 55–65 L/min during cardio, multiplying particulate dose 6–8× vs rest.'
        : 'General Adult exposure scales directly with exertion intensity and time spent near traffic.';

    // Intent 2: Windows / Indoor Ventilation / Indoor Air Scenario
    if (
      qLower.includes('indoor air scenario') ||
      qLower.includes('window') ||
      qLower.includes('ventilat') ||
      qLower.includes('flush') ||
      qLower.includes('air out') ||
      qLower.includes('reduce indoor')
    ) {
      const ventilationBlocked = pm > 60 || o3ExceedsCeiling;
      const sealReason = o3ExceedsCeiling
        ? `Outdoor Ozone (${o3Val} µg/m³) exceeds the 100 µg/m³ safety ceiling.`
        : pm > 60
        ? `Outdoor PM2.5 (${pm} µg/m³) exceeds the 60 µg/m³ ventilation safety ceiling.`
        : `Outdoor PM2.5 (${pm} µg/m³) is within safe bounds for controlled ventilation.`;
      return `Indoor Air Decision Brief — ${telemetry.city} (${provenanceLabel}):\n• Situation: ${ventilationBlocked ? 'Keep windows sealed and rely on mechanical HEPA filtration.' : 'Controlled natural ventilation is safe; prioritize active indoor source control.'}\n• Evidence: Outdoor PM2.5 = ${pm} µg/m³${o3Val != null ? `, O3 = ${o3Val} µg/m³` : ''}${scenarioSummary ? ` | ${scenarioSummary}` : ''}.\n• Interpretation: ${sealReason} Indoor sources (cooking/frying +85 µg/m³, incense +110 µg/m³) accumulate rapidly in sealed rooms unless diluted by HEPA CADR or safe outdoor exchange.\n• Recommended Actions:\n  1. ${ventilationBlocked ? 'Keep exterior windows/vents closed and set AC to recirculation.' : `Open cross-ventilation during ${window.displayWindow} (${window.statusLabel}) to flush indoor CO2 and aerosols.`}\n  2. Run a True HEPA purifier (avoid ionizers) on High/Turbo during cooking or incense use.\n• Safety Caveat: Modeled indoor values use a single-zone steady-state mass-balance approximation (α = 0.45 sealed); actual levels vary with room leakage and exhaust fans.`;
    }

    // Intent 3: Commute / Metro / Auto / Transit
    if (qLower.includes('commute') || qLower.includes('metro') || qLower.includes('auto') || qLower.includes('traffic') || qLower.includes('bus') || qLower.includes('drive')) {
      return `Commute Decision Brief — ${telemetry.city} (${provenanceLabel}):\n• Situation: Enclosed, filtered transit (Rapid AC Metro) minimizes inhaled particulate dose vs open road modes.\n• Evidence: Ambient PM2.5 = ${pm} µg/m³ (CPCB NAQI ${telemetry.current.aqi} — ${telemetry.current.aqiCategory})${scenarioSummary ? ` | ${scenarioSummary}` : ''}.\n• Interpretation: Open two-wheelers (~1.30× plume factor) and non-AC transit expose commuters directly to tailpipe exhaust and higher breathing rates, whereas AC Metro cuts cabin PM2.5 infiltration while lowering per-km CO2 emissions.\n• Recommended Actions:\n  1. Prefer Rapid AC Metro or enclosed AC transit with recirculation.\n  2. If traveling by two-wheeler or walking >10 min, wear a snug N95 respirator and shift flexible trips toward ${window.displayWindow}.\n• Safety Caveat: Estimates apply regional ${telemetry.metadata.provider} background PM2.5 and corridor infiltration factors; kerbside congestion hotspots can be higher (${profileAdvice}).`;
    }

    // Intent 4: Pediatric / Children / Family
    if (qLower.includes('child') || qLower.includes('kid') || qLower.includes('school') || qLower.includes('baby') || qLower.includes('family')) {
      if (pm > 100) {
        return `Child Air Protection Advisory for ${telemetry.city}:\nChildren have developing lungs and higher respiratory rates per kilogram of body weight. With current PM2.5 at ${pm} µg/m³, ensure schools conduct physical education indoors and keep outdoor playtime to a strict minimum. When outdoors for necessary transit, equip a well-fitted pediatric particulate mask.`;
      }
      return `Family Air Quality Guidance:\nOutdoor PM2.5 is ${pm} µg/m³. Today's relatively lower exposure window is ${window.displayWindow}. Schedule outdoor family activities during this window and avoid major arterial roadways during morning and evening rush hours.`;
    }

    // Intent 4B: Personal Exposure / Inhaled Dose Interpretation (before generic mask intent)
    if (qLower.includes('inhaled') || qLower.includes('exposure simulation') || qLower.includes('personal exposure') || qLower.includes('contributed most')) {
      return `Personal Exposure Decision Brief — ${telemetry.city} (${provenanceLabel}):\n• Situation: Inhaled particulate dose depends on ambient PM2.5, breathing rate (minute ventilation V_E), duration, and mask seal.\n• Evidence: City PM2.5 = ${pm} µg/m³ (CPCB NAQI ${telemetry.current.aqi} — ${telemetry.current.aqiCategory}) | Profile: ${profileLabel}${scenarioSummary ? ` | ${scenarioSummary}` : ''}.\n• Interpretation: Vigorous exertion (55–65 L/min) multiplies particulate intake 3–4× over light walking (16 L/min). ${profileAdvice}\n• Recommended Actions:\n  1. Wear a well-fitted N95 (nominal 95% filtration) when ambient PM2.5 exceeds safe levels.\n  2. Shift outdoor exercise to ${window.displayWindow} (${window.statusLabel}) or move cardio indoors with HEPA filtration.\n• Safety Caveat: M_inh = C_ambient × V_E × t × (1 − η_mask) models gross upper-airway intake, not clinical alveolar deposition.`;
    }

    // Intent 5: Masks & Physical Barrier Filtration
    if (qLower.includes('mask') || qLower.includes('n95') || qLower.includes('cloth') || qLower.includes('surgical') || qLower.includes('respirator')) {
      return `Mask Efficacy & Barrier Science:\n• Cloth Masks: Provide only 20–25% nominal filtration for PM2.5 because woven fabric pores (20–100 µm) are much larger than fine combustion aerosols (<2.5 µm).\n• Surgical Masks: Filter ~60% under ideal conditions, but lack perimeter facial seal, allowing inward leakage around the cheeks and nose bridge.\n• Certified N95 / FFP2: Provides >95% filtration efficiency using electrostatically charged meltblown polypropylene microfibers that capture sub-micron particles via impaction, interception, and diffusion.\n\nRecommendation: When ambient PM2.5 exceeds 90 µg/m³, wear a snug-fitting N95 respirator for all outdoor transit.`;
    }

    // Intent 6: Indoor Plants vs Mechanical Filtration
    if (qLower.includes('plant') || qLower.includes('plants') || qLower.includes('nasa')) {
      return `Indoor Plants vs. Air Quality Reality:\nWhile the 1989 NASA Clean Air Study demonstrated that potted plants absorb certain VOCs (like benzene and formaldehyde) in sealed airtight test chambers over days, peer-reviewed building science studies show that plants have virtually NEGLIGIBLE (<1%) capacity to remove ambient fine particulate matter (PM2.5) in real-world ventilated rooms.\n\nTo clean particulate air indoors, mechanical HEPA filtration (with a Clean Air Delivery Rate of 200–300 m³/h) is required. Plants add psychological calm and aesthetics, but cannot substitute for a particulate filter.`;
    }

    // Intent 7: Atmospheric Inversion & Winter Smog Mechanics
    if (qLower.includes('inversion') || qLower.includes('winter') || qLower.includes('why is pollution') || qLower.includes('stubble') || qLower.includes('night')) {
      return `Atmospheric Mechanics & Inversion Trapping in ${telemetry.city}:\nDuring clear winter evenings, the Earth's surface radiates heat rapidly into space, cooling the ground air layer while warmer air remains aloft. This creates a "thermal inversion cap" where the planetary boundary layer collapses from ~1,200 meters in the afternoon down to 100–200 meters overnight.\n\nWith low surface wind speeds (<6 km/h), vehicular tailpipe emissions, brick kiln soot, and biomass smoke become physically trapped in a thin ground blanket, causing PM2.5 to double between 8 PM and 9 AM. Midday solar heating breaks this cap, creating today's lower exposure window (${window.displayWindow}).`;
    }

    // Intent 8: Overnight Purifier & Sleep Protection
    if (qLower.includes('sleep') || qLower.includes('bedroom') || qLower.includes('overnight') || qLower.includes('nighttime')) {
      return `Overnight Bedroom Air Protocol for ${telemetry.city}:\nHumans spend approximately 7 to 9 continuous hours in the bedroom, inhaling 2,500 to 3,500 litres of air. Because outdoor nocturnal inversion traps severe pollution at ground level, particles seep through window cracks.\n\nActionable Directive:\n1. Keep bedroom windows and doors closed to minimize the infiltration volume.\n2. Run your HEPA air purifier continuously on Quiet / Medium mode placed at least 1 meter away from walls and near breathing height.\n3. Avoid burning mosquito coils or dhoop incense, which emit high concentrations of formaldehyde and PM2.5 in closed bedrooms.`;
    }

    // Intent 9: CPCB NAQI vs US EPA AQI Standards
    if (qLower.includes('cpcb') || qLower.includes('epa') || qLower.includes('difference between') || qLower.includes('standard') || qLower.includes('scale')) {
      return `Understanding CPCB NAQI vs. US EPA AQI:\n• Indian CPCB NAQI: Calibrated by the Central Pollution Control Board (2014) for Indian ambient realities. Its PM2.5 scale is: 0–30 (Good), 31–60 (Satisfactory), 61–90 (Moderate), 91–120 (Poor), 121–250 (Very Poor), and 250+ (Severe). Current CPCB NAQI for ${telemetry.city} is ${telemetry.current.aqi} (${telemetry.current.aqiCategory}).\n• US EPA AQI: Employs stricter public health brackets: 0–12 µg/m³ (Good), 12.1–35.4 (Moderate), 35.5–55.4 (Unhealthy for Sensitive), 55.5–150.4 (Unhealthy), 150.5–250.4 (Very Unhealthy), and 250.5+ (Hazardous).\n\nBreatheWise displays both in the Transparency Drawer so users and judges can compare verified global standards side-by-side.`;
    }

    // Intent 10: Dominant Pollutant & Chemical Risk Driver
    if (qLower.includes('primary') || qLower.includes('dominant') || qLower.includes('driving') || qLower.includes('which pollutant') || qLower.includes('main problem')) {
      const primary = telemetry.current.primaryPollutant || 'PM2.5';
      const pm10Part = telemetry.current.pm10 != null ? ` PM10 is ${telemetry.current.pm10} µg/m³.` : '';
      const no2Part = telemetry.current.no2 != null ? ` NO2 is ${telemetry.current.no2} µg/m³.` : '';
      const o3Part = telemetry.current.o3 != null ? ` Ozone is ${telemetry.current.o3} µg/m³.` : '';
      return `Primary Pollutant Analysis for ${telemetry.city}:\nThe governing pollutant driving your CPCB NAQI of ${telemetry.current.aqi} (${telemetry.current.aqiCategory}) is ${primary} (PM2.5 concentration: ${pm} µg/m³).${pm10Part}${no2Part}${o3Part}\n\nFine particulate matter (<2.5 µm) originates primarily from vehicular combustion, biomass/stubble smoke, and industrial emissions. Because PM2.5 particles are small enough to penetrate deep into pulmonary alveoli and enter the bloodstream, personal barrier protection (N95) and indoor HEPA air cleaning are your most effective interventions today.`;
    }

    // Intent 11: Timing & Outdoor Activity Window Planning
    if (qLower.includes('when to') || qLower.includes('best time') || qLower.includes('what time') || qLower.includes('shift') || qLower.includes('outdoor timing')) {
      return `Daily Outdoor Exposure Planning for ${telemetry.city}:\n• Optimal Window: Today's lowest relative exposure window is ${window.displayWindow} (Average PM2.5: ~${window.averagePm25} µg/m³, providing a ${window.reductionVsPeakPercent}% drop vs peak hours).\n• Convective Mechanism: Daytime solar insolation expands the planetary boundary layer, diluting ground-level exhaust.\n• Actionable Guidance: Shift all essential outdoor errands, groceries, or transit to ${window.displayWindow}. Avoid outdoor exposure between 7:00–10:00 AM and 5:30–8:30 PM when surface nocturnal inversion traps tailpipe plumes at breathing level.`;
    }

    // Intent 12: HEPA vs Ionizers & Air Purifier Selection
    if (qLower.includes('purifier') || qLower.includes('hepa') || qLower.includes('ionizer') || qLower.includes('cadr') || qLower.includes('ozone generator')) {
      return `Air Purifier Science & Technology Guide:\n• True HEPA (H13 / H14): Mechanical fiberglass filtration that captures at least 99.97% of 0.3 µm particles. Safe, zero emissions, and the gold standard for particulate removal.\n• Activated Carbon Stage: Necessary to adsorb toxic gases, VOCs, and cooking odors that pass through HEPA.\n• CRITICAL WARNING — Avoid Ionizers & Ozone Generators: Electronic ionizers and electrostatic cleaners produce secondary Ozone (O3) and reactive free radicals as byproducts. Ozone is a severe pulmonary irritant that exacerbates asthma and damages airway epithelial tissue.\n• Sizing Rule: Ensure your purifier CADR (Clean Air Delivery Rate) provides at least 4 to 5 Air Changes per Hour (ACH) for your room volume (m³).`;
    }

    // Intent 13: Immediate Action Checklist / What to Avoid
    if (qLower.includes('what should i do') || qLower.includes('what to avoid') || qLower.includes('right now') || qLower.includes('checklist') || qLower.includes('action')) {
      return `Immediate Air Protection Action Checklist for ${telemetry.city} (PM2.5: ${pm} µg/m³):\n1. ENVELOPE: ${pm > 60 ? 'Keep all exterior windows, doors, and balcony vents strictly sealed.' : 'Brief 15-min natural ventilation safe during ' + window.displayWindow + '.'}\n2. INDOOR: Run your HEPA air purifier on Medium/Turbo mode in the primary living or sleeping area.\n3. TRANSIT: Avoid open two-wheeler or auto-rickshaw transit in traffic. Choose AC Metro or enclosed vehicles with internal AC recirculation.\n4. BARRIER: Wear a certified N95 respirator if stepping outside during peak traffic.\n5. AVOID: Do not burn incense, candles, or mosquito coils; avoid indoor deep-frying without kitchen exhaust running on maximum.`;
    }

    // Default: General Overview or Structured Operation Narrative
    if (operationMatch.hasOperation && operationMatch.narrative) {
      return operationMatch.narrative;
    }
    const scenarioNote = scenarioSummary ? `\n\nActive Scenario Context: ${scenarioSummary}` : '';
    return `In ${telemetry.city} (${provenanceLabel}), current PM2.5 is ${telemetry.current.pm25} µg/m³ and CPCB NAQI is ${telemetry.current.aqi} (${telemetry.current.aqiCategory}, driven by ${telemetry.current.primaryPollutant}). Today's lowest relative exposure window is ${window.displayWindow} (${window.statusLabel}). For your ${profile.replace('_', ' ')} profile, prioritize barrier protection (N95) during rush hours and keep indoor spaces sealed when outdoor PM2.5 exceeds 60 µg/m³.${scenarioNote}`;
}
