import { useMemo, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useDataset } from './hooks/useDataset';
import { deriveKpiCards, deriveDrillDown } from './lib/kpiEngine';
import { KpiCardComponent } from './components/KpiCardComponent';
import { DrillDown } from './components/DrillDown';
import { useTheme } from './context/ThemeContext';
import type { KpiName } from './types';

function LoadingScreen() {
  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <div className="loading-logo">◈</div>
      <div className="loading-text">Loading NorthStar Analytics</div>
      <div className="loading-bar"><div className="loading-bar-fill" /></div>
    </div>
  );
}

function ErrorScreen({ message }: { message: string }) {
  return (
    <div className="error-screen" role="alert">
      <div className="error-icon">⚠</div>
      <h2>Failed to load data</h2>
      <p>{message}</p>
    </div>
  );
}

export default function App() {
  const { rows, status, error } = useDataset();
  const [activeKpi, setActiveKpi] = useState<KpiName | null>(null);
  const { theme, toggleTheme } = useTheme();

  const cards = useMemo(() => {
    if (rows.length === 0) return [];
    return deriveKpiCards(rows);
  }, [rows]);

  const drillData = useMemo(() => {
    if (!activeKpi || rows.length === 0) return null;
    return deriveDrillDown(rows, activeKpi);
  }, [activeKpi, rows]);

  if (status === 'loading' || status === 'idle') return <LoadingScreen />;
  if (status === 'error') return <ErrorScreen message={error ?? 'Unknown error'} />;

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <span className="header-logo">◈</span>
          <div>
            <div className="header-brand">NorthStar Analytics</div>
            <div className="header-subtitle">Executive KPI Dashboard · 4QFY26</div>
          </div>
        </div>
        <div className="header-right">
          <button 
            className="theme-toggle" 
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? (
              <Moon size={18} strokeWidth={1.5} />
            ) : (
              <Sun size={18} strokeWidth={1.5} />
            )}
          </button>
          <span className="header-badge">Live</span>
          <span className="header-period">4QFY26 — Current Quarter</span>
        </div>
      </header>

      <main className="app-main">
        {activeKpi && drillData ? (
          <DrillDown data={drillData} onBack={() => setActiveKpi(null)} />
        ) : (
          <>
            <div className="grid-intro">
              <h1 className="grid-title">Key Performance Indicators</h1>
              <p className="grid-desc">Select any card to explore the underlying story</p>
            </div>
            <div className="kpi-grid" role="list">
              {cards.map((card) => (
                <div key={card.id} role="listitem">
                  <KpiCardComponent
                    card={card}
                    onClick={() => setActiveKpi(card.id)}
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
