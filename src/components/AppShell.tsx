import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Database,
  FileText,
  FlaskConical,
  GitCompare,
  History,
  LayoutDashboard,
  Menu,
  Moon,
  Plus,
  Sun,
  X,
} from 'lucide-react';
import { AcidSenseLogoMark } from './AcidSenseLogo';
import { useAcidSense } from '../context/AcidSenseContext';

interface AppShellProps {
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/library', label: 'Juice Library', icon: BookOpen },
  { to: '/experiments/new', label: 'Log Experiment', icon: FlaskConical },
  { to: '/compare', label: 'Compare Samples', icon: GitCompare },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/history', label: 'History', icon: History },
  { to: '/reports', label: 'PDF Reports', icon: FileText },
  { to: '/data', label: 'Local Data', icon: Database },
];

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Analysis Dashboard',
  '/library': 'Juice Reference Library',
  '/experiments/new': 'Log Experiment',
  '/compare': 'Sample Comparison',
  '/analytics': 'Statistical Analytics',
  '/history': 'Experiment History',
  '/reports': 'PDF Report Generator',
  '/data': 'Local Data Management',
};

export function AppShell({ children }: AppShellProps) {
  const { preferences, toggleTheme, experiments } = useAcidSense();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const pageTitle = location.pathname.startsWith('/experiments/edit/')
    ? 'Edit Experiment'
    : ROUTE_TITLES[location.pathname] ?? 'AcidSense Workspace';

  return (
    <div className="flex min-h-screen bg-[#F5F8FC] text-[#101E30] dark:bg-[#0B1522] dark:text-[#EEF3FA]">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#101E30]/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Persistent Desktop Sidebar / Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#DCE4EE] bg-white transition-transform duration-200 lg:static lg:translate-x-0 dark:border-[#22344D] dark:bg-[#101E30] ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#DCE4EE] px-5 dark:border-[#22344D]">
          <Link
            to="/"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#24C6A5] rounded"
            onClick={() => setSidebarOpen(false)}
          >
            <AcidSenseLogoMark size={28} />
            <span className="font-display text-lg font-bold tracking-tight text-[#101E30] dark:text-white">
              AcidSense
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F5F9] lg:hidden dark:hover:bg-[#1C314B]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Workspace navigation">
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#101E30] text-white dark:bg-[#24C6A5] dark:text-[#101E30]'
                        : 'text-[#475569] hover:bg-[#EEF3F9] hover:text-[#101E30] dark:text-[#CBD5E1] dark:hover:bg-[#182B44] dark:hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Bottom quiet local-storage context */}
        <div className="border-t border-[#DCE4EE] p-4 dark:border-[#22344D]">
          <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8]">
            <span>Browser storage</span>
            <span className="font-mono tabular-nums font-medium text-[#101E30] dark:text-white">
              {experiments.length} saved
            </span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
            Data stays locally in this browser. Back up via JSON anytime.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#DCE4EE] px-3 py-2 text-xs font-medium text-[#101E30] transition-colors hover:bg-[#F5F8FC] whitespace-nowrap dark:border-[#2C425E] dark:text-[#EEF3FA] dark:hover:bg-[#182B44]"
            >
              {preferences.theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-[#E5A23E]" />
                  <span>Light mode</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#6686D9]" />
                  <span>Dark mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#DCE4EE] bg-white/95 px-4 backdrop-blur-sm md:px-8 dark:border-[#22344D] dark:bg-[#101E30]/95">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-[#475569] hover:bg-[#F1F5F9] lg:hidden dark:text-[#CBD5E1] dark:hover:bg-[#182B44]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <Link
                to="/"
                className="hidden text-[#64748B] hover:text-[#101E30] sm:inline whitespace-nowrap dark:text-[#94A3B8] dark:hover:text-white"
              >
                AcidSense
              </Link>
              <span className="hidden text-[#CBD5E1] sm:inline dark:text-[#3A5373]" aria-hidden="true">/</span>
              <h1 className="truncate font-display text-base font-semibold text-[#101E30] md:text-lg dark:text-white">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              to="/experiments/new"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#24C6A5] px-3.5 py-2 text-xs font-semibold text-[#101E30] transition-colors hover:bg-[#1DB394] whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>New Reading</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
