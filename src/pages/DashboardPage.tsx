import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, FileText, FlaskConical, GitCompare } from 'lucide-react';
import { useAcidSense } from '../context/AcidSenseContext';
import {
  classifyPrimary,
  formatPh,
  getClassificationTextClass,
  getPhMarkerHex,
} from '../utils/phAnalysis';

export function DashboardPage() {
  const { experiments, summary, preferences, loadDemoData } = useAcidSense();
  const dec = preferences.decimalPlaces;
  const isDark = preferences.theme === 'dark';

  const comparisonData = useMemo(
    () =>
      summary.sampleStats.map((s) => ({
        name: s.sampleName,
        avgPh: Number(s.avgPh.toFixed(2)),
        logMeanPh: Number(s.logMeanPh.toFixed(2)),
        trials: s.count,
        color: getPhMarkerHex(s.avgPh),
      })),
    [summary.sampleStats]
  );

  const distributionData = useMemo(
    () =>
      [
        { name: 'Acidic (< 7)', value: summary.acidicSampleCount, color: '#E5A23E' },
        { name: 'Neutral (= 7)', value: summary.neutralSampleCount, color: '#24C6A5' },
        { name: 'Alkaline (> 7)', value: summary.alkalineSampleCount, color: '#6686D9' },
      ].filter((d) => d.value > 0),
    [summary]
  );

  const recentExperiments = useMemo(
    () =>
      [...experiments]
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
        .slice(0, 6),
    [experiments]
  );

  const tickColor = isDark ? '#94A3B8' : '#475569';
  const gridColor = isDark ? '#243852' : '#E2E8F0';
  const tooltipStyle = {
    backgroundColor: isDark ? '#101E30' : '#FFFFFF',
    border: `1px solid ${isDark ? '#2C425E' : '#CBD5E1'}`,
    borderRadius: '8px',
    color: isDark ? '#EEF3FA' : '#101E30',
    fontSize: '12px',
  };

  if (experiments.length === 0) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-[#DCE4EE] bg-white px-8 py-14 text-center dark:border-[#243852] dark:bg-[#132236]">
        <FlaskConical className="mx-auto h-10 w-10 text-[#24C6A5]" />
        <h2 className="mt-4 font-display text-2xl font-semibold text-[#101E30] dark:text-white">
          No experiments recorded yet
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
          Add your first fruit or vegetable juice pH reading to populate dashboard statistics, comparison charts, and sample rankings.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/experiments/new"
            className="rounded-lg bg-[#24C6A5] px-5 py-2.5 text-sm font-semibold text-[#101E30] hover:bg-[#1EB394] whitespace-nowrap"
          >
            Log First Experiment
          </Link>
          <button
            type="button"
            onClick={loadDemoData}
            className="rounded-lg border border-[#CBD5E1] px-5 py-2.5 text-sm font-medium text-[#101E30] hover:bg-[#F5F8FC] whitespace-nowrap dark:border-[#304866] dark:text-[#EEF3FA] dark:hover:bg-[#1C314B]"
          >
            Load Starter Dataset
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Quick Experiment Actions Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">
            Dynamic summary calculated strictly from {summary.totalExperiments} browser-saved readings across {summary.totalTestedSamples} samples.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/experiments/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#101E30] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1A314F] whitespace-nowrap dark:bg-[#24C6A5] dark:text-[#101E30] dark:hover:bg-[#1EB394]"
          >
            <FlaskConical className="h-3.5 w-3.5" />
            <span>Log Experiment</span>
          </Link>
          <Link
            to="/compare"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-medium text-[#101E30] hover:bg-[#F5F8FC] whitespace-nowrap dark:border-[#2C425E] dark:bg-[#132236] dark:text-[#EEF3FA] dark:hover:bg-[#1C314B]"
          >
            <GitCompare className="h-3.5 w-3.5" />
            <span>Compare</span>
          </Link>
          <Link
            to="/reports"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-medium text-[#101E30] hover:bg-[#F5F8FC] whitespace-nowrap dark:border-[#2C425E] dark:bg-[#132236] dark:text-[#EEF3FA] dark:hover:bg-[#1C314B]"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Generate PDF</span>
          </Link>
        </div>
      </div>

      {/* 8 Required Statistics Cards */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total experiments"
          value={String(summary.totalExperiments)}
          sub="Individual trial readings"
        />
        <StatCard
          label="Total tested samples"
          value={String(summary.totalTestedSamples)}
          sub="Distinct juice samples"
        />
        <StatCard
          label="Average recorded pH"
          value={formatPh(summary.averageRecordedPh, dec)}
          sub={`Log-mean [H⁺]: ${formatPh(summary.logMeanRecordedPh, dec)}`}
          accentColor={summary.averageRecordedPh !== null ? getPhMarkerHex(summary.averageRecordedPh) : undefined}
        />
        <StatCard
          label="Most acidic sample"
          value={summary.mostAcidicSample ? summary.mostAcidicSample.sampleName : '—'}
          sub={summary.mostAcidicSample ? `Avg pH ${formatPh(summary.mostAcidicSample.avgPh, dec)}` : 'No data'}
          accentColor="#DC2626"
        />
        <StatCard
          label="Least acidic sample"
          value={summary.leastAcidicSample ? summary.leastAcidicSample.sampleName : '—'}
          sub={summary.leastAcidicSample ? `Avg pH ${formatPh(summary.leastAcidicSample.avgPh, dec)}` : 'No data'}
          accentColor="#24C6A5"
        />
        <StatCard
          label="Acidic samples"
          value={String(summary.acidicSampleCount)}
          sub={`${summary.acidicReadingCount} total readings (< 7)`}
          accentColor="#E5A23E"
        />
        <StatCard
          label="Neutral samples"
          value={String(summary.neutralSampleCount)}
          sub={`${summary.neutralReadingCount} total readings (= 7)`}
          accentColor="#24C6A5"
        />
        <StatCard
          label="Alkaline samples"
          value={String(summary.alkalineSampleCount)}
          sub={`${summary.alkalineReadingCount} total readings (> 7)`}
          accentColor="#6686D9"
        />
      </section>

      {/* Primary Charts Row */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* pH Comparison Bar Chart */}
        <div className="rounded-xl border border-[#DCE4EE] bg-white p-5 lg:col-span-8 dark:border-[#243852] dark:bg-[#132236]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-[#101E30] dark:text-white">
                Average Measured pH by Sample
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                Dashed line marks neutral pH 7.0 (arithmetic mean of trial readings per sample)
              </p>
            </div>
            <Link to="/analytics" className="text-xs font-medium text-[#0F766E] hover:underline dark:text-[#24C6A5]">
              Full analytics
            </Link>
          </div>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 10, right: 16, left: -12, bottom: 28 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: tickColor, fontSize: 11 }}
                  angle={-25}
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
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [Number(value).toFixed(dec), 'Avg pH']}
                />
                <ReferenceLine y={7} stroke="#24C6A5" strokeDasharray="5 4" strokeWidth={1.5} />
                <Bar dataKey="avgPh" radius={[4, 4, 0, 0]} maxBarSize={38}>
                  {comparisonData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Acidity Distribution Doughnut */}
        <div className="flex flex-col rounded-xl border border-[#DCE4EE] bg-white p-5 lg:col-span-4 dark:border-[#243852] dark:bg-[#132236]">
          <h2 className="font-display text-base font-semibold text-[#101E30] dark:text-white">
            Acidity Distribution
          </h2>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Unique tested samples by primary class
          </p>
          <div className="mt-4 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={2}
                  stroke="none"
                >
                  {distributionData.map((entry, idx) => (
                    <Cell key={`slice-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-auto space-y-2 border-t border-[#E2E8F0] pt-4 text-xs dark:border-[#243852]">
            <div className="flex items-center justify-between">
              <span className="text-[#475569] dark:text-[#CBD5E1]">Acidic (below 7)</span>
              <span className="font-mono font-semibold tabular-nums text-[#B45309] dark:text-[#F0B45A]">
                {summary.acidicSampleCount}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#475569] dark:text-[#CBD5E1]">Neutral (exactly 7)</span>
              <span className="font-mono font-semibold tabular-nums text-[#0F766E] dark:text-[#24C6A5]">
                {summary.neutralSampleCount}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#475569] dark:text-[#CBD5E1]">Alkaline (above 7)</span>
              <span className="font-mono font-semibold tabular-nums text-[#3B59B6] dark:text-[#8CA6EC]">
                {summary.alkalineSampleCount}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Row: Sample Ranking & Recent History */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Sample Ranking Table */}
        <div className="rounded-xl border border-[#DCE4EE] bg-white lg:col-span-6 dark:border-[#243852] dark:bg-[#132236]">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4 dark:border-[#243852]">
            <h2 className="font-display text-base font-semibold text-[#101E30] dark:text-white">
              Sample Acidity Ranking
            </h2>
            <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">Lowest pH first</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-xs font-medium text-[#64748B] dark:border-[#243852] dark:text-[#94A3B8]">
                  <th className="py-2.5 pl-5 pr-2">Rank</th>
                  <th className="py-2.5 px-3">Sample</th>
                  <th className="py-2.5 px-3 text-right">Avg pH</th>
                  <th className="py-2.5 px-3 text-right">Trials</th>
                  <th className="py-2.5 pl-3 pr-5">Subdivision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3F9] dark:divide-[#1D3048]">
                {summary.sampleStats.slice(0, 8).map((s, idx) => (
                  <tr key={s.sampleName} className="hover:bg-[#F5F8FC] dark:hover:bg-[#182B44]">
                    <td className="py-2.5 pl-5 pr-2 font-mono text-xs tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-[#101E30] dark:text-white">
                      {s.sampleName}
                      <span className="ml-1.5 text-xs font-normal text-[#64748B] dark:text-[#94A3B8]">
                        · {s.category}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums text-[#101E30] dark:text-white">
                      {formatPh(s.avgPh, dec)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums text-[#475569] dark:text-[#CBD5E1]">
                      {s.count}
                    </td>
                    <td className={`py-2.5 pl-3 pr-5 text-xs font-medium ${getClassificationTextClass(s.primaryClassification)}`}>
                      {s.subdivision}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Experiment History */}
        <div className="rounded-xl border border-[#DCE4EE] bg-white lg:col-span-6 dark:border-[#243852] dark:bg-[#132236]">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4 dark:border-[#243852]">
            <h2 className="font-display text-base font-semibold text-[#101E30] dark:text-white">
              Recent Experiment History
            </h2>
            <Link
              to="/history"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:underline dark:text-[#24C6A5]"
            >
              <span>View all</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-[#EEF3F9] dark:divide-[#1D3048]">
            {recentExperiments.map((exp) => {
              const cls = classifyPrimary(exp.phValue);
              return (
                <div
                  key={exp.id}
                  className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-[#F5F8FC] dark:hover:bg-[#182B44]"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-[#101E30] dark:text-white">
                      {exp.sampleName}
                      <span className="ml-2 text-xs font-normal text-[#64748B] dark:text-[#94A3B8]">
                        Trial #{exp.trialNumber}
                      </span>
                    </div>
                    <div className="truncate text-xs text-[#64748B] dark:text-[#94A3B8]">
                      {exp.experimentName} · {exp.date}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-mono text-sm font-semibold tabular-nums text-[#101E30] dark:text-white">
                      pH {formatPh(exp.phValue, dec)}
                    </div>
                    <div className={`text-xs font-medium ${getClassificationTextClass(cls)}`}>
                      {cls}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  sub: string;
  accentColor?: string;
}

function StatCard({ label, value, sub, accentColor }: StatCardProps) {
  return (
    <div className="rounded-xl border border-[#DCE4EE] bg-white p-4 dark:border-[#243852] dark:bg-[#132236]">
      <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">{label}</div>
      <div
        className="mt-2 truncate font-display text-2xl font-bold tabular-nums text-[#101E30] dark:text-white"
        style={accentColor ? { color: undefined } : undefined}
        title={value}
      >
        {value}
      </div>
      <div className="mt-1 flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
        {accentColor && (
          <span
            className="inline-block h-1.5 w-3 rounded-sm shrink-0"
            style={{ backgroundColor: accentColor }}
            aria-hidden="true"
          />
        )}
        <span className="truncate tabular-nums">{sub}</span>
      </div>
    </div>
  );
}
