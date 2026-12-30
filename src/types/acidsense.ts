export type SampleCategory = 'Fruit' | 'Vegetable' | 'Other';

export type PrimaryClassification = 'Acidic' | 'Neutral' | 'Alkaline';

export type EducationalSubdivision =
  | 'Strongly acidic'
  | 'Weakly acidic'
  | 'Slightly acidic'
  | 'Neutral'
  | 'Alkaline'
  | 'Strongly alkaline';

export interface JuiceSampleRef {
  id: string;
  name: string;
  scientificName: string;
  category: 'Fruit' | 'Vegetable';
  refPhMin: number;
  refPhMax: number;
  primaryAcid: string;
  description: string;
  colorHex: string;
  accentHex: string;
  groupImage: string;
  specimenKey:
    | 'lemon'
    | 'orange'
    | 'apple'
    | 'grapes'
    | 'pineapple'
    | 'watermelon'
    | 'mango'
    | 'pomegranate'
    | 'tomato'
    | 'carrot'
    | 'cucumber'
    | 'beetroot'
    | 'spinach'
    | 'cabbage'
    | 'bitter-gourd'
    | 'pumpkin';
}

export interface ExperimentRecord {
  id: string;
  experimentName: string;
  sampleName: string;
  sampleId?: string;
  category: SampleCategory;
  date: string; // YYYY-MM-DD
  phValue: number; // 0 to 14
  trialNumber: number;
  temperatureC?: number | null;
  preparationMethod: string;
  observations: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  temperatureUnit: 'C' | 'F';
  decimalPlaces: 1 | 2;
  defaultStudentName: string;
  defaultInstitution: string;
}

export interface SampleAggregateStats {
  sampleName: string;
  category: SampleCategory;
  count: number;
  readings: number[];
  experiments: ExperimentRecord[];
  avgPh: number; // Arithmetic mean of readings (measurement repeatability)
  logMeanPh: number; // -log10(mean([H+])) physically weighted mean
  minPh: number;
  maxPh: number;
  rangePh: number;
  stdDev: number;
  primaryClassification: PrimaryClassification;
  subdivision: EducationalSubdivision;
  hIonConcentration: number; // 10^(-logMeanPh)
  refPhMin?: number;
  refPhMax?: number;
  latestDate: string;
}

export interface DashboardSummary {
  totalExperiments: number;
  totalTestedSamples: number;
  averageRecordedPh: number | null;
  logMeanRecordedPh: number | null;
  mostAcidicSample: SampleAggregateStats | null;
  leastAcidicSample: SampleAggregateStats | null;
  acidicSampleCount: number;
  neutralSampleCount: number;
  alkalineSampleCount: number;
  acidicReadingCount: number;
  neutralReadingCount: number;
  alkalineReadingCount: number;
  sampleStats: SampleAggregateStats[];
}

export interface AcidSenseBackup {
  app: 'AcidSense';
  schemaVersion: number;
  exportedAt: string;
  experiments: ExperimentRecord[];
  preferences?: Partial<UserPreferences>;
}
