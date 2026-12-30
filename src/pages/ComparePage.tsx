import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAcidSense } from '../context/AcidSenseContext';
import {
  calculateAcidityFoldDifference,
  formatPh,
  generateComparativeObservations,
  getClassificationTextClass,
} from '../utils/phAnalysis';

type CompareMode = 'all' | 'fruit-fruit' | 'veg-veg' | 'fruit-veg' | 'custom';

export function ComparePage() {
  const { summary, preferences } = useAcidSense();
  const dec = preferences.decimalPlaces;
  const isDark = preferences.theme === 'dark';

  const [mode, setMode] = useState<CompareMode>('fruit-veg');
  const [selectedCustom, setSelectedCustom] = useState<string[]>([]);
  const [pairA, setPairA] = useState<string>('');
  const [pairB, setPairB] = useState<string>('');

  const availableStats = summary.sampleStats;

  // Initialize sensible defaults when samples load
  useEffect(() => {
    if (availableStats.length > 0 && selectedCustom.length === 0) {
      setSelectedCustom(availableStats.slice(0, 5).map((s) => s.sampleName));
    }
    if (availableStats.length >= 2) {
      if (!pairA || !availableStats.some((s) => s.sampleName === pairA)) {
        setPairA(availableStats[0].sampleName);
      }
      if (!pairB || !availableStats.some((s) => s.sampleName === pairB)) {
        setPairB(availableStats[availableStats.length - 1].sampleName);
      }
    }
  }, [availableStats, selectedCustom.length, pairA, pairB]);

  const comparedStats = useMemo(() => {
    switch (mode) {
      case 'fruit-fruit':
        return availableStats.filter((s) => s.category === 'Fruit');
      case 'veg-veg':
        return availableStats.filter((s) => s.category === 'Vegetable');
      case 'fruit-veg':
        return availableStats.filter((s) => s.category === 'Fruit' || s.category === 'Vegetable');
      case 'custom':
        return availableStats.filter((s) => selectedCustom.includes(s.sampleName));
      default:
        return availableStats;
    }
  }, [mode, availableStats, selectedCustom]);

  const chartData = useMemo(
    () =>
      comparedStats.map((s) => ({
        name: s.sampleName,
        minPh: Number(s.minPh.toFixed(2)),
        avgPh: Number(s.avgPh.toFixed(2)),
        maxPh: Number(s.maxPh.toFixed(2)),
      })),
    [comparedStats]
  );

  const observations = useMemo(
    () => generateComparativeObservations(comparedStats, dec),
    [comparedStats, dec]
  );

  const statA = availableStats.find((s) => s.sampleName === pairA);
  const statB = availableStats.find((s) => s.sampleName === pairB);
  const pairDelta = statA && statB ? statB.avgPh - statA.avgPh : 0;
  const pairFold = statA && statB ? calculateAcidityFoldDifference(statA.avgPh, statB.avgPh) : 1;

  const toggleCustomSample = (name: string) => {
    setSelectedCustom((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const tickColor = isDark ? '#94A3B8' : '#475569';
  const gridColor = isDark ? '#243852' : '#E2E8F0';
  const tooltipStyle = {
    backgroundColor: isDark ? '#101E30' : '#FFFFFF',
    border: `1px solid ${isDark ? '#2C425E' : '#CBD5E1'}`,
    borderRadius: '8px',
    color: isDark ? '#EEF3FA' : '#101E30',
    fontSize: '12px',
  };

  if (availableStats.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-[#DCE4EE] bg-white px-8 py-12 text-center dark:border-[#243852] dark:bg-[#132236]">
        <h2 className="font-display text-xl font-semibold text-[#101E30] dark:text-white">
          Add samples to compare
        </h2>
        <p className="mt-2 text-sm text-[#475569] dark:text-[#CBD5E1]">
          Record at least two juice readings to unlock fruit-versus-vegetable comparisons and hydrogen-ion fold calculations.
        </p>
        <Link
          to="/experiments/new"
          className="mt-5 inline-flex rounded-lg bg-[#24C6A5] px-5 py-2.5 text-sm font-semibold text-[#101E30]"
        >
          Log Experiment
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-col gap-4 rounded-xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243852] dark:bg-[#132236]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#101E30] dark:text-white">
              Comparison Cohort
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              Switch between fruit, vegetable, cross-category, or custom sample subsets
            </p>
          </div>
          <div className="flex flex-wrap gap-1 rounded-lg bg-[#E6EDF5] p-1 dark:bg-[#0E1A2B]">
            {[
              { id: 'fruit-veg', label: 'Fruit vs Vegetable' },
              { id: 'fruit-fruit', label: 'Fruit vs Fruit' },
              { id: 'veg-veg', label: 'Vegetable vs Vegetable' },
              { id: 'all', label: 'All Samples' },
              { id: 'custom', label: 'Custom Selection' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id as CompareMode)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  mode === tab.id
                    ? 'bg-white text-[#101E30] shadow-xs dark:bg-[#24C6A5] dark:text-[#101E30]'
                    : 'text-[#475569] hover:text-[#101E30] dark:text-[#CBD5E1] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {mode === 'custom' && (
          <div className="border-t border-[#E2E8F0] pt-4 dark:border-[#243852]">
            <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              Select samples to include ({selectedCustom.length} selected):
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {availableStats.map((s) => {
                const active = selectedCustom.includes(s.sampleName);
                return (
                  <button
                    key={s.sampleName}
                    type="button"
                    onClick={() => toggleCustomSample(s.sampleName)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#24C6A5] bg-[#24C6A5]/15 text-[#101E30] dark:text-white'
                        : 'border-[#CBD5E1] bg-white text-[#475569] hover:border-[#94A3B8] dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {s.sampleName} ({formatPh(s.avgPh, dec)})
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Pairwise Difference Calculator */}
      {availableStats.length >= 2 && statA && statB && (
        <section className="rounded-xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243852] dark:bg-[#132236]">
          <h3 className="font-display text-base font-semibold text-[#101E30] dark:text-white">
            Direct Difference Between Sample Averages
          </h3>
          <div className="mt-4 grid gap-4 md:grid-cols-12 md:items-end">
            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                Sample A
              </label>
              <select
                value={pairA}
                onChange={(e) => setPairA(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#101E30] dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
              >
                {availableStats.map((s) => (
                  <option key={s.sampleName} value={s.sampleName}>
                    {s.sampleName} (pH {formatPh(s.avgPh, dec)})
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                Sample B
              </label>
              <select
                value={pairB}
                onChange={(e) => setPairB(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#101E30] dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
              >
                {availableStats.map((s) => (
                  <option key={s.sampleName} value={s.sampleName}>
                    {s.sampleName} (pH {formatPh(s.avgPh, dec)})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4 md:col-span-6">
              <div className="rounded-lg bg-[#F5F8FC] px-4 py-2.5 dark:bg-[#0E1A2B]">
                <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">ΔpH (B − A)</div>
                <div className="font-mono text-lg font-semibold tabular-nums text-[#101E30] dark:text-white">
                  {pairDelta >= 0 ? '+' : ''}
                  {pairDelta.toFixed(dec)}
                </div>
              </div>
              <div className="rounded-lg bg-[#F5F8FC] px-4 py-2.5 dark:bg-[#0E1A2B]">
                <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                  [H⁺] fold difference
                </div>
                <div className="font-mono text-lg font-semibold tabular-nums text-[#0F766E] dark:text-[#24C6A5]">
                  {pairFold >= 1000
                    ? `${pairFold.toLocaleString(undefined, { maximumFractionDigits: 0 })}×`
                    : `${pairFold.toFixed(1)}×`}
                </div>
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-[#64748B] dark:text-[#94A3B8]">
            {statA.sampleName === statB.sampleName
              ? 'Select two different samples to compare hydrogen ion concentration.'
              : `${statA.avgPh < statB.avgPh ? statA.sampleName : statB.sampleName} is approximately ${
                  pairFold >= 1000
                    ? pairFold.toLocaleString(undefined, { maximumFractionDigits: 0 })
                    : pairFold.toFixed(1)
                } times more acidic in [H⁺] concentration than ${
                  statA.avgPh < statB.avgPh ? statB.sampleName : statA.sampleName
                }.`}
          </p>
        </section>
      )}

      {/* Comparison Chart */}
      <section className="rounded-xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243852] dark:bg-[#132236]">
        <h3 className="font-display text-base font-semibold text-[#101E30] dark:text-white">
          Minimum, Average & Maximum Readings
        </h3>
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
          Spread across recorded trials for each sample in the selected cohort
        </p>

        {comparedStats.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
            No samples match this cohort filter.
          </div>
        ) : (
          <div className="mt-4 h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 28 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: tickColor, fontSize: 11 }}
                  angle={-20}
                  textAnchor="end"
                  interval={0}
                  axisLine={{ stroke: gridColor }}
                />
                <YAxis
                  domain={[0, 14]}
                  ticks={[0, 2, 4, 6, 7, 8, 10, 12, 14]}
                  tick={{ fill: tickColor, fontSize: 11 }}
                  axisLine={{ stroke: gridColor }}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <ReferenceLine y={7} stroke="#24C6A5" strokeDasharray="5 4" strokeWidth={1.5} />
                <Bar dataKey="minPh" name="Min pH" fill="#E5A23E" radius={[3, 3, 0, 0]} maxBarSize={22} />
                <Bar dataKey="avgPh" name="Avg pH" fill="#24C6A5" radius={[3, 3, 0, 0]} maxBarSize={22} />
                <Bar dataKey="maxPh" name="Max pH" fill="#6686D9" radius={[3, 3, 0, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Comparison Table */}
      <section className="rounded-xl border border-[#DCE4EE] bg-white dark:border-[#243852] dark:bg-[#132236]">
        <div className="border-b border-[#E2E8F0] px-5 py-4 dark:border-[#243852]">
          <h3 className="font-display text-base font-semibold text-[#101E30] dark:text-white">
            Ranked Comparison Table
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-xs font-medium text-[#64748B] dark:border-[#243852] dark:text-[#94A3B8]">
                <th className="py-3 pl-5 pr-2">Rank</th>
                <th className="py-3 px-3">Sample</th>
                <th className="py-3 px-3">Recorded pH values</th>
                <th className="py-3 px-3 text-right">Avg pH</th>
                <th className="py-3 px-3 text-right">Log-mean</th>
                <th className="py-3 px-3 text-right">Min – Max</th>
                <th className="py-3 px-3 text-right">Std Dev</th>
                <th className="py-3 pl-3 pr-5">Classification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3F9] dark:divide-[#1D3048]">
              {comparedStats.map((s, idx) => (
                <tr key={s.sampleName} className="hover:bg-[#F5F8FC] dark:hover:bg-[#182B44]">
                  <td className="py-3 pl-5 pr-2 font-mono text-xs tabular-nums text-[#64748B]">{idx + 1}</td>
                  <td className="py-3 px-3 font-medium text-[#101E30] dark:text-white whitespace-nowrap">
                    {s.sampleName}
                    <span className="ml-1.5 text-xs font-normal text-[#64748B] dark:text-[#94A3B8]">
                      · {s.category}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-xs tabular-nums text-[#475569] dark:text-[#CBD5E1]">
                    {s.readings.map((v) => v.toFixed(dec)).join(', ')}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums text-[#101E30] dark:text-white">
                    {formatPh(s.avgPh, dec)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-[#475569] dark:text-[#CBD5E1]">
                    {formatPh(s.logMeanPh, dec)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-[#475569] dark:text-[#CBD5E1] whitespace-nowrap">
                    {s.minPh.toFixed(dec)} – {s.maxPh.toFixed(dec)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-[#475569] dark:text-[#CBD5E1]">
                    {s.stdDev.toFixed(2)}
                  </td>
                  <td className={`py-3 pl-3 pr-5 text-xs font-medium whitespace-nowrap ${getClassificationTextClass(s.primaryClassification)}`}>
                    {s.primaryClassification} · {s.subdivision}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Rule-Based Observations */}
      <section className="rounded-xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243852] dark:bg-[#132236]">
        <h3 className="font-display text-base font-semibold text-[#101E30] dark:text-white">
          Generated Comparative Observations
        </h3>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
          {observations.map((obs, idx) => (
            <li key={idx} className="flex gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#24C6A5]" aria-hidden="true" />
              <span>{obs}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
