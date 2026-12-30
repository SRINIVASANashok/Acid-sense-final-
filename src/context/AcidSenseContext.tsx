import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { DashboardSummary, ExperimentRecord, UserPreferences } from '../types/acidsense';
import { buildDashboardSummary } from '../utils/phAnalysis';
import {
  clearAllAcidSenseData,
  getStarterExperiments,
  loadExperiments,
  loadPreferences,
  saveExperiments,
  savePreferences,
} from '../utils/storage';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'error';
}

interface AcidSenseContextValue {
  experiments: ExperimentRecord[];
  preferences: UserPreferences;
  summary: DashboardSummary;
  addExperiment: (data: Omit<ExperimentRecord, 'id' | 'createdAt' | 'updatedAt'>) => ExperimentRecord;
  addExperimentsBatch: (items: Array<Omit<ExperimentRecord, 'id' | 'createdAt' | 'updatedAt'>>) => void;
  updateExperiment: (id: string, data: Omit<ExperimentRecord, 'id' | 'createdAt' | 'updatedAt'>) => void;
  deleteExperiment: (id: string) => void;
  replaceAllExperiments: (items: ExperimentRecord[]) => void;
  mergeExperiments: (items: ExperimentRecord[]) => number;
  clearAllData: () => void;
  loadDemoData: () => void;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  toggleTheme: () => void;
  getNextTrialNumber: (sampleName: string) => number;
  notify: (text: string, tone?: ToastMessage['tone']) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
}

const AcidSenseContext = createContext<AcidSenseContextValue | null>(null);

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `exp-${crypto.randomUUID()}`;
  }
  return `exp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function AcidSenseProvider({ children }: { children: React.ReactNode }) {
  const [experiments, setExperiments] = useState<ExperimentRecord[]>(() => loadExperiments());
  const [preferences, setPreferences] = useState<UserPreferences>(() => loadPreferences());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [preferences.theme]);

  // Persist changes to LocalStorage automatically
  useEffect(() => {
    saveExperiments(experiments);
  }, [experiments]);

  useEffect(() => {
    savePreferences(preferences);
  }, [preferences]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'success') => {
      const id = createId();
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const addExperiment = useCallback(
    (data: Omit<ExperimentRecord, 'id' | 'createdAt' | 'updatedAt'>): ExperimentRecord => {
      const now = new Date().toISOString();
      const record: ExperimentRecord = {
        ...data,
        id: createId(),
        createdAt: now,
        updatedAt: now,
      };
      setExperiments((prev) => [record, ...prev]);
      notify(`Saved pH reading for ${record.sampleName} (Trial #${record.trialNumber}).`);
      return record;
    },
    [notify]
  );

  const addExperimentsBatch = useCallback(
    (items: Array<Omit<ExperimentRecord, 'id' | 'createdAt' | 'updatedAt'>>) => {
      const now = new Date().toISOString();
      const created = items.map((item) => ({
        ...item,
        id: createId(),
        createdAt: now,
        updatedAt: now,
      }));
      setExperiments((prev) => [...created, ...prev]);
      notify(`Saved ${created.length} readings for ${items[0]?.sampleName ?? 'sample'}.`);
    },
    [notify]
  );

  const updateExperiment = useCallback(
    (id: string, data: Omit<ExperimentRecord, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      setExperiments((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...data,
                id: item.id,
                createdAt: item.createdAt,
                updatedAt: now,
              }
            : item
        )
      );
      notify(`Updated record for ${data.sampleName}.`);
    },
    [notify]
  );

  const deleteExperiment = useCallback(
    (id: string) => {
      setExperiments((prev) => {
        const target = prev.find((r) => r.id === id);
        if (target) {
          notify(`Deleted reading for ${target.sampleName} (Trial #${target.trialNumber}).`, 'info');
        }
        return prev.filter((r) => r.id !== id);
      });
    },
    [notify]
  );

  const replaceAllExperiments = useCallback(
    (items: ExperimentRecord[]) => {
      setExperiments(items);
      notify(`Restored ${items.length} experiment records into local storage.`);
    },
    [notify]
  );

  const mergeExperiments = useCallback(
    (items: ExperimentRecord[]): number => {
      let addedCount = 0;
      setExperiments((prev) => {
        const existingIds = new Set(prev.map((r) => r.id));
        const toAdd = items.filter((item) => !existingIds.has(item.id));
        addedCount = toAdd.length;
        return [...toAdd, ...prev];
      });
      notify(
        addedCount > 0
          ? `Imported ${addedCount} new record${addedCount === 1 ? '' : 's'}.`
          : 'No new records were added (all IDs already exist).',
        addedCount > 0 ? 'success' : 'info'
      );
      return addedCount;
    },
    [notify]
  );

  const clearAllData = useCallback(() => {
    clearAllAcidSenseData();
    setExperiments([]);
    notify('All saved experiment data has been cleared from this browser.', 'info');
  }, [notify]);

  const loadDemoData = useCallback(() => {
    const starter = getStarterExperiments();
    setExperiments(starter);
    notify(`Loaded ${starter.length} starter exhibition readings into local storage.`);
  }, [notify]);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleTheme = useCallback(() => {
    setPreferences((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const getNextTrialNumber = useCallback(
    (sampleName: string): number => {
      const normalized = sampleName.trim().toLowerCase();
      if (!normalized) return 1;
      const matches = experiments.filter((e) => e.sampleName.trim().toLowerCase() === normalized);
      if (matches.length === 0) return 1;
      return Math.max(...matches.map((m) => m.trialNumber)) + 1;
    },
    [experiments]
  );

  const summary = useMemo(() => buildDashboardSummary(experiments), [experiments]);

  const value = useMemo<AcidSenseContextValue>(
    () => ({
      experiments,
      preferences,
      summary,
      addExperiment,
      addExperimentsBatch,
      updateExperiment,
      deleteExperiment,
      replaceAllExperiments,
      mergeExperiments,
      clearAllData,
      loadDemoData,
      updatePreferences,
      toggleTheme,
      getNextTrialNumber,
      notify,
      toasts,
      dismissToast,
    }),
    [
      experiments,
      preferences,
      summary,
      addExperiment,
      addExperimentsBatch,
      updateExperiment,
      deleteExperiment,
      replaceAllExperiments,
      mergeExperiments,
      clearAllData,
      loadDemoData,
      updatePreferences,
      toggleTheme,
      getNextTrialNumber,
      notify,
      toasts,
      dismissToast,
    ]
  );

  return (
    <AcidSenseContext.Provider value={value}>
      {children}
      {/* Subtle non-intrusive toast notifications */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm font-medium shadow-md transition-all duration-200 ${
              toast.tone === 'error'
                ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B] dark:bg-[#2A1416] dark:border-[#7F1D1D] dark:text-[#FCA5A5]'
                : toast.tone === 'info'
                ? 'bg-white border-[#CBD5E1] text-[#101E30] dark:bg-[#172A42] dark:border-[#2C4563] dark:text-[#EEF3FA]'
                : 'bg-[#101E30] border-[#101E30] text-white dark:bg-[#24C6A5] dark:border-[#24C6A5] dark:text-[#101E30]'
            }`}
          >
            <span>{toast.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="shrink-0 opacity-70 hover:opacity-100 text-xs"
            >
              Close
            </button>
          </div>
        ))}
      </div>
    </AcidSenseContext.Provider>
  );
}

export function useAcidSense(): AcidSenseContextValue {
  const ctx = useContext(AcidSenseContext);
  if (!ctx) throw new Error('useAcidSense must be used inside AcidSenseProvider');
  return ctx;
}
