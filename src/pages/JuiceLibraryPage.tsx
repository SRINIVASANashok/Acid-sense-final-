import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FlaskConical, Search } from 'lucide-react';
import { BotanicalSpecimen } from '../components/BotanicalSpecimen';
import { useAcidSense } from '../context/AcidSenseContext';
import { JUICE_LIBRARY, STUDIO_IMAGES } from '../data/juiceLibrary';
import { classifySubdivision, formatPh, getClassificationTextClass } from '../utils/phAnalysis';

type FilterTab = 'All' | 'Fruit' | 'Vegetable' | 'Strongly acidic' | 'Weakly acidic' | 'Slightly acidic';

const FILTER_TABS: FilterTab[] = [
  'All',
  'Fruit',
  'Vegetable',
  'Strongly acidic',
  'Weakly acidic',
  'Slightly acidic',
];

export function JuiceLibraryPage() {
  const { summary, preferences } = useAcidSense();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTab>('All');
  const dec = preferences.decimalPlaces;

  const statsByName = useMemo(() => {
    const map = new Map(summary.sampleStats.map((s) => [s.sampleName.toLowerCase(), s]));
    return map;
  }, [summary.sampleStats]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return JUICE_LIBRARY.filter((item) => {
      const midPh = (item.refPhMin + item.refPhMax) / 2;
      const sub = classifySubdivision(midPh);

      const matchesTab =
        activeTab === 'All' ||
        activeTab === item.category ||
        activeTab === sub;

      if (!matchesTab) return false;
      if (!q) return true;

      return (
        item.name.toLowerCase().includes(q) ||
        item.scientificName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.primaryAcid.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [search, activeTab]);

  return (
    <div className="space-y-6">
      {/* Clear distinction notice */}
      <div className="rounded-xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243852] dark:bg-[#132236]">
        <div className="grid gap-5 md:grid-cols-12 md:items-center">
          <div className="md:col-span-8">
            <h2 className="font-display text-lg font-semibold text-[#101E30] dark:text-white">
              Reference literature vs. experimental readings
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
              Each card below lists an approximate <strong>reference pH range</strong> published in food-science literature alongside its primary organic acid. Whenever you record trials for a sample, your actual <strong>measured browser data</strong> appears separately below for direct comparison.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 md:col-span-4">
            <div className="h-20 overflow-hidden rounded-lg border border-[#DCE4EE] dark:border-[#243852]">
              <img
                src={STUDIO_IMAGES.fruitCitrus}
                alt="Fresh citrus fruit reference group"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="h-20 overflow-hidden rounded-lg border border-[#DCE4EE] dark:border-[#243852]">
              <img
                src={STUDIO_IMAGES.vegRedOrange}
                alt="Fresh vegetable juice reference group"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Search & Segmented Filters */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search fruits, vegetables, or acids..."
            className="w-full rounded-lg border border-[#CBD5E1] bg-white py-2.5 pl-9 pr-4 text-sm text-[#101E30] placeholder:text-[#94A3B8] focus:border-[#24C6A5] focus:outline-none focus:ring-2 focus:ring-[#24C6A5]/25 dark:border-[#2C425E] dark:bg-[#132236] dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#E6EDF5] p-1 dark:bg-[#101E30]">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === tab
                  ? 'bg-white text-[#101E30] shadow-xs dark:bg-[#24C6A5] dark:text-[#101E30]'
                  : 'text-[#475569] hover:text-[#101E30] dark:text-[#CBD5E1] dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Result Count */}
      <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">
        Showing <span className="font-mono font-semibold tabular-nums text-[#101E30] dark:text-white">{filtered.length}</span> of {JUICE_LIBRARY.length} botanical samples
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#DCE4EE] bg-white px-6 py-12 text-center dark:border-[#243852] dark:bg-[#132236]">
          <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">
            No samples matched “{search}”. Try clearing your filter or search query.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setActiveTab('All');
            }}
            className="mt-4 rounded-lg border border-[#CBD5E1] px-4 py-2 text-xs font-medium text-[#101E30] hover:bg-[#F5F8FC] dark:border-[#304866] dark:text-white dark:hover:bg-[#1C314B]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => {
            const measured = statsByName.get(item.name.toLowerCase());
            const leftPct = (item.refPhMin / 14) * 100;
            const widthPct = Math.max(4, ((item.refPhMax - item.refPhMin) / 14) * 100);

            return (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-xl border border-[#DCE4EE] bg-white dark:border-[#243852] dark:bg-[#132236]"
              >
                <BotanicalSpecimen sample={item} />

                <div className="flex flex-1 flex-col p-4">
                  <div className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                    {item.category} · <em>{item.scientificName}</em>
                  </div>
                  <h3 className="mt-1 font-display text-lg font-semibold text-[#101E30] dark:text-white">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                    {item.description}
                  </p>

                  {/* Reference Range (distinctly labeled) */}
                  <div className="mt-4 border-t border-[#EEF3F9] pt-3 dark:border-[#20344D]">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="font-medium text-[#64748B] dark:text-[#94A3B8]">
                        Reference range
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-[#101E30] dark:text-white">
                        pH {item.refPhMin.toFixed(1)} – {item.refPhMax.toFixed(1)}
                      </span>
                    </div>
                    <div className="relative mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E6EDF5] dark:bg-[#0B1522]">
                      <div
                        className="ph-spectrum-gradient absolute inset-0 opacity-25"
                        aria-hidden="true"
                      />
                      <div
                        className="absolute top-0 h-full rounded-full"
                        style={{
                          left: `${leftPct}%`,
                          width: `${widthPct}%`,
                          backgroundColor: item.colorHex,
                        }}
                      />
                    </div>
                    <div className="mt-1.5 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                      Primary acid: {item.primaryAcid}
                    </div>
                  </div>

                  {/* Measured experimental readout (clearly separated from reference) */}
                  <div className="mt-3 rounded-lg bg-[#F5F8FC] px-3 py-2 text-xs dark:bg-[#0E1A2B]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#64748B] dark:text-[#94A3B8]">Your measured avg</span>
                      {measured ? (
                        <span className="font-mono font-semibold tabular-nums text-[#101E30] dark:text-white">
                          pH {formatPh(measured.avgPh, dec)} ({measured.count})
                        </span>
                      ) : (
                        <span className="text-[#94A3B8]">Not tested yet</span>
                      )}
                    </div>
                    {measured && (
                      <div className={`mt-0.5 text-[11px] font-medium ${getClassificationTextClass(measured.primaryClassification)}`}>
                        {measured.subdivision} · {measured.latestDate}
                      </div>
                    )}
                  </div>

                  <Link
                    to={`/experiments/new?sample=${encodeURIComponent(item.name)}`}
                    className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs font-semibold text-[#101E30] transition-colors hover:border-[#24C6A5] hover:bg-[#24C6A5]/10 whitespace-nowrap dark:border-[#2C425E] dark:text-white dark:hover:border-[#24C6A5] dark:hover:bg-[#24C6A5]/15"
                  >
                    <FlaskConical className="h-3.5 w-3.5" />
                    <span>Log Experiment</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
