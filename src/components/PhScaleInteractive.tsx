import { useMemo, useState } from 'react';
import { JUICE_LIBRARY } from '../data/juiceLibrary';
import {
  classifyPrimary,
  classifySubdivision,
  formatHydrogenIon,
  getClassificationTextClass,
  getPhMarkerHex,
} from '../utils/phAnalysis';

const SCALE_TICKS = Array.from({ length: 15 }, (_, i) => i);

const SUBDIVISION_BANDS = [
  { label: 'Strongly acidic', range: '0 – 3', start: 0, width: 21.43, samplePh: 2 },
  { label: 'Weakly acidic', range: '>3 – 6', start: 21.43, width: 21.43, samplePh: 4.5 },
  { label: 'Slightly acidic', range: '>6 – <7', start: 42.86, width: 7.14, samplePh: 6.5 },
  { label: 'Neutral', range: '7', start: 50, width: 7.14, samplePh: 7 },
  { label: 'Alkaline', range: '>7 – 10', start: 57.14, width: 21.43, samplePh: 8.5 },
  { label: 'Strongly alkaline', range: '>10 – 14', start: 78.57, width: 21.43, samplePh: 12 },
];

export function PhScaleInteractive() {
  const [selectedPh, setSelectedPh] = useState<number>(3.5);

  const primary = classifyPrimary(selectedPh);
  const subdivision = classifySubdivision(selectedPh);
  const markerColor = getPhMarkerHex(selectedPh);

  const nearbySamples = useMemo(() => {
    return JUICE_LIBRARY.filter(
      (s) => selectedPh >= s.refPhMin - 0.5 && selectedPh <= s.refPhMax + 0.5
    ).slice(0, 4);
  }, [selectedPh]);

  const commonReferenceLabel = useMemo(() => {
    if (selectedPh <= 1.5) return 'Stomach acid / battery acid range';
    if (selectedPh <= 2.6) return 'Lemon juice & lime juice range';
    if (selectedPh <= 3.6) return 'Pomegranate, apple & vinegar range';
    if (selectedPh <= 4.6) return 'Orange, pineapple & tomato juice range';
    if (selectedPh <= 5.8) return 'Watermelon, cucumber & black coffee range';
    if (selectedPh <= 6.8) return 'Carrot, beetroot, spinach & fresh milk range';
    if (Math.abs(selectedPh - 7) < 0.05) return 'Pure distilled water (25 °C)';
    if (selectedPh <= 8.5) return 'Seawater & baking soda solution';
    if (selectedPh <= 10.5) return 'Milk of magnesia / mild household cleaners';
    return 'Strongly alkaline solutions (e.g., ammonia, bleach)';
  }, [selectedPh]);

  return (
    <div className="rounded-xl border border-[#DCE4EE] bg-white p-6 md:p-8 dark:border-[#243852] dark:bg-[#132236]">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            Interactive logarithmic scale · 0.0 to 14.0
          </p>
          <h3 className="mt-1 font-display text-2xl font-semibold text-[#101E30] dark:text-white">
            Explore the pH Spectrum
          </h3>
        </div>
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-4xl font-semibold tabular-nums" style={{ color: markerColor }}>
            {selectedPh.toFixed(1)}
          </span>
          <span className="text-sm text-[#475569] dark:text-[#CBD5E1]">
            <strong className={getClassificationTextClass(primary)}>{primary}</strong>
            <span className="mx-1.5 text-[#94A3B8]" aria-hidden="true">·</span>
            <span>{subdivision}</span>
          </span>
        </div>
      </div>

      {/* Calibrated visual spectrum */}
      <div className="relative mt-8">
        <div className="ph-spectrum-gradient relative h-10 w-full rounded-lg shadow-inner" />

        {/* Pointer indicator */}
        <div
          className="pointer-events-none absolute -top-2 h-14 w-1 -translate-x-1/2 rounded-full bg-[#101E30] shadow-md transition-all duration-150 dark:bg-white"
          style={{ left: `${(selectedPh / 14) * 100}%` }}
        >
          <span
            className="absolute -top-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-white shadow dark:border-[#101E30]"
            style={{ backgroundColor: markerColor }}
          />
        </div>

        {/* Accessible range scrubber overlaid */}
        <input
          type="range"
          min={0}
          max={14}
          step={0.1}
          value={selectedPh}
          onChange={(e) => setSelectedPh(Number(e.target.value))}
          aria-label="Select pH value on scale from 0 to 14"
          className="absolute inset-0 h-10 w-full cursor-pointer opacity-0"
        />

        {/* Tick numbers 0..14 */}
        <div className="mt-3 flex justify-between text-xs font-mono tabular-nums text-[#475569] dark:text-[#94A3B8]">
          {SCALE_TICKS.map((tick) => (
            <button
              key={tick}
              type="button"
              onClick={() => setSelectedPh(tick)}
              className={`rounded px-1 py-0.5 transition-colors hover:bg-[#E2E8F0] hover:text-[#101E30] dark:hover:bg-[#1E334E] dark:hover:text-white ${
                Math.round(selectedPh) === tick ? 'font-semibold text-[#101E30] dark:text-white' : ''
              }`}
            >
              {tick}
            </button>
          ))}
        </div>
      </div>

      {/* Educational subdivision reference bands */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {SUBDIVISION_BANDS.map((band) => {
          const active = subdivision === band.label;
          return (
            <button
              key={band.label}
              type="button"
              onClick={() => setSelectedPh(band.samplePh)}
              className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                active
                  ? 'border-[#24C6A5] bg-[#24C6A5]/10 dark:bg-[#24C6A5]/15'
                  : 'border-[#E2E8F0] bg-[#F5F8FC] hover:border-[#CBD5E1] dark:border-[#243852] dark:bg-[#0E1A2B] dark:hover:border-[#365173]'
              }`}
            >
              <div className="text-xs font-semibold text-[#101E30] dark:text-white">{band.label}</div>
              <div className="mt-0.5 font-mono text-[11px] tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                pH {band.range}
              </div>
            </button>
          );
        })}
      </div>

      {/* Live scientific details row */}
      <div className="mt-6 grid gap-4 border-t border-[#E2E8F0] pt-5 md:grid-cols-3 dark:border-[#243852]">
        <div>
          <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            Hydrogen ion concentration [H⁺]
          </div>
          <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#101E30] dark:text-white">
            {formatHydrogenIon(selectedPh)}
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            Typical reference context
          </div>
          <div className="mt-1 text-sm font-medium text-[#101E30] dark:text-white">
            {commonReferenceLabel}
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            Closest library juice samples
          </div>
          <div className="mt-1 text-sm font-medium text-[#101E30] dark:text-white">
            {nearbySamples.length > 0
              ? nearbySamples.map((s) => s.name).join(' · ')
              : 'No library juices in this range'}
          </div>
        </div>
      </div>
    </div>
  );
}
