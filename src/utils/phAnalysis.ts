import type {
  DashboardSummary,
  EducationalSubdivision,
  ExperimentRecord,
  PrimaryClassification,
  SampleAggregateStats,
} from '../types/acidsense';
import { findReferenceByName } from '../data/juiceLibrary';

export const EPSILON = 1e-6;

/**
 * Primary classification strictly per specification:
 * - Below 7: Acidic
 * - Exactly 7: Neutral
 * - Above 7: Alkaline
 */
export function classifyPrimary(ph: number): PrimaryClassification {
  if (Math.abs(ph - 7) < EPSILON) return 'Neutral';
  return ph < 7 ? 'Acidic' : 'Alkaline';
}

/**
 * Educational subdivision strictly per specification:
 * - 0–3: Strongly acidic
 * - Above 3–6: Weakly acidic
 * - Above 6 and below 7: Slightly acidic
 * - 7: Neutral
 * - Above 7–10: Alkaline
 * - Above 10–14: Strongly alkaline
 */
export function classifySubdivision(ph: number): EducationalSubdivision {
  if (Math.abs(ph - 7) < EPSILON) return 'Neutral';
  if (ph <= 3) return 'Strongly acidic';
  if (ph <= 6) return 'Weakly acidic';
  if (ph < 7) return 'Slightly acidic';
  if (ph <= 10) return 'Alkaline';
  return 'Strongly alkaline';
}

/**
 * Returns accessible text color class (paired for light/dark themes) for a pH classification.
 */
export function getClassificationTextClass(classification: PrimaryClassification): string {
  switch (classification) {
    case 'Acidic':
      return 'text-[#B45309] dark:text-[#F0B45A]';
    case 'Neutral':
      return 'text-[#0F766E] dark:text-[#24C6A5]';
    case 'Alkaline':
      return 'text-[#3B59B6] dark:text-[#8CA6EC]';
  }
}

export function getSubdivisionColorHex(subdivision: EducationalSubdivision): string {
  switch (subdivision) {
    case 'Strongly acidic':
      return '#DC2626';
    case 'Weakly acidic':
      return '#E5A23E';
    case 'Slightly acidic':
      return '#84B84A';
    case 'Neutral':
      return '#24C6A5';
    case 'Alkaline':
      return '#6686D9';
    case 'Strongly alkaline':
      return '#4B56A8';
  }
}

export function getPhMarkerHex(ph: number): string {
  const clamped = Math.max(0, Math.min(14, ph));
  if (clamped <= 2) return '#DC2626';
  if (clamped <= 3) return '#EA580C';
  if (clamped <= 4.5) return '#E5A23E';
  if (clamped <= 6) return '#B89E2E';
  if (clamped < 6.95) return '#6CA54B';
  if (clamped <= 7.05) return '#24C6A5';
  if (clamped <= 9) return '#5582C9';
  if (clamped <= 11) return '#6686D9';
  return '#3F4B9B';
}

/**
 * Hydrogen ion concentration [H+] in mol/L: 10^(-pH)
 */
export function phToHydrogenIon(ph: number): number {
  return Math.pow(10, -ph);
}

/**
 * Format scientific notation concisely (e.g., 3.16 × 10⁻³ mol/L)
 */
export function formatHydrogenIon(ph: number): string {
  const h = phToHydrogenIon(ph);
  if (!Number.isFinite(h)) return '—';
  const exp = Math.floor(Math.log10(h));
  const mantissa = h / Math.pow(10, exp);
  return `${mantissa.toFixed(2)} × 10^${exp} mol/L`;
}

/**
 * Logarithmic mean pH: -log10(mean(10^(-pH_i)))
 * Reflects the true average [H+] concentration for equal-volume unbuffered solutions.
 */
export function calculateLogMeanPh(values: number[]): number {
  if (values.length === 0) return 0;
  const meanH = values.reduce((acc, ph) => acc + phToHydrogenIon(ph), 0) / values.length;
  return -Math.log10(meanH);
}

/**
 * Arithmetic mean pH of recorded readings (standard metric for repeated electrode measurements)
 */
export function calculateArithmeticMean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

/**
 * Sample standard deviation (Bessel-corrected n-1 for n > 1, 0 otherwise)
 */
export function calculateStdDev(values: number[]): number {
  if (values.length <= 1) return 0;
  const mean = calculateArithmeticMean(values);
  const sqDiffSum = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0);
  return Math.sqrt(sqDiffSum / (values.length - 1));
}

/**
 * Acidity fold difference between two pH values: 10^|pH1 - pH2|
 */
export function calculateAcidityFoldDifference(phA: number, phB: number): number {
  const delta = Math.abs(phA - phB);
  return Math.pow(10, delta);
}

export function formatPh(value: number | null | undefined, decimals: 1 | 2 = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return value.toFixed(decimals);
}

export function formatTemp(tempC: number | null | undefined, unit: 'C' | 'F'): string {
  if (tempC === null || tempC === undefined || !Number.isFinite(tempC)) return '—';
  if (unit === 'F') {
    return `${((tempC * 9) / 5 + 32).toFixed(1)} °F`;
  }
  return `${tempC.toFixed(1)} °C`;
}

/**
 * Group experiments by sampleName and calculate aggregate statistics.
 * Sorted by ascending average pH (most acidic first).
 */
export function aggregateBySample(experiments: ExperimentRecord[]): SampleAggregateStats[] {
  const map = new Map<string, ExperimentRecord[]>();

  for (const exp of experiments) {
    const key = exp.sampleName.trim();
    if (!key) continue;
    const list = map.get(key) ?? [];
    list.push(exp);
    map.set(key, list);
  }

  const results: SampleAggregateStats[] = [];

  for (const [sampleName, records] of map.entries()) {
    const readings = records.map((r) => r.phValue);
    const avgPh = calculateArithmeticMean(readings);
    const logMeanPh = calculateLogMeanPh(readings);
    const minPh = Math.min(...readings);
    const maxPh = Math.max(...readings);
    const stdDev = calculateStdDev(readings);
    const ref = findReferenceByName(sampleName);
    const sortedDates = records.map((r) => r.date).sort();
    const latestDate = sortedDates[sortedDates.length - 1] ?? '';

    results.push({
      sampleName,
      category: records[0].category,
      count: records.length,
      readings,
      experiments: [...records].sort((a, b) => b.date.localeCompare(a.date) || b.trialNumber - a.trialNumber),
      avgPh,
      logMeanPh,
      minPh,
      maxPh,
      rangePh: maxPh - minPh,
      stdDev,
      primaryClassification: classifyPrimary(avgPh),
      subdivision: classifySubdivision(avgPh),
      hIonConcentration: phToHydrogenIon(logMeanPh),
      refPhMin: ref?.refPhMin,
      refPhMax: ref?.refPhMax,
      latestDate,
    });
  }

  return results.sort((a, b) => a.avgPh - b.avgPh);
}

export function buildDashboardSummary(experiments: ExperimentRecord[]): DashboardSummary {
  const sampleStats = aggregateBySample(experiments);
  const allReadings = experiments.map((e) => e.phValue);

  const acidicSampleCount = sampleStats.filter((s) => s.primaryClassification === 'Acidic').length;
  const neutralSampleCount = sampleStats.filter((s) => s.primaryClassification === 'Neutral').length;
  const alkalineSampleCount = sampleStats.filter((s) => s.primaryClassification === 'Alkaline').length;

  const acidicReadingCount = experiments.filter((e) => classifyPrimary(e.phValue) === 'Acidic').length;
  const neutralReadingCount = experiments.filter((e) => classifyPrimary(e.phValue) === 'Neutral').length;
  const alkalineReadingCount = experiments.filter((e) => classifyPrimary(e.phValue) === 'Alkaline').length;

  return {
    totalExperiments: experiments.length,
    totalTestedSamples: sampleStats.length,
    averageRecordedPh: allReadings.length > 0 ? calculateArithmeticMean(allReadings) : null,
    logMeanRecordedPh: allReadings.length > 0 ? calculateLogMeanPh(allReadings) : null,
    mostAcidicSample: sampleStats.length > 0 ? sampleStats[0] : null,
    leastAcidicSample: sampleStats.length > 0 ? sampleStats[sampleStats.length - 1] : null,
    acidicSampleCount,
    neutralSampleCount,
    alkalineSampleCount,
    acidicReadingCount,
    neutralReadingCount,
    alkalineReadingCount,
    sampleStats,
  };
}

/**
 * Rule-based scientific observation generator.
 * Produces factual statements derived exclusively from actual recorded experimental data.
 */
export function generateSampleObservations(stats: SampleAggregateStats, decimals: 1 | 2 = 2): string[] {
  const notes: string[] = [];
  const cls = stats.primaryClassification.toLowerCase();
  const sub = stats.subdivision.toLowerCase();

  notes.push(
    `The ${stats.sampleName} sample is ${cls} (${sub}) based on the average recorded pH of ${stats.avgPh.toFixed(decimals)}.`
  );

  if (stats.count > 1) {
    notes.push(
      `Across ${stats.count} recorded trials, pH values ranged from ${stats.minPh.toFixed(decimals)} to ${stats.maxPh.toFixed(decimals)} (spread: ${stats.rangePh.toFixed(decimals)}, standard deviation: ${stats.stdDev.toFixed(2)}).`
    );

    if (Math.abs(stats.avgPh - stats.logMeanPh) >= 0.05) {
      notes.push(
        `Because pH is logarithmic, the hydrogen-ion weighted mean pH is ${stats.logMeanPh.toFixed(decimals)} rather than the arithmetic mean of ${stats.avgPh.toFixed(decimals)}.`
      );
    }
  } else {
    notes.push(
      `Only 1 reading (${stats.avgPh.toFixed(decimals)}) has been recorded for ${stats.sampleName}. Additional trials are needed to assess repeatability.`
    );
  }

  if (stats.refPhMin !== undefined && stats.refPhMax !== undefined) {
    if (stats.avgPh >= stats.refPhMin && stats.avgPh <= stats.refPhMax) {
      notes.push(
        `The recorded average falls within the typical literature reference range (${stats.refPhMin.toFixed(1)}–${stats.refPhMax.toFixed(1)}) for ${stats.sampleName}.`
      );
    } else if (stats.avgPh < stats.refPhMin) {
      notes.push(
        `The recorded average is ${(stats.refPhMin - stats.avgPh).toFixed(decimals)} pH units below the typical literature reference lower bound (${stats.refPhMin.toFixed(1)}).`
      );
    } else {
      notes.push(
        `The recorded average is ${(stats.avgPh - stats.refPhMax).toFixed(decimals)} pH units above the typical literature reference upper bound (${stats.refPhMax.toFixed(1)}).`
      );
    }
  }

  return notes;
}

export function generateComparativeObservations(
  selectedStats: SampleAggregateStats[],
  decimals: 1 | 2 = 2
): string[] {
  if (selectedStats.length === 0) {
    return ['No experimental records are available yet to generate observations.'];
  }

  const sorted = [...selectedStats].sort((a, b) => a.avgPh - b.avgPh);
  const notes: string[] = [];

  const lowest = sorted[0];
  const highest = sorted[sorted.length - 1];

  if (sorted.length === 1) {
    return generateSampleObservations(lowest, decimals);
  }

  notes.push(
    `Among the selected samples, ${lowest.sampleName} has the lowest measured average pH (${lowest.avgPh.toFixed(decimals)}, ${lowest.subdivision.toLowerCase()}).`
  );
  notes.push(
    `Among the selected samples, ${highest.sampleName} has the highest measured average pH (${highest.avgPh.toFixed(decimals)}, ${highest.subdivision.toLowerCase()}).`
  );

  const delta = highest.avgPh - lowest.avgPh;
  const fold = calculateAcidityFoldDifference(lowest.avgPh, highest.avgPh);
  const formattedFold =
    fold >= 1000 ? `${fold.toLocaleString(undefined, { maximumFractionDigits: 0 })}×` : `${fold.toFixed(1)}×`;

  notes.push(
    `The difference between ${highest.sampleName} and ${lowest.sampleName} is ${delta.toFixed(decimals)} pH units, corresponding to approximately ${formattedFold} higher hydrogen ion concentration [H⁺] in ${lowest.sampleName}.`
  );

  const acidicCount = sorted.filter((s) => s.primaryClassification === 'Acidic').length;
  const neutralCount = sorted.filter((s) => s.primaryClassification === 'Neutral').length;
  const alkalineCount = sorted.filter((s) => s.primaryClassification === 'Alkaline').length;

  const breakdownParts: string[] = [];
  if (acidicCount > 0) breakdownParts.push(`${acidicCount} acidic`);
  if (neutralCount > 0) breakdownParts.push(`${neutralCount} neutral`);
  if (alkalineCount > 0) breakdownParts.push(`${alkalineCount} alkaline`);
  notes.push(`Classification breakdown across the ${sorted.length} compared samples: ${breakdownParts.join(', ')}.`);

  const fruits = sorted.filter((s) => s.category === 'Fruit');
  const vegetables = sorted.filter((s) => s.category === 'Vegetable');

  if (fruits.length > 0 && vegetables.length > 0) {
    const fruitAvg = calculateArithmeticMean(fruits.map((f) => f.avgPh));
    const vegAvg = calculateArithmeticMean(vegetables.map((v) => v.avgPh));
    const moreAcidicGroup = fruitAvg < vegAvg ? 'fruit' : fruitAvg > vegAvg ? 'vegetable' : null;
    if (moreAcidicGroup) {
      notes.push(
        `In this dataset, ${moreAcidicGroup} samples show lower average pH readings overall (fruit avg: ${fruitAvg.toFixed(decimals)}, vegetable avg: ${vegAvg.toFixed(decimals)}). Note that these group means describe central tendency across readings, not a physical juice mixture.`
      );
    }
  }

  return notes;
}

export function buildSingleReadingObservation(record: ExperimentRecord, decimals: 1 | 2 = 2): string {
  const cls = classifyPrimary(record.phValue).toLowerCase();
  const sub = classifySubdivision(record.phValue).toLowerCase();
  return `The ${record.sampleName} sample (Trial ${record.trialNumber}) is ${cls} (${sub}) based on the recorded pH of ${record.phValue.toFixed(decimals)}.`;
}
