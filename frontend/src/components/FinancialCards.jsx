import React from 'react';
import { formatNumber } from '../utils/api';

export default function FinancialCards({ data }) {
  const cards = [
    {
      label: 'Revenue',
      value: formatNumber(data.revenue),
      icon: '💵',
      desc: 'Total annual revenue',
      color: '#3b82f6',
    },
    {
      label: 'Net Income',
      value: formatNumber(data.net_income),
      icon: '📊',
      desc: 'Annual profit after expenses',
      color: data.net_income >= 0 ? '#22c55e' : '#ef4444',
    },
    {
      label: 'P/E Ratio',
      value: data.pe_ratio != null ? data.pe_ratio.toString() : 'N/A',
      icon: '📐',
      desc: 'Price ÷ Earnings per share',
      color: peColor(data.pe_ratio),
    },
    {
      label: 'Market Cap',
      value: formatNumber(data.market_cap),
      icon: '🏦',
      desc: 'Total company market value',
      color: '#a855f7',
    },
    {
      label: 'Debt / Equity',
      value: data.debt_to_equity != null ? `${data.debt_to_equity}%` : 'N/A',
      icon: '⚖️',
      desc: 'Debt level vs equity',
      color: dteColor(data.debt_to_equity),
    },
    {
      label: 'Dividend Yield',
      value: data.dividend_yield ? `${data.dividend_yield}%` : 'None',
      icon: '💰',
      desc: 'Annual dividend payment %',
      color: data.dividend_yield > 0 ? '#22c55e' : '#64748b',
    },
  ];

  return (
    <div style={styles.wrapper} className="fade-in">
      <div style={styles.sectionTitle}>💰 Financial Overview</div>
      <div style={styles.grid}>
        {cards.map((card, i) => (
          <div key={i} style={{ ...styles.card, borderColor: card.color + '30' }}>
            <div style={styles.cardIcon}>{card.icon}</div>
            <div style={styles.cardLabel}>{card.label}</div>
            <div style={{ ...styles.cardValue, color: card.color }}>{card.value}</div>
            <div style={styles.cardDesc}>{card.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function peColor(pe) {
  if (pe == null) return '#64748b';
  if (pe < 0) return '#ef4444';
  if (pe < 20) return '#22c55e';
  if (pe < 35) return '#f59e0b';
  return '#ef4444';
}

function dteColor(dte) {
  if (dte == null) return '#64748b';
  if (dte < 50) return '#22c55e';
  if (dte < 150) return '#f59e0b';
  return '#ef4444';
}

const styles = {
  wrapper: {
    background: '#1e293b',
    borderRadius: 16,
    padding: 24,
    border: '1px solid #334155',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 600,
    color: '#f1f5f9',
    marginBottom: 16,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
    gap: 12,
  },
  card: {
    background: '#0f172a',
    borderRadius: 12,
    padding: '14px 16px',
    border: '1px solid',
    transition: 'transform 0.15s',
  },
  cardIcon: { fontSize: 20, marginBottom: 8 },
  cardLabel: { fontSize: 11, color: '#64748b', fontWeight: 500, marginBottom: 4 },
  cardValue: { fontSize: 18, fontWeight: 700, marginBottom: 3 },
  cardDesc: { fontSize: 11, color: '#475569' },
};
