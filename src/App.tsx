import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { AcidSenseProvider } from './context/AcidSenseContext';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ComparePage } from './pages/ComparePage';
import { DashboardPage } from './pages/DashboardPage';
import { DataManagementPage } from './pages/DataManagementPage';
import { ExperimentFormPage } from './pages/ExperimentFormPage';
import { HistoryPage } from './pages/HistoryPage';
import { JuiceLibraryPage } from './pages/JuiceLibraryPage';
import { LandingPage } from './pages/LandingPage';
import { ReportsPage } from './pages/ReportsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AcidSenseProvider>
      <HashRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/dashboard"
            element={
              <AppShell>
                <DashboardPage />
              </AppShell>
            }
          />
          <Route
            path="/library"
            element={
              <AppShell>
                <JuiceLibraryPage />
              </AppShell>
            }
          />
          <Route
            path="/experiments/new"
            element={
              <AppShell>
                <ExperimentFormPage />
              </AppShell>
            }
          />
          <Route
            path="/experiments/edit/:id"
            element={
              <AppShell>
                <ExperimentFormPage />
              </AppShell>
            }
          />
          <Route
            path="/compare"
            element={
              <AppShell>
                <ComparePage />
              </AppShell>
            }
          />
          <Route
            path="/analytics"
            element={
              <AppShell>
                <AnalyticsPage />
              </AppShell>
            }
          />
          <Route
            path="/history"
            element={
              <AppShell>
                <HistoryPage />
              </AppShell>
            }
          />
          <Route
            path="/reports"
            element={
              <AppShell>
                <ReportsPage />
              </AppShell>
            }
          />
          <Route
            path="/data"
            element={
              <AppShell>
                <DataManagementPage />
              </AppShell>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AcidSenseProvider>
  );
}
