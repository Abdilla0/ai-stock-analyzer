import React, { useState } from 'react';
import TickerInput from './components/TickerInput';
import ScoreCard from './components/ScoreCard';
import StockChart from './components/StockChart';
import FinancialCards from './components/FinancialCards';
import AIReport from './components/AIReport';
import CompareView from './components/CompareView';
import { analyzeStock } from './utils/api';

const TABS = ['Analysis', 'Compare'];

export default function App() {
  const [activeTab, setActiveTab] = useState('Analysis');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastTicker, setLastTicker] = useState('');

  const handleAnalyze = async (ticker) => {
    setLoading(true);
    setError('');
    setData(null);
    setLastTicker(ticker);
    setActiveTab('Analysis');
    try {
      const result = await analyzeStock(ticker);
      setData(result);
    } catch (e) {
      setError(e.message || 'Analysis failed. Please check the ticker and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.app}>
      {/* Navigation */}
      <nav style={styles.nav}>
        <div style={styles.navInner}>
          <div style={styles.logo}>
            <span style={styles.logoIcon}>📈</span>
            <span style={styles.logoText}>StockAI</span>
          </div>
          <div style={styles.navTabs}>
            {TABS.map(tab => (
              <button
                key={tab}
                style={{ ...styles.navTab, ...(activeTab === tab ? styles.navTabActive : {}) }}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          <div style={styles.navRight}>
            <span style={styles.poweredBy}>Powered by yFinance + OpenAI</span>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main style={styles.main}>
        {activeTab === 'Analysis' && (
          <>
            {/* Search */}
            <TickerInput onAnalyze={handleAnalyze} loading={loading} />

            {/* Error */}
            {error && (
              <div style={styles.errorBox} className="fade-in">
                <span style={{ fontSize: 20 }}>⚠️</span>
                <div>
                  <div style={styles.errorTitle}>Analysis Failed</div>
                  <div style={styles.errorMsg}>{error}</div>
                </div>
              </div>
            )}

            {/* Loading skeleton */}
            {loading && (
              <div style={styles.loading} className="fade-in">
                <div style={styles.loadingSpinner}/>
                <div style={styles.loadingText}>Analyzing {lastTicker}...</div>
                <div style={styles.loadingSteps}>
                  {['Fetching price data', 'Running scoring engine', 'Generating AI explanation'].map((step, i) => (
                    <div key={i} style={{ ...styles.loadingStep, animationDelay: `${i * 0.5}s` }}>
                      {step}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Results */}
            {data && !loading && (
              <div style={styles.results}>
                <ScoreCard data={data} />
                <StockChart
                  history={data.history}
                  ticker={data.ticker}
                  currentPrice={data.price}
                />
                <FinancialCards data={data} />
                <AIReport data={data} />
              </div>
            )}

            {/* Empty state */}
            {!data && !loading && !error && (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>🔎</div>
                <div style={styles.emptyTitle}>Search for any stock</div>
                <div style={styles.emptyText}>
                  Enter a ticker symbol above to get AI-powered analysis, scoring, and beginner-friendly explanations.
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === 'Compare' && (
          <div style={styles.comparePage}>
            <div style={styles.compareHeader}>
              <h2 style={styles.compareTitle}>Multi-Stock Comparison</h2>
              <p style={styles.compareSubtitle}>Compare up to 5 stocks side by side</p>
            </div>
            <CompareView />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={styles.footer}>
        <div>AI Stock Analyzer · For educational purposes only · Not financial advice</div>
        <div>Built with Django + React + yFinance + OpenAI</div>
      </footer>
    </div>
  );
}

const styles = {
  app: { minHeight: '100vh', display: 'flex', flexDirection: 'column' },
  nav: {
    position: 'sticky',
    top: 0,
    zIndex: 100,
    background: 'rgba(15,23,42,0.95)',
    borderBottom: '1px solid #1e293b',
    backdropFilter: 'blur(12px)',
  },
  navInner: {
    maxWidth: 1100,
    margin: '0 auto',
    padding: '0 20px',
    height: 60,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  logo: { display: 'flex', alignItems: 'center', gap: 8 },
  logoIcon: { fontSize: 22 },
  logoText: { fontSize: 18, fontWeight: 700, color: '#f1f5f9', fontFamily: "'Space Grotesk', sans-serif" },
  navTabs: { display: 'flex', gap: 4 },
  navTab: {
    background: 'transparent',
    border: 'none',
    color: '#64748b',
    padding: '6px 14px',
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 500,
    transition: 'all 0.15s',
  },
  navTabActive: { background: '#1e293b', color: '#f1f5f9' },
  navRight: {},
  poweredBy: { fontSize: 12, color: '#334155' },
  main: { flex: 1, maxWidth: 1100, margin: '0 auto', width: '100%', padding: '0 20px' },
  errorBox: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 14,
    background: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.3)',
    borderRadius: 12,
    padding: 20,
    maxWidth: 600,
    margin: '0 auto 32px',
  },
  errorTitle: { color: '#ef4444', fontWeight: 600, marginBottom: 4 },
  errorMsg: { color: '#fca5a5', fontSize: 14 },
  loading: {
    textAlign: 'center',
    padding: '60px 20px',
  },
  loadingSpinner: {
    width: 48,
    height: 48,
    border: '3px solid #1e293b',
    borderTop: '3px solid #3b82f6',
    borderRadius: '50%',
    margin: '0 auto 20px',
    animation: 'spin 0.8s linear infinite',
  },
  loadingText: { fontSize: 18, fontWeight: 600, color: '#f1f5f9', marginBottom: 16 },
  loadingSteps: { display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' },
  loadingStep: {
    fontSize: 13,
    color: '#64748b',
    animation: 'pulse 1.5s ease-in-out infinite',
  },
  results: {
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
    paddingBottom: 60,
  },
  emptyState: {
    textAlign: 'center',
    padding: '80px 20px',
    maxWidth: 400,
    margin: '0 auto',
  },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: 600, color: '#94a3b8', marginBottom: 10 },
  emptyText: { color: '#475569', fontSize: 14, lineHeight: 1.7 },
  comparePage: { padding: '40px 0 60px' },
  compareHeader: { textAlign: 'center', marginBottom: 32 },
  compareTitle: { fontSize: 28, fontWeight: 700, color: '#f1f5f9', marginBottom: 8 },
  compareSubtitle: { color: '#64748b', fontSize: 15 },
  footer: {
    borderTop: '1px solid #1e293b',
    padding: '20px',
    textAlign: 'center',
    color: '#334155',
    fontSize: 12,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
};
