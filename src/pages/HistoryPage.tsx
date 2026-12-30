import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Pencil, Search, Trash2, X } from 'lucide-react';
import { ConfirmModal } from '../components/ConfirmModal';
import { useAcidSense } from '../context/AcidSenseContext';
import type { ExperimentRecord } from '../types/acidsense';
import {
  buildSingleReadingObservation,
  classifyPrimary,
  classifySubdivision,
  formatHydrogenIon,
  formatPh,
  formatTemp,
  generateSampleObservations,
  getClassificationTextClass,
} from '../utils/phAnalysis';

export function HistoryPage() {
  const { experiments, summary, preferences, deleteExperiment } = useAcidSense();
  const dec = preferences.decimalPlaces;

  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [selectedRecord, setSelectedRecord] = useState<ExperimentRecord | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ExperimentRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...experiments]
      .filter((exp) => {
        if (categoryFilter !== 'ALL' && exp.category !== categoryFilter) return false;
        if (dateFrom && exp.date < dateFrom) return false;
        if (dateTo && exp.date > dateTo) return false;
        if (!q) return true;
        return (
          exp.experimentName.toLowerCase().includes(q) ||
          exp.sampleName.toLowerCase().includes(q) ||
          exp.preparationMethod.toLowerCase().includes(q) ||
          exp.observations.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [experiments, search, dateFrom, dateTo, categoryFilter]);

  const relatedStats = useMemo(() => {
    if (!selectedRecord) return undefined;
    return summary.sampleStats.find(
      (s) => s.sampleName.toLowerCase() === selectedRecord.sampleName.toLowerCase()
    );
  }, [selectedRecord, summary.sampleStats]);

  const resetFilters = () => {
    setSearch('');
    setDateFrom('');
    setDateTo('');
    setCategoryFilter('ALL');
  };

  return (
    <div className="space-y-6">
      {/* Filter Toolbar */}
      <div className="rounded-xl border border-[#DCE4EE] bg-white p-4 dark:border-[#243852] dark:bg-[#132236]">
        <div className="grid gap-3 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <label className="block text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
              Search experiments
            </label>
            <div className="relative mt-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Sample, experiment name, notes..."
                className="w-full rounded-lg border border-[#CBD5E1] bg-white py-2 pl-9 pr-3 text-sm text-[#101E30] focus:border-[#24C6A5] focus:outline-none dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
              Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#101E30] dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
            >
              <option value="ALL">All categories</option>
              <option value="Fruit">Fruit</option>
              <option value="Vegetable">Vegetable</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
              From date
            </label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs text-[#101E30] dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
              To date
            </label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs text-[#101E30] dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={resetFilters}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs font-medium text-[#101E30] hover:bg-[#F5F8FC] whitespace-nowrap dark:border-[#2C425E] dark:text-[#EEF3FA] dark:hover:bg-[#1C314B]"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Results summary */}
      <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8]">
        <span>
          Showing <strong className="font-mono tabular-nums text-[#101E30] dark:text-white">{filtered.length}</strong> of {experiments.length} stored records
        </span>
        <Link
          to="/experiments/new"
          className="font-semibold text-[#0F766E] hover:underline dark:text-[#24C6A5]"
        >
          + Log new reading
        </Link>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-[#DCE4EE] bg-white dark:border-[#243852] dark:bg-[#132236]">
        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center text-sm text-[#475569] dark:text-[#CBD5E1]">
            {experiments.length === 0
              ? 'No experiments are saved in local storage yet.'
              : 'No experiments match your current search or date filters.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-xs font-medium text-[#64748B] dark:border-[#243852] dark:text-[#94A3B8]">
                  <th className="py-3 pl-5 pr-3">Date</th>
                  <th className="py-3 px-3">Experiment</th>
                  <th className="py-3 px-3">Sample</th>
                  <th className="py-3 px-3 text-right">Trial</th>
                  <th className="py-3 px-3 text-right">pH</th>
                  <th className="py-3 px-3">Classification</th>
                  <th className="py-3 px-3 text-right">Temp</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3F9] dark:divide-[#1D3048]">
                {filtered.map((exp) => {
                  const primary = classifyPrimary(exp.phValue);
                  const sub = classifySubdivision(exp.phValue);
                  return (
                    <tr key={exp.id} className="hover:bg-[#F5F8FC] dark:hover:bg-[#182B44]">
                      <td className="py-3 pl-5 pr-3 font-mono text-xs tabular-nums text-[#475569] dark:text-[#CBD5E1] whitespace-nowrap">
                        {exp.date}
                      </td>
                      <td className="py-3 px-3 font-medium text-[#101E30] dark:text-white">
                        {exp.experimentName}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap text-[#101E30] dark:text-white">
                        {exp.sampleName}
                        <span className="ml-1.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                          · {exp.category}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-[#475569] dark:text-[#CBD5E1]">
                        #{exp.trialNumber}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums text-[#101E30] dark:text-white">
                        {formatPh(exp.phValue, dec)}
                      </td>
                      <td className={`py-3 px-3 text-xs font-medium whitespace-nowrap ${getClassificationTextClass(primary)}`}>
                        {primary} · {sub}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-[#475569] dark:text-[#CBD5E1] whitespace-nowrap">
                        {formatTemp(exp.temperatureC, preferences.temperatureUnit)}
                      </td>
                      <td className="py-3 pl-3 pr-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedRecord(exp)}
                            aria-label={`View details for ${exp.sampleName}`}
                            className="rounded-md p-1.5 text-[#475569] hover:bg-[#E6EDF5] hover:text-[#101E30] dark:text-[#CBD5E1] dark:hover:bg-[#223754] dark:hover:text-white"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <Link
                            to={`/experiments/edit/${exp.id}`}
                            aria-label={`Edit ${exp.sampleName}`}
                            className="rounded-md p-1.5 text-[#475569] hover:bg-[#E6EDF5] hover:text-[#101E30] dark:text-[#CBD5E1] dark:hover:bg-[#223754] dark:hover:text-white"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(exp)}
                            aria-label={`Delete ${exp.sampleName}`}
                            className="rounded-md p-1.5 text-[#475569] hover:bg-[#FEE2E2] hover:text-[#B91C1C] dark:text-[#CBD5E1] dark:hover:bg-[#3A171B] dark:hover:text-[#FCA5A5]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Experiment Detail Modal */}
      {selectedRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101E30]/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedRecord(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#DCE4EE] bg-white p-6 shadow-xl dark:border-[#243852] dark:bg-[#132236]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4 dark:border-[#243852]">
              <div>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  {selectedRecord.category} · Trial #{selectedRecord.trialNumber} · {selectedRecord.date}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-[#101E30] dark:text-white">
                  {selectedRecord.sampleName}
                </h3>
                <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">{selectedRecord.experimentName}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                aria-label="Close details"
                className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1D314B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">Measured pH</div>
                <div className="mt-0.5 font-mono text-2xl font-bold tabular-nums text-[#101E30] dark:text-white">
                  {formatPh(selectedRecord.phValue, dec)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">Classification</div>
                <div className={`mt-1 text-sm font-semibold ${getClassificationTextClass(classifyPrimary(selectedRecord.phValue))}`}>
                  {classifySubdivision(selectedRecord.phValue)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">[H⁺] concentration</div>
                <div className="mt-1 font-mono text-xs font-medium tabular-nums text-[#101E30] dark:text-white">
                  {formatHydrogenIon(selectedRecord.phValue)}
                </div>
              </div>
            </div>

            <dl className="mt-5 space-y-2 border-t border-[#E2E8F0] pt-4 text-xs dark:border-[#243852]">
              <div className="flex justify-between gap-4">
                <dt className="text-[#64748B] dark:text-[#94A3B8]">Preparation method</dt>
                <dd className="text-right font-medium text-[#101E30] dark:text-white">
                  {selectedRecord.preparationMethod}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#64748B] dark:text-[#94A3B8]">Temperature</dt>
                <dd className="font-mono font-medium tabular-nums text-[#101E30] dark:text-white">
                  {formatTemp(selectedRecord.temperatureC, preferences.temperatureUnit)}
                </dd>
              </div>
              {selectedRecord.observations && (
                <div className="pt-2">
                  <dt className="text-[#64748B] dark:text-[#94A3B8]">Recorded notes</dt>
                  <dd className="mt-1 rounded-lg bg-[#F5F8FC] p-3 text-xs leading-relaxed text-[#334155] dark:bg-[#0E1A2B] dark:text-[#CBD5E1]">
                    {selectedRecord.observations}
                  </dd>
                </div>
              )}
            </dl>

            {/* Rule-based observation */}
            <div className="mt-5 border-t border-[#E2E8F0] pt-4 dark:border-[#243852]">
              <div className="text-xs font-semibold text-[#101E30] dark:text-white">
                Generated scientific observation
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                {buildSingleReadingObservation(selectedRecord, dec)}
              </p>
              {relatedStats && relatedStats.count > 1 && (
                <ul className="mt-2 space-y-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                  {generateSampleObservations(relatedStats, dec).map((line, i) => (
                    <li key={i}>• {line}</li>
                  ))}
                </ul>
              )}
            </div>

            {/* Previous readings for the same sample */}
            {relatedStats && relatedStats.experiments.length > 0 && (
              <div className="mt-5 border-t border-[#E2E8F0] pt-4 dark:border-[#243852]">
                <div className="text-xs font-semibold text-[#101E30] dark:text-white">
                  All recorded readings for {selectedRecord.sampleName} ({relatedStats.count})
                </div>
                <div className="mt-2 space-y-1.5">
                  {relatedStats.experiments.map((r) => (
                    <div
                      key={r.id}
                      className={`flex items-center justify-between rounded-md px-3 py-1.5 text-xs ${
                        r.id === selectedRecord.id
                          ? 'bg-[#24C6A5]/15 font-semibold text-[#101E30] dark:text-white'
                          : 'bg-[#F5F8FC] text-[#475569] dark:bg-[#0E1A2B] dark:text-[#CBD5E1]'
                      }`}
                    >
                      <span>{r.date} · Trial #{r.trialNumber}</span>
                      <span className="font-mono tabular-nums">pH {formatPh(r.phValue, dec)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-3">
              <Link
                to={`/experiments/edit/${selectedRecord.id}`}
                className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-xs font-medium text-[#101E30] hover:bg-[#F5F8FC] dark:border-[#2C425E] dark:text-white dark:hover:bg-[#1D314B]"
              >
                Edit Record
              </Link>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="rounded-lg bg-[#101E30] px-4 py-2 text-xs font-semibold text-white dark:bg-[#24C6A5] dark:text-[#101E30]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete experiment reading?"
        description={
          pendingDelete
            ? `This will permanently remove ${pendingDelete.sampleName} (Trial #${pendingDelete.trialNumber}, pH ${formatPh(pendingDelete.phValue, dec)}) from this browser's local storage.`
            : ''
        }
        confirmLabel="Delete Reading"
        destructive
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            deleteExperiment(pendingDelete.id);
            if (selectedRecord?.id === pendingDelete.id) setSelectedRecord(null);
          }
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
