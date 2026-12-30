import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { useAcidSense } from '../context/AcidSenseContext';
import { findReferenceByName, JUICE_LIBRARY, PREPARATION_METHODS } from '../data/juiceLibrary';
import type { SampleCategory } from '../types/acidsense';
import {
  classifyPrimary,
  classifySubdivision,
  formatHydrogenIon,
  getClassificationTextClass,
  getPhMarkerHex,
} from '../utils/phAnalysis';

interface TrialInput {
  key: string;
  phText: string;
  temperatureText: string;
}

export function ExperimentFormPage() {
  const { id } = useParams<{ id?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { experiments, addExperiment, addExperimentsBatch, updateExperiment, getNextTrialNumber, preferences } =
    useAcidSense();

  const editingRecord = useMemo(
    () => (id ? experiments.find((e) => e.id === id) : undefined),
    [id, experiments]
  );

  const isEditing = Boolean(id);
  const querySample = searchParams.get('sample') ?? '';

  const [experimentName, setExperimentName] = useState('Juice Acidity Investigation');
  const [sampleMode, setSampleMode] = useState<'library' | 'custom'>('library');
  const [selectedLibraryName, setSelectedLibraryName] = useState('Lemon');
  const [customSampleName, setCustomSampleName] = useState('');
  const [category, setCategory] = useState<SampleCategory>('Fruit');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [trialNumber, setTrialNumber] = useState<number>(1);
  const [preparationMethod, setPreparationMethod] = useState(PREPARATION_METHODS[1]);
  const [observations, setObservations] = useState('');

  // Support entering 1 or more trial readings together when creating
  const [trials, setTrials] = useState<TrialInput[]>([
    { key: 't-1', phText: '', temperatureText: '22.0' },
  ]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Pre-fill when editing or when coming from Juice Library
  useEffect(() => {
    if (editingRecord) {
      setExperimentName(editingRecord.experimentName);
      const ref = findReferenceByName(editingRecord.sampleName);
      if (ref) {
        setSampleMode('library');
        setSelectedLibraryName(ref.name);
      } else {
        setSampleMode('custom');
        setCustomSampleName(editingRecord.sampleName);
      }
      setCategory(editingRecord.category);
      setDate(editingRecord.date);
      setTrialNumber(editingRecord.trialNumber);
      setPreparationMethod(editingRecord.preparationMethod);
      setObservations(editingRecord.observations);
      setTrials([
        {
          key: 'edit-1',
          phText: String(editingRecord.phValue),
          temperatureText:
            editingRecord.temperatureC !== null && editingRecord.temperatureC !== undefined
              ? String(editingRecord.temperatureC)
              : '',
        },
      ]);
      return;
    }

    if (querySample) {
      const ref = findReferenceByName(querySample);
      if (ref) {
        setSampleMode('library');
        setSelectedLibraryName(ref.name);
        setCategory(ref.category);
        setTrialNumber(getNextTrialNumber(ref.name));
      } else {
        setSampleMode('custom');
        setCustomSampleName(querySample);
        setTrialNumber(getNextTrialNumber(querySample));
      }
    } else {
      setTrialNumber(getNextTrialNumber('Lemon'));
    }
  }, [editingRecord, querySample, getNextTrialNumber]);

  const activeSampleName = sampleMode === 'library' ? selectedLibraryName : customSampleName.trim();
  const activeRef = sampleMode === 'library' ? findReferenceByName(selectedLibraryName) : undefined;

  const handleLibrarySampleChange = (name: string) => {
    setSelectedLibraryName(name);
    const ref = findReferenceByName(name);
    if (ref) {
      setCategory(ref.category);
    }
    if (!isEditing) {
      setTrialNumber(getNextTrialNumber(name));
    }
  };

  const addTrialRow = () => {
    setTrials((prev) => [
      ...prev,
      { key: `t-${Date.now()}-${prev.length}`, phText: '', temperatureText: prev[prev.length - 1]?.temperatureText ?? '' },
    ]);
  };

  const removeTrialRow = (key: string) => {
    setTrials((prev) => (prev.length > 1 ? prev.filter((row) => row.key !== key) : prev));
  };

  const updateTrialRow = (key: string, field: 'phText' | 'temperatureText', value: string) => {
    setTrials((prev) => prev.map((row) => (row.key === key ? { ...row, [field]: value } : row)));
  };

  const primaryPhRaw = trials[0]?.phText ?? '';
  const primaryPhNum = primaryPhRaw.trim() !== '' ? Number(primaryPhRaw) : NaN;
  const hasValidPreviewPh = Number.isFinite(primaryPhNum) && primaryPhNum >= 0 && primaryPhNum <= 14;

  const validate = (): boolean => {
    const next: Record<string, string> = {};

    if (!experimentName.trim()) {
      next.experimentName = 'Please enter an experiment name.';
    }

    if (!activeSampleName) {
      next.sampleName = 'Please select or enter a sample name.';
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      next.date = 'Please choose a valid experiment date.';
    }

    if (!Number.isInteger(trialNumber) || trialNumber < 1) {
      next.trialNumber = 'Trial number must be a whole number of 1 or higher.';
    }

    if (!preparationMethod.trim()) {
      next.preparationMethod = 'Please specify a preparation method.';
    }

    trials.forEach((row, idx) => {
      const trimmed = row.phText.trim();
      const val = Number(trimmed);
      if (trimmed === '' || !Number.isFinite(val)) {
        next[`ph-${row.key}`] = `Trial ${trialNumber + idx}: Enter a valid numeric pH value.`;
      } else if (val < 0 || val > 14) {
        next[`ph-${row.key}`] = `Trial ${trialNumber + idx}: pH value must be between 0 and 14.`;
      }

      if (row.temperatureText.trim() !== '') {
        const temp = Number(row.temperatureText);
        if (!Number.isFinite(temp) || temp < -20 || temp > 120) {
          next[`temp-${row.key}`] = 'Enter a realistic temperature between -20 °C and 120 °C.';
        }
      }
    });

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const sampleId = activeRef?.id;

    if (isEditing && editingRecord) {
      const row = trials[0];
      updateExperiment(editingRecord.id, {
        experimentName: experimentName.trim(),
        sampleName: activeSampleName,
        sampleId,
        category,
        date,
        phValue: Number(row.phText),
        trialNumber,
        temperatureC: row.temperatureText.trim() === '' ? null : Number(row.temperatureText),
        preparationMethod: preparationMethod.trim(),
        observations: observations.trim(),
      });
      navigate('/history');
      return;
    }

    if (trials.length === 1) {
      const row = trials[0];
      addExperiment({
        experimentName: experimentName.trim(),
        sampleName: activeSampleName,
        sampleId,
        category,
        date,
        phValue: Number(row.phText),
        trialNumber,
        temperatureC: row.temperatureText.trim() === '' ? null : Number(row.temperatureText),
        preparationMethod: preparationMethod.trim(),
        observations: observations.trim(),
      });
    } else {
      addExperimentsBatch(
        trials.map((row, idx) => ({
          experimentName: experimentName.trim(),
          sampleName: activeSampleName,
          sampleId,
          category,
          date,
          phValue: Number(row.phText),
          trialNumber: trialNumber + idx,
          temperatureC: row.temperatureText.trim() === '' ? null : Number(row.temperatureText),
          preparationMethod: preparationMethod.trim(),
          observations: observations.trim(),
        }))
      );
    }

    navigate('/dashboard');
  };

  if (isEditing && !editingRecord) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-[#DCE4EE] bg-white p-8 text-center dark:border-[#243852] dark:bg-[#132236]">
        <h2 className="font-display text-xl font-semibold text-[#101E30] dark:text-white">
          Experiment record not found
        </h2>
        <p className="mt-2 text-sm text-[#475569] dark:text-[#CBD5E1]">
          This record may have been deleted from local browser storage.
        </p>
        <Link
          to="/history"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#101E30] px-4 py-2 text-sm font-medium text-white dark:bg-[#24C6A5] dark:text-[#101E30]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to History</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form onSubmit={handleSubmit} noValidate className="space-y-6 rounded-xl border border-[#DCE4EE] bg-white p-6 lg:col-span-8 dark:border-[#243852] dark:bg-[#132236]">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4 dark:border-[#243852]">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#101E30] dark:text-white">
              {isEditing ? 'Edit Experiment Record' : 'Record New pH Experiment'}
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
              Fields marked with * are required. Accepted pH range: 0.00 to 14.00.
            </p>
          </div>
          <Link
            to={isEditing ? '/history' : '/dashboard'}
            className="text-xs font-medium text-[#64748B] hover:text-[#101E30] dark:text-[#94A3B8] dark:hover:text-white"
          >
            Cancel
          </Link>
        </div>

        {/* Experiment Name & Date */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="exp-name" className="block text-xs font-semibold text-[#101E30] dark:text-white">
              Experiment name *
            </label>
            <input
              id="exp-name"
              type="text"
              value={experimentName}
              onChange={(e) => setExperimentName(e.target.value)}
              placeholder="e.g., Citrus Acidity Study"
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#101E30] focus:border-[#24C6A5] focus:outline-none focus:ring-2 focus:ring-[#24C6A5]/25 dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
            />
            {errors.experimentName && <p className="mt-1 text-xs text-[#B91C1C] dark:text-[#FCA5A5]">{errors.experimentName}</p>}
          </div>

          <div>
            <label htmlFor="exp-date" className="block text-xs font-semibold text-[#101E30] dark:text-white">
              Experiment date *
            </label>
            <input
              id="exp-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#101E30] focus:border-[#24C6A5] focus:outline-none focus:ring-2 focus:ring-[#24C6A5]/25 dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
            />
            {errors.date && <p className="mt-1 text-xs text-[#B91C1C] dark:text-[#FCA5A5]">{errors.date}</p>}
          </div>
        </div>

        {/* Sample Selection Mode */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#101E30] dark:text-white">Sample name *</span>
            <div className="flex rounded-lg bg-[#E6EDF5] p-0.5 text-xs dark:bg-[#0E1A2B]">
              <button
                type="button"
                onClick={() => setSampleMode('library')}
                className={`rounded-md px-3 py-1 font-medium transition-colors ${
                  sampleMode === 'library'
                    ? 'bg-white text-[#101E30] shadow-xs dark:bg-[#24C6A5] dark:text-[#101E30]'
                    : 'text-[#475569] dark:text-[#94A3B8]'
                }`}
              >
                Library sample
              </button>
              <button
                type="button"
                onClick={() => setSampleMode('custom')}
                className={`rounded-md px-3 py-1 font-medium transition-colors ${
                  sampleMode === 'custom'
                    ? 'bg-white text-[#101E30] shadow-xs dark:bg-[#24C6A5] dark:text-[#101E30]'
                    : 'text-[#475569] dark:text-[#94A3B8]'
                }`}
              >
                Custom sample
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              {sampleMode === 'library' ? (
                <select
                  aria-label="Select library juice sample"
                  value={selectedLibraryName}
                  onChange={(e) => handleLibrarySampleChange(e.target.value)}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#101E30] focus:border-[#24C6A5] focus:outline-none focus:ring-2 focus:ring-[#24C6A5]/25 dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
                >
                  <optgroup label="Fruits">
                    {JUICE_LIBRARY.filter((s) => s.category === 'Fruit').map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} (ref pH {s.refPhMin.toFixed(1)}–{s.refPhMax.toFixed(1)})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Vegetables">
                    {JUICE_LIBRARY.filter((s) => s.category === 'Vegetable').map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} (ref pH {s.refPhMin.toFixed(1)}–{s.refPhMax.toFixed(1)})
                      </option>
                    ))}
                  </optgroup>
                </select>
              ) : (
                <input
                  type="text"
                  value={customSampleName}
                  onChange={(e) => setCustomSampleName(e.target.value)}
                  placeholder="Enter custom juice or solution name"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#101E30] focus:border-[#24C6A5] focus:outline-none focus:ring-2 focus:ring-[#24C6A5]/25 dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
                />
              )}
              {errors.sampleName && <p className="mt-1 text-xs text-[#B91C1C] dark:text-[#FCA5A5]">{errors.sampleName}</p>}
            </div>

            <div>
              <select
                aria-label="Sample category"
                value={category}
                onChange={(e) => setCategory(e.target.value as SampleCategory)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#101E30] focus:border-[#24C6A5] focus:outline-none focus:ring-2 focus:ring-[#24C6A5]/25 dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
              >
                <option value="Fruit">Fruit</option>
                <option value="Vegetable">Vegetable</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* Starting Trial & Preparation Method */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="trial-num" className="block text-xs font-semibold text-[#101E30] dark:text-white">
              {isEditing ? 'Trial number *' : 'Starting trial # *'}
            </label>
            <input
              id="trial-num"
              type="number"
              min={1}
              step={1}
              value={trialNumber}
              onChange={(e) => setTrialNumber(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-[#101E30] focus:border-[#24C6A5] focus:outline-none focus:ring-2 focus:ring-[#24C6A5]/25 dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
            />
            {errors.trialNumber && <p className="mt-1 text-xs text-[#B91C1C] dark:text-[#FCA5A5]">{errors.trialNumber}</p>}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="prep-method" className="block text-xs font-semibold text-[#101E30] dark:text-white">
              Preparation method *
            </label>
            <select
              id="prep-method"
              value={preparationMethod}
              onChange={(e) => setPreparationMethod(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#101E30] focus:border-[#24C6A5] focus:outline-none focus:ring-2 focus:ring-[#24C6A5]/25 dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
            >
              {PREPARATION_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
            {errors.preparationMethod && (
              <p className="mt-1 text-xs text-[#B91C1C] dark:text-[#FCA5A5]">{errors.preparationMethod}</p>
            )}
          </div>
        </div>

        {/* Readings Block (supports multi-trial input on create) */}
        <div className="space-y-3 border-t border-[#E2E8F0] pt-5 dark:border-[#243852]">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#101E30] dark:text-white">
              pH reading{trials.length > 1 ? 's' : ''} & optional temperature (°C)
            </h3>
            {!isEditing && (
              <button
                type="button"
                onClick={addTrialRow}
                className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold text-[#0F766E] hover:bg-[#24C6A5]/10 dark:text-[#24C6A5]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add trial reading</span>
              </button>
            )}
          </div>

          <div className="space-y-3">
            {trials.map((row, idx) => (
              <div key={row.key} className="grid items-start gap-3 sm:grid-cols-12">
                <div className="sm:col-span-2 pt-2.5 font-mono text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                  Trial #{trialNumber + idx}
                </div>
                <div className="sm:col-span-5">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="14"
                    placeholder="pH value (0.00 – 14.00) *"
                    value={row.phText}
                    onChange={(e) => updateTrialRow(row.key, 'phText', e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-[#101E30] focus:border-[#24C6A5] focus:outline-none focus:ring-2 focus:ring-[#24C6A5]/25 dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
                  />
                  {errors[`ph-${row.key}`] && (
                    <p className="mt-1 text-xs text-[#B91C1C] dark:text-[#FCA5A5]">{errors[`ph-${row.key}`]}</p>
                  )}
                </div>
                <div className={trials.length > 1 ? 'sm:col-span-4' : 'sm:col-span-5'}>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Temp °C (optional)"
                    value={row.temperatureText}
                    onChange={(e) => updateTrialRow(row.key, 'temperatureText', e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-[#101E30] focus:border-[#24C6A5] focus:outline-none focus:ring-2 focus:ring-[#24C6A5]/25 dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
                  />
                  {errors[`temp-${row.key}`] && (
                    <p className="mt-1 text-xs text-[#B91C1C] dark:text-[#FCA5A5]">{errors[`temp-${row.key}`]}</p>
                  )}
                </div>
                {trials.length > 1 && (
                  <div className="sm:col-span-1 pt-2 text-right">
                    <button
                      type="button"
                      onClick={() => removeTrialRow(row.key)}
                      aria-label={`Remove trial ${trialNumber + idx}`}
                      className="rounded-md p-1.5 text-[#64748B] hover:bg-[#FEE2E2] hover:text-[#B91C1C] dark:hover:bg-[#3A171B]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Additional Observations */}
        <div>
          <label htmlFor="exp-obs" className="block text-xs font-semibold text-[#101E30] dark:text-white">
            Additional observations (optional)
          </label>
          <textarea
            id="exp-obs"
            rows={3}
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
            placeholder="Record color, clarity, ripeness, dilution, or electrode notes..."
            className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#101E30] focus:border-[#24C6A5] focus:outline-none focus:ring-2 focus:ring-[#24C6A5]/25 dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#E2E8F0] pt-5 dark:border-[#243852]">
          <Link
            to={isEditing ? '/history' : '/dashboard'}
            className="rounded-lg border border-[#CBD5E1] px-4 py-2.5 text-sm font-medium text-[#101E30] hover:bg-[#F5F8FC] dark:border-[#2C425E] dark:text-[#EEF3FA] dark:hover:bg-[#1C314B]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="rounded-lg bg-[#24C6A5] px-6 py-2.5 text-sm font-semibold text-[#101E30] transition-colors hover:bg-[#1EB394] whitespace-nowrap"
          >
            {isEditing
              ? 'Save Changes'
              : trials.length > 1
              ? `Save ${trials.length} Trial Readings`
              : 'Save Experiment Reading'}
          </button>
        </div>
      </form>

      {/* Right Column: Live Scientific Classification Preview */}
      <aside className="space-y-5 lg:col-span-4">
        <div className="rounded-xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243852] dark:bg-[#132236]">
          <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            Live reading preview
          </div>
          {hasValidPreviewPh ? (
            <div className="mt-4">
              <div className="flex items-baseline gap-3">
                <span
                  className="font-mono text-4xl font-bold tabular-nums"
                  style={{ color: getPhMarkerHex(primaryPhNum) }}
                >
                  {primaryPhNum.toFixed(preferences.decimalPlaces)}
                </span>
                <span className="text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">pH</span>
              </div>
              <div className={`mt-2 text-sm font-semibold ${getClassificationTextClass(classifyPrimary(primaryPhNum))}`}>
                {classifyPrimary(primaryPhNum)} · {classifySubdivision(primaryPhNum)}
              </div>
              <div className="relative mt-4 h-3 w-full overflow-hidden rounded-full ph-spectrum-gradient">
                <span
                  className="absolute top-0 h-full w-1.5 -translate-x-1/2 rounded-full bg-[#101E30] ring-2 ring-white"
                  style={{ left: `${(primaryPhNum / 14) * 100}%` }}
                />
              </div>
              <dl className="mt-4 space-y-2 border-t border-[#EEF3F9] pt-4 text-xs dark:border-[#243852]">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B] dark:text-[#94A3B8]">[H⁺] concentration</dt>
                  <dd className="font-mono font-medium tabular-nums text-[#101E30] dark:text-white">
                    {formatHydrogenIon(primaryPhNum)}
                  </dd>
                </div>
                {activeRef && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748B] dark:text-[#94A3B8]">Literature range</dt>
                    <dd className="font-mono font-medium tabular-nums text-[#101E30] dark:text-white">
                      {activeRef.refPhMin.toFixed(1)} – {activeRef.refPhMax.toFixed(1)}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#64748B] dark:text-[#94A3B8]">
              Enter a pH value between 0 and 14 to see live classification, educational subdivision, and hydrogen ion concentration.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243852] dark:bg-[#132236]">
          <h3 className="font-display text-sm font-semibold text-[#101E30] dark:text-white">
            Classification Reference
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-[#475569] dark:text-[#CBD5E1]">
            <li className="flex justify-between"><span>0.0 – 3.0</span><span className="font-medium">Strongly acidic</span></li>
            <li className="flex justify-between"><span>&gt;3.0 – 6.0</span><span className="font-medium">Weakly acidic</span></li>
            <li className="flex justify-between"><span>&gt;6.0 – &lt;7.0</span><span className="font-medium">Slightly acidic</span></li>
            <li className="flex justify-between"><span>7.0</span><span className="font-medium text-[#0F766E] dark:text-[#24C6A5]">Neutral</span></li>
            <li className="flex justify-between"><span>&gt;7.0 – 10.0</span><span className="font-medium">Alkaline</span></li>
            <li className="flex justify-between"><span>&gt;10.0 – 14.0</span><span className="font-medium">Strongly alkaline</span></li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
