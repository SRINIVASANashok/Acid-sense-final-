import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAcidSense } from '../context/AcidSenseContext';
import type { EducationalSubdivision } from '../types/acidsense';
import { classifySubdivision, getSubdivisionColorHex } from '../utils/phAnalysis';

const ALL_SUBDIVISIONS: EducationalSubdivision[] = [
  'Strongly acidic',
  'Weakly acidic',
  'Slightly acidic',
  'Neutral',
  'Alkaline',
  'Strongly alkaline',
];

export function AnalyticsPage() {
  const { experiments, summary, preferences } = useAcidSense();
  const isDark = preferences.theme === 'dark';
  const dec = preferences.decimalPlaces;

  const [trendFilter, setTrendFilter] = useState<string>('ALL');

  const measuredVsRefData = useMemo(
    () =>
      summary.sampleStats.map((s) => ({
        name: s.sampleName,
        measuredAvg: Number(s.avgPh.toFixed(2)),
        logMean: Number(s.logMeanPh.toFixed(2)),
        refMidpoint:
          s.refPhMin !== undefined && s.refPhMax !== undefined
            ? Number(((s.refPhMin + s.refPhMax) / 2).toFixed(2))
            : null,
      })),
    [summary.sampleStats]
  );

  const subdivisionData = useMemo(() => {
    const counts = new Map<EducationalSubdivision, number>();
    ALL_SUBDIVISIONS.forEach((sub) => counts.set(sub, 0));
    experiments.forEach((exp) => {
      const sub = classifySubdivision(exp.phValue);
      counts.set(sub, (counts.get(sub) ?? 0) + 1);
    });
    return ALL_SUBDIVISIONS.map((sub) => ({
      name: sub,
      value: counts.get(sub) ?? 0,
      color: getSubdivisionColorHex(sub),
    })).filter((d) => d.value > 0);
  }, [experiments]);

  const primaryPieData = useMemo(
    () =>
      [
        { name: 'Acidic (< 7)', value: summary.acidicReadingCount, color: '#E5A23E' },
        { name: 'Neutral (= 7)', value: summary.neutralReadingCount, color: '#24C6A5' },
        { name: 'Alkaline (> 7)', value: summary.alkalineReadingCount, color: '#6686D9' },
      ].filter((d) => d.value > 0),
    [summary]
  );

  const histogramData = useMemo(() => {
    const bins = Array.from({ length: 14 }, (_, i) => ({
      band: `${i}–${i + 1}`,
      start: i,
      count: 0,
      color: i < 3 ? '#DC2626' : i < 6 ? '#E5A23E' : i < 7 ? '#84B84A' : i === 7 ? '#24C6A5' : '#6686D9',
    }));
    experiments.forEach((e) => {
      const idx = Math.min(13, Math.max(0, Math.floor(e.phValue)));
      bins[idx].count += 1;
    });
    return bins;
  }, [experiments]);

  const timelineData = useMemo(() => {
    const filtered =
      trendFilter === 'ALL'
        ? experiments
        : experiments.filter((e) => e.sampleName === trendFilter);
    return [...filtered]
      .sort((a, b) => a.date.localeCompare(b.date) || a.trialNumber - b.trialNumber)
      .map((e) => ({
        label: `${e.date.slice(5)} (${e.sampleName.slice(0, 6)} #${e.trialNumber})`,
        date: e.date,
        sample: e.sampleName,
        ph: Number(e.phValue.toFixed(2)),
      }));
  }, [experiments, trendFilter]);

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
      <div className="mx-auto max-w-xl rounded-xl border border-[#DCE4EE] bg-white px-8 py-12 text-center dark:border-[#243852] dark:bg-[#132236]">
        <h2 className="font-display text-xl font-semibold text-[#101E30] dark:text-white">
          No analytics data available
        </h2>
        <p className="mt-2 text-sm text-[#475569] dark:text-[#CBD5E1]">
          Log experiments to generate live distribution histograms, time-series measurements, and reference comparisons.
        </p>
        <Link
          to="/experiments/new"
          className="mt-5 inline-flex rounded-lg bg-[#24C6A5] px-5 py-2.5 text-sm font-semibold text-[#101E30]"
        >
          Log First Reading
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Logarithmic Note */}
      <div className="rounded-xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243852] dark:bg-[#132236]">
        <h2 className="font-display text-sm font-semibold text-[#101E30] dark:text-white">
          Understanding the logarithmic pH scale in charts
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
          Every whole-number step on the pH scale represents a <strong>10-fold change</strong> in hydrogen ion concentration [H⁺]. Arithmetic mean pH values help summarise repeated measurements of the same juice sample, while the <strong>Log-mean</strong> series computes <span className="font-mono">-log₁₀(mean(10⁻ᵖᴴ))</span> so arithmetic averages are never misinterpreted as the pH of a physical juice mixture.
        </p>
      </div>

      {/* Measured Avg vs Reference Midpoint */}
      <section className="rounded-xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243852] dark:bg-[#132236]">
        <h3 className="font-display text-base font-semibold text-[#101E30] dark:text-white">
          Measured Average vs. Log-Mean vs. Reference Midpoint
        </h3>
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
          Compares your actual readings with typical food-science literature midpoints
        </p>
        <div className="mt-4 h-76 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={measuredVsRefData} margin={{ top: 10, right: 16, left: -12, bottom: 26 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: tickColor, fontSize: 11 }}
                angle={-20}
                textAnchor="end"
                interval={0}
                axisLine={{ stroke: gridColor }}
              />
              <YAxis domain={[0, 14]} ticks={[0, 2, 4, 6, 7, 8, 10, 12, 14]} tick={{ fill: tickColor, fontSize: 11 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <ReferenceLine y={7} stroke="#24C6A5" strokeDasharray="4 4" />
              <Bar dataKey="measuredAvg" name="Measured Avg pH" fill="#24C6A5" radius={[3, 3, 0, 0]} maxBarSize={22} />
              <Bar dataKey="logMean" name="Log-Mean [H⁺] pH" fill="#101E30" radius={[3, 3, 0, 0]} maxBarSize={22} />
              <Bar dataKey="refMidpoint" name="Reference Midpoint" fill="#6686D9" radius={[3, 3, 0, 0]} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Doughnut Charts Row */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243852] dark:bg-[#132236]">
          <h3 className="font-display text-base font-semibold text-[#101E30] dark:text-white">
            Educational Subdivision Breakdown
          </h3>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Distribution across all {experiments.length} recorded readings
          </p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={subdivisionData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={54}
                  outerRadius={86}
                  paddingAngle={2}
                  stroke="none"
                >
                  {subdivisionData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243852] dark:bg-[#132236]">
          <h3 className="font-display text-base font-semibold text-[#101E30] dark:text-white">
            Primary Classification Share
          </h3>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Acidic (&lt;7) vs. Neutral (=7) vs. Alkaline (&gt;7) readings
          </p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={primaryPieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={54}
                  outerRadius={86}
                  paddingAngle={2}
                  stroke="none"
                >
                  {primaryPieData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Historical Measurement Line Chart */}
      <section className="rounded-xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243852] dark:bg-[#132236]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-[#101E30] dark:text-white">
              Historical Measurement Trend
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              Recorded pH readings ordered chronologically
            </p>
          </div>
          <select
            aria-label="Filter historical chart by sample"
            value={trendFilter}
            onChange={(e) => setTrendFilter(e.target.value)}
            className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#101E30] dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
          >
            <option value="ALL">All samples</option>
            {summary.sampleStats.map((s) => (
              <option key={s.sampleName} value={s.sampleName}>
                {s.sampleName}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={timelineData} margin={{ top: 10, right: 20, left: -12, bottom: 26 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis
                dataKey="label"
                tick={{ fill: tickColor, fontSize: 10 }}
                angle={-22}
                textAnchor="end"
                interval={0}
              />
              <YAxis domain={[0, 14]} ticks={[0, 2, 4, 6, 7, 8, 10, 12, 14]} tick={{ fill: tickColor, fontSize: 11 }} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) => [Number(value).toFixed(dec), 'Recorded pH']}
              />
              <ReferenceLine y={7} stroke="#24C6A5" strokeDasharray="4 4" />
              <Line
                type="monotone"
                dataKey="ph"
                name="Measured pH"
                stroke="#6686D9"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#24C6A5', stroke: '#101E30', strokeWidth: 1.5 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Acidity Distribution Histogram */}
      <section className="rounded-xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243852] dark:bg-[#132236]">
        <h3 className="font-display text-base font-semibold text-[#101E30] dark:text-white">
          Acidity Distribution Histogram (0 – 14 Bins)
        </h3>
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
          Frequency of recorded readings falling inside each 1.0 pH unit interval
        </p>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={histogramData} margin={{ top: 10, right: 16, left: -16, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis dataKey="band" tick={{ fill: tickColor, fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fill: tickColor, fontSize: 11 }} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(v) => [`${v} reading${v === 1 ? '' : 's'}`, 'Count']}
              />
              <Bar dataKey="count" radius={[3, 3, 0, 0]} maxBarSize={42}>
                {histogramData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
