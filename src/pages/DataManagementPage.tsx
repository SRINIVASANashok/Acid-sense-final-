import React, { useMemo, useRef, useState } from 'react';
import { Download, RotateCcw, Trash2, Upload } from 'lucide-react';
import { ConfirmModal } from '../components/ConfirmModal';
import { useAcidSense } from '../context/AcidSenseContext';
import type { ExperimentRecord } from '../types/acidsense';
import {
  createBackupPayload,
  getLocalStorageUsageBytes,
  parseAndValidateBackup,
} from '../utils/storage';

export function DataManagementPage() {
  const {
    experiments,
    preferences,
    summary,
    updatePreferences,
    replaceAllExperiments,
    mergeExperiments,
    clearAllData,
    loadDemoData,
    notify,
  } = useAcidSense();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [confirmDemoOpen, setConfirmDemoOpen] = useState(false);
  const [importError, setImportError] = useState('');
  const [pendingImport, setPendingImport] = useState<{
    experiments: ExperimentRecord[];
    skippedCount: number;
    fileName: string;
  } | null>(null);

  const storageBytes = useMemo(
    () => getLocalStorageUsageBytes(),
    [experiments, preferences]
  );

  const handleExportJson = () => {
    const payload = createBackupPayload(experiments, preferences);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `acidsense-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify('Exported AcidSense JSON backup file.');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    setPendingImport(null);
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const result = parseAndValidateBackup(text);
      if (!result.ok) {
        setImportError(result.error);
        return;
      }
      setPendingImport({
        experiments: result.experiments,
        skippedCount: result.skippedCount,
        fileName: file.name,
      });
    } catch {
      setImportError('Failed to read the selected file. Please try again.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Clear Browser-Local Storage Notice */}
      <div className="rounded-xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243852] dark:bg-[#132236]">
        <h2 className="font-display text-lg font-semibold text-[#101E30] dark:text-white">
          Local-Only Browser Storage
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
          AcidSense saves all experiments, readings, and preferences directly inside this browser’s <strong>LocalStorage</strong>. There is no account system, backend server, or cloud database. Because data stays strictly local to this browser and device, it is <strong>not synchronised between devices</strong> — use JSON Export below to move backups between computers or keep a permanent copy for your project.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[#E2E8F0] pt-4 sm:grid-cols-3 dark:border-[#243852]">
          <div>
            <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">Saved experiments</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#101E30] dark:text-white">
              {experiments.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">Distinct samples</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#101E30] dark:text-white">
              {summary.totalTestedSamples}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">Storage used</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#101E30] dark:text-white">
              {(storageBytes / 1024).toFixed(1)} KB
            </div>
          </div>
        </div>
      </div>

      {/* Preferences */}
      <section className="rounded-xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243852] dark:bg-[#132236]">
        <h3 className="font-display text-base font-semibold text-[#101E30] dark:text-white">
          Display & Scientific Preferences
        </h3>
        <div className="mt-4 grid gap-5 sm:grid-cols-3">
          <div>
            <span className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              Interface theme
            </span>
            <div className="mt-2 flex rounded-lg bg-[#E6EDF5] p-1 dark:bg-[#0E1A2B]">
              {(['light', 'dark'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => updatePreferences({ theme: t })}
                  className={`flex-1 rounded-md py-1.5 text-xs font-medium capitalize transition-colors ${
                    preferences.theme === t
                      ? 'bg-white text-[#101E30] shadow-xs dark:bg-[#24C6A5] dark:text-[#101E30]'
                      : 'text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              Temperature unit
            </span>
            <div className="mt-2 flex rounded-lg bg-[#E6EDF5] p-1 dark:bg-[#0E1A2B]">
              {(['C', 'F'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => updatePreferences({ temperatureUnit: u })}
                  className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors ${
                    preferences.temperatureUnit === u
                      ? 'bg-white text-[#101E30] shadow-xs dark:bg-[#24C6A5] dark:text-[#101E30]'
                      : 'text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  °{u}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              pH decimal precision
            </span>
            <div className="mt-2 flex rounded-lg bg-[#E6EDF5] p-1 dark:bg-[#0E1A2B]">
              {([1, 2] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => updatePreferences({ decimalPlaces: d })}
                  className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors ${
                    preferences.decimalPlaces === d
                      ? 'bg-white text-[#101E30] shadow-xs dark:bg-[#24C6A5] dark:text-[#101E30]'
                      : 'text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  {d === 1 ? '0.1 (1 dec)' : '0.01 (2 dec)'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* JSON Export & Import */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col rounded-xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243852] dark:bg-[#132236]">
          <h3 className="font-display text-base font-semibold text-[#101E30] dark:text-white">
            Export JSON Backup
          </h3>
          <p className="mt-1.5 flex-1 text-sm text-[#475569] dark:text-[#CBD5E1]">
            Download all saved experiments and preferences as a structured JSON file for backup or transfer to another browser.
          </p>
          <button
            type="button"
            onClick={handleExportJson}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#101E30] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1B314E] dark:bg-[#24C6A5] dark:text-[#101E30] dark:hover:bg-[#1EB394]"
          >
            <Download className="h-4 w-4" />
            <span>Export JSON Data</span>
          </button>
        </div>

        <div className="flex flex-col rounded-xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243852] dark:bg-[#132236]">
          <h3 className="font-display text-base font-semibold text-[#101E30] dark:text-white">
            Import JSON Backup
          </h3>
          <p className="mt-1.5 flex-1 text-sm text-[#475569] dark:text-[#CBD5E1]">
            Restore a previously exported AcidSense JSON file. Records are validated (pH 0–14) before merging or replacing your data.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg border border-[#CBD5E1] px-4 py-2.5 text-sm font-semibold text-[#101E30] transition-colors hover:bg-[#F5F8FC] dark:border-[#2C425E] dark:text-white dark:hover:bg-[#1C314B]"
          >
            <Upload className="h-4 w-4" />
            <span>Choose JSON File</span>
          </button>

          {importError && (
            <p className="mt-3 rounded-lg bg-[#FEE2E2] px-3 py-2 text-xs text-[#991B1B] dark:bg-[#3A171B] dark:text-[#FCA5A5]">
              {importError}
            </p>
          )}

          {pendingImport && (
            <div className="mt-4 rounded-lg border border-[#24C6A5] bg-[#24C6A5]/10 p-3 text-xs">
              <div className="font-semibold text-[#101E30] dark:text-white">
                Ready to import from {pendingImport.fileName}
              </div>
              <p className="mt-1 text-[#475569] dark:text-[#CBD5E1]">
                Found {pendingImport.experiments.length} valid record{pendingImport.experiments.length === 1 ? '' : 's'}
                {pendingImport.skippedCount > 0 ? ` (${pendingImport.skippedCount} invalid skipped)` : ''}.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    mergeExperiments(pendingImport.experiments);
                    setPendingImport(null);
                  }}
                  className="rounded-md bg-[#24C6A5] px-3 py-1.5 font-semibold text-[#101E30]"
                >
                  Merge New Records
                </button>
                <button
                  type="button"
                  onClick={() => {
                    replaceAllExperiments(pendingImport.experiments);
                    setPendingImport(null);
                  }}
                  className="rounded-md bg-[#101E30] px-3 py-1.5 font-semibold text-white dark:bg-white dark:text-[#101E30]"
                >
                  Replace All Data
                </button>
                <button
                  type="button"
                  onClick={() => setPendingImport(null)}
                  className="rounded-md border border-[#CBD5E1] px-3 py-1.5 text-[#475569] dark:border-[#2C425E] dark:text-[#CBD5E1]"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Reset / Clear Actions */}
      <section className="rounded-xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243852] dark:bg-[#132236]">
        <h3 className="font-display text-base font-semibold text-[#101E30] dark:text-white">
          Dataset Controls
        </h3>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setConfirmDemoOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] px-4 py-2.5 text-sm font-medium text-[#101E30] hover:bg-[#F5F8FC] dark:border-[#2C425E] dark:text-white dark:hover:bg-[#1C314B]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Load Starter Exhibition Dataset</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-sm font-medium text-[#B91C1C] hover:bg-[#FEE2E2] dark:border-[#7F1D1D] dark:bg-[#3A171B] dark:text-[#FCA5A5] dark:hover:bg-[#4A1C22]"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear All Saved Data</span>
          </button>
        </div>
      </section>

      <ConfirmModal
        open={confirmClearOpen}
        title="Clear all saved experiments?"
        description="This permanently removes every experiment record stored in this browser's LocalStorage. Export a JSON backup first if you want to keep a copy."
        confirmLabel="Clear All Data"
        destructive
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          clearAllData();
          setConfirmClearOpen(false);
        }}
      />

      <ConfirmModal
        open={confirmDemoOpen}
        title="Load starter exhibition dataset?"
        description="This will replace your current saved experiment list with 14 curated fruit and vegetable sample readings suitable for exploring dashboards, comparisons, and PDF reports."
        confirmLabel="Load Starter Dataset"
        onCancel={() => setConfirmDemoOpen(false)}
        onConfirm={() => {
          loadDemoData();
          setConfirmDemoOpen(false);
        }}
      />
    </div>
  );
}
