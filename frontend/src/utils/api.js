// utils/api.js — Centralized API calls to Django backend

const BASE_URL = process.env.REACT_APP_API_URL || '/api';

export async function analyzeStock(ticker) {
  const res = await fetch(`${BASE_URL}/analyze?ticker=${encodeURIComponent(ticker)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Analysis failed');
  return data;
}

export async function fetchNews(ticker) {
  const res = await fetch(`${BASE_URL}/news?ticker=${encodeURIComponent(ticker)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch news');
  return data;
}

export async function compareStocks(tickers) {
  const param = tickers.join(',');
  const res = await fetch(`${BASE_URL}/compare?tickers=${encodeURIComponent(param)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Comparison failed');
  return data;
}

export function formatNumber(n) {
  if (n === null || n === undefined) return 'N/A';
  if (Math.abs(n) >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (Math.abs(n) >= 1e9)  return `$${(n / 1e9).toFixed(2)}B`;
  if (Math.abs(n) >= 1e6)  return `$${(n / 1e6).toFixed(2)}M`;
  return `$${n.toLocaleString()}`;
}

export function getRiskColor(risk) {
  if (risk === 'Low')    return '#22c55e';
  if (risk === 'Medium') return '#f59e0b';
  if (risk === 'High')   return '#ef4444';
  return '#94a3b8';
}

export function getTrendColor(trend) {
  if (trend?.includes('Bullish')) return '#22c55e';
  if (trend?.includes('Bearish')) return '#ef4444';
  return '#f59e0b';
}

export function getRecommendationColor(rec) {
  if (rec === 'Strong Buy') return '#22c55e';
  if (rec === 'Buy')        return '#4ade80';
  if (rec === 'Hold')       return '#f59e0b';
  if (rec === 'Caution')    return '#f97316';
  if (rec === 'Avoid')      return '#ef4444';
  return '#94a3b8';
}

export function getScoreColor(score) {
  if (score >= 75) return '#22c55e';
  if (score >= 60) return '#84cc16';
  if (score >= 45) return '#f59e0b';
  if (score >= 30) return '#f97316';
  return '#ef4444';
}
