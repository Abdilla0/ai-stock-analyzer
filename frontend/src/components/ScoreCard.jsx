import React from 'react';
import { getScoreColor, getRiskColor, getTrendColor, getRecommendationColor } from '../utils/api';

export default function ScoreCard({ data }) {
  const scoreColor = getScoreColor(data.score);

  return (
    <div style={styles.wrapper} className="fade-in">
      {/* Company Header */}
      <div style={styles.header}>
        <div>
          <div style={styles.ticker}>{data.ticker}</div>
          <div style={styles.companyName}>{data.company_name}</div>
          <div style={styles.sector}>{data.sector} · {data.industry}</div>
        </div>
        <div style={styles.priceBlock}>
          <div style={styles.price}>${data.price?.toLocaleString()}</div>
          <div style={styles.priceLabel}>Current Price</div>
        </div>
      </div>

      {/* Score Ring + Stats */}
      <div style={styles.statsRow}>
        {/* Score Circle */}
        <div style={styles.scoreWrap}>
          <svg width="120" height="120" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="50" fill="none" stroke="#1e293b" strokeWidth="10"/>
            <circle
              cx="60" cy="60" r="50"
              fill="none"
              stroke={scoreColor}
              strokeWidth="10"
              strokeDasharray={`${2 * Math.PI * 50}`}
              strokeDashoffset={`${2 * Math.PI * 50 * (1 - data.score / 100)}`}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
              style={{ transition: 'stroke-dashoffset 1s ease' }}
            />
          </svg>
          <div style={styles.scoreOverlay}>
            <span style={{ ...styles.scoreNum, color: scoreColor }}>{data.score}</span>
            <span style={styles.scoreOf}>/100</span>
            <span style={{ ...styles.grade, color: scoreColor }}>{data.grade}</span>
          </div>
        </div>

        {/* Key Stats */}
        <div style={styles.statsGrid}>
          <Stat
            label="Recommendation"
            value={data.recommendation}
            color={getRecommendationColor(data.recommendation)}
            big
          />
          <Stat
            label="Risk Level"
            value={data.risk_level}
            color={getRiskColor(data.risk_level)}
          />
          <Stat
            label="Trend"
            value={data.trend}
            color={getTrendColor(data.trend)}
          />
          <Stat
            label="52W High"
            value={data.fifty_two_week_high ? `$${data.fifty_two_week_high}` : 'N/A'}
            color="#94a3b8"
          />
          <Stat
            label="52W Low"
            value={data.fifty_two_week_low ? `$${data.fifty_two_week_low}` : 'N/A'}
            color="#94a3b8"
          />
          <Stat
            label="Beta"
            value={data.beta ?? 'N/A'}
            color={data.beta > 1.5 ? '#ef4444' : data.beta < 0.8 ? '#22c55e' : '#f59e0b'}
          />
        </div>
      </div>

      {/* Signals */}
      {data.signals && data.signals.length > 0 && (
        <div style={styles.signals}>
          <div style={styles.signalsTitle}>Key Signals</div>
          <div style={styles.signalsList}>
            {data.signals.map((s, i) => (
              <div key={i} style={{ ...styles.signal, borderColor: signalColor(s.type) }}>
                <span style={{ color: signalColor(s.type), fontSize: 16 }}>
                  {s.type === 'positive' ? '✓' : s.type === 'negative' ? '✗' : '~'}
                </span>
                <span style={styles.signalText}>{s.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, color, big }) {
  return (
    <div style={styles.stat}>
      <div style={styles.statLabel}>{label}</div>
      <div style={{ ...styles.statValue, color, fontSize: big ? 18 : 15 }}>{value}</div>
    </div>
  );
}

function signalColor(type) {
  if (type === 'positive') return '#22c55e';
  if (type === 'negative') return '#ef4444';
  return '#f59e0b';
}

const styles = {
  wrapper: {
    background: '#1e293b',
    borderRadius: 16,
    padding: 24,
    border: '1px solid #334155',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
    gap: 16,
    flexWrap: 'wrap',
  },
  ticker: {
    fontSize: 13,
    fontWeight: 700,
    color: '#3b82f6',
    letterSpacing: 2,
    marginBottom: 4,
  },
  companyName: { fontSize: 22, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 },
  sector: { fontSize: 13, color: '#64748b' },
  priceBlock: { textAlign: 'right' },
  price: { fontSize: 28, fontWeight: 700, color: '#f1f5f9' },
  priceLabel: { fontSize: 12, color: '#64748b', marginTop: 2 },
  statsRow: {
    display: 'flex',
    gap: 24,
    alignItems: 'center',
    marginBottom: 24,
    flexWrap: 'wrap',
  },
  scoreWrap: { position: 'relative', flexShrink: 0 },
  scoreOverlay: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreNum: { fontSize: 28, fontWeight: 700, lineHeight: 1 },
  scoreOf: { fontSize: 11, color: '#64748b', lineHeight: 1, marginTop: 1 },
  grade: { fontSize: 16, fontWeight: 700, marginTop: 2 },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 12,
    flex: 1,
    minWidth: 200,
  },
  stat: {
    background: '#0f172a',
    borderRadius: 10,
    padding: '10px 14px',
  },
  statLabel: { fontSize: 11, color: '#64748b', fontWeight: 500, marginBottom: 4 },
  statValue: { fontWeight: 700 },
  signals: { borderTop: '1px solid #334155', paddingTop: 16 },
  signalsTitle: { fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 10 },
  signalsList: { display: 'flex', flexDirection: 'column', gap: 8 },
  signal: {
    display: 'flex',
    gap: 10,
    alignItems: 'flex-start',
    background: '#0f172a',
    borderRadius: 8,
    padding: '8px 12px',
    borderLeft: '3px solid',
  },
  signalText: { fontSize: 13, color: '#cbd5e1', lineHeight: 1.5 },
};
