import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { AcidSenseLogoMark } from '../components/AcidSenseLogo';
import { PhScaleInteractive } from '../components/PhScaleInteractive';
import { JUICE_LIBRARY, STUDIO_IMAGES } from '../data/juiceLibrary';

const FEATURES = [
  {
    index: '01',
    title: 'Calibrated pH Classification',
    description:
      'Automatically assigns Acidic, Neutral, or Alkaline status alongside all six educational subdivisions from strongly acidic (0–3) to strongly alkaline (>10–14).',
  },
  {
    index: '02',
    title: 'Logarithmic Math Engine',
    description:
      'Calculates trial averages, sample standard deviation, min/max spread, and hydrogen-ion weighted logarithmic mean pH without confusing arithmetic averages with physical mixtures.',
  },
  {
    index: '03',
    title: 'Side-by-Side Comparison',
    description:
      'Compare fruit vs. fruit, vegetable vs. vegetable, or fruit vs. vegetable readings with fold-change [H⁺] difference and ranked comparison charts.',
  },
  {
    index: '04',
    title: 'Rule-Based Observations',
    description:
      'Generates clear, factual scientific observations directly from your saved measurements — never fabricating unsupported claims.',
  },
  {
    index: '05',
    title: 'Downloadable PDF Reports',
    description:
      'Exports print-ready exhibition reports via jsPDF containing the AcidSense logo, student details, statistical tables, embedded bar charts, and conclusions.',
  },
  {
    index: '06',
    title: 'Offline Browser Persistence',
    description:
      'Runs 100% inside the browser using LocalStorage with zero servers, zero logins, and full JSON backup and restore for portable project files.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Select a Juice Sample',
    detail: 'Choose from 16 documented fruit and vegetable references or log a custom sample with preparation method and optional temperature.',
  },
  {
    step: '02',
    title: 'Record Trial Readings',
    detail: 'Enter measured pH values between 0 and 14 across multiple trials. Validation prevents invalid numbers and preserves repeatability.',
  },
  {
    step: '03',
    title: 'Analyse & Compare',
    detail: 'Inspect instant Recharts bar, doughnut, line, and distribution charts alongside standard deviation, ranking, and [H⁺] fold differences.',
  },
  {
    step: '04',
    title: 'Export Exhibition Reports',
    detail: 'Generate formatted PDF laboratory reports and JSON data backups directly from your browser ready for presentation.',
  },
];

const PREVIEW_COLLECTIONS = [
  {
    title: 'Citrus Fruits',
    subtitle: 'Lemon · Orange',
    range: 'pH 2.0 – 4.2',
    note: 'High citric acid concentration places fresh citrus among the lowest pH foods in the library.',
    image: STUDIO_IMAGES.fruitCitrus,
    alt: 'Sliced lemon and orange with juice droplets next to clear glass petri dishes',
  },
  {
    title: 'Berries & Tropicals',
    subtitle: 'Pomegranate · Grapes · Mango · Pineapple · Watermelon',
    range: 'pH 2.9 – 5.6',
    note: 'Organic acids vary widely from tart pomegranate arils to high-water, mildly acidic watermelon.',
    image: STUDIO_IMAGES.fruitBerryTropical,
    alt: 'Pomegranate seeds, grapes, mango, pineapple, and watermelon arranged in glass specimen dishes',
  },
  {
    title: 'Root & Fruiting Vegetables',
    subtitle: 'Tomato · Carrot · Beetroot',
    range: 'pH 4.1 – 6.6',
    note: 'Tomato sits distinctly more acidic than sweet root extracts like carrot and deep magenta beetroot.',
    image: STUDIO_IMAGES.vegRedOrange,
    alt: 'Tomato, carrot, and beetroot slices beside small glass sample vials of natural juice',
  },
  {
    title: 'Leafy & Green Produce',
    subtitle: 'Cucumber · Spinach · Cabbage · Bitter Gourd · Pumpkin',
    range: 'pH 4.9 – 6.8',
    note: 'Low organic acid levels keep most leafy and watery vegetables closer to the neutral boundary.',
    image: STUDIO_IMAGES.vegGreenFresh,
    alt: 'Cucumber slices, spinach leaves, cabbage wedge, bitter gourd, and pumpkin piece on light slate',
  },
];

export function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F5F8FC] text-[#101E30] dark:bg-[#0B1522] dark:text-[#EEF3FA]">
      {/* Strictly 3-zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#DCE4EE] bg-white/95 backdrop-blur-sm dark:border-[#22344D] dark:bg-[#101E30]/95">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 md:px-8">
          {/* Zone 1: Brand wordmark + logo mark */}
          <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <AcidSenseLogoMark size={28} />
            <span className="font-display text-lg font-bold tracking-tight text-[#101E30] dark:text-white">
              AcidSense
            </span>
          </Link>

          {/* Zone 2: 5 clean single-line text links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569] dark:text-[#CBD5E1]">
            <a href="#introduction" className="hover:text-[#101E30] hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-white">
              Overview
            </a>
            <a href="#ph-scale" className="hover:text-[#101E30] hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-white">
              pH Scale
            </a>
            <a href="#features" className="hover:text-[#101E30] hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-white">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#101E30] hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-white">
              Workflow
            </a>
            <a href="#samples" className="hover:text-[#101E30] hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-white">
              Samples
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/dashboard"
              className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-[#101E30] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1B314E] whitespace-nowrap shrink-0 dark:bg-[#24C6A5] dark:text-[#101E30] dark:hover:bg-[#1DB394]"
            >
              <span>Open Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="rounded-lg p-2 text-[#475569] hover:bg-[#EEF3F9] md:hidden dark:text-[#CBD5E1] dark:hover:bg-[#1A2D46]"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <nav className="border-t border-[#DCE4EE] bg-white px-5 py-4 md:hidden dark:border-[#22344D] dark:bg-[#101E30]">
            <div className="flex flex-col gap-3 text-sm font-medium text-[#334155] dark:text-[#CBD5E1]">
              <a href="#introduction" onClick={() => setMobileMenuOpen(false)}>Overview</a>
              <a href="#ph-scale" onClick={() => setMobileMenuOpen(false)}>pH Scale</a>
              <a href="#features" onClick={() => setMobileMenuOpen(false)}>Features</a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>Workflow</a>
              <a href="#samples" onClick={() => setMobileMenuOpen(false)}>Samples</a>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-[#101E30] px-4 py-2.5 text-sm font-semibold text-white dark:bg-[#24C6A5] dark:text-[#101E30]"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </nav>
        )}
      </header>

      {/* Hero Section — Balanced 2-column split */}
      <section className="mx-auto max-w-6xl px-5 pt-10 pb-12 md:px-8 md:pt-14 md:pb-16">
        <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-medium text-[#4E6278] dark:text-[#94A3B8]">
              Smart pH Analysis Platform · Browser-Based Science Tool
            </p>
            <h1
              className="mt-4 font-display text-4xl font-bold leading-[1.12] tracking-tight text-[#101E30] sm:text-5xl dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Understand Acidity. Discover Science.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
              AcidSense is a self-contained scientific workspace for recording, classifying, comparing, and reporting pH measurements across fruit and vegetable juices — powered entirely inside your browser with no backend or external hardware required.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-[#24C6A5] px-6 py-3 text-sm font-semibold text-[#101E30] transition-colors hover:bg-[#1EB394] whitespace-nowrap"
              >
                <span>Enter Analysis Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/library"
                className="text-sm font-semibold text-[#101E30] underline decoration-[#CBD5E1] underline-offset-4 transition-colors hover:decoration-[#101E30] whitespace-nowrap dark:text-[#EEF3FA] dark:decoration-[#475569] dark:hover:decoration-white"
              >
                Browse Juice Library
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-64 w-full overflow-hidden rounded-xl border border-[#DCE4EE] bg-[#E2E8F0] sm:h-80 lg:h-full lg:min-h-[380px] dark:border-[#243852] dark:bg-[#132236]">
              <img
                src={STUDIO_IMAGES.heroLab}
                alt="Laboratory beakers containing beetroot, orange, and lemon juice on a cool slate bench"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        </div>

        {/* Full-width quantitative summary strip below hero */}
        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-b border-[#DCE4EE] py-6 sm:grid-cols-4 dark:border-[#22344D]">
          <div>
            <div className="font-mono text-2xl font-semibold tabular-nums text-[#101E30] dark:text-white">
              {JUICE_LIBRARY.length}
            </div>
            <div className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
              Fruit & vegetable references
            </div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold tabular-nums text-[#101E30] dark:text-white">
              0.0 – 14.0
            </div>
            <div className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
              Calibrated logarithmic scale
            </div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold tabular-nums text-[#101E30] dark:text-white">
              Local
            </div>
            <div className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
              Saved in browser LocalStorage
            </div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold tabular-nums text-[#101E30] dark:text-white">
              PDF + JSON
            </div>
            <div className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
              Client-side reports & backups
            </div>
          </div>
        </div>
      </section>

      {/* Project Introduction */}
      <section id="introduction" className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-7">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#101E30] dark:text-white">
              Designed for accurate classroom and exhibition science
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
              Fresh fruit and vegetable juices span nearly five full pH units — from citric-rich lemon juice near pH 2.2 to buffered spinach extract close to neutral pH 6.8. AcidSense helps students distinguish reference literature values from their own recorded trials, compute accurate logarithmic differences in hydrogen ion concentration [H⁺], and turn raw notebook readings into clear visual evidence.
            </p>
            <div className="mt-6 grid gap-6 border-t border-[#DCE4EE] pt-6 sm:grid-cols-2 dark:border-[#22344D]">
              <div>
                <h3 className="font-display text-sm font-semibold text-[#101E30] dark:text-white">
                  Zero external dependencies
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                  Every calculation, chart, observation rule, and PDF download executes locally in your browser without accounts, sensors, or databases.
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-[#101E30] dark:text-white">
                  Logarithmic precision
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                  Clearly separates repeated-reading arithmetic means from hydrogen-ion weighted averages so physical mixtures are never misrepresented.
                </p>
              </div>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="h-64 overflow-hidden rounded-xl border border-[#DCE4EE] bg-[#E2E8F0] lg:h-full lg:min-h-[290px] dark:border-[#243852] dark:bg-[#132236]">
              <img
                src={STUDIO_IMAGES.labRack}
                alt="Seven glass laboratory test tubes holding colorful natural fruit and vegetable juices"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Scientific pH Scale */}
      <section id="ph-scale" className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
        <PhScaleInteractive />
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            Platform capabilities
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#101E30] dark:text-white">
            Everything needed from first reading to printed report
          </h2>
        </div>

        <div className="mt-10 grid gap-x-10 gap-y-8 border-t border-[#DCE4EE] pt-8 sm:grid-cols-2 lg:grid-cols-3 dark:border-[#22344D]">
          {FEATURES.map((feat) => (
            <div key={feat.index} className="flex flex-col">
              <span className="font-mono text-xs font-medium tabular-nums text-[#24C6A5]">
                {feat.index}.
              </span>
              <h3 className="mt-2 font-display text-lg font-semibold text-[#101E30] dark:text-white">
                {feat.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                {feat.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-t border-b border-[#DCE4EE] bg-white dark:border-[#22344D] dark:bg-[#101E30]">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-18">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              Experimental workflow
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#101E30] dark:text-white">
              How AcidSense works
            </h2>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => (
              <div key={item.step} className="border-t border-[#DCE4EE] pt-5 dark:border-[#243852]">
                <div className="font-mono text-2xl font-semibold tabular-nums text-[#6686D9]">
                  {item.step}
                </div>
                <h3 className="mt-3 font-display text-base font-semibold text-[#101E30] dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sample Preview Section */}
      <section id="samples" className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-18">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              Reference library preview · 8 fruits · 8 vegetables
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#101E30] dark:text-white">
              Botanical juice specimen groups
            </h2>
          </div>
          <Link
            to="/library"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101E30] hover:text-[#24C6A5] whitespace-nowrap dark:text-[#EEF3FA] dark:hover:text-[#24C6A5]"
          >
            <span>Explore all 16 samples</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PREVIEW_COLLECTIONS.map((group) => (
            <Link
              key={group.title}
              to="/library"
              className="group flex flex-col overflow-hidden rounded-xl border border-[#DCE4EE] bg-white transition-colors hover:border-[#24C6A5] dark:border-[#243852] dark:bg-[#132236] dark:hover:border-[#24C6A5]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#E2E8F0] dark:bg-[#0E1A2B]">
                <img
                  src={group.image}
                  alt={group.alt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-[#101E30] dark:text-white">
                    {group.title}
                  </h3>
                  <span className="font-mono text-xs tabular-nums text-[#0F766E] dark:text-[#24C6A5] shrink-0">
                    {group.range}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">{group.subtitle}</p>
                <p className="mt-3 text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                  {group.note}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-14 rounded-xl bg-[#101E30] px-6 py-10 text-center text-white md:px-12 md:py-12 dark:border dark:border-[#243852] dark:bg-[#132236]">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Ready to analyse your juice readings?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#CBD5E1]">
            Start with the pre-loaded starter exhibition readings stored locally in your browser, or clear them and enter your own experimental trials.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-lg bg-[#24C6A5] px-6 py-3 text-sm font-semibold text-[#101E30] transition-colors hover:bg-[#1EB394] whitespace-nowrap"
            >
              <span>Launch AcidSense Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/experiments/new"
              className="rounded-lg border border-white/25 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10 whitespace-nowrap"
            >
              Log New Experiment
            </Link>
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="border-t border-[#DCE4EE] bg-white dark:border-[#22344D] dark:bg-[#101E30]">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-8 sm:flex-row sm:items-center sm:justify-between md:px-8">
          <div className="flex items-center gap-3">
            <AcidSenseLogoMark size={26} />
            <div>
              <div className="font-display text-sm font-bold text-[#101E30] dark:text-white">
                AcidSense
              </div>
              <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                Understand Acidity. Discover Science.
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-[#64748B] dark:text-[#94A3B8]">
            <Link to="/dashboard" className="hover:text-[#101E30] dark:hover:text-white">Dashboard</Link>
            <Link to="/library" className="hover:text-[#101E30] dark:hover:text-white">Juice Library</Link>
            <Link to="/compare" className="hover:text-[#101E30] dark:hover:text-white">Compare</Link>
            <Link to="/reports" className="hover:text-[#101E30] dark:hover:text-white">PDF Reports</Link>
            <Link to="/data" className="hover:text-[#101E30] dark:hover:text-white">Local Data</Link>
          </div>
        </div>
        <div className="border-t border-[#EEF3F9] px-5 py-4 text-center text-[11px] text-[#64748B] dark:border-[#1B2D45] dark:text-[#94A3B8]">
          All experimental records are stored locally in this browser via LocalStorage and are not synchronised across devices.
        </div>
      </footer>
    </div>
  );
}
