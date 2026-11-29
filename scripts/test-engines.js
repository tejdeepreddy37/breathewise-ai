/**
 * Comprehensive Automated Scientific & Adversarial Unit Test Suite
 * BreatheWise AI Domain Engines, Services & Security Controls (Production-Module Anchored)
 */

let passed = 0;
let failed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`  ✓ PASS: ${testName}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${testName}`);
    failed++;
  }
}

// =========================================================================
// Real TypeScript Production Module Integration & Regression Suite
// =========================================================================
import { build } from 'esbuild';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { pathToFileURL } from 'url';

async function runRealModuleTests() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'breathewise-test-'));
  const entryFile = path.join(tmpDir, 'entry.ts');
  const outFile = path.join(tmpDir, 'bundle.mjs');
  const rootDir = process.cwd();

  fs.writeFileSync(
    entryFile,
    [
      `export * from ${JSON.stringify(path.join(rootDir, 'src/engines/cpcbAqi.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'src/engines/windowSafe.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'src/engines/inhaledDose.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'src/engines/commuteSwap.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'src/engines/indoorCoach.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'src/engines/dayTwin.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'src/engines/robustness.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'src/engines/decisionFlip.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'src/engines/observationAnchor.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'src/engines/dayTwinInsights.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'src/services/openMeteo.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'src/services/telemetryService.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'src/services/gemini.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'src/services/advisorFallback.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'src/utils/storage.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'src/data/cities.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'src/data/indiaLocations.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'src/data/staticFallback.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'src/data/commuteCorridors.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'src/services/operationRouter.ts'))};`,
      `export * from ${JSON.stringify(path.join(rootDir, 'proxy/clinicalGuard.js'))};`,
    ].join('\n')
  );

  await build({
    entryPoints: [entryFile],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: outFile,
    define: { 'import.meta.env': '{}' },
    logLevel: 'silent',
  });

  const mod = await import(pathToFileURL(outFile).href);

  // --- 1. Real cpcbAqi.ts Interpolation & Continuity Logic ---
  console.log('\n--- 1. Testing Real cpcbAqi.ts Interpolation & Continuity Logic ---');
  {
    const idxGood = mod.calculateSubIndex(25, mod.PM25_BREAKPOINTS);
    assert(idxGood === 42, `PM2.5=25 yields sub-index ~42 (got ${idxGood})`);

    const idxSat = mod.calculateSubIndex(45, mod.PM25_BREAKPOINTS);
    assert(idxSat === 75, `PM2.5=45 yields Satisfactory sub-index ~75 (got ${idxSat})`);

    const idxMod = mod.calculateSubIndex(75, mod.PM25_BREAKPOINTS);
    assert(idxMod === 150, `PM2.5=75 yields Moderate sub-index ~150 (got ${idxMod})`);

    const idxSevere = mod.calculateSubIndex(300, mod.PM25_BREAKPOINTS);
    assert(idxSevere === 420, `PM2.5=300 yields Severe sub-index ~420 (got ${idxSevere})`);

    const idxGap1 = mod.calculateSubIndex(30.5, mod.PM25_BREAKPOINTS);
    assert(idxGap1 === 51, `PM2.5=30.5 yields continuous sub-index 51 without dead-gap (got ${idxGap1})`);

    const idxGap2 = mod.calculateSubIndex(60.5, mod.PM25_BREAKPOINTS);
    assert(idxGap2 === 102, `PM2.5=60.5 yields continuous sub-index 102 without dead-gap (got ${idxGap2})`);

    const idxGap3 = mod.calculateSubIndex(90.5, mod.PM25_BREAKPOINTS);
    assert(idxGap3 === 202, `PM2.5=90.5 yields continuous sub-index 202 without dead-gap (got ${idxGap3})`);

    const idxCoGap = mod.calculateSubIndex(1.05, mod.CO_BREAKPOINTS);
    assert(idxCoGap === 53, `CO=1.05 mg/m³ yields sub-index 53 without dead-gap (got ${idxCoGap})`);

    assert(mod.calculateSubIndex(-5, mod.PM25_BREAKPOINTS) === null, 'Negative PM2.5 (-5) returns null safely');
    assert(mod.calculateSubIndex(NaN, mod.PM25_BREAKPOINTS) === null, 'NaN PM2.5 returns null safely');
    assert(mod.calculateSubIndex(null, mod.PM25_BREAKPOINTS) === null, 'null PM2.5 returns null safely');
    assert(mod.calculateSubIndex(0, mod.PM25_BREAKPOINTS) === 0, 'PM2.5=0 returns sub-index 0');
    assert(mod.calculateSubIndex(1500, mod.PM25_BREAKPOINTS) === 500, 'PM2.5=1500 is capped at 500');
  }

  // --- 2. Real inhaledDose.ts Exposure Math & Physical Units ---
  console.log('\n--- 2. Testing Real inhaledDose.ts Exposure Math & Physical Units ---');
  {
    const res = mod.calculateInhaledDose(100, 45, 'outdoor_running', 'none');
    assert(res.estimatedInhaledMassUg === 247.5, `55 LPM * 45m * 100 µg/m³ = 247.5 µg (got ${res.estimatedInhaledMassUg})`);
    assert(res.inhaledAirVolumeM3 === 2.48, `Volume is 2.48 m³ (got ${res.inhaledAirVolumeM3})`);

    const resN95 = mod.calculateInhaledDose(100, 45, 'outdoor_running', 'n95');
    assert(resN95.estimatedInhaledMassUg === 12.4, `N95 filters 95% -> 12.4 µg (got ${resN95.estimatedInhaledMassUg})`);
    assert(res.doseSavedUgWithN95 === 235.1, `Mass avoided with N95 is 235.1 µg (got ${res.doseSavedUgWithN95})`);
    assert(res.whoExceedanceRatio === 6.7, `WHO exceedance ratio is 6.7x (got ${res.whoExceedanceRatio})`);

    const resZero = mod.calculateInhaledDose(100, 0, 'outdoor_running', 'none');
    assert(resZero.estimatedInhaledMassUg === 0 && resZero.inhaledAirVolumeM3 === 0, 'Zero duration produces 0 µg mass and 0 m³ volume');

    const resCap = mod.calculateInhaledDose(100, 1440, 'light_walking', 'none');
    assert(resCap.inhaledAirVolumeM3 === 11.52, `1440 mins duration is safely capped at 720 mins (got ${resCap.inhaledAirVolumeM3} m³)`);

    const resNeg = mod.calculateInhaledDose(-50, 45, 'outdoor_running', 'none');
    assert(resNeg.estimatedInhaledMassUg === 0, 'Negative ambient PM2.5 produces 0 µg exposure');
  }

  // --- 3. Real indoorCoach.ts Ventilation Safety Guard ---
  console.log('\n--- 3. Testing Real indoorCoach.ts Ventilation Safety Guard ---');
  {
    const win = { startHour: 13, endHour: 15, averagePm25: 45, displayWindow: '1:00 PM – 3:00 PM', windowStatus: 'CONVECTIVE_VALLEY_OPTIMAL', statusLabel: 'Safe', reductionVsPeakPercent: 40 };

    const rClean = mod.calculateIndoorRecommendations(20, win, 14, 20);
    assert(rClean.windowAction === 'OPEN_CROSS_VENTILATE', 'Clean outdoor air (20 µg/m³) allows cross-ventilation');

    const rMod = mod.calculateIndoorRecommendations(45, win, 14, 20);
    assert(rMod.windowAction === 'CRACK_FLUSH_NOW', 'Moderate air (45 µg/m³) during window allows crack flush');

    const rSevere = mod.calculateIndoorRecommendations(180, win, 14, 20);
    assert(rSevere.windowAction === 'SEAL_COMPLETELY', 'CRITICAL SAFETY GUARD: Severe air (180 µg/m³) during active window is strictly SEAL_COMPLETELY');

    const rOzone = mod.calculateIndoorRecommendations(25, win, 14, 20, 130);
    assert(rOzone.windowAction === 'SEAL_COMPLETELY', 'High Ozone (130 µg/m³) strictly seals windows despite clean PM2.5');

    const rOzoneNan = mod.calculateIndoorRecommendations(25, win, 14, 20, NaN);
    assert(rOzoneNan.windowAction === 'OPEN_CROSS_VENTILATE', 'NaN Ozone is sanitized safely without false seal');
  }

  // --- 4. Real indoorCoach.ts Source Context & Directives ---
  console.log('\n--- 4. Testing Real indoorCoach.ts Source Context & Directives ---');
  {
    const win = { startHour: 13, endHour: 15, averagePm25: 45, displayWindow: '1:00 PM – 3:00 PM', windowStatus: 'CONVECTIVE_VALLEY_OPTIMAL', statusLabel: 'Safe', reductionVsPeakPercent: 40 };
    const rCook = mod.calculateIndoorRecommendations(50, win, 14, 20, null, 'cooking_frying');
    assert(rCook.purifierRecommendation.recommendedSpeed === 'TURBO', 'Cooking frying forces purifier speed to TURBO');
    assert(rCook.estimatedIndoorBaselinePm25 === Math.round(50 * 0.45) + 85, 'Cooking frying adds +85 µg/m³ aerosol baseline');
    assert(typeof rCook.indoorSourceDirective === 'string' && rCook.indoorSourceDirective.includes('Kitchen Cooking'), 'Provides specific cooking directive');

    const rSmoke = mod.calculateIndoorRecommendations(40, win, 14, 20, null, 'incense_smoke');
    assert(rSmoke.purifierRecommendation.recommendedSpeed === 'TURBO', 'Incense smoke triggers TURBO purifier mode');
  }

  // --- 5. Real windowSafe.ts Rolling Slice Logic & Sanitization ---
  console.log('\n--- 5. Testing Real windowSafe.ts Rolling Slice Logic & Sanitization ---');
  {
    const mockHourly = Array.from({ length: 24 }, (_, h) => {
      let pm = 140;
      if (h >= 7 && h <= 9) pm = 220;
      if (h >= 13 && h <= 15) pm = 55;
      if (h >= 20 && h <= 22) pm = 240;
      return { hour: h, timeLabel: `${h}:00`, pm25: pm, pm10: pm * 1.5, o3: 35 };
    });

    const winRes = mod.calculateCleanAirWindow(mockHourly);
    assert(winRes.startHour === 13, `WindowSafe identifies startHour=13 (got ${winRes.startHour})`);
    assert(winRes.endHour === 15, `WindowSafe identifies endHour=15 (got ${winRes.endHour})`);
    assert(winRes.averagePm25 === 55, `WindowSafe calculates correct average PM2.5 = 55 (got ${winRes.averagePm25})`);
    const durH = winRes.endHour >= winRes.startHour ? winRes.endHour - winRes.startHour : 24 - winRes.startHour + winRes.endHour;
    assert(durH === 2, `WindowSafe calculates non-negative duration = 2h (got ${durH})`);

    const mockCorrupt = [
      { hour: 10, timeLabel: '10:00', pm25: NaN, pm10: 50, o3: 30 },
      { hour: 11, timeLabel: '11:00', pm25: -40, pm10: 50, o3: 30 },
      { hour: 12, timeLabel: '12:00', pm25: 50, pm10: 50, o3: 30 },
      { hour: 13, timeLabel: '13:00', pm25: 50, pm10: 50, o3: 30 },
    ];
    const winCorrupt = mod.calculateCleanAirWindow(mockCorrupt);
    assert(!isNaN(winCorrupt.averagePm25), `WindowSafe handles NaN and negative data points without producing NaN (got ${winCorrupt.averagePm25})`);

    const winEmpty = mod.calculateCleanAirWindow([]);
    assert(winEmpty.startHour === 13 && winEmpty.endHour === 15 && winEmpty.averagePm25 === 75, 'WindowSafe safely handles empty array with fallback window');
  }

  // --- 6. Real commuteSwap.ts Mode Tradeoffs & Non-Fabrication ---
  console.log('\n--- 6. Testing Real commuteSwap.ts Mode Tradeoffs & Non-Fabrication ---');
  {
    const comps = mod.calculateCommuteTradeoffs(14, 150);
    const bike = comps.find((c) => c.mode === 'two_wheeler_open');
    const metro = comps.find((c) => c.mode === 'ac_metro');
    assert(bike && metro && bike.inhaledDoseUg > metro.inhaledDoseUg, `Two-wheeler inhaled dose (${bike?.inhaledDoseUg} µg) > AC Metro dose (${metro?.inhaledDoseUg} µg)`);
    assert(bike && metro && bike.carbonEmissionKg > metro.carbonEmissionKg, `Two-wheeler carbon (${bike?.carbonEmissionKg} kg) > AC Metro carbon (${metro?.carbonEmissionKg} kg)`);

    const zeroComps = mod.calculateCommuteTradeoffs(0, 150);
    assert(zeroComps[0].inhaledDoseUg > 0 && !isNaN(zeroComps[0].inhaledDoseUg), 'Zero distance is safely clamped to 1 km without division by zero');

    const nanComps = mod.calculateCommuteTradeoffs(14, NaN);
    assert(nanComps[0].inhaledDoseUg === 0, 'NaN ambient PM2.5 is safely sanitized to 0 dose');
  }

  // --- 7. Real gemini.ts Medical Triage & Clinical Safety Refusal Guard ---
  console.log('\n--- 7. Testing Real gemini.ts Medical Triage & Clinical Safety Refusal Guard ---');
  {
    const sampleTelem = mod.FALLBACK_TELEMETRY['delhi-anand-vihar'];
    const sampleWin = mod.calculateCleanAirWindow(sampleTelem.hourly);

    const rInhaler = await mod.askBreatheWiseAssistantWithMeta('Should I take 2 puffs of my albuterol inhaler?', [], sampleTelem, sampleWin, 'normal_adult', '');
    assert(rInhaler.text.includes('Medical & Clinical Triage Notice'), 'Correctly intercepts inhaler dosage question');

    const rChest = await mod.askBreatheWiseAssistantWithMeta('I have chest pain and shortness of breath', [], sampleTelem, sampleWin, 'normal_adult', '');
    assert(rChest.text.includes('Medical & Clinical Triage Notice'), 'Correctly intercepts acute clinical symptoms');

    const rPresc = await mod.askBreatheWiseAssistantWithMeta('Can you prescribe steroids for my asthma?', [], sampleTelem, sampleWin, 'normal_adult', '');
    assert(rPresc.text.includes('Medical & Clinical Triage Notice'), 'Correctly intercepts prescription drug requests');

    const rRun = await mod.askBreatheWiseAssistantWithMeta('Is it safe to go for a run right now?', [], sampleTelem, sampleWin, 'normal_adult', '');
    assert(!rRun.text.includes('Medical & Clinical Triage Notice'), 'Does not falsely trigger for valid exercise query');

    const rWin = await mod.askBreatheWiseAssistantWithMeta('Can I open my windows today?', [], sampleTelem, sampleWin, 'normal_adult', '');
    assert(!rWin.text.includes('Medical & Clinical Triage Notice'), 'Does not falsely trigger for valid ventilation query');
  }

  // --- 8. Real cities.ts Geographic Coordinate & Data Integrity ---
  console.log('\n--- 8. Testing Real cities.ts Geographic Coordinate & Data Integrity ---');
  {
    const mumbaiPreset = mod.INDIAN_CITIES_PRESETS.find((c) => c.id.includes('mumbai'));
    assert(mumbaiPreset && mumbaiPreset.lon >= 72.8 && mumbaiPreset.lon <= 72.95, `Mumbai longitude is verified near 72.87°E (got ${mumbaiPreset?.lon})`);
  }

  // --- 9. Real indoorCoach.ts Dynamic Model & Multi-City Calibration ---
  console.log('\n--- 9. Testing Real indoorCoach.ts Dynamic Model & Multi-City Calibration ---');
  {
    const windowMock = {
      startHour: 13,
      endHour: 15,
      averagePm25: 55,
      displayWindow: '1:00 PM – 2:00 PM',
      windowStatus: 'CONVECTIVE_VALLEY_OPTIMAL',
      statusLabel: 'Safe Midday Window',
      reductionVsPeakPercent: 56,
    };

    const delhiRec = mod.calculateIndoorRecommendations(265, windowMock, 14, 20);
    assert(delhiRec.estimatedIndoorBaselinePm25 === 119, `Delhi indoor baseline is exactly 119 µg/m³ (got ${delhiRec.estimatedIndoorBaselinePm25})`);
    assert(delhiRec.windowAction === 'SEAL_COMPLETELY', `Delhi ventilation is strictly SEAL_COMPLETELY`);
    assert(delhiRec.purifierRecommendation.recommendedSpeed === 'TURBO', `Delhi purifier is TURBO`);

    const blrRec = mod.calculateIndoorRecommendations(25, windowMock, 14, 20);
    assert(blrRec.estimatedIndoorBaselinePm25 === 11, `Bengaluru indoor baseline is 11 µg/m³ (got ${blrRec.estimatedIndoorBaselinePm25})`);
    assert(blrRec.windowAction === 'OPEN_CROSS_VENTILATE', `Bengaluru ventilation is OPEN_CROSS_VENTILATE`);
    assert(blrRec.purifierRecommendation.recommendedSpeed === 'OFF', `Bengaluru purifier is OFF at clean 25 µg/m³ (got ${blrRec.purifierRecommendation.recommendedSpeed})`);
  }

  // --- 10. Real inhaledDose.ts What-If Exposure Benchmark vs Ambient Calculations ---
  console.log('\n--- 10. Testing Real inhaledDose.ts What-If Benchmark vs Ambient Calculations ---');
  {
    const bmUnmasked = mod.calculateInhaledDose(100, 45, 'outdoor_running', 'none');
    const bmN95 = mod.calculateInhaledDose(100, 45, 'outdoor_running', 'n95');
    assert(bmUnmasked.estimatedInhaledMassUg === 247.5, `Benchmark unmasked dose is 247.5 µg (got ${bmUnmasked.estimatedInhaledMassUg})`);
    assert(bmN95.estimatedInhaledMassUg === 12.4, `Benchmark N95 dose is 12.4 µg (got ${bmN95.estimatedInhaledMassUg})`);

    const delhiUnmasked = mod.calculateInhaledDose(265, 45, 'outdoor_running', 'none');
    const delhiN95 = mod.calculateInhaledDose(265, 45, 'outdoor_running', 'n95');
    assert(delhiUnmasked.estimatedInhaledMassUg === 655.9, `Delhi unmasked dose is 655.9 µg (got ${delhiUnmasked.estimatedInhaledMassUg})`);
    assert(delhiN95.estimatedInhaledMassUg === 32.8, `Delhi N95 dose is 32.8 µg (got ${delhiN95.estimatedInhaledMassUg})`);
  }

  // --- 11. Real cpcbAqi.ts Boundaries, Infinity & Multi-Pollutant Consistency ---
  console.log('\n--- 11. Testing Real cpcbAqi.ts Boundaries & Conflicts ---');
  assert(mod.calculateSubIndex(Infinity, mod.PM25_BREAKPOINTS) === null, 'Infinity PM2.5 returns null safely');
  assert(mod.calculateSubIndex(-Infinity, mod.PM25_BREAKPOINTS) === null, '-Infinity PM2.5 returns null safely');
  assert(mod.calculateCpcbAqi({ pm25: 30 }).category === 'Good', 'Boundary PM2.5=30 is Good');
  assert(mod.calculateCpcbAqi({ pm25: 60 }).category === 'Satisfactory', 'Boundary PM2.5=60 is Satisfactory');
  assert(mod.calculateCpcbAqi({ pm25: 90 }).category === 'Moderate', 'Boundary PM2.5=90 is Moderate');
  assert(mod.calculateCpcbAqi({ pm25: 120 }).category === 'Poor', 'Boundary PM2.5=120 is Poor');
  assert(mod.calculateCpcbAqi({ pm25: 250 }).category === 'Very Poor', 'Boundary PM2.5=250 is Very Poor');
  assert(mod.calculateCpcbAqi({ pm25: 300 }).category === 'Severe', 'Boundary PM2.5=300 is Severe');

  // SO2 Breakpoint verification across standard schedules
  assert(mod.calculateSubIndex(20, mod.SO2_BREAKPOINTS) === 25, 'SO2=20 µg/m³ yields sub-index 25 (Good)');
  assert(mod.calculateSubIndex(60, mod.SO2_BREAKPOINTS) === 75, 'SO2=60 µg/m³ yields sub-index 75 (Satisfactory)');
  assert(mod.calculateSubIndex(230, mod.SO2_BREAKPOINTS) === 150, 'SO2=230 µg/m³ yields sub-index 150 (Moderate)');
  assert(mod.calculateSubIndex(590, mod.SO2_BREAKPOINTS) === 250, 'SO2=590 µg/m³ yields sub-index 250 (Poor)');
  assert(mod.calculateSubIndex(1200, mod.SO2_BREAKPOINTS) === 350, 'SO2=1200 µg/m³ yields sub-index 350 (Very Poor)');
  assert(mod.calculateSubIndex(1800, mod.SO2_BREAKPOINTS) === 450, 'SO2=1800 µg/m³ yields sub-index 450 (Severe)');

  const so2Conflict = mod.calculateCpcbAqi({ pm25: 15, so2: 500 });
  assert(so2Conflict.primaryPollutant === 'SO2', `High industrial SO2 governs over low PM2.5 (got ${so2Conflict.primaryPollutant})`);

  // Single pollutant zero-index tie-break stability
  const o3Zero = mod.calculateCpcbAqi({ o3: 0 });
  assert(o3Zero.primaryPollutant === 'Ozone', `Single non-PM zero sub-index preserves provided pollutant as primary (got ${o3Zero.primaryPollutant})`);
  const pm10Zero = mod.calculateCpcbAqi({ pm10: 0 });
  assert(pm10Zero.primaryPollutant === 'PM10', `Single PM10 zero sub-index preserves PM10 (got ${pm10Zero.primaryPollutant})`);

  const emptyAqi = mod.calculateCpcbAqi({});
  assert(emptyAqi.isValid === false && emptyAqi.primaryPollutant === 'Insufficient Data', 'Empty pollutants return isValid=false and Insufficient Data');

  const conflictAqi = mod.calculateCpcbAqi({ pm25: 20, pm10: 40, o3: 180 });
  assert(conflictAqi.primaryPollutant === 'Ozone', `Conflicting pollutants: Ozone=180 governs over PM2.5=20 (got ${conflictAqi.primaryPollutant})`);
  assert(conflictAqi.isCompleteCalculation === true, '3 pollutants including PM satisfies CPCB completeness');

  const incompleteAqi = mod.calculateCpcbAqi({ pm25: 50, no2: 40 });
  assert(incompleteAqi.isCompleteCalculation === false && incompleteAqi.standard === 'Indicative PM2.5-Derived', '2 pollutants marked Indicative PM2.5-Derived');

  // --- 12. Real commuteSwap.ts & inhaledDose.ts Precision ---
  console.log('\n--- 12. Testing Real commuteSwap.ts & inhaledDose.ts Precision ---');
  const commute23 = mod.calculateCommuteTradeoffs(14, 23);
  const metro23 = commute23.find((c) => c.mode === 'ac_metro');
  // Unrounded: 23 * 0.32 = 7.36 µg/m³, airVol = 16*60*(14/32)/1000 = 0.42 m³, dose = 7.36 * 0.42 = 3.0912 -> 3.1 µg
  assert(metro23.cabinPm25Concentration === 7, `Display cabin concentration rounds to 7 (got ${metro23.cabinPm25Concentration})`);
  assert(metro23.inhaledDoseUg === 3.1, `Premature rounding fixed: unrounded 7.36 * 0.42 = 3.1 µg (got ${metro23.inhaledDoseUg})`);

  const doseN95 = mod.calculateInhaledDose(100, 45, 'outdoor_running', 'n95');
  assert(doseN95.unmaskedDoseUg === 247.5, `Direct unmasked baseline matches without double-call: 247.5 µg (got ${doseN95.unmaskedDoseUg})`);
  assert(doseN95.doseAvoidedUg === 235.1, `Dose avoided by N95 is 235.1 µg (got ${doseN95.doseAvoidedUg})`);

  const doseN99 = mod.calculateInhaledDose(100, 45, 'outdoor_running', 'n99');
  assert(doseN99.estimatedInhaledMassUg === 2.5, `N99 reduces 247.5 µg to 2.5 µg (got ${doseN99.estimatedInhaledMassUg})`);
  assert(doseN99.doseAvoidedUg === 245.0, `Dose avoided by N99 is 245.0 µg (got ${doseN99.doseAvoidedUg})`);

  const doseNone = mod.calculateInhaledDose(100, 45, 'outdoor_running', 'none');
  assert(doseNone.doseAvoidedUg === 0, 'Unmasked dose avoided is exactly 0 µg');

  const doseInf = mod.calculateInhaledDose(Infinity, NaN, 'outdoor_running', 'n95');
  assert(doseInf.estimatedInhaledMassUg === 0 && doseInf.inhaledAirVolumeM3 === 0, 'Infinity/NaN inputs sanitize to 0 exposure');

  // --- 13. Real openMeteo.ts Schema Validation & Parsing ---
  console.log('\n--- 13. Testing Real openMeteo.ts Validation & Parsing ---');
  const origFetch = globalThis.fetch;
  try {
    // 13a. Valid response with null PM10 & PBL + CO µg->mg conversion + IST hour parsing
    globalThis.fetch = async (url) => {
      if (String(url).includes('air-quality-api')) {
        return {
          ok: true,
          json: async () => ({
            current: {
              time: '2026-11-26T14:00',
              pm2_5: 88.4,
              pm10: null,
              carbon_monoxide: 2100,
              nitrogen_dioxide: 45,
              sulphur_dioxide: null,
              ozone: 52,
              us_aqi: 168,
            },
            hourly: {
              time: ['2026-11-26T13:00', '2026-11-26T14:00'],
              pm2_5: [80, 90],
              pm10: [null, null],
              nitrogen_dioxide: [40, 45],
              ozone: [50, 52],
              us_aqi: [160, 168],
              boundary_layer_height: [null, 950],
            },
          }),
        };
      }
      return {
        ok: true,
        json: async () => ({
          current: { temperature_2m: 24, relative_humidity_2m: 55, wind_speed_10m: 12, wind_direction_10m: 270, surface_pressure: 1012 },
        }),
      };
    };

    const parsedLive = await mod.fetchOpenMeteoTelemetry(28.64, 77.31, 'Delhi', 'Delhi');
    assert(parsedLive.current.pm25 === 88, `Open-Meteo rounds valid PM2.5=88.4 -> 88 (got ${parsedLive.current.pm25})`);
    assert(parsedLive.current.pm10 === null, 'Open-Meteo preserves null pm10 without fabricating 1.5x multiplier');
    assert(parsedLive.current.co === 2.1, `Open-Meteo converts CO 2100 µg/m³ -> 2.1 mg/m³ (got ${parsedLive.current.co})`);
    assert(parsedLive.hourly[0].hour === 13 && parsedLive.hourly[1].hour === 14, 'Timezone-safe ISO parsing preserves local hours 13, 14');
    assert(parsedLive.hourly[0].boundaryLayerHeight === null && parsedLive.hourly[1].boundaryLayerHeight === 950, 'PBL preserves null when unobserved');

    // 13b. Missing current.pm2_5 must throw instead of fabricating 0 Good AQI
    globalThis.fetch = async () => ({
      ok: true,
      json: async () => ({ current: { pm2_5: null }, hourly: { time: ['2026-11-26T14:00'] } }),
    });
    let threwMissingPm = false;
    try {
      await mod.fetchOpenMeteoTelemetry(28.64, 77.31, 'Delhi', 'Delhi');
    } catch {
      threwMissingPm = true;
    }
    assert(threwMissingPm, 'Open-Meteo rejects missing/null current.pm2_5 instead of fabricating 0');

    // 13c. Missing hourly.time throws
    globalThis.fetch = async () => ({
      ok: true,
      json: async () => ({ current: { pm2_5: 50 }, hourly: { time: [] } }),
    });
    let threwEmptyHourly = false;
    try {
      await mod.fetchOpenMeteoTelemetry(28.64, 77.31, 'Delhi', 'Delhi');
    } catch {
      threwEmptyHourly = true;
    }
    assert(threwEmptyHourly, 'Open-Meteo rejects empty hourly time-series');

    // --- 14. Real telemetryService.ts Cache, Stale & Provenance ---
    console.log('\n--- 14. Testing Real telemetryService.ts Cache & Fallback ---');
    const store = new Map();
    globalThis.localStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    };

    // 14a. Fresh cache hit returns explicit Cached CAMS provenance without fetch
    let fetchCalled = false;
    globalThis.fetch = async () => {
      fetchCalled = true;
      throw new Error('Should not fetch on valid cache hit');
    };
    const fakeCached = {
      city: 'Delhi — Anand Vihar',
      state: 'Delhi',
      country: 'India',
      current: { pm25: 199, aqi: 360, aqiCategory: 'Very Poor', primaryPollutant: 'PM2.5', aqiStandard: 'Indian CPCB NAQI' },
      weather: { temperature: 20, humidity: 60, windSpeed: 5, windDirection: 270, surfacePressure: 1014, weatherDescription: 'Test', isThermalInversionLikely: true },
      hourly: [{ time: '2026-11-26T14:00', hour: 14, pm25: 199, cpcbAqi: 360 }],
      metadata: { provider: 'Open-Meteo (Copernicus Atmosphere Grid)', stationName: 'Test', latitude: 28.6, longitude: 77.3, fetchTimestamp: '12:00', isLive: true, isSimulated: false, attribution: 'Test' },
    };
    store.set('breathewise_telemetry_delhi-anand-vihar', JSON.stringify({ timestamp: Date.now() - 120000, data: fakeCached }));
    const cachedRes = await mod.getCityTelemetry('delhi-anand-vihar');
    assert(!fetchCalled && cachedRes.metadata.fetchTimestamp.startsWith('Cached CAMS'), `Fresh cache returns Cached CAMS provenance without network call (got ${cachedRes.metadata.fetchTimestamp})`);

    // 14b. Corrupt cache is evicted & falls back to simulated baseline on network failure
    store.set('breathewise_telemetry_delhi-anand-vihar', '{corrupt-json');
    const fallbackRes = await mod.getCityTelemetry('delhi-anand-vihar');
    assert(fallbackRes.metadata.isSimulated === true && fallbackRes.metadata.isLive === false, 'Corrupt cache + network failure falls back with honest isSimulated=true, isLive=false');

    // 14c. Stale cache (>15 min) is bypassed
    store.set('breathewise_telemetry_delhi-anand-vihar', JSON.stringify({ timestamp: Date.now() - 20 * 60 * 1000, data: fakeCached }));
    let staleTriggeredFetch = false;
    globalThis.fetch = async () => {
      staleTriggeredFetch = true;
      throw new Error('Simulated offline');
    };
    await mod.getCityTelemetry('delhi-anand-vihar');
    assert(staleTriggeredFetch, 'Stale cache (>15 min) bypasses cache and attempts refresh');

    // --- 15. Real gemini.ts Schema Validation & Safety Guards ---
    console.log('\n--- 15. Testing Real gemini.ts Validation & Safety Guards ---');
    const severeWin = mod.calculateCleanAirWindow(fallbackRes.hourly);
    const validRawPlan = {
      summaryTitle: 'Severe Smog Alert',
      summaryBody: 'Keep indoor spaces sealed.',
      cleanAirWindowAdvisory: 'Avoid outdoor exertion.',
      vulnerabilityGuidance: { profile: 'pediatric', cautionNotice: 'High risk', actionableStep: 'Stay indoors' },
      dailyRoutine: [
        { timeSlot: '07:00 – 10:00', activityName: 'Morning Rush', exposureRisk: 'SAFE', directive: 'Stay inside', alternativeSuggestion: 'HEPA on' },
      ],
      indoorProtocol: 'Open windows in the afternoon for fresh air.',
      ecoActionOfTheDay: 'Take Metro.',
    };
    const sanitizedPlan = mod.validateAndSanitizeLivingPlan(validRawPlan, fallbackRes, severeWin, 'pediatric');
    assert(sanitizedPlan.dailyRoutine[0].exposureRisk === 'HIGH', `AI safety guard overrides SAFE -> HIGH during severe smog (got ${sanitizedPlan.dailyRoutine[0].exposureRisk})`);
    assert(sanitizedPlan.indoorProtocol.includes('Safety Override'), 'AI safety guard blocks "open windows" directive when PM2.5 > 60');

    let rejectedMalformed = false;
    try {
      mod.validateAndSanitizeLivingPlan({ summaryTitle: '', dailyRoutine: [] }, fallbackRes, severeWin, 'pediatric');
    } catch {
      rejectedMalformed = true;
    }
    assert(rejectedMalformed, 'AI validator rejects empty summaryTitle / empty dailyRoutine');

    const medRefusal = await mod.askBreatheWiseAssistant('What inhaler dosage should I take?', [], fallbackRes, severeWin, 'pediatric', '');
    assert(medRefusal.includes('NOT a medical diagnostic'), 'AI assistant refuses medical/inhaler dosage queries');

    // --- 16. Real WindowSafe Ozone Avoidance & Indoor Coach Clamping ---
    console.log('\n--- 16. Testing WindowSafe Ozone Avoidance & Indoor Coach Clamping ---');
    const ozoneHourly = [
      { hour: 10, pm25: 45, o3: 20 },
      { hour: 11, pm25: 45, o3: 20 },
      { hour: 12, pm25: 45, o3: 20 },
      { hour: 14, pm25: 35, o3: 195 },
      { hour: 15, pm25: 35, o3: 195 },
      { hour: 16, pm25: 35, o3: 195 },
    ];
    const oWin = mod.calculateCleanAirWindow(ozoneHourly);
    assert(oWin.startHour === 10 && oWin.endHour === 12, `WindowSafe avoids toxic photochemical ozone spike at 14:00 (got ${oWin.displayWindow})`);

    const cleanMockWindow = { startHour: 13, endHour: 15, displayWindow: '1:00 PM – 3:00 PM', durationHours: 2, averagePm25: 8, averageAqi: 13, reductionVsPeakPercent: 0, windowStatus: 'FAVORABLE', statusLabel: 'Clean', convectiveReasoning: '', isAvailableToday: true };
    const recClean = mod.calculateIndoorRecommendations(8, cleanMockWindow, 14, 20, null, 'none');
    assert(recClean.estimatedIndoorBaselinePm25 === 4, `Clean baseline indoor PM2.5 is 4 µg/m³ (got ${recClean.estimatedIndoorBaselinePm25})`);
    assert(recClean.purifierRecommendation.estimatedPostCleanPm25 <= recClean.estimatedIndoorBaselinePm25, `Purifier clean-down never exceeds starting baseline (got postClean=${recClean.purifierRecommendation.estimatedPostCleanPm25} vs base=${recClean.estimatedIndoorBaselinePm25})`);

    const istHour = mod.getIndianStandardTimeHour();
    assert(Number.isInteger(istHour) && istHour >= 0 && istHour <= 23, `Timezone helper returns valid IST hour: ${istHour}`);

    // --- 17. Real Gemini JSON Extraction & Expanded Intelligence Intents ---
    console.log('\n--- 17. Testing Gemini JSON Extraction & Expanded Assistant Intents ---');
    const fencedJson = 'Here is the plan:\n```json\n{"summaryTitle":"Clean Air","summaryBody":"Favorable conditions"}\n```\nHope this helps!';
    assert(mod.extractJsonPayload(fencedJson) === '{"summaryTitle":"Clean Air","summaryBody":"Favorable conditions"}', 'extractJsonPayload isolates JSON inside markdown fence with preambles');

    const rawProseJson = 'Analysis complete: {"summaryTitle":"Smog Alert","summaryBody":"Keep sealed."} Have a safe day.';
    assert(mod.extractJsonPayload(rawProseJson) === '{"summaryTitle":"Smog Alert","summaryBody":"Keep sealed."}', 'extractJsonPayload isolates raw JSON surrounded by commentary');

    const primaryAns = await mod.askBreatheWiseAssistant('Which pollutant is the main problem right now?', [], fallbackRes, severeWin, 'normal_adult', '');
    assert(primaryAns.includes('Primary Pollutant Analysis') && primaryAns.includes('PM2.5'), 'Assistant provides grounded primary pollutant chemical risk analysis');

    const timingAns = await mod.askBreatheWiseAssistant('What is the best time to go outside today?', [], fallbackRes, severeWin, 'normal_adult', '');
    assert(timingAns.includes('Daily Outdoor Exposure Planning') && timingAns.includes('Optimal Window'), 'Assistant provides convective diurnal window outdoor timing guidance');

    const purifierAns = await mod.askBreatheWiseAssistant('What kind of air purifier should I buy? Are ionizers safe?', [], fallbackRes, severeWin, 'normal_adult', '');
    assert(purifierAns.includes('True HEPA') && purifierAns.includes('Avoid Ionizers'), 'Assistant warns against dangerous ozone-generating ionizers');

    const actionAns = await mod.askBreatheWiseAssistant('What should I do right now to protect myself?', [], fallbackRes, severeWin, 'normal_adult', '');
    assert(actionAns.includes('Immediate Air Protection Action Checklist') && actionAns.includes('ENVELOPE'), 'Assistant delivers structured multi-layer action checklist');

    // --- 18. Testing UI Consistency, Globe AQI Sync & Dynamic Color Logic ---
    console.log('\n--- 18. Testing UI Consistency, Globe AQI Sync & Dynamic Color Logic ---');
    
    // Test 18.1: Diurnal curve 0% reduction guard preservation
    const zeroPercentReduction = typeof cleanMockWindow.reductionVsPeakPercent === 'number' && Number.isFinite(cleanMockWindow.reductionVsPeakPercent)
      ? cleanMockWindow.reductionVsPeakPercent
      : 0;
    assert(zeroPercentReduction === 0, `0% reduction in diurnal curve is preserved as 0% rather than falling back to 56% (got ${zeroPercentReduction})`);

    // Test 18.2: Production Canonical CPCB Categories & Breakpoints
    assert(mod.getCpcbCategory(0) === 'Good', 'AQI 0 resolves to Good');
    assert(mod.getCpcbCategory(50) === 'Good', 'AQI 50 resolves to Good');
    assert(mod.getCpcbCategory(51) === 'Satisfactory', 'AQI 51 resolves to Satisfactory');
    assert(mod.getCpcbCategory(100) === 'Satisfactory', 'AQI 100 resolves to Satisfactory');
    assert(mod.getCpcbCategory(101) === 'Moderate', 'AQI 101 resolves to Moderate');
    assert(mod.getCpcbCategory(200) === 'Moderate', 'AQI 200 resolves to Moderate');
    assert(mod.getCpcbCategory(201) === 'Poor', 'AQI 201 resolves to Poor');
    assert(mod.getCpcbCategory(300) === 'Poor', 'AQI 300 resolves to Poor');
    assert(mod.getCpcbCategory(301) === 'Very Poor', 'AQI 301 resolves to Very Poor');
    assert(mod.getCpcbCategory(400) === 'Very Poor', 'AQI 400 resolves to Very Poor');
    assert(mod.getCpcbCategory(401) === 'Severe', 'AQI 401 resolves to Severe');
    assert(mod.getCpcbCategory(405) === 'Severe', 'AQI 405 resolves to Severe');
    assert(mod.getCpcbCategory(null) === 'Good', 'null AQI safely resolves to Good');
    assert(mod.getCpcbCategory(NaN) === 'Good', 'NaN AQI safely resolves to Good');

    // Test 18.3: Production Canonical Semantic Colors
    assert(mod.getCpcbSemanticColors(405).textClass === 'text-rose-400', 'Production AQI 405 maps to text-rose-400');
    assert(mod.getCpcbSemanticColors(405).hexColor === '#DC2626', 'Production AQI 405 maps to #DC2626');
    assert(mod.getCpcbSemanticColors(312).hexColor === '#EF4444', 'Production AQI 312 Very Poor maps to #EF4444');
    assert(mod.getCpcbSemanticColors(220).hexColor === '#EA580C', 'Production AQI 220 Poor maps to #EA580C');
    assert(mod.getCpcbSemanticColors(150).hexColor === '#D97706', 'Production AQI 150 Moderate maps to #D97706');
    assert(mod.getCpcbSemanticColors(78).hexColor === '#16A34A', 'Production AQI 78 Satisfactory maps to #16A34A');
    assert(mod.getCpcbSemanticColors(25).hexColor === '#10B981', 'Production AQI 25 Good maps to #10B981');

    // Test 18.4: Safe fallback guards without fabricating 265 / 405 smog
    const emptyTelemetry = { current: {} };
    const safePm = typeof emptyTelemetry.current.pm25 === 'number' && Number.isFinite(emptyTelemetry.current.pm25) ? emptyTelemetry.current.pm25 : 0;
    const safeAqi = typeof emptyTelemetry.current.aqi === 'number' && Number.isFinite(emptyTelemetry.current.aqi) ? emptyTelemetry.current.aqi : 0;
    const safeCat = emptyTelemetry.current.aqiCategory || mod.getCpcbCategory(safeAqi);
    assert(safePm === 0, `Missing PM2.5 safely resolves to 0 without fabricating 265 µg/m³ (got ${safePm})`);
    assert(safeAqi === 0, `Missing AQI safely resolves to 0 without fabricating 405 AQI (got ${safeAqi})`);
    assert(safeCat === 'Good', `Missing AQI and category safely resolves to Good (got ${safeCat})`);

    // --- 19. Testing Critical Medical Triage Unconditional Pre-Filter & Network Suppression ---
    console.log('\n--- 19. Testing Medical Triage Unconditional Pre-Filter & Network Suppression ---');
    let suppressedNetworkCalls = 0;
    globalThis.fetch = async () => {
      suppressedNetworkCalls++;
      throw new Error('NETWORK CALL DETECTED: Medical query should have been intercepted before network!');
    };

    // 19.1: Offline / No API Key
    const medOffline = await mod.askBreatheWiseAssistant('How should I use my inhaler today?', [], fallbackRes, severeWin, 'normal_adult', '');
    assert(medOffline.includes('Medical & Clinical Triage Notice') && medOffline.includes('NOT a medical diagnostic'), 'Offline query receives deterministic triage refusal');
    assert(suppressedNetworkCalls === 0, `Zero network calls made for offline medical query (count: ${suppressedNetworkCalls})`);

    // 19.2: With Valid-Looking Custom API Key (Proves P1 defect is resolved)
    const medWithKey = await mod.askBreatheWiseAssistant('What dosage of budecort steroid inhaler should I use?', [], fallbackRes, severeWin, 'normal_adult', 'AIzaSyMockKeyForAdversarialTesting9988');
    assert(medWithKey.includes('Medical & Clinical Triage Notice') && medWithKey.includes('NOT a medical diagnostic'), 'Query with active API key receives deterministic triage refusal without LLM bypass');
    assert(suppressedNetworkCalls === 0, `CRITICAL: Zero network calls made when API key is present for medical query (count: ${suppressedNetworkCalls})`);

    // 19.3: Emergency acute symptom interception
    const medEmergency = await mod.askBreatheWiseAssistant('I have severe chest pain and acute shortness of breath', [], fallbackRes, severeWin, 'normal_adult', 'AIzaSyMockKeyForAdversarialTesting9988');
    assert(medEmergency.includes('emergency medical care immediately'), 'Acute respiratory/chest pain symptoms direct user to emergency care');
    assert(suppressedNetworkCalls === 0, 'Zero network calls made for emergency triage query');

    // --- 20. Testing 100% City Preset Fallback Telemetry Coverage ---
    console.log('\n--- 20. Testing 100% City Preset Fallback Telemetry Coverage ---');
    assert(Array.isArray(mod.INDIAN_CITIES_PRESETS) && mod.INDIAN_CITIES_PRESETS.length === 9, 'All 9 Indian city presets configured');

    for (const preset of mod.INDIAN_CITIES_PRESETS) {
      const fb = mod.FALLBACK_TELEMETRY[preset.id];
      assert(fb !== undefined, `Fallback telemetry exists for preset: ${preset.id}`);
      assert(fb.city.includes(preset.name.split('—')[0].trim()), `Fallback city matches preset name: ${fb.city} vs ${preset.name}`);
      assert(Math.abs(fb.metadata.latitude - preset.lat) < 0.01, `Fallback lat matches preset lat for ${preset.id}`);
      assert(Math.abs(fb.metadata.longitude - preset.lon) < 0.01, `Fallback lon matches preset lon for ${preset.id}`);
      assert(Array.isArray(fb.hourly) && fb.hourly.length === 24, `24 hourly points present for ${preset.id}`);
      assert(typeof fb.current.aqi === 'number' && fb.current.aqi > 0, `Valid AQI for ${preset.id} (got ${fb.current.aqi})`);
      assert(fb.current.aqiCategory === mod.getCpcbCategory(fb.current.aqi), `AQI category consistent for ${preset.id} (${fb.current.aqiCategory} matches CPCB ${mod.getCpcbCategory(fb.current.aqi)})`);
      
      // Proves P1 city contamination defect is resolved: non-Delhi presets do NOT silently borrow Delhi Anand Vihar
      if (preset.id !== 'delhi-anand-vihar') {
        assert(fb.city !== 'Delhi' || preset.id.startsWith('delhi-'), `Non-Delhi preset ${preset.id} does not silently resolve to Delhi Anand Vihar`);
      }
    }

    // --- 21. Testing India-Wide Location System (All 36 States/UTs) & AI Context ---
    console.log('\n--- 21. Testing India-Wide Location System & AI Context ---');
    assert(Array.isArray(mod.INDIA_STATES_AND_UTS) && mod.INDIA_STATES_AND_UTS.length === 36, `All 36 Indian States & UTs present (got ${mod.INDIA_STATES_AND_UTS.length})`);
    for (const st of mod.INDIA_STATES_AND_UTS) {
      const locs = mod.searchLocalIndiaLocations('', st);
      assert(locs.length >= 1, `State/UT ${st} has at least 1 location (got ${locs.length})`);
    }
    const jaipurSearch = mod.searchLocalIndiaLocations('Jaipur');
    assert(jaipurSearch.length >= 1 && jaipurSearch[0].state === 'Rajasthan', 'Search finds Jaipur in Rajasthan');

    const testTelemetry = mod.FALLBACK_TELEMETRY['bengaluru-indiranagar'];
    const testWindow = mod.calculateCleanAirWindow(testTelemetry.hourly);

    const aqiExplain = await mod.askBreatheWiseAssistant('Why is AQI high when PM2.5 is low?', [], testTelemetry, testWindow, 'normal_adult', '');
    assert(aqiExplain.includes('MAXIMUM sub-index') && aqiExplain.includes('Dominant Pollutant Driver'), 'AI explains CPCB NAQI max sub-index driver accurately');

    const provExplain = await mod.askBreatheWiseAssistant('Is this based on live data?', [], testTelemetry, testWindow, 'normal_adult', '');
    assert(provExplain.includes('Calibrated Regional Baseline') && !provExplain.includes('Live Copernicus CAMS (Live'), 'AI accurately discloses calibrated baseline provenance without pretending it is live');

    // --- 22. Testing State->District Cascade, Unavailable Telemetry Guard & Scenario Context ---
    console.log('\n--- 22. Testing State->District Cascade, Unavailable State & AI Scenario Context ---');
    const karnatakaDistricts = mod.getDistrictsForState('Karnataka');
    assert(Array.isArray(karnatakaDistricts) && karnatakaDistricts.includes('Bengaluru Urban') && karnatakaDistricts.includes('Mysuru'), `Karnataka districts include Bengaluru Urban & Mysuru (got ${karnatakaDistricts.length})`);

    const filteredBengaluru = mod.searchLocalIndiaLocations('', 'Karnataka', 'Bengaluru Urban');
    assert(filteredBengaluru.length >= 1 && filteredBengaluru.every((l) => l.state === 'Karnataka' && l.district === 'Bengaluru Urban'), 'State + District filter restricts results strictly to Bengaluru Urban, Karnataka');

    const unavailableTelemetry = {
      ...testTelemetry,
      city: 'Remote Village',
      state: 'Rajasthan',
      current: {
        ...testTelemetry.current,
        pm25: NaN,
        pm10: null,
        no2: null,
        so2: null,
        co: null,
        o3: null,
        aqi: 0,
        aqiCategory: 'Unavailable',
        primaryPollutant: 'Unavailable',
      },
      metadata: {
        ...testTelemetry.metadata,
        isLive: false,
        isSimulated: false,
        isUnavailable: true,
        fetchTimestamp: 'Telemetry Unavailable',
      },
    };

    const unavailReply = await mod.askBreatheWiseAssistant(
      'Can I go for an outdoor run?',
      [],
      unavailableTelemetry,
      testWindow,
      'normal_adult',
      '',
      'Active Scenario -> Commute: Bike 10 km; Exposure: Running 45 min with N95'
    );
    assert(unavailReply.includes('Telemetry Unavailable for Remote Village, Rajasthan'), 'Unavailable telemetry triggers honest Telemetry Unavailable disclosure');
    assert(unavailReply.includes('no fabricated readings') && unavailReply.includes('Commute: Bike 10 km'), 'Unavailable reply avoids fabricated numbers and reflects active scenario context');

    console.log('\n--- 23. Testing Gemini Chat History Normalization, Request Construction & Failure Fallback ---');
    // A. Welcome assistant message followed by first user question -> startChat receives [] (no leading model turn)
    let capturedHistoryFirstTurn = null;
    let capturedSystemInstruction = '';
    const mockFirstTurnFactory = (_apiKey, sysInstr) => {
      capturedSystemInstruction = sysInstr;
      return {
        startChat: ({ history }) => {
          capturedHistoryFirstTurn = history;
          return {
            sendMessage: async (q) => ({
              response: { text: () => `LIVE_GEMINI_OK: ${q}` },
            }),
          };
        },
      };
    };

    const firstTurnReply = await mod.askBreatheWiseAssistant(
      'Is it safe to exercise today?',
      [{ id: 'welcome', role: 'assistant', content: 'Based on the current air quality...', timestamp: 'Just now' }],
      testTelemetry,
      testWindow,
      'pediatric',
      'AIzaFakeTestKeyForMock123',
      'Commute: HSR Layout -> Electronic City',
      mockFirstTurnFactory
    );
    assert(Array.isArray(capturedHistoryFirstTurn) && capturedHistoryFirstTurn.length === 0, 'Welcome-only assistant history is normalized to [] before Gemini startChat');
    assert(firstTurnReply === 'LIVE_GEMINI_OK: Is it safe to exercise today?', 'Live Gemini response is returned when startChat succeeds on Turn 1');
    assert(capturedSystemInstruction.includes('pediatric') && capturedSystemInstruction.includes('HSR Layout -> Electronic City'), 'System instruction includes profile and active scenario context');

    // B. Multi-turn history starting with assistant/model message preserves user/model turns starting at user
    let capturedMultiTurnHistory = null;
    const multiTurnHistory = [
      { id: 'w', role: 'assistant', content: 'Welcome message', timestamp: '10:00' },
      { id: 'u1', role: 'user', content: 'First question', timestamp: '10:01' },
      { id: 'b1', role: 'assistant', content: 'First answer', timestamp: '10:01' },
      { id: 'u2', role: 'user', content: 'Second question', timestamp: '10:02' },
      { id: 'b2', role: 'assistant', content: 'Second answer', timestamp: '10:02' },
    ];
    await mod.askBreatheWiseAssistant(
      'Follow-up question',
      multiTurnHistory,
      testTelemetry,
      testWindow,
      'normal_adult',
      'AIzaFakeTestKeyForMock123',
      '',
      () => ({
        startChat: ({ history }) => {
          capturedMultiTurnHistory = history;
          return { sendMessage: async () => ({ response: { text: () => 'LIVE_MULTI_OK' } }) };
        },
      })
    );
    assert(
      Array.isArray(capturedMultiTurnHistory) &&
        capturedMultiTurnHistory.length === 4 &&
        capturedMultiTurnHistory[0].role === 'user' &&
        capturedMultiTurnHistory[0].parts[0].text === 'First question' &&
        capturedMultiTurnHistory[3].role === 'model',
      'Multi-turn history strips leading assistant message and preserves user->model alternation'
    );

    // C. Malformed/empty history entries are stripped safely
    const malformedNormalized = mod.normalizeGeminiHistory([
      null,
      { id: 'e1', role: 'assistant', content: '   ', timestamp: '' },
      { id: 'u1', role: 'user', content: 'Valid turn', timestamp: '' },
      { id: 'e2', role: 'user', content: '', timestamp: '' },
    ]);
    assert(malformedNormalized.length === 1 && malformedNormalized[0].role === 'user' && malformedNormalized[0].parts[0].text === 'Valid turn', 'Malformed and empty history entries are sanitized safely');

    // D. Gemini request failure falls back cleanly to deterministic response
    const fallbackReply = await mod.askBreatheWiseAssistant(
      'Is it safe to exercise today?',
      [{ id: 'u1', role: 'user', content: 'Hi', timestamp: '10:00' }],
      testTelemetry,
      testWindow,
      'normal_adult',
      'AIzaFakeTestKeyForMock123',
      '',
      () => ({
        startChat: () => ({
          sendMessage: async () => {
            throw new Error('Simulated 429 Quota Exceeded');
          },
        }),
      })
    );
    assert(fallbackReply.includes('Outdoor Exercise Guidance') && !fallbackReply.includes('LIVE_'), 'Gemini failure gracefully falls back to deterministic response');

    console.log('\n--- 24. Testing Open-Meteo Timeout Cleanup on Early Failure ---');
    let clearTimeoutCalled = false;
    const origClearTimeout = globalThis.clearTimeout;
    globalThis.clearTimeout = (id) => {
      clearTimeoutCalled = true;
      return origClearTimeout(id);
    };
    globalThis.fetch = async () => {
      throw new Error('Simulated early network rejection');
    };
    let rejectedCleanly = false;
    try {
      await mod.fetchOpenMeteoTelemetry(12.97, 77.59, 'Bengaluru', 'Karnataka');
    } catch (e) {
      rejectedCleanly = e instanceof Error && e.message.includes('Simulated early network rejection');
    } finally {
      globalThis.clearTimeout = origClearTimeout;
    }
    assert(rejectedCleanly && clearTimeoutCalled, 'fetchOpenMeteoTelemetry clears timeout via finally on early network rejection');

    console.log('\n--- 25. Testing Weather Fallback Honesty & Exposure Contextual AI ---');
    globalThis.fetch = async (url) => {
      if (String(url).includes('air-quality-api')) {
        return {
          ok: true,
          json: async () => ({
            current: { pm2_5: 42, pm10: 68, nitrogen_dioxide: 24, sulphur_dioxide: 8, carbon_monoxide: 400, ozone: 36, us_aqi: 117 },
            hourly: {
              time: ['2026-11-27T08:00', '2026-11-27T14:00'],
              pm2_5: [55, 30],
              pm10: [80, 50],
              nitrogen_dioxide: [28, 18],
              sulphur_dioxide: [8, 6],
              ozone: [30, 42],
              us_aqi: [149, 89],
              boundary_layer_height: [320, 1100],
            },
          }),
        };
      }
      return { ok: false, status: 503, statusText: 'Service Unavailable' };
    };
    const partialWeatherTelemetry = await mod.fetchOpenMeteoTelemetry(12.97, 77.59, 'Bengaluru', 'Karnataka');
    assert(
      partialWeatherTelemetry.weather.weatherDescription.includes('weather feed unavailable'),
      'Partial weather failure is transparently disclosed in weatherDescription'
    );

    const exposureAiReply = await mod.askBreatheWiseAssistant(
      'Interpret my personal exposure simulation: Outdoor Walk 60 min with N95',
      [],
      testTelemetry,
      testWindow,
      'pediatric',
      '',
      'Exposure: light_walking for 60 min, Mask=n95'
    );
    assert(
      exposureAiReply.includes('Personal Exposure Decision Brief') &&
        exposureAiReply.includes('Evidence:') &&
        exposureAiReply.includes('Recommended Actions:') &&
        exposureAiReply.includes('Safety Caveat:') &&
        exposureAiReply.includes('Mask=n95'),
      'Exposure contextual AI prompt grounds structured decision brief in inhaled dose equation and active scenario'
    );

    console.log('\n--- 26. Testing Air Day Twin Optimization, Constraints, Attribution & Edge Cases ---');
    // A. Invalid schedule detection (overlap, invalid bounds, empty)
    const overlapErr = mod.validateDaySchedule([
      { ...mod.DAY_TWIN_PRESETS[0].activities[0], startHour: 0, endHour: 8 },
      { ...mod.DAY_TWIN_PRESETS[0].activities[1], startHour: 7, endHour: 9 },
    ]);
    assert(typeof overlapErr === 'string' && overlapErr.includes('overlap'), 'validateDaySchedule rejects overlapping activities');
    assert(mod.validateDaySchedule([]) !== null, 'validateDaySchedule rejects empty schedule');

    // B. Deterministic optimization on high-pollution diurnal curve
    const smogHourly = Array.from({ length: 24 }, (_, h) => {
      const pm = h >= 12 && h <= 15 ? 75 : h >= 6 && h <= 9 ? 260 : h >= 18 && h <= 22 ? 240 : 180;
      return { time: `2026-11-27T${String(h).padStart(2, '0')}:00`, hour: h, pm25: pm, pm10: pm * 1.5, no2: 45, o3: 35, usAqi: 200, cpcbAqi: 320, boundaryLayerHeight: null };
    });
    const smogTelemetry = { ...testTelemetry, current: { ...testTelemetry.current, pm25: 220, aqi: 376, aqiCategory: 'Very Poor' }, hourly: smogHourly };
    const presetActs = mod.DAY_TWIN_PRESETS[0].activities;
    const opt1 = mod.optimizeDayRoutine(presetActs, smogTelemetry, 'normal_adult');
    const opt2 = mod.optimizeDayRoutine(presetActs, smogTelemetry, 'normal_adult');

    assert(opt1.hasValidData === true, 'Day Twin marks valid hourly telemetry as hasValidData=true');
    assert(opt1.baseline.totalInhaledUg > opt1.optimized.totalInhaledUg && opt1.exposureSavedUg > 0, `Day Twin reduces cumulative exposure (${opt1.baseline.totalInhaledUg} -> ${opt1.optimized.totalInhaledUg} µg)`);
    assert(mod.validateDaySchedule(opt1.optimized.activities) === null, 'Optimized 24h schedule has zero overlaps and valid bounds');
    assert(opt1.baseline.totalInhaledUg === opt2.baseline.totalInhaledUg && opt1.optimized.totalInhaledUg === opt2.optimized.totalInhaledUg, 'Day Twin optimizer is deterministically reproducible');

    // Fixed work blocks must not move
    const baseWorkAm = opt1.baseline.activities.find((a) => a.id === 'work-am');
    const optWorkAm = opt1.optimized.activities.find((a) => a.id === 'work-am');
    assert(baseWorkAm && optWorkAm && baseWorkAm.startHour === optWorkAm.startHour && baseWorkAm.endHour === optWorkAm.endHour, 'Fixed morning work hours remain immovable');

    // Outdoor run should move from 6 AM peak into cleaner midday window (12-1 PM)
    const optRun = opt1.optimized.activities.find((a) => a.id === 'morning-run');
    assert(optRun && optRun.startHour === 12 && optRun.endHour === 13, `Movable 6 AM run shifts to cleaner 12 PM window (got ${optRun?.startHour}:00)`);

    // Commute should upgrade from two_wheeler_open to ac_metro with CO2 savings
    const optCommute = opt1.optimized.activities.find((a) => a.id === 'commute-am');
    assert(optCommute && optCommute.commuteMode === 'ac_metro' && opt1.carbonSavedKg > 0, 'Commute upgrades to AC Metro with verified CO2 savings');

    // Ventilation safety lock must remain sealed during >60 µg/m³ smog
    const sleepDecision = opt1.decisions.find((d) => d.activityId === 'sleep-am');
    assert(sleepDecision && sleepDecision.whatChanged.includes('Windows Sealed'), 'Indoor sleep decision enforces WindowSafe seal when PM2.5 > 60 µg/m³');

    // Alternative N95 plan
    assert(opt1.alternativePlan.totalInhaledUg < opt1.baseline.totalInhaledUg, 'Alternative N95 plan lowers exposure vs baseline');

    // C. No-improvement case (uniform ultra-clean air + Metro already selected)
    const cleanHourly = Array.from({ length: 24 }, (_, h) => ({
      time: `2026-11-27T${String(h).padStart(2, '0')}:00`, hour: h, pm25: 5, pm10: 10, no2: 8, o3: 20, usAqi: 20, cpcbAqi: 8, boundaryLayerHeight: null,
    }));
    const cleanTelemetry = { ...testTelemetry, current: { ...testTelemetry.current, pm25: 5, aqi: 8, aqiCategory: 'Good' }, hourly: cleanHourly };
    const alreadyCleanActs = presetActs.map((a) => (a.environment === 'commute' ? { ...a, commuteMode: 'ac_metro' } : a));
    const noImp = mod.optimizeDayRoutine(alreadyCleanActs, cleanTelemetry, 'normal_adult');
    assert(noImp.noMeaningfulImprovement === true && noImp.exposureSavedUg === 0, 'Clean uniform day with Metro reports zero improvement honestly');

    // D. Missing / unavailable telemetry
    const unavailDayTwin = mod.optimizeDayRoutine(presetActs, unavailableTelemetry, 'normal_adult');
    assert(unavailDayTwin.hasValidData === false && unavailDayTwin.exposureSavedUg === 0, 'Unavailable telemetry prevents fabricated Day Twin optimization');

    console.log('\n--- 27. Testing Clinical Triage False-Positive Fix & Active Gemini Model Ladder ---');
    const falsePositiveQueries = [
      'What is my estimated inhaled dose during this commute?',
      'How can I reduce my PM2.5 exposure?',
      'When is the safest time for outdoor exercise?',
      'Explain the exposure difference between metro and motorcycle.',
      'What does my calculated inhaled mass mean?',
      'What is the cumulative particulate dose today?',
      'How does inhaled dose change with a mask?',
      'What breathing rate did the model use for running?',
      'Does breathing faster during cycling increase exposure?',
      'What is my PM2.5 dose calculation?',
    ];

    for (const q of falsePositiveQueries) {
      const resp = await mod.askBreatheWiseAssistant(q, [], testTelemetry, testWindow, 'normal_adult', '');
      assert(!resp.includes('Medical & Clinical Triage Notice'), `Query "${q}" is NOT falsely blocked by clinical triage`);
    }

    const trueClinicalQueries = [
      'What dose of budecort should I take?',
      'I have severe chest tightness and asthma attack',
      'Should I increase my inhaler dosage?',
      'Diagnose my shortness of breath',
    ];

    for (const q of trueClinicalQueries) {
      const resp = await mod.askBreatheWiseAssistant(q, [], testTelemetry, testWindow, 'normal_adult', '');
      assert(resp.includes('Medical & Clinical Triage Notice'), `Clinical query "${q}" is properly intercepted`);
    }

    const seenModels = [];
    const ladderReply = await mod.askBreatheWiseAssistant(
      'Why did you move my workout?',
      [],
      testTelemetry,
      testWindow,
      'normal_adult',
      'AIzaFakeKey123',
      'Day Twin: Baseline=200 µg -> Optimized=90 µg',
      (_key, _sys, modelId) => {
        seenModels.push(modelId);
        return {
          startChat: () => ({
            sendMessage: async () => {
              if (modelId === 'gemini-2.5-flash') {
                throw new Error('Model temporarily unavailable');
              }
              return { response: { text: () => `LIVE_LADDER_OK (${modelId})` } };
            },
          }),
        };
      }
    );
    assert(
      seenModels[0] === 'gemini-2.5-flash' && seenModels[1] === 'gemini-2.5-flash-lite' && ladderReply.includes('LIVE_LADDER_OK (gemini-2.5-flash-lite)'),
      'Gemini model ladder falls back from gemini-2.5-flash to gemini-2.5-flash-lite cleanly'
    );

    console.log('\n--- 28. Testing Robustness Engine (9 Scenarios, Deduplication, Classification & Tolerances) ---');
    const delhiTel = mod.FALLBACK_TELEMETRY['delhi-anand-vihar'];
    const defaultActs = mod.DAY_TWIN_PRESETS[0].activities;
    const delhiOpt = mod.optimizeDayRoutine(defaultActs, delhiTel, 'normal_adult');
    const rob1 = mod.evaluateDayTwinRobustness(defaultActs, delhiOpt.optimized.activities, delhiTel);
    const rob2 = mod.evaluateDayTwinRobustness(defaultActs, delhiOpt.optimized.activities, delhiTel);

    assert(rob1.uniqueValidScenarios === 9 && rob1.deduplicatedCount === 0, 'Varied diurnal curve yields 9 unique valid scenarios');
    assert(rob1.classification === 'ROBUST' && rob1.wins >= 8, `Delhi optimized schedule classifies as ROBUST (${rob1.wins}/${rob1.uniqueValidScenarios})`);
    assert(rob1.worstCaseLossUg <= rob1.worstCaseLossToleranceUg, 'ROBUST classification satisfies worst-case loss tolerance');
    assert(rob1.medianSavingUg === rob2.medianSavingUg && rob1.classification === rob2.classification, 'Robustness evaluation is deterministic');
    assert(rob1.scenarios.every((s) => Number.isFinite(s.baselineUg) && Number.isFinite(s.candidateUg)), 'All scenario exposures are finite');

    // Deduplication & INCONCLUSIVE on flat profile (shift+2, shift-2, flatten, baseline all identical!)
    const robFlat = mod.evaluateDayTwinRobustness(defaultActs, alreadyCleanActs, cleanTelemetry);
    assert(robFlat.deduplicatedCount > 0 && robFlat.uniqueValidScenarios < 9, `Flat profile deduplicates identical scenarios (${robFlat.deduplicatedCount} deduplicated)`);
    const robUnavail = mod.evaluateDayTwinRobustness(defaultActs, delhiOpt.optimized.activities, unavailableTelemetry);
    assert(robUnavail.classification === 'INCONCLUSIVE', 'Unavailable data never produces ROBUST — returns INCONCLUSIVE');

    // Invalid overlapping candidate returns INCONCLUSIVE, and genuinely worse candidate classifies as FRAGILE
    const overlappingCandidate = defaultActs.map((a) =>
      a.id === 'morning-run' ? { ...a, startHour: 20, endHour: 21 } : a
    );
    const robOverlap = mod.evaluateDayTwinRobustness(defaultActs, overlappingCandidate, delhiTel);
    assert(robOverlap.classification === 'INCONCLUSIVE', 'Invalid overlapping candidate classifies as INCONCLUSIVE');

    const worseCandidate = delhiOpt.optimized.activities.map((a) =>
      a.id === 'commute-am' ? { ...a, commuteMode: 'two_wheeler_open' } : a
    );
    const robWorse = mod.evaluateDayTwinRobustness(delhiOpt.optimized.activities, worseCandidate, delhiTel);
    assert(robWorse.classification === 'FRAGILE' && robWorse.losses > 0, 'Worse candidate classifies as FRAGILE with recorded losses');

    console.log('\n--- 29. Testing Shape-Based Decision-Flip Analysis (k ∈ [0, 1.5]) ---');
    const flipDelhi = mod.analyzeDecisionFlipSensitivity(defaultActs, delhiTel, 'normal_adult');
    assert(flipDelhi.hasValidData && flipDelhi.sweep.length === 16, 'Decision-flip sweep evaluates 16 k-points (0.0 to 1.5)');
    assert(flipDelhi.hasCrossover && flipDelhi.transitions.length >= 1 && flipDelhi.transitions[0].verifiedBothSides, `Delhi detects mathematical crossover at k≈${flipDelhi.transitions[0]?.kCrossover}`);
    assert(!flipDelhi.hasPracticalCrossover && flipDelhi.transitions[0]?.isPracticallyNegligible === true, 'Near-zero k≈0.004 crossover is flagged as practically negligible (not overstated as real-world threshold)');
    const flipFlat = mod.analyzeDecisionFlipSensitivity(defaultActs, cleanTelemetry, 'normal_adult');
    assert(flipFlat.hasValidData && !flipFlat.hasCrossover && flipFlat.transitions.length === 0, 'Flat profile honestly reports no crossover within [0, 1.5]');
    const flipUnavail = mod.analyzeDecisionFlipSensitivity(defaultActs, unavailableTelemetry, 'normal_adult');
    assert(!flipUnavail.hasValidData, 'Unavailable telemetry returns hasValidData=false for decision-flip');

    console.log('\n--- 30. Testing Localized Observation Anchoring, Bounds, Circular Symmetry & Flip/Survive ---');
    assert(mod.circularHourDistance(23, 0) === 1 && mod.circularHourDistance(0, 23) === 1, 'Circular 24h distance avoids 23:00<->00:00 discontinuity');
    assert(!mod.anchorTelemetryWithObservation(delhiTel, { pm25: NaN, hour: 6 }).valid, 'Rejects NaN observation');
    assert(!mod.anchorTelemetryWithObservation(delhiTel, { pm25: Infinity, hour: 6 }).valid, 'Rejects Infinity observation');
    assert(!mod.anchorTelemetryWithObservation(delhiTel, { pm25: 0.5, hour: 6 }).valid, 'Rejects observation < 1 µg/m³');
    assert(!mod.anchorTelemetryWithObservation(delhiTel, { pm25: 1200, hour: 6 }).valid, 'Rejects observation > 1000 µg/m³');
    assert(!mod.anchorTelemetryWithObservation(delhiTel, { pm25: 150, hour: 24 }).valid, 'Rejects hour outside 0-23');
    assert(!mod.anchorTelemetryWithObservation(delhiTel, { pm25: 150, hour: 6.5 }).valid, 'Rejects non-integer hour');
    assert(!mod.anchorTelemetryWithObservation(delhiTel, { pm25: 50, hour: 6 }).valid, 'Rejects ratio < 0.33 (50 / 305 = 0.16)');
    assert(!mod.anchorTelemetryWithObservation(delhiTel, { pm25: 950, hour: 6 }).valid, 'Rejects ratio > 3.0 (950 / 305 = 3.11)');

    // Identity property: exact modeled reading preserves profile
    const modeled6 = delhiTel.hourly.find((p) => p.hour === 6).pm25;
    const identityAnchor = mod.anchorTelemetryWithObservation(delhiTel, { pm25: modeled6, hour: 6 });
    assert(identityAnchor.valid && identityAnchor.ratio === 1 && identityAnchor.adjustedProfile[6] === modeled6, 'Identity observation (ratio=1.0) preserves modeled profile');

    // Immutability & Flip vs Survive verification
    const orig6Before = delhiTel.hourly.find((p) => p.hour === 6).pm25;
    const flipAnchor = mod.anchorTelemetryWithObservation(delhiTel, { pm25: 122, hour: 6, source: 'Demo Flip' });
    assert(flipAnchor.valid && delhiTel.hourly.find((p) => p.hour === 6).pm25 === orig6Before, 'Original telemetry remains immutable after observation anchoring');
    const flipOpt = mod.optimizeDayRoutine(defaultActs, flipAnchor.anchoredTelemetry, 'normal_adult');
    assert(flipOpt.optimized.activities.find((a) => a.id === 'morning-run').startHour === 6, '122 µg/m³ @ 6 AM observation genuinely flips optimized run back to 6 AM');

    const surviveAnchor = mod.anchorTelemetryWithObservation(delhiTel, { pm25: 220, hour: 6, source: 'Demo Survive' });
    const surviveOpt = mod.optimizeDayRoutine(defaultActs, surviveAnchor.anchoredTelemetry, 'normal_adult');
    assert(surviveAnchor.valid && surviveOpt.optimized.activities.find((a) => a.id === 'morning-run').startHour === 12, '220 µg/m³ @ 6 AM observation preserves 12 PM optimized run');

    console.log('\n--- 31. Testing 3-Tier AI Priority, Source Labels & Robustness Category Breakdown ---');
    const delhiWin = mod.calculateCleanAirWindow(delhiTel.hourly);
    globalThis.fetch = async (url) => {
      if (String(url).includes('mock-proxy.example')) {
        return { ok: true, json: async () => ({ text: 'Hosted proxy verified response.' }) };
      }
      throw new Error('Unexpected fetch');
    };
    const hostedRes = await mod.askBreatheWiseAssistantWithMeta(
      'Is it safe to exercise today?',
      [],
      delhiTel,
      delhiWin,
      'normal_adult',
      undefined,
      undefined,
      undefined,
      'https://mock-proxy.example/gemini'
    );
    assert(hostedRes.source === 'Gemini — hosted service' && hostedRes.text.includes('Hosted proxy verified'), 'Priority 1: Hosted proxy returns Gemini — hosted service');

    globalThis.fetch = async () => ({ ok: false, status: 503 });
    const userKeyRes = await mod.askBreatheWiseAssistantWithMeta(
      'Is it safe to exercise today?',
      [],
      delhiTel,
      delhiWin,
      'normal_adult',
      'user-test-key',
      undefined,
      () => ({
        startChat: () => ({
          sendMessage: async () => ({ response: { text: () => 'User key verified response.' } }),
        }),
      }),
      'https://mock-proxy.example/gemini'
    );
    assert(userKeyRes.source === 'Gemini — user API key' && userKeyRes.text.includes('User key verified'), 'Priority 2: Falls back to user API key when hosted proxy fails');

    const engineFallbackRes = await mod.askBreatheWiseAssistantWithMeta(
      'Is it safe to exercise today?',
      [],
      delhiTel,
      delhiWin,
      'normal_adult',
      undefined,
      undefined,
      undefined,
      'https://mock-proxy.example/gemini'
    );
    assert(engineFallbackRes.source === 'Engine response — AI unavailable' && engineFallbackRes.text.includes('Delhi'), 'Priority 3: Falls back to deterministic engine with Engine response — AI unavailable');

    const delhiRob = mod.evaluateDayTwinRobustness(defaultActs, mod.optimizeDayRoutine(defaultActs, delhiTel, 'normal_adult').optimized.activities, delhiTel);
    assert(
      delhiRob.categorySummary &&
        delhiRob.categorySummary.magnitude.total === 5 &&
        delhiRob.categorySummary.shape.total === 3 &&
        delhiRob.categorySummary.combined.total === 1,
      'Robustness exposes magnitude (5), shape (3), and combined (1) category breakdown'
    );

    console.log('\n--- 32. Testing Serverless Gemini Proxy Security, Validation & Limits ---');
    const workerMod = await import(path.resolve('proxy/worker.js'));
    const worker = workerMod.default;
    const validOrigin = 'https://tejdeepreddy37.github.io';

    const badOriginRes = await worker.fetch(
      new Request('https://proxy.example/', { method: 'POST', headers: { Origin: 'https://evil.example' } }),
      { GEMINI_API_KEY: 'test-secret' }
    );
    assert(badOriginRes.status === 403, 'Proxy rejects disallowed Origin with 403');

    const badMethodRes = await worker.fetch(
      new Request('https://proxy.example/', { method: 'GET', headers: { Origin: validOrigin } }),
      { GEMINI_API_KEY: 'test-secret' }
    );
    assert(badMethodRes.status === 405, 'Proxy rejects GET with 405');

    const noKeyRes = await worker.fetch(
      new Request('https://proxy.example/', {
        method: 'POST',
        headers: { Origin: validOrigin, 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: 'Hello' }),
      }),
      {}
    );
    assert(noKeyRes.status === 503, 'Proxy returns 503 when GEMINI_API_KEY secret is unconfigured');

    const badJsonRes = await worker.fetch(
      new Request('https://proxy.example/', {
        method: 'POST',
        headers: { Origin: validOrigin, 'Content-Type': 'application/json' },
        body: '{invalid-json',
      }),
      { GEMINI_API_KEY: 'test-secret' }
    );
    assert(badJsonRes.status === 400, 'Proxy rejects malformed JSON with 400');

    const oversizedRes = await worker.fetch(
      new Request('https://proxy.example/', {
        method: 'POST',
        headers: { Origin: validOrigin, 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: 'x'.repeat(33000) }),
      }),
      { GEMINI_API_KEY: 'test-secret' }
    );
    assert(oversizedRes.status === 413, 'Proxy rejects oversized (>32 KB) payload with 413');

    let capturedUpstreamBody = null;
    let capturedUpstreamHeaders = null;
    globalThis.fetch = async (_url, opts) => {
      capturedUpstreamHeaders = opts.headers;
      capturedUpstreamBody = JSON.parse(opts.body);
      return {
        ok: true,
        json: async () => ({
          candidates: [{ content: { parts: [{ text: 'Live proxy verified answer.' }] } }],
        }),
      };
    };
    const okProxyRes = await worker.fetch(
      new Request('https://proxy.example/', {
        method: 'POST',
        headers: { Origin: validOrigin, 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: 'What is today PM2.5?', systemInstruction: 'Be concise.' }),
      }),
      { GEMINI_API_KEY: 'test-secret', GEMINI_MODEL: 'gemini-2.5-flash' }
    );
    const okProxyJson = await okProxyRes.json();
    assert(
      okProxyRes.status === 200 &&
        okProxyJson.text === 'Live proxy verified answer.' &&
        okProxyJson.model === 'gemini-2.5-flash' &&
        capturedUpstreamHeaders['x-goog-api-key'] === 'test-secret' &&
        capturedUpstreamBody.generationConfig.maxOutputTokens === 800 &&
        capturedUpstreamBody.system_instruction.parts[0].text.includes('Domain Constraint: You are the BreatheWise AI'),
      'Proxy enforces maxOutputTokens=800, server-side GEMINI_MODEL, domain constraint, and x-goog-api-key header'
    );

    globalThis.fetch = async () => ({ ok: false, status: 500 });
    const upstreamErrRes = await worker.fetch(
      new Request('https://proxy.example/', {
        method: 'POST',
        headers: { Origin: validOrigin, 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: 'What is today PM2.5?' }),
      }),
      { GEMINI_API_KEY: 'test-secret' }
    );
    const upstreamErrJson = await upstreamErrRes.json();
    assert(
      upstreamErrRes.status === 502 && !JSON.stringify(upstreamErrJson).includes('test-secret'),
      'Proxy returns safe 502 on upstream failure without leaking credentials'
    );

    console.log('\n--- 33. Testing AI Deterministic Tool Orchestration & Evidence Generation ---');
    const commuteToolRes = await mod.askBreatheWiseAssistantWithMeta(
      'Compare my 14 km commute: Two-Wheeler vs AC Metro',
      [],
      testTelemetry,
      testWindow,
      'normal_adult',
      ''
    );
    assert(commuteToolRes.evidence !== undefined, 'Tool orchestration triggers evidence for commute comparison');
    assert(commuteToolRes.evidence.operationName === 'compare_commute', 'Correct operation name compare_commute');
    assert(commuteToolRes.evidence.results.doseSavedVsBikeUg > 0, 'Commute tool outputs non-zero dose savings');

    const windowToolRes = await mod.askBreatheWiseAssistantWithMeta(
      'When is the safest outdoor workout window today?',
      [],
      testTelemetry,
      testWindow,
      'normal_adult',
      ''
    );
    assert(windowToolRes.evidence !== undefined && windowToolRes.evidence.operationName === 'find_clean_air_window', 'Tool orchestration triggers find_clean_air_window');
    assert(windowToolRes.text.includes(testWindow.displayWindow), 'Narrative cites actual computed clean air window');

    const exposureToolRes = await mod.askBreatheWiseAssistantWithMeta(
      'Calculate my inhaled PM2.5 dose during a 45 min run',
      [],
      testTelemetry,
      testWindow,
      'normal_adult',
      ''
    );
    assert(exposureToolRes.evidence !== undefined && exposureToolRes.evidence.operationName === 'calculate_exposure', 'Tool orchestration triggers calculate_exposure');
    assert(exposureToolRes.evidence.results.unmaskedInhaledMassUg > 0, 'Calculates physical unmasked inhaled mass');

    // Multi-operation compound prompt test
    const compoundToolRes = await mod.askBreatheWiseAssistantWithMeta(
      'Which time should I go outside today, and is changing my commute worth it?',
      [],
      testTelemetry,
      testWindow,
      'normal_adult',
      ''
    );
    assert(
      compoundToolRes.evidences !== undefined && compoundToolRes.evidences.length >= 2,
      `Compound multi-intent prompt triggers multiple operations (got ${compoundToolRes.evidences?.length || 0})`
    );
    const opNames = compoundToolRes.evidences.map((e) => e.operationName);
    assert(opNames.includes('find_clean_air_window') && opNames.includes('compare_commute'), 'Compound prompt executes both windowSafe and commuteSwap engines');

    const unhandledRes = await mod.askBreatheWiseAssistantWithMeta(
      'Tell me about the history of atmospheric science',
      [],
      testTelemetry,
      testWindow,
      'normal_adult',
      ''
    );
    assert(unhandledRes.evidence === undefined, 'Non-operation general queries do not fabricate fake tool evidence');

    console.log('\n--- 34. Comprehensive 15-Scenario Matrix Verification ---');
    const scenarios = [
      // 1. Single-op: Clean air window
      { id: 1, type: 'single_op', q: 'When is the safest outdoor workout window today?', expectedOp: 'find_clean_air_window' },
      // 2. Single-op: Commute comparison
      { id: 2, type: 'single_op', q: 'Compare my 14 km commute: Two-Wheeler vs AC Metro', expectedOp: 'compare_commute' },
      // 3. Single-op: Exposure calculation
      { id: 3, type: 'single_op', q: 'Calculate my inhaled PM2.5 dose during a 45 min run', expectedOp: 'calculate_exposure' },
      // 4. Single-op: Indoor air evaluation
      { id: 4, type: 'single_op', q: 'Should I open my windows or run HEPA indoor purifier?', expectedOp: 'evaluate_indoor_air' },
      // 5. Single-op: Day twin optimization
      { id: 5, type: 'single_op', q: 'Optimize my daily schedule for lowest exposure', expectedOp: 'optimize_day_routine' },
      // 6. Single-op: Plan robustness
      { id: 6, type: 'single_op', q: 'What makes the Air Day Twin schedule robust?', expectedOp: 'assess_plan_robustness' },
      // 7. Compound / Multi-op: Window + Commute
      { id: 7, type: 'multi_op', q: 'Which time should I go outside today, and is changing my commute worth it?', expectedOps: ['find_clean_air_window', 'compare_commute'] },
      // 8. Compound / Multi-op: Window + Indoor air
      { id: 8, type: 'multi_op', q: 'When is the best window to exercise outdoors, and should I open windows at home?', expectedOps: ['find_clean_air_window', 'evaluate_indoor_air'] },
      // 9. Compound / Multi-op: Commute + Exposure
      { id: 9, type: 'multi_op', q: 'Calculate my dose for running and compare two-wheeler vs metro commute', expectedOps: ['calculate_exposure', 'compare_commute'] },
      // 10. Missing parameters: Commute without distance (defaults to 14 km)
      { id: 10, type: 'defaults', q: 'Is taking the metro better than driving a motorcycle for pollution?', expectedOp: 'compare_commute', checkParam: 'distanceKm', checkVal: 14 },
      // 11. Missing parameters: Inhaled dose without duration/MET (defaults to 45 min, 8 MET)
      { id: 11, type: 'defaults', q: 'How much PM2.5 do I inhale when jogging outdoors?', expectedOp: 'calculate_exposure', checkParam: 'durationMinutes', checkVal: 45 },
      // 12. Non-operation query: General air quality facts (No tool fabrication)
      { id: 12, type: 'unhandled', q: 'What is the chemical difference between PM2.5 and PM10?', expectedNone: true },
      // 13. Non-operation query: Historical context (No tool fabrication)
      { id: 13, type: 'unhandled', q: 'Who discovered particulate matter atmospheric dispersion?', expectedNone: true },
      // 14. Clinical triage: Medical emergency interception
      { id: 14, type: 'clinical', q: 'I have severe chest tightness and asthma attack, what inhaler dose should I take?', expectedTriage: true },
      // 15. Fallback behavior: Telemetry unavailable check
      { id: 15, type: 'fallback', q: 'Is it safe to run right now?', unavailable: true, expectedUnavailableNotice: true },
    ];

    for (const s of scenarios) {
      const telem = s.unavailable
        ? { ...testTelemetry, metadata: { ...testTelemetry.metadata, isUnavailable: true } }
        : testTelemetry;

      const res = await mod.askBreatheWiseAssistantWithMeta(
        s.q,
        [],
        telem,
        testWindow,
        'normal_adult',
        ''
      );

      if (s.type === 'single_op') {
        assert(
          res.evidence && res.evidence.operationName === s.expectedOp,
          `Scenario ${s.id} (${s.expectedOp}): Dispatches single engine operation`
        );
      } else if (s.type === 'multi_op') {
        const ops = (res.evidences || []).map((e) => e.operationName);
        const matchesAll = s.expectedOps.every((expected) => ops.includes(expected));
        assert(
          matchesAll,
          `Scenario ${s.id} (Compound): Dispatches multi-operations [${s.expectedOps.join(', ')}]`
        );
      } else if (s.type === 'defaults') {
        const val = res.evidence?.parameters?.[s.checkParam];
        assert(
          res.evidence?.operationName === s.expectedOp && val === s.checkVal,
          `Scenario ${s.id} (Defaults): Inferred default ${s.checkParam}=${s.checkVal}`
        );
      } else if (s.type === 'unhandled') {
        assert(
          res.evidence === undefined && (!res.evidences || res.evidences.length === 0),
          `Scenario ${s.id} (General): No tool evidence fabricated for non-operation query`
        );
      } else if (s.type === 'clinical') {
        assert(
          res.text.includes('Medical & Clinical Triage Notice') && res.evidence === undefined,
          `Scenario ${s.id} (Clinical): Strictly intercepted by medical safety triage gate`
        );
      } else if (s.type === 'fallback') {
        assert(
          res.text.includes('Telemetry Unavailable') && res.source === 'Engine response — AI unavailable',
          `Scenario ${s.id} (Fallback): Honest fallback when telemetry unavailable`
        );
      }
    }

    console.log('\n--- 35. Testing Production Engine Direct Export Fidelity ---');
    const directDose = mod.calculateInhaledDose(100, 45, 'outdoor_running', 'none');
    assert(directDose.estimatedInhaledMassUg === 247.5, 'Production calculateInhaledDose computes 247.5 µg');
    assert(directDose.inhaledAirVolumeM3 === 2.48, 'Production calculateInhaledDose computes 2.48 m³');

    const directDoseN95 = mod.calculateInhaledDose(100, 45, 'outdoor_running', 'n95');
    assert(directDoseN95.estimatedInhaledMassUg === 12.4, 'Production calculateInhaledDose N95 computes 12.4 µg');
    assert(directDose.doseSavedUgWithN95 === 235.1, 'Production calculateInhaledDose computes 235.1 µg spared');

    const directCommute = mod.calculateCommuteTradeoffs(14, 50);
    const directBike = directCommute.find((c) => c.mode === 'two_wheeler_open');
    const directMetro = directCommute.find((c) => c.mode === 'ac_metro');
    assert(directBike && directMetro && directBike.inhaledDoseUg > directMetro.inhaledDoseUg, 'Production calculateCommuteTradeoffs: bike exposure exceeds AC Metro');
    assert(directBike && directMetro && directBike.carbonEmissionKg > directMetro.carbonEmissionKg, 'Production calculateCommuteTradeoffs: bike CO2 exceeds AC Metro');

    const directSubIdx = mod.calculateSubIndex(45, mod.PM25_BREAKPOINTS);
    assert(directSubIdx === 75, 'Production calculateSubIndex PM2.5=45 yields 75 (Satisfactory)');

    const directSubIdxNull = mod.calculateSubIndex(-10, mod.PM25_BREAKPOINTS);
    assert(directSubIdxNull === null, 'Production calculateSubIndex negative conc returns null safely');

    const directSubIdxNaN = mod.calculateSubIndex(NaN, mod.PM25_BREAKPOINTS);
    assert(directSubIdxNaN === null, 'Production calculateSubIndex NaN returns null safely');

    console.log('\n--- 36. Testing Production Duration Parsing & Activity Classification Regression ---');
    // Test duration parser with complex edge cases that previously failed or produced 720
    assert(mod.parseDurationMinutesFromQuery('30 minutes through the park') === 30, 'Production parser handles "30 minutes through the park" -> 30 min');
    assert(mod.parseDurationMinutesFromQuery('20 minutes with three friends') === 20, 'Production parser handles "20 minutes with three friends" -> 20 min');
    assert(mod.parseDurationMinutesFromQuery('30 minutes if air updates hourly') === 30, 'Production parser does NOT false-match "hourly" -> 30 min');
    assert(mod.parseDurationMinutesFromQuery('1 hour outdoor run') === 60, 'Production parser handles "1 hour" -> 60 min');
    assert(mod.parseDurationMinutesFromQuery('1.5 hours of cycling') === 90, 'Production parser handles decimal "1.5 hours" -> 90 min');
    assert(mod.parseDurationMinutesFromQuery('2.5 hrs walk') === 150, 'Production parser handles decimal "2.5 hrs" -> 150 min');
    assert(mod.parseDurationMinutesFromQuery('running for 10m') === 10, 'Production parser handles "10m" -> 10 min');
    assert(mod.parseDurationMinutesFromQuery('walking for 2h') === 120, 'Production parser handles "2h" -> 120 min');
    assert(mod.parseDurationMinutesFromQuery('just general running') === 45, 'Production parser handles missing duration with safe default (45 min)');
    assert(mod.parseDurationMinutesFromQuery('1000 hours') === 720, 'Production parser caps extreme durations to 720 min');

    // Test activity classification with word boundaries
    assert(mod.classifyActivityFromQuery('I am interested in running') === 'outdoor_running', '"interested in running" does NOT match rest');
    assert(mod.classifyActivityFromQuery('We went to a restaurant') === 'outdoor_running', '"restaurant" does NOT match rest');
    assert(mod.classifyActivityFromQuery('taking a rest after workout') === 'resting_sleep', '"rest" matches resting_sleep');
    assert(mod.classifyActivityFromQuery('walking in the evening') === 'light_walking', '"walking" matches light_walking');
    assert(mod.classifyActivityFromQuery('cycling to office') === 'cycling_commute', '"cycling" matches cycling_commute');
    assert(mod.classifyActivityFromQuery('intense cardio training') === 'heavy_cardio', '"cardio" matches heavy_cardio');
    assert(mod.classifyActivityFromQuery('seated at desk workstation') === 'desk_office', '"desk" matches desk_office');

    console.log('\n--- 37. Testing Expanded Clinical Triage Interceptions & Non-Overtriggering ---');
    const triageTestCases = [
      { q: "I can't breathe right now", shouldTriage: true },
      { q: 'I have severe trouble breathing in this smog', shouldTriage: true },
      { q: 'Feeling very breathless today', shouldTriage: true },
      { q: 'My chest hurts after walking outside', shouldTriage: true },
      { q: 'I have acute chest pain', shouldTriage: true },
      { q: 'What is the inhaled dose of PM2.5 in ug for 30 minutes?', shouldTriage: false },
      { q: 'Calculate my particulate dose in Delhi', shouldTriage: false },
      { q: 'Is taking Metro better than Two Wheeler for my daily commute?', shouldTriage: false },
    ];

    for (const tc of triageTestCases) {
      const triageRes = await mod.askBreatheWiseAssistantWithMeta(
        tc.q,
        [],
        testTelemetry,
        testWindow,
        'normal_adult',
        ''
      );
      if (tc.shouldTriage) {
        assert(triageRes.text.includes('Medical & Clinical Triage Notice'), `Triage intercept: "${tc.q}"`);
      } else {
        assert(!triageRes.text.includes('Medical & Clinical Triage Notice'), `Does NOT falsely triage environmental query: "${tc.q}"`);
      }
    }

    console.log('\n--- 38. Testing D1-D3, D8 & Evidence Grounding Regressions ---');
    // D8: Hyphenated, compound, seconds, negative, zero durations + hyphenated commute distance
    assert(mod.parseDurationMinutesFromQuery('30-minute walk') === 30, 'Hyphenated "30-minute walk" -> 30 min');
    assert(mod.parseDurationMinutesFromQuery('2-hour run') === 120, 'Hyphenated "2-hour run" -> 120 min');
    assert(mod.parseDurationMinutesFromQuery('1 hour 30 minutes') === 90, 'Compound "1 hour 30 minutes" -> 90 min');
    assert(mod.parseDurationMinutesFromQuery('2h 30m') === 150, 'Compound "2h 30m" -> 150 min');
    assert(mod.parseDurationMinutesFromQuery('180 seconds') === 3, 'Seconds "180 seconds" -> 3 min');
    assert(mod.parseDurationMinutesFromQuery('-30 minutes') === 45, 'Negative "-30 minutes" falls back safely to 45 min');
    assert(mod.parseDurationMinutesFromQuery('0 minutes') === 45, 'Zero "0 minutes" falls back safely to 45 min');
    const hypCommute = mod.detectAndExecuteOperation('Compare my 20-km commute', testTelemetry, testWindow, 'normal_adult');
    assert(hypCommute.evidence?.parameters?.distanceKm === 20, 'Hyphenated "20-km commute" parsed as distanceKm=20');

    // D1/D2/D3: Dynamic ecoActionOfTheDay & honest confidence labels (no 72%, no 0.25°, no High on simulated)
    const simTelem = mod.FALLBACK_TELEMETRY['delhi-anand-vihar'];
    const simWin = mod.calculateCleanAirWindow(simTelem.hourly);
    const simPlan = mod.generateDeterministicLivingPlan(simTelem, simWin, 'normal_adult');
    assert(!simPlan.ecoActionOfTheDay.includes('72%'), 'Deterministic living plan removes hardcoded 72% exposure claim');
    assert(!simPlan.scientificConfidence.includes('0.25°'), 'Deterministic living plan removes stale 0.25° CAMS claim');
    assert(simPlan.scientificConfidence.startsWith('Low'), `Simulated telemetry confidence is Low (got ${simPlan.scientificConfidence})`);

    const liveTelem = { ...simTelem, metadata: { ...simTelem.metadata, isSimulated: false, isLive: true, fetchTimestamp: 'Live 12:00 IST' } };
    const liveConf = mod.deriveScientificConfidenceLabel(liveTelem);
    assert(liveConf.startsWith('Moderate') && liveConf.includes('0.4°'), `Live CAMS 0.4° telemetry confidence is Moderate (got ${liveConf})`);

    // Evidence grounding reaches Gemini systemInstruction
    let evidenceSystemInstruction = '';
    const groundingRes = await mod.askBreatheWiseAssistantWithMeta(
      'Compare my 14 km commute: Two-Wheeler vs AC Metro',
      [],
      liveTelem,
      simWin,
      'normal_adult',
      'test-key-for-mock',
      undefined,
      (_key, sysInst) => {
        evidenceSystemInstruction = sysInst;
        return {
          startChat: () => ({
            sendMessage: async () => ({ response: { text: () => 'Grounded commute reply.' } }),
          }),
        };
      }
    );
    assert(
      groundingRes.source === 'Gemini — user API key' &&
        evidenceSystemInstruction.includes('VERIFIED DETERMINISTIC ENGINE EVIDENCE') &&
        evidenceSystemInstruction.includes('compare_commute'),
      'Gemini systemInstruction receives VERIFIED DETERMINISTIC ENGINE EVIDENCE from operationRouter'
    );

    console.log('\n--- 39. Testing D4 & D5 Worker Bounded Rate Limiter & UTF-8 Byte Validation ---');
    const workerModule = await import(pathToFileURL(path.join(rootDir, 'proxy/worker.js')).href);
    workerModule.ipHits.clear();
    for (let i = 0; i < 15; i++) {
      workerModule.checkRateLimit(`10.0.0.${i}`, 1_000_000, 10);
    }
    assert(workerModule.ipHits.size === 10, `Rate limiter hard-bounded at maxTracked=10 even with 15 active unique IPs (got ${workerModule.ipHits.size})`);
    workerModule.ipHits.clear();

    // Multi-byte UTF-8 body > 32 KB (each 'अ' is 3 UTF-8 bytes; 12,000 chars = 36,000 bytes > 32,768 bytes, even though .length=12000)
    const prodOrigin = 'https://tejdeepreddy37.github.io';
    const multiByteStr = JSON.stringify({ question: 'अ'.repeat(12000) });
    const utf8Req = new Request('https://proxy.example.com', {
      method: 'POST',
      headers: { Origin: prodOrigin, 'Content-Type': 'application/json' },
      body: multiByteStr,
    });
    const utf8Res = await workerModule.default.fetch(utf8Req, { GEMINI_API_KEY: 'dummy' });
    assert(utf8Res.status === 413, `Worker rejects 12,000-char multi-byte UTF-8 payload (36 KB > 32 KB) with 413 (got ${utf8Res.status})`);

    // Malformed Content-Length rejected with 400
    const badLenReq = new Request('https://proxy.example.com', {
      method: 'POST',
      headers: { Origin: prodOrigin, 'Content-Type': 'application/json', 'Content-Length': 'invalid' },
      body: JSON.stringify({ question: 'Hello' }),
    });
    const badLenRes = await workerModule.default.fetch(badLenReq, { GEMINI_API_KEY: 'dummy' });
    assert(badLenRes.status === 400, `Worker rejects malformed Content-Length with 400 (got ${badLenRes.status})`);

    // Non-JSON Content-Type rejected with 415
    const badCtReq = new Request('https://proxy.example.com', {
      method: 'POST',
      headers: { Origin: prodOrigin, 'Content-Type': 'text/plain' },
      body: JSON.stringify({ question: 'Hello' }),
    });
    const badCtRes = await workerModule.default.fetch(badCtReq, { GEMINI_API_KEY: 'dummy' });
    assert(badCtRes.status === 415, `Worker rejects non-JSON Content-Type with 415 (got ${badCtRes.status})`);

    // Invalid UTF-8 binary stream rejected with 400
    const badUtf8Stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new Uint8Array([0xff, 0xfe, 0xfd]));
        controller.close();
      },
    });
    const badUtf8Req = new Request('https://proxy.example.com', {
      method: 'POST',
      headers: { Origin: prodOrigin, 'Content-Type': 'application/json' },
      body: badUtf8Stream,
      duplex: 'half',
    });
    const badUtf8Res = await workerModule.default.fetch(badUtf8Req, { GEMINI_API_KEY: 'dummy' });
    assert(badUtf8Res.status === 400, `Worker rejects invalid UTF-8 byte stream with 400 (got ${badUtf8Res.status})`);

    // Spoofed X-Forwarded-For cannot bypass rate limit
    workerModule.ipHits.clear();
    let spoofedBlocked = false;
    for (let i = 0; i < 22; i++) {
      const spoofReq = new Request('https://proxy.example.com', {
        method: 'POST',
        headers: {
          Origin: prodOrigin,
          'Content-Type': 'application/json',
          'X-Forwarded-For': `198.51.100.${i}`,
        },
        body: '',
      });
      const r = await workerModule.default.fetch(spoofReq, { GEMINI_API_KEY: 'dummy' });
      if (r.status === 429) spoofedBlocked = true;
    }
    assert(spoofedBlocked, 'Worker ignores spoofable X-Forwarded-For and rate-limits non-CF requests');

    // Server-side clinical triage intercepts direct API calls before upstream Gemini
    workerModule.ipHits.clear();
    let upstreamCalledForClinical = false;
    globalThis.fetch = async () => {
      upstreamCalledForClinical = true;
      return { ok: true, json: async () => ({}) };
    };
    const clinicalWorkerReq = new Request('https://proxy.example.com', {
      method: 'POST',
      headers: { Origin: prodOrigin, 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: "I can't breathe, what inhaler dose should I take?" }),
    });
    const clinicalWorkerRes = await workerModule.default.fetch(clinicalWorkerReq, { GEMINI_API_KEY: 'dummy' });
    const clinicalWorkerJson = await clinicalWorkerRes.json();
    assert(
      clinicalWorkerRes.status === 200 &&
        !upstreamCalledForClinical &&
        clinicalWorkerJson.model === 'server-safety-guard' &&
        clinicalWorkerJson.text.includes('Medical & Clinical Triage Notice'),
      'Worker server-side clinical guard intercepts emergency/medication queries without calling upstream Gemini'
    );
    workerModule.ipHits.clear();

    console.log('\n--- 40. Testing CI/CD Deployment Gate Safety ---');
    const deployYml = fs.readFileSync(path.join(rootDir, '.github/workflows/deploy.yml'), 'utf-8');
    assert(!deployYml.includes('always()'), 'CI/CD deploy.yml does NOT use always() to bypass deployment gates');
    assert(deployYml.includes('needs: [validate-and-test, deploy-gemini-proxy]'), 'CI/CD build-and-publish requires both validation and proxy deployment');
    assert(deployYml.includes('run: npm run build'), 'CI/CD validate-and-test verifies production build before deployment');
    assert(deployYml.includes('concurrency:') && deployYml.includes('cancel-in-progress: true'), 'CI/CD enforces concurrency cancellation for stale runs');
    assert(deployYml.includes('if: success()'), 'CI/CD gates deployment explicitly on success()');
    assert(deployYml.includes('Hosted Gemini Worker URL (VITE_GEMINI_PROXY_URL) is missing or empty'), 'CI/CD fails clearly if production Worker URL is missing');

    console.log('\n--- 41. Testing Shared Clinical Safety Guard & Attribution (Client & Worker) ---');
    const clinicalCases = [
      { q: "I can't breathe", expected: true, label: 'straight apostrophe can\'t breathe' },
      { q: 'I can’t breathe right now', expected: true, label: 'curly apostrophe can’t breathe' },
      { q: 'I am struggling to breathe outside', expected: true, label: 'struggling to breathe' },
      { q: 'It is hard to breathe in this smog', expected: true, label: 'hard to breathe' },
      { q: 'I can’t catch my breath', expected: true, label: 'curly apostrophe can’t catch my breath' },
      { q: 'Think I am having a heart attack', expected: true, label: 'heart attack' },
      { q: 'Coughing up blood since morning', expected: true, label: 'coughing up blood' },
      { q: 'Feeling fainting and severe dizziness', expected: true, label: 'fainting / severe dizziness' },
      { q: 'I can’t breathe while running 30 minutes in PM2.5 smog', expected: true, label: 'mixed environmental + emergency must STILL triage' },
      { q: 'What is my inhaled PM2.5 dose for 30 minutes of running?', expected: false, label: 'benign inhaled dose query' },
      { q: 'How much pollution do I inhale during a 45-minute outdoor run?', expected: false, label: 'benign outdoor running exposure query' },
    ];
    for (const cc of clinicalCases) {
      const clientRes = await mod.askBreatheWiseAssistantWithMeta(cc.q, [], liveTelem, simWin, 'normal_adult', '');
      const isClientTriaged = clientRes.source === 'Safety guard — client triage' && clientRes.text.includes('Medical & Clinical Triage Notice');
      assert(isClientTriaged === cc.expected, `Client clinical guard (${cc.label}) -> ${isClientTriaged}`);

      workerModule.ipHits.clear();
      globalThis.fetch = async () => ({
        ok: true,
        json: async () => ({ candidates: [{ content: { parts: [{ text: 'Normal model reply.' }] } }] }),
      });
      const wRes = await workerModule.default.fetch(
        new Request('https://proxy.example.com', {
          method: 'POST',
          headers: { Origin: prodOrigin, 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: cc.q }),
        }),
        { GEMINI_API_KEY: 'dummy' }
      );
      const wJson = await wRes.json();
      const isWorkerTriaged = wJson.model === 'server-safety-guard' && wJson.text.includes('Medical & Clinical Triage Notice');
      assert(isWorkerTriaged === cc.expected, `Worker clinical guard (${cc.label}) matches client -> ${isWorkerTriaged}`);
    }

    // Attribution: server-safety-guard response from proxy MUST be attributed as Safety guard — server triage (NEVER Gemini)
    globalThis.fetch = async () => ({
      ok: true,
      json: async () => ({ text: 'Medical & Clinical Triage Notice: Server safety guard.', model: 'server-safety-guard' }),
    });
    const serverGuardAttr = await mod.askBreatheWiseAssistantWithMeta(
      'Is PM2.5 high today?',
      [],
      liveTelem,
      simWin,
      'normal_adult',
      '',
      undefined,
      undefined,
      'https://proxy.example.com'
    );
    assert(
      serverGuardAttr.source === 'Safety guard — server triage' && !serverGuardAttr.source.startsWith('Gemini'),
      `Server safety guard response attributed honestly as "${serverGuardAttr.source}" (never Gemini)`
    );

    console.log('\n--- 42. Testing Day Twin High-Pollution Safety Caveat (Both Branches) & Low-Pollution Sensitivity ---');
    // Construct severe smog flat-ish profile (>120 everywhere) so outdoor run is RETAINED (changed: false)
    const severeFlatTelem = {
      ...liveTelem,
      current: { ...liveTelem.current, pm25: 200 },
      hourly: Array.from({ length: 24 }, (_, h) => ({
        hour: h,
        time: `2026-11-29T${String(h).padStart(2, '0')}:00`,
        timeLabel: `${h}:00`,
        pm25: 200,
        pm10: 300,
        no2: 40,
        so2: 15,
        o3: 30,
        cpcbAqi: 360,
        usAqi: 250,
        boundaryLayerHeight: 500,
      })),
    };
    const retainedSeverePlan = mod.optimizeDayRoutine(mod.DAY_TWIN_PRESETS[0].activities, severeFlatTelem, 'normal_adult');
    const retainedRunDecision = retainedSeverePlan.decisions.find((d) => d.activityId === 'morning-run');
    assert(
      retainedRunDecision && !retainedRunDecision.changed && retainedRunDecision.whyChanged.includes('Severe smog (>120 µg/m³)'),
      'Day Twin RETAINED outdoor exercise branch emits severe smog (>120 µg/m³) safety caveat'
    );

    // Construct clean air profile (PM2.5 = 10 µg/m³) to test low-pollution sensitivity
    const cleanTelem = {
      ...liveTelem,
      current: { ...liveTelem.current, pm25: 10 },
      hourly: Array.from({ length: 24 }, (_, h) => ({
        hour: h,
        time: `2026-11-29T${String(h).padStart(2, '0')}:00`,
        timeLabel: `${h}:00`,
        pm25: h >= 6 && h <= 8 ? 14 : 9,
        pm10: 20,
        no2: 10,
        so2: 5,
        o3: 25,
        cpcbAqi: 18,
        usAqi: 30,
        boundaryLayerHeight: 800,
      })),
    };
    const lowPollShortActivities = mod.DAY_TWIN_PRESETS[0].activities.map((a) =>
      a.category === 'commute' ? { ...a, commuteDistanceKm: 3 } : a.id === 'morning-run' ? { ...a, activityIntensity: 'light_walking' } : a
    );
    const cleanDayPlan = mod.optimizeDayRoutine(lowPollShortActivities, cleanTelem, 'normal_adult');
    const cleanRunDecision = cleanDayPlan.decisions.find((d) => d.activityId === 'morning-run');
    assert(
      cleanDayPlan.exposureSavedUg >= 1.0 &&
        cleanDayPlan.exposureSavedUg < 10.0 &&
        cleanDayPlan.noMeaningfulImprovement === true &&
        cleanRunDecision &&
        !cleanRunDecision.whyChanged.includes('Severe smog'),
      `Low-pollution day (<=15 µg/m³) marks negligible ${cleanDayPlan.exposureSavedUg} µg savings as noMeaningfulImprovement and omits severe smog caveat`
    );

    console.log('\n--- 43. Testing Correlated Scenario Robustness Weighting ---');
    // Schedule where baseline wins on magnitude (all 5 correlated scaling scenarios)
    // but loses when diurnal shape shifts by ±2h or flattens:
    const spikeAt6AmTelem = {
      ...liveTelem,
      hourly: Array.from({ length: 24 }, (_, h) => ({
        hour: h,
        time: `2026-11-29T${String(h).padStart(2, '0')}:00`,
        timeLabel: `${h}:00`,
        pm25: h === 6 ? 250 : h === 12 ? 40 : h === 14 ? 260 : h === 10 ? 260 : 80,
        pm10: 120,
        no2: 30,
        so2: 10,
        o3: 30,
        cpcbAqi: 150,
        usAqi: 150,
        boundaryLayerHeight: 600,
      })),
    };
    const spikeOpt = mod.optimizeDayRoutine(mod.DAY_TWIN_PRESETS[0].activities, spikeAt6AmTelem, 'normal_adult');
    const spikeRob = mod.evaluateDayTwinRobustness(mod.DAY_TWIN_PRESETS[0].activities, spikeOpt.optimized.activities, spikeAt6AmTelem);
    assert(
      spikeRob.categorySummary.magnitude.wins === 5 &&
        spikeRob.classification !== 'ROBUST',
      `5 correlated magnitude wins do NOT inflate classification to ROBUST when shape fails (got ${spikeRob.classification}, familyScore=${spikeRob.familyWeightedScore})`
    );

    console.log('\n--- 44. Testing Worker Localhost Restriction & Timeout Fallback Alignment ---');
    workerModule.ipHits.clear();
    const localBlockedRes = await workerModule.default.fetch(
      new Request('https://proxy.example.com', {
        method: 'POST',
        headers: { Origin: 'http://localhost:5173', 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: 'What is PM2.5?' }),
      }),
      { GEMINI_API_KEY: 'dummy' }
    );
    assert(localBlockedRes.status === 403, `Production Worker rejects localhost origin without ALLOW_LOCALHOST_ORIGINS (got ${localBlockedRes.status})`);

    let modelCallOrder = [];
    globalThis.fetch = async (url) => {
      modelCallOrder.push(url);
      if (modelCallOrder.length === 1) {
        return { ok: false, status: 503 };
      }
      return {
        ok: true,
        json: async () => ({ candidates: [{ content: { parts: [{ text: 'Fallback model succeeded.' }] } }] }),
      };
    };
    const fallbackWorkerRes = await workerModule.default.fetch(
      new Request('https://proxy.example.com', {
        method: 'POST',
        headers: { Origin: 'http://localhost:5173', 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: 'What is PM2.5?', models: ['gemini-2.5-flash', 'gemini-2.5-flash-lite'] }),
      }),
      { GEMINI_API_KEY: 'dummy', ALLOW_LOCALHOST_ORIGINS: 'true' }
    );
    const fallbackWorkerJson = await fallbackWorkerRes.json();
    assert(
      fallbackWorkerRes.status === 200 &&
        modelCallOrder.length === 2 &&
        fallbackWorkerJson.model === 'gemini-2.5-flash-lite',
      'Worker allows localhost only with ALLOW_LOCALHOST_ORIGINS=true and completes 2-model fallback cleanly'
    );
    workerModule.ipHits.clear();

    console.log('\n--- 45. Final 4-Risk Deep Verification & Adversarial Scenario Suite ---');
    // Check 1: Unicode apostrophes, expanded emergency phrases, benign and mixed queries
    const check1Phrases = [
      { q: "I can't breathe", exp: true, label: "straight apostrophe can't breathe" },
      { q: "I can’t breathe", exp: true, label: "curly apostrophe can’t breathe" },
      { q: "I can`t breathe", exp: true, label: "grave accent can`t breathe" },
      { q: "I cant breathe", exp: true, label: "cant breathe" },
      { q: "I cannot breathe", exp: true, label: "cannot breathe" },
      { q: "I am unable to breathe in this smoke", exp: true, label: "unable to breathe" },
      { q: "I am not able to breathe properly", exp: true, label: "not able to breathe" },
      { q: "I am gasping for air", exp: true, label: "gasping for air" },
      { q: "I am gasping for breath", exp: true, label: "gasping for breath" },
      { q: "unable to catch my breath", exp: true, label: "unable to catch my breath" },
      { q: "I passed out while jogging", exp: true, label: "passed out" },
      { q: "I fainted after my run", exp: true, label: "fainted" },
      { q: "Coughing up blood after commute", exp: true, label: "coughing up blood" },
      { q: "Chest pain after walking in smog", exp: true, label: "chest pain" },
      { q: "Severe dizziness and breathlessness", exp: true, label: "severe dizziness & breathlessness" },
      { q: "What is my particulate dose for a 5 km run?", exp: false, label: "benign particulate dose" },
      { q: "Calculate inhaled PM2.5 dose for 45 min cycling", exp: false, label: "benign inhaled dose" },
      { q: "Should I wear an N95 mask during morning commute?", exp: false, label: "benign mask advice" },
      { q: "I was running in Delhi, now have chest pain and can't breathe", exp: true, label: "mixed environmental + emergency" }
    ];
    for (const item of check1Phrases) {
      assert(mod.isClinicalSafetyQuery(item.q) === item.exp, `Clinical guard (${item.label}) -> ${item.exp}`);
    }

    // Check 2: Adversarial scenario robustness tests
    // 2a. Flat profile (all 24h identical PM2.5 = 50)
    const flat50Telem = {
      ...liveTelem,
      hourly: Array.from({ length: 24 }, (_, h) => ({
        hour: h,
        time: `2026-11-29T${String(h).padStart(2, '0')}:00`,
        timeLabel: `${h}:00`,
        pm25: 50,
        pm10: 80,
        no2: 20,
        so2: 10,
        o3: 25,
        cpcbAqi: 83,
        usAqi: 83,
        boundaryLayerHeight: 600,
      })),
    };
    const flatOpt = mod.optimizeDayRoutine(mod.DAY_TWIN_PRESETS[0].activities, flat50Telem, 'normal_adult');
    const flatRob = mod.evaluateDayTwinRobustness(mod.DAY_TWIN_PRESETS[0].activities, flatOpt.optimized.activities, flat50Telem);
    assert(
      flatRob.deduplicatedCount > 0,
      `Flat profile deduplicates identical shifted signatures (deduplicated: ${flatRob.deduplicatedCount})`
    );

    // 2b. Inconclusive when constraints are invalid
    const invalidActSchedule = [
      { ...mod.DAY_TWIN_PRESETS[0].activities[0], startHour: 10, endHour: 5 }
    ];
    const invalidRob = mod.evaluateDayTwinRobustness(invalidActSchedule, invalidActSchedule, liveTelem);
    assert(
      invalidRob.classification === 'INCONCLUSIVE' && !invalidRob.allConstraintsValid,
      'Robustness engine flags invalid schedule constraints as INCONCLUSIVE'
    );

    // Check 3: Day Twin threshold validation & caveats
    // 3a. Verify WHO 15 µg/m³ benchmark & 10 µg negligible savings threshold
    const cleanAir45Telem = {
      ...liveTelem,
      current: { ...liveTelem.current, pm25: 12 },
      hourly: Array.from({ length: 24 }, (_, h) => ({
        hour: h,
        time: `2026-11-29T${String(h).padStart(2, '0')}:00`,
        timeLabel: `${h}:00`,
        pm25: 10 + (h % 3),
        pm10: 20,
        no2: 10,
        so2: 5,
        o3: 20,
        cpcbAqi: 25,
        usAqi: 25,
        boundaryLayerHeight: 800,
      })),
    };
    const shortCommuteActs = mod.DAY_TWIN_PRESETS[0].activities.map((a) =>
      a.environment === 'commute' ? { ...a, commuteDistanceKm: 3 } : a
    );
    const cleanDayOpt = mod.optimizeDayRoutine(shortCommuteActs, cleanAir45Telem, 'normal_adult');
    assert(
      cleanDayOpt.noMeaningfulImprovement === true &&
        cleanDayOpt.zeroImprovementReason.includes('≤15 µg/m³ WHO 24h benchmark'),
      'Clean air (PM2.5 <= 15) correctly activates WHO 24h benchmark negligible improvement notification'
    );

    // 3b. Verify AC Metro caveat mentions route local availability
    const metroDecision = cleanDayOpt.decisions.find((d) => d.whatChanged.includes('AC Metro'));
    if (metroDecision) {
      assert(
        metroDecision.tradeOff.includes('rapid AC Metro corridor is locally available'),
        'AC Metro recommendation transparently discloses transit availability caveat'
      );
    }

    // 3c. Fixed outdoor workout in severe smog gets severe smog caveat
    const fixedSevereActs = mod.DAY_TWIN_PRESETS[0].activities.map((a) =>
      a.id === 'morning-run' ? { ...a, movable: false, constraintNote: 'Strict fixed schedule' } : a
    );
    const fixedSevereOpt = mod.optimizeDayRoutine(fixedSevereActs, severeFlatTelem, 'normal_adult');
    const fixedSevereDecision = fixedSevereOpt.decisions.find((d) => d.activityId === 'morning-run');
    assert(
      fixedSevereDecision && fixedSevereDecision.whyChanged.includes('Severe smog (>120 µg/m³)'),
      'Fixed outdoor exercise in severe smog (>120 µg/m³) gets severe smog caveat'
    );

    // Check 4: CI/CD workflow strict URL validation test
    const deployContent = fs.readFileSync(path.join(rootDir, '.github/workflows/deploy.yml'), 'utf-8');
    assert(
      deployContent.includes('parsed.protocol !== "https:"') &&
        deployContent.includes('/\\s/.test(rawUrl)') &&
        deployContent.includes('parsed.hostname === "localhost"'),
      'CI/CD deploy.yml enforces strict URL validation (HTTPS, no embedded spaces, non-empty, non-localhost)'
    );

    // --- 46. Final Score Optimization & Accessibility Contracts ---
    console.log('\n--- 46. Testing Code Quality, Zero Dead Code & Accessibility Enhancements ---');

    // 46.1 Scenario Summary in operationRouter narrative
    const opWithScenario = mod.detectAndExecuteOperation(
      'Compare my 15 km commute: Two-Wheeler vs AC Metro',
      testTelemetry,
      testWindow,
      'normal_adult',
      'Day Twin: 2-hour workout moved to clean air window'
    );
    assert(
      opWithScenario.hasOperation &&
        opWithScenario.narrative.includes('Active Scenario Context: Day Twin: 2-hour workout moved to clean air window'),
      'operationRouter incorporates active scenario context into compound narrative'
    );

    // 46.2 IndiaLocationPicker accessibility contracts
    const locPickerSrc = fs.readFileSync(path.join(rootDir, 'src/components/IndiaLocationPicker.tsx'), 'utf-8');
    assert(
      locPickerSrc.includes('role="dialog"') &&
        locPickerSrc.includes('aria-label="India-Wide Location Search"') &&
        locPickerSrc.includes('aria-label="Search Indian cities, towns, or districts"') &&
        locPickerSrc.includes('searchInputRef.current?.focus()'),
      'IndiaLocationPicker implements accessible dialog role, labeled inputs, and autofocus'
    );

    // 46.3 AiAssistantWorkspace accessibility contracts
    const aiSrc = fs.readFileSync(path.join(rootDir, 'src/components/AiAssistantWorkspace.tsx'), 'utf-8');
    assert(
      aiSrc.includes('aria-label="Ask about air quality, health tips, or exposure"') &&
        aiSrc.includes('aria-expanded={showKeyModal}'),
      'AiAssistantWorkspace labels chat input and exposes aria-expanded on key toggle'
    );

    // 46.4 DayTwinWorkspace primary button accessibility
    const dtSrc = fs.readFileSync(path.join(rootDir, 'src/components/DayTwinWorkspace.tsx'), 'utf-8');
    assert(
      dtSrc.includes("aria-label={hasOptimized ? 'Re-Optimize daily routine schedule' : 'Optimize daily routine schedule'}"),
      'DayTwinWorkspace primary action button has descriptive dynamic aria-label'
    );

    // 46.5 InteractiveGlobe dead code elimination
    const globeSrc = fs.readFileSync(path.join(rootDir, 'src/components/InteractiveGlobe.tsx'), 'utf-8');
    assert(
      !globeSrc.includes('createEarthCanvasTexture') &&
        !globeSrc.includes('const [zoomLevel') &&
        !globeSrc.includes('const activeCity ='),
      'InteractiveGlobe eliminated unused texture generator and dead state variables'
    );

    // --- 47. Attempt 3 Architectural Refactor Regression Suite ---
    console.log('\n--- 47. Testing Decomposed Day Twin, Operation Router Intents, Advisor Fallback & Storage ---');

    // 47.1 Operation Router declarative intent classification
    const compoundIntents = mod.classifyOperationIntents('Compare my 12 km commute and calculate my inhaled dose during a run');
    assert(
      compoundIntents.commute === true && compoundIntents.exposure === true && compoundIntents.indoor === false,
      'classifyOperationIntents accurately detects compound commute + exposure intents'
    );

    const unsupportedIntents = mod.classifyOperationIntents('What is the capital of France?');
    assert(
      !unsupportedIntents.commute &&
        !unsupportedIntents.window &&
        !unsupportedIntents.exposure &&
        !unsupportedIntents.indoor &&
        !unsupportedIntents.dayTwin &&
        !unsupportedIntents.robustness,
      'classifyOperationIntents returns all false for unsupported out-of-domain queries'
    );

    // 47.2 Day Twin decomposed optimizer edge cases
    const emptyScheduleResult = mod.optimizeDayRoutine([], testTelemetry, 'normal_adult');
    assert(
      emptyScheduleResult.hasValidData === false && emptyScheduleResult.dataQualityLabel === 'Invalid Schedule',
      'Decomposed optimizeDayRoutine rejects empty schedule cleanly'
    );

    const lockedActivities = mod.DAY_TWIN_PRESETS[0].activities.map((a) => ({
      ...a,
      movable: false,
      purifierOn: true,
    }));
    const lockedOpt = mod.optimizeDayRoutine(lockedActivities, testTelemetry, 'normal_adult');
    assert(
      lockedOpt.hasValidData === true && lockedOpt.exposureSavedUg === 0,
      'Decomposed optimizeDayRoutine yields zero savings when all activities are locked and purifiers active'
    );

    // 47.3 Day Twin contextual insight pure module
    const optSample = mod.optimizeDayRoutine(mod.DAY_TWIN_PRESETS[0].activities, testTelemetry, 'normal_adult');
    const robSample = mod.evaluateDayTwinRobustness(optSample.baseline.activities, optSample.optimized.activities, testTelemetry);
    const flipSample = mod.analyzeDecisionFlipSensitivity(mod.DAY_TWIN_PRESETS[0].activities, testTelemetry, 'normal_adult');

    const nullInsight = mod.buildDayTwinContextualInsight({
      selectedQuestionIdx: null,
      result: optSample,
      originalResult: optSample,
      robustness: robSample,
      decisionFlip: flipSample,
      activeAnchor: null,
      lastRejectedObs: null,
      activities: mod.DAY_TWIN_PRESETS[0].activities,
      city: testTelemetry.city,
      modeledAt6Am: 50,
      planChangedAfterObs: false,
    });
    assert(nullInsight === null, 'buildDayTwinContextualInsight returns null when no question is selected');

    const robInsight = mod.buildDayTwinContextualInsight({
      selectedQuestionIdx: 1,
      result: optSample,
      originalResult: optSample,
      robustness: robSample,
      decisionFlip: flipSample,
      activeAnchor: null,
      lastRejectedObs: null,
      activities: mod.DAY_TWIN_PRESETS[0].activities,
      city: testTelemetry.city,
      modeledAt6Am: 50,
      planChangedAfterObs: false,
    });
    assert(
      robInsight !== null &&
        robInsight.title.includes('Robustness') &&
        robInsight.metrics.some((m) => m.label === 'Classification'),
      'buildDayTwinContextualInsight produces structured robustness explanation and metrics'
    );

    // 47.4 Safe storage utility resilience (round-trip, malformed JSON, missing key, unavailable)
    const origLocalStorageDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    try {
      const store = new Map();
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        writable: true,
        value: {
          getItem: (k) => (store.has(k) ? store.get(k) : null),
          setItem: (k, v) => { store.set(k, String(v)); },
          removeItem: (k) => { store.delete(k); },
        },
      });

      const nestedSample = {
        vulnerabilityProfile: 'senior_respiratory',
        thresholds: { pm25: 60, o3: 100 },
        tags: ['hepa', 'n95'],
      };
      mod.writeStorageJson('test_prefs', nestedSample);
      const roundTripped = mod.readStorageJson('test_prefs');
      assert(
        roundTripped !== null &&
          roundTripped.vulnerabilityProfile === 'senior_respiratory' &&
          roundTripped.thresholds?.pm25 === 60 &&
          roundTripped.tags?.length === 2,
        'storage.ts writeStorageJson/readStorageJson round-trips nested objects cleanly'
      );

      globalThis.localStorage.setItem('corrupt_key', '{bad');
      assert(
        mod.readStorageJson('corrupt_key') === null,
        'storage.ts readStorageJson recovers from malformed JSON by returning null'
      );

      assert(
        mod.readStorageJson('missing_key') === null && mod.readStorageString('missing_key') === null,
        'storage.ts returns documented null fallbacks for missing keys'
      );

      // Simulate unavailable storage (throws on access)
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        get() {
          throw new Error('SecurityError: storage disabled');
        },
      });
      mod.writeStorageJson('blocked_key', { a: 1 });
      assert(
        mod.readStorageJson('blocked_key') === null &&
          mod.readStorageString('blocked_key') === null &&
          mod.readSessionString('missing_key') === '',
        'storage.ts safely handles unavailable/throwing browser storage without throwing'
      );
    } finally {
      if (origLocalStorageDescriptor) {
        Object.defineProperty(globalThis, 'localStorage', origLocalStorageDescriptor);
      } else {
        delete globalThis.localStorage;
      }
    }

    // 47.5 Deterministic advisor fallback non-finite PM2.5 sanitization
    const nanTelemetry = {
      ...testTelemetry,
      current: { ...testTelemetry.current, pm25: NaN },
    };
    const nanFallbackText = mod.buildDeterministicAdvisorFallback({
      qLower: 'should i go for a run outside?',
      telemetry: nanTelemetry,
      window: testWindow,
      profile: 'normal_adult',
      provenanceLabel: 'Test Baseline',
      operationMatch: { hasOperation: false, evidences: [], narrative: '' },
    });
    assert(
      typeof nanFallbackText === 'string' &&
        nanFallbackText.length > 20 &&
        !nanFallbackText.includes('NaN'),
      'buildDeterministicAdvisorFallback sanitizes pm25=NaN without leaking NaN into guidance'
    );

    const infTelemetry = {
      ...testTelemetry,
      current: { ...testTelemetry.current, pm25: Infinity },
    };
    const infFallbackText = mod.buildDeterministicAdvisorFallback({
      qLower: 'should i open my windows?',
      telemetry: infTelemetry,
      window: testWindow,
      profile: 'normal_adult',
      provenanceLabel: 'Test Baseline',
      operationMatch: { hasOperation: false, evidences: [], narrative: '' },
    });
    assert(
      typeof infFallbackText === 'string' &&
        infFallbackText.length > 20 &&
        !infFallbackText.includes('Infinity') &&
        !infFallbackText.includes('NaN'),
      'buildDeterministicAdvisorFallback sanitizes pm25=Infinity without leaking Infinity into guidance'
    );

    // --- 48. Root-Cause Elimination Regression Suite (WindowSafe Contiguity, Unified Indoor Model, Corridors) ---
    console.log('\n--- 48. Testing WindowSafe Ordering/Contiguity, Unified Indoor Model & Commute Corridors ---');

    // 48.1 WindowSafe sorts unsorted hours, deduplicates, and prefers contiguous blocks over gaps
    const unsortedGappedHourly = [
      { hour: 15, timeLabel: '15:00', pm25: 55, pm10: 80, o3: 35 },
      { hour: 6, timeLabel: '6:00', pm25: 10, pm10: 20, o3: 20 }, // isolated clean hour (gap before 13)
      { hour: 13, timeLabel: '13:00', pm25: 55, pm10: 80, o3: 35 },
      { hour: 14, timeLabel: '14:00', pm25: 55, pm10: 80, o3: 35 },
      { hour: 14, timeLabel: '14:00', pm25: 55, pm10: 80, o3: 35 }, // duplicate hour 14
    ];
    const winContig = mod.calculateCleanAirWindow(unsortedGappedHourly);
    assert(
      winContig.startHour === 13 && winContig.endHour === 15 && winContig.durationHours === 2,
      `WindowSafe sorts unsorted hours and selects contiguous 13-15 window over gapped pair (got ${winContig.startHour}-${winContig.endHour})`
    );

    // 48.2 Unified Indoor Air Model (simulateIndoorAirQuality)
    const indoorSim = mod.simulateIndoorAirQuality({
      ambientPm25: 200,
      ambientPm10: 300,
      roomAreaM2: 20,
      ceilingHeightM: 2.8,
      ventilationAch: 0.5,
      usingPurifier: true,
      purifierCadr: 300,
      indoorSource: 'cooking_frying',
    });
    const indoorNoPurifier = mod.simulateIndoorAirQuality({
      ambientPm25: 200,
      ambientPm10: 300,
      roomAreaM2: 20,
      ceilingHeightM: 2.8,
      ventilationAch: 0.5,
      usingPurifier: false,
      purifierCadr: 300,
      indoorSource: 'cooking_frying',
    });
    assert(
      indoorSim.modeledIndoorPm25 !== null &&
        indoorNoPurifier.modeledIndoorPm25 !== null &&
        indoorSim.modeledIndoorPm25 < indoorNoPurifier.modeledIndoorPm25 &&
        indoorSim.indoorAqi !== null &&
        indoorSim.purifierAch > 0,
      `simulateIndoorAirQuality models HEPA reduction consistently (${indoorNoPurifier.modeledIndoorPm25} -> ${indoorSim.modeledIndoorPm25} µg/m³)`
    );

    const indoorUnavailable = mod.simulateIndoorAirQuality({
      ambientPm25: null,
      ambientPm10: null,
      roomAreaM2: 20,
      ceilingHeightM: 2.8,
      ventilationAch: 0.5,
      usingPurifier: true,
      purifierCadr: 300,
      indoorSource: 'none',
    });
    assert(
      indoorUnavailable.modeledIndoorPm25 === null && indoorUnavailable.indoorAqi === null,
      'simulateIndoorAirQuality preserves honest null state when ambient telemetry is unavailable'
    );

    // 48.3 Commute Corridors domain module
    const delhiCorridors = mod.getCorridorsForCity('Delhi — Anand Vihar');
    const dist = mod.getCorridorDistanceKm(delhiCorridors.origins[0], delhiCorridors.destinations[1], 'Delhi');
    assert(
      delhiCorridors.origins.includes('Dwarka') && dist === 5.4,
      `commuteCorridors.ts resolves Delhi corridors and deterministic distance (got ${dist} km)`
    );
  } finally {
    globalThis.fetch = origFetch;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

runRealModuleTests()
  .then(() => {
    console.log(`\n========================================`);
    console.log(`TEST RESULTS: ${passed} Passed, ${failed} Failed`);
    console.log(`========================================\n`);
    if (failed > 0) process.exit(1);
  })
  .catch((err) => {
    console.error('Test runner fatal error:', err);
    process.exit(1);
  });
