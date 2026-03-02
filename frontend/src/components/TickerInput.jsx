import React, { useState } from 'react';

const POPULAR = ['AAPL', 'MSFT', 'TSLA', 'GOOGL', 'AMZN', 'NVDA', 'XOM', 'JPM'];

export default function TickerInput({ onAnalyze, loading }) {
  const [ticker, setTicker] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const t = ticker.trim().toUpperCase();
    if (t) onAnalyze(t);
  };

  const handleQuick = (t) => {
    setTicker(t);
    onAnalyze(t);
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.hero}>
        <div style={styles.badge}>🤖 AI-Powered</div>
        <h1 style={styles.title}>Stock Analyzer</h1>
        <p style={styles.subtitle}>
          Enter any stock ticker and get an instant AI-powered analysis,<br/>
          beginner-friendly explanation, score, and recommendation.
        </p>
      </div>

      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.inputRow}>
          <input
            style={styles.input}
            value={ticker}
            onChange={e => setTicker(e.target.value.toUpperCase())}
            placeholder="Enter ticker... e.g. AAPL"
            maxLength={10}
            autoFocus
          />
          <button
            type="submit"
            style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }}
            disabled={loading || !ticker.trim()}
          >
            {loading ? (
              <span style={styles.spinnerWrap}>
                <span style={styles.spinner}/>
                Analyzing...
              </span>
            ) : 'Analyze →'}
          </button>
        </div>
      </form>

      <div style={styles.quickSection}>
        <span style={styles.quickLabel}>Popular:</span>
        <div style={styles.quickRow}>
          {POPULAR.map(t => (
            <button
              key={t}
              style={styles.quickBtn}
              onClick={() => handleQuick(t)}
              disabled={loading}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    padding: '60px 20px 40px',
    textAlign: 'center',
    maxWidth: 700,
    margin: '0 auto',
  },
  hero: { marginBottom: 32 },
  badge: {
    display: 'inline-block',
    background: 'rgba(59,130,246,0.15)',
    border: '1px solid rgba(59,130,246,0.4)',
    color: '#60a5fa',
    borderRadius: 20,
    padding: '4px 14px',
    fontSize: 13,
    fontWeight: 600,
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 'clamp(32px, 6vw, 52px)',
    fontWeight: 700,
    background: 'linear-gradient(135deg, #f1f5f9 0%, #60a5fa 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: 16,
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: 16,
    lineHeight: 1.7,
  },
  form: { marginBottom: 24 },
  inputRow: {
    display: 'flex',
    gap: 10,
    maxWidth: 540,
    margin: '0 auto',
  },
  input: {
    flex: 1,
    background: '#1e293b',
    border: '2px solid #334155',
    borderRadius: 12,
    padding: '14px 18px',
    color: '#f1f5f9',
    fontSize: 18,
    fontWeight: 600,
    letterSpacing: 2,
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  btn: {
    background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
    color: 'white',
    border: 'none',
    borderRadius: 12,
    padding: '14px 24px',
    fontSize: 15,
    fontWeight: 600,
    whiteSpace: 'nowrap',
    transition: 'transform 0.1s, box-shadow 0.2s',
    boxShadow: '0 4px 16px rgba(59,130,246,0.4)',
  },
  spinnerWrap: { display: 'flex', alignItems: 'center', gap: 8 },
  spinner: {
    width: 16,
    height: 16,
    border: '2px solid rgba(255,255,255,0.3)',
    borderTop: '2px solid white',
    borderRadius: '50%',
    display: 'inline-block',
    animation: 'spin 0.7s linear infinite',
  },
  quickSection: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  quickLabel: { color: '#64748b', fontSize: 13, fontWeight: 500 },
  quickRow: { display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  quickBtn: {
    background: '#1e293b',
    border: '1px solid #334155',
    color: '#94a3b8',
    borderRadius: 8,
    padding: '5px 12px',
    fontSize: 13,
    fontWeight: 600,
    transition: 'background 0.15s, color 0.15s',
  },
};
