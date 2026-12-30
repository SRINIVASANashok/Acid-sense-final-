import type { AcidSenseBackup, ExperimentRecord, UserPreferences } from '../types/acidsense';

export const EXPERIMENTS_KEY = 'acidsense_experiments_v1';
export const PREFERENCES_KEY = 'acidsense_preferences_v1';
export const INITIALIZED_KEY = 'acidsense_initialized_v1';

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'light',
  temperatureUnit: 'C',
  decimalPlaces: 2,
  defaultStudentName: '',
  defaultInstitution: '',
};

/**
 * Curated initial exhibition readings persisted locally in browser storage on first visit.
 * Users can edit, add, export, replace, or permanently clear all of these at any time.
 */
export function getStarterExperiments(): ExperimentRecord[] {
  const now = '2026-12-20T09:00:00.000Z';
  const rows: Array<{
    id: string;
    experimentName: string;
    sampleName: string;
    sampleId: string;
    category: 'Fruit' | 'Vegetable';
    date: string;
    phValue: number;
    trialNumber: number;
    temperatureC: number;
    preparationMethod: string;
    observations: string;
  }> = [
    {
      id: 'exp-starter-lemon-1',
      experimentName: 'Citrus Acidity Study',
      sampleName: 'Lemon',
      sampleId: 'lemon',
      category: 'Fruit',
      date: '2026-12-10',
      phValue: 2.28,
      trialNumber: 1,
      temperatureC: 22.0,
      preparationMethod: 'Fresh-squeezed (strained)',
      observations: 'Bright yellow strained juice, sharp sour aroma, clear meniscus.',
    },
    {
      id: 'exp-starter-lemon-2',
      experimentName: 'Citrus Acidity Study',
      sampleName: 'Lemon',
      sampleId: 'lemon',
      category: 'Fruit',
      date: '2026-12-14',
      phValue: 2.36,
      trialNumber: 2,
      temperatureC: 22.4,
      preparationMethod: 'Fresh-squeezed (strained)',
      observations: 'Slightly riper lemon batch; consistent strongly acidic result.',
    },
    {
      id: 'exp-starter-pomegranate-1',
      experimentName: 'Berry & Tropical Series',
      sampleName: 'Pomegranate',
      sampleId: 'pomegranate',
      category: 'Fruit',
      date: '2026-12-12',
      phValue: 3.12,
      trialNumber: 1,
      temperatureC: 21.8,
      preparationMethod: 'Cold-pressed',
      observations: 'Deep ruby liquid with high pigment saturation.',
    },
    {
      id: 'exp-starter-orange-1',
      experimentName: 'Citrus Acidity Study',
      sampleName: 'Orange',
      sampleId: 'orange',
      category: 'Fruit',
      date: '2026-12-10',
      phValue: 3.68,
      trialNumber: 1,
      temperatureC: 22.1,
      preparationMethod: 'Fresh-squeezed (strained)',
      observations: 'Sweet navel orange sample; mild tartness compared to lemon.',
    },
    {
      id: 'exp-starter-orange-2',
      experimentName: 'Citrus Acidity Study',
      sampleName: 'Orange',
      sampleId: 'orange',
      category: 'Fruit',
      date: '2026-12-15',
      phValue: 3.82,
      trialNumber: 2,
      temperatureC: 22.5,
      preparationMethod: 'Cold-pressed',
      observations: 'Second pressing from the same crate; small upward variance.',
    },
    {
      id: 'exp-starter-apple-1',
      experimentName: 'Orchard Comparison',
      sampleName: 'Apple',
      sampleId: 'apple',
      category: 'Fruit',
      date: '2026-12-11',
      phValue: 3.55,
      trialNumber: 1,
      temperatureC: 21.5,
      preparationMethod: 'Cold-pressed',
      observations: 'Crisp tart apple variety, minimal oxidation during testing.',
    },
    {
      id: 'exp-starter-pineapple-1',
      experimentName: 'Berry & Tropical Series',
      sampleName: 'Pineapple',
      sampleId: 'pineapple',
      category: 'Fruit',
      date: '2026-12-13',
      phValue: 3.45,
      trialNumber: 1,
      temperatureC: 22.2,
      preparationMethod: 'Blended and strained',
      observations: 'Fine foam settled after 3 minutes prior to reading.',
    },
    {
      id: 'exp-starter-tomato-1',
      experimentName: 'Kitchen Vegetable Survey',
      sampleName: 'Tomato',
      sampleId: 'tomato',
      category: 'Vegetable',
      date: '2026-12-11',
      phValue: 4.32,
      trialNumber: 1,
      temperatureC: 22.0,
      preparationMethod: 'Blended and strained',
      observations: 'Most acidic vegetable sample tested in this exhibition series.',
    },
    {
      id: 'exp-starter-tomato-2',
      experimentName: 'Kitchen Vegetable Survey',
      sampleName: 'Tomato',
      sampleId: 'tomato',
      category: 'Vegetable',
      date: '2026-12-16',
      phValue: 4.44,
      trialNumber: 2,
      temperatureC: 22.3,
      preparationMethod: 'Blended and strained',
      observations: 'Heirloom variety, slightly sweeter and marginally higher pH.',
    },
    {
      id: 'exp-starter-watermelon-1',
      experimentName: 'Berry & Tropical Series',
      sampleName: 'Watermelon',
      sampleId: 'watermelon',
      category: 'Fruit',
      date: '2026-12-15',
      phValue: 5.42,
      trialNumber: 1,
      temperatureC: 21.6,
      preparationMethod: 'Blended and strained',
      observations: 'High-water fruit juice; sits notably above typical citrus acidity.',
    },
    {
      id: 'exp-starter-cucumber-1',
      experimentName: 'Green Produce Assay',
      sampleName: 'Cucumber',
      sampleId: 'cucumber',
      category: 'Vegetable',
      date: '2026-12-14',
      phValue: 5.56,
      trialNumber: 1,
      temperatureC: 21.9,
      preparationMethod: 'Cold-pressed',
      observations: 'Clear pale-green juice with very light acidity.',
    },
    {
      id: 'exp-starter-beetroot-1',
      experimentName: 'Kitchen Vegetable Survey',
      sampleName: 'Beetroot',
      sampleId: 'beetroot',
      category: 'Vegetable',
      date: '2026-12-16',
      phValue: 5.92,
      trialNumber: 1,
      temperatureC: 22.0,
      preparationMethod: 'Cold-pressed',
      observations: 'Earthy dark magenta juice; stable pigment color observed.',
    },
    {
      id: 'exp-starter-carrot-1',
      experimentName: 'Kitchen Vegetable Survey',
      sampleName: 'Carrot',
      sampleId: 'carrot',
      category: 'Vegetable',
      date: '2026-12-17',
      phValue: 6.18,
      trialNumber: 1,
      temperatureC: 22.1,
      preparationMethod: 'Cold-pressed',
      observations: 'Slightly acidic reading approaching neutral pH 7.0.',
    },
    {
      id: 'exp-starter-spinach-1',
      experimentName: 'Green Produce Assay',
      sampleName: 'Spinach',
      sampleId: 'spinach',
      category: 'Vegetable',
      date: '2026-12-18',
      phValue: 6.64,
      trialNumber: 1,
      temperatureC: 22.0,
      preparationMethod: 'Blended and strained',
      observations: 'Least acidic botanical sample in current dataset; near neutral.',
    },
  ];

  return rows.map((r) => ({ ...r, createdAt: now, updatedAt: now }));
}

export function loadExperiments(): ExperimentRecord[] {
  try {
    const initialized = localStorage.getItem(INITIALIZED_KEY);
    const raw = localStorage.getItem(EXPERIMENTS_KEY);

    if (!initialized && raw === null) {
      const starter = getStarterExperiments();
      localStorage.setItem(EXPERIMENTS_KEY, JSON.stringify(starter));
      localStorage.setItem(INITIALIZED_KEY, 'true');
      return starter;
    }

    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidExperimentRecord);
  } catch {
    return [];
  }
}

export function saveExperiments(experiments: ExperimentRecord[]): void {
  try {
    localStorage.setItem(EXPERIMENTS_KEY, JSON.stringify(experiments));
    localStorage.setItem(INITIALIZED_KEY, 'true');
  } catch (err) {
    console.error('Failed to persist experiments to localStorage:', err);
  }
}

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFERENCES_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw);
    return {
      theme: parsed?.theme === 'dark' ? 'dark' : 'light',
      temperatureUnit: parsed?.temperatureUnit === 'F' ? 'F' : 'C',
      decimalPlaces: parsed?.decimalPlaces === 1 ? 1 : 2,
      defaultStudentName: typeof parsed?.defaultStudentName === 'string' ? parsed.defaultStudentName : '',
      defaultInstitution: typeof parsed?.defaultInstitution === 'string' ? parsed.defaultInstitution : '',
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(prefs));
  } catch (err) {
    console.error('Failed to persist preferences to localStorage:', err);
  }
}

export function isValidExperimentRecord(item: unknown): item is ExperimentRecord {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  const ph = Number(obj.phValue);
  const trial = Number(obj.trialNumber);

  return (
    typeof obj.id === 'string' &&
    obj.id.length > 0 &&
    typeof obj.experimentName === 'string' &&
    obj.experimentName.trim().length > 0 &&
    typeof obj.sampleName === 'string' &&
    obj.sampleName.trim().length > 0 &&
    (obj.category === 'Fruit' || obj.category === 'Vegetable' || obj.category === 'Other') &&
    typeof obj.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(obj.date) &&
    Number.isFinite(ph) &&
    ph >= 0 &&
    ph <= 14 &&
    Number.isFinite(trial) &&
    trial >= 1
  );
}

export function createBackupPayload(
  experiments: ExperimentRecord[],
  preferences: UserPreferences
): AcidSenseBackup {
  return {
    app: 'AcidSense',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    experiments,
    preferences,
  };
}

export function parseAndValidateBackup(
  jsonText: string
): { ok: true; experiments: ExperimentRecord[]; preferences?: Partial<UserPreferences>; skippedCount: number } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: 'The selected file is not valid JSON. Please choose an AcidSense backup file.' };
  }

  let candidateList: unknown[] | null = null;
  let candidatePrefs: Partial<UserPreferences> | undefined;

  if (Array.isArray(parsed)) {
    candidateList = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.experiments)) {
      candidateList = obj.experiments;
      if (obj.preferences && typeof obj.preferences === 'object') {
        candidatePrefs = obj.preferences as Partial<UserPreferences>;
      }
    }
  }

  if (!candidateList) {
    return {
      ok: false,
      error: 'Unsupported backup structure. Expected an AcidSense JSON export containing an "experiments" array.',
    };
  }

  const valid: ExperimentRecord[] = [];
  let skippedCount = 0;

  for (const item of candidateList) {
    if (isValidExperimentRecord(item)) {
      valid.push({
        ...item,
        phValue: Number(item.phValue),
        trialNumber: Math.round(Number(item.trialNumber)),
        temperatureC:
          item.temperatureC === null || item.temperatureC === undefined || !Number.isFinite(Number(item.temperatureC))
            ? null
            : Number(item.temperatureC),
        preparationMethod: typeof item.preparationMethod === 'string' ? item.preparationMethod : 'Fresh-squeezed',
        observations: typeof item.observations === 'string' ? item.observations : '',
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
        updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
      });
    } else {
      skippedCount += 1;
    }
  }

  if (valid.length === 0) {
    return {
      ok: false,
      error: 'No valid experiment records were found in this file (pH values must be numbers between 0 and 14).',
    };
  }

  return { ok: true, experiments: valid, preferences: candidatePrefs, skippedCount };
}

export function getLocalStorageUsageBytes(): number {
  let total = 0;
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && key.startsWith('acidsense_')) {
        const value = localStorage.getItem(key) ?? '';
        total += (key.length + value.length) * 2;
      }
    }
  } catch {
    return 0;
  }
  return total;
}

export function clearAllAcidSenseData(): void {
  try {
    localStorage.setItem(EXPERIMENTS_KEY, JSON.stringify([]));
    localStorage.setItem(INITIALIZED_KEY, 'true');
  } catch (err) {
    console.error('Failed to clear experiments:', err);
  }
}
