import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download } from 'lucide-react';
import { AcidSenseLogoMark } from '../components/AcidSenseLogo';
import { useAcidSense } from '../context/AcidSenseContext';
import { aggregateBySample, formatPh, generateComparativeObservations } from '../utils/phAnalysis';
import { generateAcidSensePdf } from '../utils/pdfReport';

export function ReportsPage() {
  const { experiments, preferences, updatePreferences, notify } = useAcidSense();
  const dec = preferences.decimalPlaces;

  const [title, setTitle] = useState('Fruit & Vegetable Juice pH Analysis Report');
  const [studentName, setStudentName] = useState(preferences.defaultStudentName);
  const [institution, setInstitution] = useState(preferences.defaultInstitution);
  const [reportDate, setReportDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectedSamples, setSelectedSamples] = useState<string[]>([]);
  const [customConclusion, setCustomConclusion] = useState('');
  const [generating, setGenerating] = useState(false);

  const allSampleNames = useMemo(() => {
    const unique = Array.from(new Set(experiments.map((e) => e.sampleName))).sort();
    return unique;
  }, [experiments]);

  useEffect(() => {
    if (allSampleNames.length > 0 && selectedSamples.length === 0) {
      setSelectedSamples(allSampleNames);
    }
  }, [allSampleNames, selectedSamples.length]);

  const includedExperiments = useMemo(
    () =>
      experiments
        .filter((e) => selectedSamples.includes(e.sampleName))
        .sort((a, b) => a.sampleName.localeCompare(b.sampleName) || a.trialNumber - b.trialNumber),
    [experiments, selectedSamples]
  );

  const includedStats = useMemo(
    () => aggregateBySample(includedExperiments),
    [includedExperiments]
  );

  const generatedObservations = useMemo(
    () => generateComparativeObservations(includedStats, dec),
    [includedStats, dec]
  );

  const defaultConclusion = useMemo(() => {
    if (includedStats.length === 0) {
      return 'No readings were included in this report.';
    }
    const lowest = includedStats[0];
    const highest = includedStats[includedStats.length - 1];
    return `Based on ${includedExperiments.length} recorded reading(s) across ${includedStats.length} sample(s), ${lowest.sampleName} recorded the lowest average pH (${lowest.avgPh.toFixed(dec)}, ${lowest.subdivision.toLowerCase()}) and ${highest.sampleName} recorded the highest average pH (${highest.avgPh.toFixed(dec)}, ${highest.subdivision.toLowerCase()}). Results are stored locally in the browser and classified strictly according to the 0–14 pH scale.`;
  }, [includedStats, includedExperiments.length, dec]);

  const toggleSample = (name: string) => {
    setSelectedSamples((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const handleDownloadPdf = () => {
    if (includedExperiments.length === 0) {
      notify('Select at least one sample with recorded readings before generating a PDF.', 'error');
      return;
    }

    setGenerating(true);
    try {
      // Save student details locally for convenience
      updatePreferences({
        defaultStudentName: studentName.trim(),
        defaultInstitution: institution.trim(),
      });

      generateAcidSensePdf({
        title: title.trim() || 'AcidSense pH Analysis Report',
        studentName: studentName.trim(),
        institution: institution.trim(),
        reportDate,
        selectedExperiments: includedExperiments,
        sampleStats: includedStats,
        observations: generatedObservations,
        conclusion: customConclusion.trim() || defaultConclusion,
        decimalPlaces: dec,
      });

      notify('PDF report generated and downloaded.');
    } catch (err) {
      console.error(err);
      notify('Could not generate the PDF report. Please check your data and try again.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  if (experiments.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-[#DCE4EE] bg-white px-8 py-12 text-center dark:border-[#243852] dark:bg-[#132236]">
        <h2 className="font-display text-xl font-semibold text-[#101E30] dark:text-white">
          No data to export
        </h2>
        <p className="mt-2 text-sm text-[#475569] dark:text-[#CBD5E1]">
          Add experiment readings first to generate a formatted AcidSense PDF exhibition report.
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
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left Configuration Form */}
      <div className="space-y-5 rounded-xl border border-[#DCE4EE] bg-white p-5 lg:col-span-5 dark:border-[#243852] dark:bg-[#132236]">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#101E30] dark:text-white">
            Report Configuration
          </h2>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Generated locally via jsPDF with an embedded comparison bar chart
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="pdf-title" className="block text-xs font-semibold text-[#101E30] dark:text-white">
              Report title
            </label>
            <input
              id="pdf-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#101E30] dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="pdf-student" className="block text-xs font-semibold text-[#101E30] dark:text-white">
                Student / researcher
              </label>
              <input
                id="pdf-student"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Your name"
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#101E30] dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="pdf-date" className="block text-xs font-semibold text-[#101E30] dark:text-white">
                Report date
              </label>
              <input
                id="pdf-date"
                type="date"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#101E30] dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pdf-school" className="block text-xs font-semibold text-[#101E30] dark:text-white">
              School / class / institution
            </label>
            <input
              id="pdf-school"
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="e.g., Grade 10 Science Exhibition"
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#101E30] dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#101E30] dark:text-white">
                Samples to include ({selectedSamples.length}/{allSampleNames.length})
              </span>
              <div className="flex gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => setSelectedSamples(allSampleNames)}
                  className="text-[#0F766E] hover:underline dark:text-[#24C6A5]"
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSamples([])}
                  className="text-[#64748B] hover:underline"
                >
                  None
                </button>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {allSampleNames.map((name) => {
                const active = selectedSamples.includes(name);
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => toggleSample(name)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#24C6A5] bg-[#24C6A5]/15 text-[#101E30] dark:text-white'
                        : 'border-[#CBD5E1] text-[#64748B] dark:border-[#2C425E] dark:text-[#94A3B8]'
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="pdf-conclusion" className="block text-xs font-semibold text-[#101E30] dark:text-white">
              Conclusion (optional override)
            </label>
            <textarea
              id="pdf-conclusion"
              rows={4}
              value={customConclusion}
              onChange={(e) => setCustomConclusion(e.target.value)}
              placeholder={defaultConclusion}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs leading-relaxed text-[#101E30] dark:border-[#2C425E] dark:bg-[#0E1A2B] dark:text-white"
            />
          </div>

          <button
            type="button"
            disabled={generating || includedExperiments.length === 0}
            onClick={handleDownloadPdf}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#101E30] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1C324E] disabled:opacity-50 dark:bg-[#24C6A5] dark:text-[#101E30] dark:hover:bg-[#1EB394]"
          >
            <Download className="h-4 w-4" />
            <span>{generating ? 'Building PDF...' : 'Download PDF Report'}</span>
          </button>
        </div>
      </div>

      {/* Right Live Document Preview */}
      <div className="lg:col-span-7">
        <div className="rounded-xl border border-[#CBD5E1] bg-white p-6 shadow-xs md:p-8 dark:border-[#243852] dark:bg-[#132236]">
          <div className="flex items-start justify-between border-b-2 border-[#24C6A5] pb-4">
            <div className="flex items-center gap-3">
              <AcidSenseLogoMark size={32} />
              <div>
                <div className="font-display text-lg font-bold text-[#101E30] dark:text-white">
                  AcidSense
                </div>
                <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                  Understand Acidity. Discover Science.
                </div>
              </div>
            </div>
            <div className="text-right text-[11px] text-[#64748B] dark:text-[#94A3B8]">
              <div>Date: {reportDate}</div>
              <div>{includedExperiments.length} readings · {includedStats.length} samples</div>
            </div>
          </div>

          <h3 className="mt-5 font-display text-xl font-bold text-[#101E30] dark:text-white">
            {title || 'Fruit & Vegetable Juice pH Analysis Report'}
          </h3>
          <div className="mt-2 text-xs text-[#475569] dark:text-[#CBD5E1]">
            <span>Student: <strong>{studentName || 'Not specified'}</strong></span>
            <span className="mx-2 text-[#94A3B8]">·</span>
            <span>Institution: <strong>{institution || 'Not specified'}</strong></span>
          </div>

          <div className="mt-6">
            <h4 className="font-display text-xs font-semibold text-[#101E30] dark:text-white">
              Summary Statistics Preview
            </h4>
            <div className="mt-2 overflow-x-auto rounded-lg border border-[#E2E8F0] dark:border-[#243852]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F5F8FC] text-[#475569] dark:bg-[#0E1A2B] dark:text-[#94A3B8]">
                  <tr>
                    <th className="py-2 pl-3 pr-2">Sample</th>
                    <th className="py-2 px-2 text-right">Avg pH</th>
                    <th className="py-2 px-2 text-right">Log Avg</th>
                    <th className="py-2 px-2 text-right">Min–Max</th>
                    <th className="py-2 px-2 text-right">SD</th>
                    <th className="py-2 pl-2 pr-3">Classification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF3F9] dark:divide-[#1D3048]">
                  {includedStats.map((s) => (
                    <tr key={s.sampleName}>
                      <td className="py-2 pl-3 pr-2 font-medium text-[#101E30] dark:text-white">{s.sampleName}</td>
                      <td className="py-2 px-2 text-right font-mono tabular-nums">{formatPh(s.avgPh, dec)}</td>
                      <td className="py-2 px-2 text-right font-mono tabular-nums">{formatPh(s.logMeanPh, dec)}</td>
                      <td className="py-2 px-2 text-right font-mono tabular-nums">
                        {s.minPh.toFixed(1)}–{s.maxPh.toFixed(1)}
                      </td>
                      <td className="py-2 px-2 text-right font-mono tabular-nums">{s.stdDev.toFixed(2)}</td>
                      <td className="py-2 pl-2 pr-3 text-[#475569] dark:text-[#CBD5E1]">{s.subdivision}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="font-display text-xs font-semibold text-[#101E30] dark:text-white">
              Scientific Observations Included
            </h4>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
              {generatedObservations.map((obs, idx) => (
                <li key={idx}>• {obs}</li>
              ))}
            </ul>
          </div>

          <div className="mt-6 rounded-lg bg-[#F5F8FC] p-4 dark:bg-[#0E1A2B]">
            <h4 className="font-display text-xs font-semibold text-[#101E30] dark:text-white">
              Conclusion
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
              {customConclusion.trim() || defaultConclusion}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
