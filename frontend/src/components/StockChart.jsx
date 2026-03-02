import React, { useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts';

const PERIODS = [
  { label: '1M',  days: 30 },
  { label: '3M',  days: 90 },
  { label: '6M',  days: 180 },
  { label: '1Y',  days: 365 },
];

export default function StockChart({ history, ticker, currentPrice }) {
  const [period, setPeriod] = useState(90);

  if (!history || history.length === 0) {
    return (
      <div style={styles.wrapper}>
        <div style={styles.title}>📈 Price History</div>
        <div style={styles.empty}>No historical data available.</div>
      </div>
    );
  }

  const filtered = history.slice(-period);
  const firstPrice = filtered[0]?.close || 0;
  const isPositive = currentPrice >= firstPrice;
  const change = ((currentPrice - firstPrice) / firstPrice * 100).toFixed(2);
  const chartColor = isPositive ? '#22c55e' : '#ef4444';

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
      return (
        <div style={styles.tooltip}>
          <div style={styles.tooltipDate}>{label}</div>
          <div style={{ ...styles.tooltipPrice, color: chartColor }}>
            ${payload[0].value?.toFixed(2)}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={styles.wrapper} className="fade-in">
      <div style={styles.header}>
        <div>
          <div style={styles.title}>📈 Price History — {ticker}</div>
          <div style={{ ...styles.change, color: chartColor }}>
            {isPositive ? '▲' : '▼'} {Math.abs(change)}% over selected period
          </div>
        </div>
        <div style={styles.periods}>
          {PERIODS.map(p => (
            <button
              key={p.days}
              onClick={() => setPeriod(p.days)}
              style={{
                ...styles.periodBtn,
                ...(period === p.days ? styles.periodActive : {}),
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={filtered} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={chartColor} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={chartColor} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false}/>
          <XAxis
            dataKey="date"
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={d => d.slice(5)} // MM-DD
            interval={Math.floor(filtered.length / 6)}
          />
          <YAxis
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={v => `$${v}`}
            domain={['auto', 'auto']}
            width={55}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="close"
            stroke={chartColor}
            strokeWidth={2}
            fill="url(#colorPrice)"
            dot={false}
            activeDot={{ r: 4, fill: chartColor }}
          />
        </AreaChart>
      </ResponsiveContainer>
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
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
    flexWrap: 'wrap',
    gap: 12,
  },
  title: { fontSize: 16, fontWeight: 600, color: '#f1f5f9', marginBottom: 4 },
  change: { fontSize: 13, fontWeight: 600 },
  periods: { display: 'flex', gap: 6 },
  periodBtn: {
    background: '#0f172a',
    border: '1px solid #334155',
    color: '#64748b',
    borderRadius: 8,
    padding: '5px 12px',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  periodActive: {
    background: '#3b82f6',
    borderColor: '#3b82f6',
    color: 'white',
  },
  tooltip: {
    background: '#0f172a',
    border: '1px solid #334155',
    borderRadius: 8,
    padding: '8px 12px',
  },
  tooltipDate: { fontSize: 11, color: '#64748b', marginBottom: 3 },
  tooltipPrice: { fontSize: 15, fontWeight: 700 },
  empty: { color: '#64748b', textAlign: 'center', padding: 40 },
};
