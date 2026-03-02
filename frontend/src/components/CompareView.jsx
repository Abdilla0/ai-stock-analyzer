import React, { useState } from 'react';
import { compareStocks, getScoreColor, getRiskColor, getRecommendationColor } from '../utils/api';

export default function CompareView() {
  const [tickers, setTickers] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCompare = async () => {
    const tickerList = tickers.split(',').map(t => t.trim().toUpperCase()).filter(Boolean);
    if (tickerList.length < 2) {
      setError('Enter at least 2 tickers separated by commas.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await compareStocks(tickerList);
      setResults(data.comparison);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.title}>⚡ Multi-Stock Comparison</div>
      <div style={styles.inputRow}>
        <input
          style={styles.input}
          placeholder="e.g. AAPL, MSFT, GOOGL"
          value={tickers}
          onChange={e => setTickers(e.target.value.toUpperCase())}
        />
        <button style={styles.btn} onClick={handleCompare} disabled={loading}>
          {loading ? 'Comparing...' : 'Compare'}
        </button>
      </div>
      {error && <div style={styles.error}>{error}</div>}

      {results && (
        <div style={styles.table}>
          <div style={styles.tableHeader}>
            {['Ticker', 'Company', 'Price', 'Score', 'Risk', 'Trend', 'Rec', 'P/E', 'Dividend'].map(h => (
              <div key={h} style={styles.th}>{h}</div>
            ))}
          </div>
          {results.map((r, i) => r.error ? (
            <div key={i} style={styles.tableRow}>
              <div style={{ color: '#ef4444', gridColumn: '1 / -1' }}>{r.ticker}: {r.error}</div>
            </div>
          ) : (
            <div key={i} style={styles.tableRow}>
              <div style={{ color: '#3b82f6', fontWeight: 700 }}>{r.ticker}</div>
              <div style={styles.td}>{r.company_name?.split(' ').slice(0, 2).join(' ')}</div>
              <div style={styles.td}>${r.price}</div>
              <div style={{ ...styles.td, color: getScoreColor(r.score), fontWeight: 700 }}>{r.score}</div>
              <div style={{ ...styles.td, color: getRiskColor(r.risk_level) }}>{r.risk_level}</div>
              <div style={styles.td}>{r.trend}</div>
              <div style={{ ...styles.td, color: getRecommendationColor(r.recommendation), fontWeight: 600 }}>{r.recommendation}</div>
              <div style={styles.td}>{r.pe_ratio ?? 'N/A'}</div>
              <div style={styles.td}>{r.dividend_yield ? `${r.dividend_yield}%` : 'None'}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  wrapper: {
    background: '#1e293b',
    borderRadius: 16,
    padding: 24,
    border: '1px solid #334155',
  },
  title: { fontSize: 16, fontWeight: 600, color: '#f1f5f9', marginBottom: 14 },
  inputRow: { display: 'flex', gap: 10, marginBottom: 12 },
  input: {
    flex: 1,
    background: '#0f172a',
    border: '1px solid #334155',
    borderRadius: 10,
    padding: '10px 14px',
    color: '#f1f5f9',
    fontSize: 14,
    outline: 'none',
  },
  btn: {
    background: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: 10,
    padding: '10px 20px',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },
  error: { color: '#ef4444', fontSize: 13, marginBottom: 10 },
  table: { overflowX: 'auto' },
  tableHeader: {
    display: 'grid',
    gridTemplateColumns: 'repeat(9, 1fr)',
    gap: 8,
    padding: '8px 0',
    borderBottom: '1px solid #334155',
    marginBottom: 8,
  },
  tableRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(9, 1fr)',
    gap: 8,
    padding: '10px 0',
    borderBottom: '1px solid #1e293b',
    alignItems: 'center',
  },
  th: { fontSize: 11, color: '#64748b', fontWeight: 600 },
  td: { fontSize: 13, color: '#cbd5e1' },
};
