import React from 'react';
import { getRecommendationColor } from '../utils/api';

export default function AIReport({ data }) {
  const recColor = getRecommendationColor(data.recommendation);

  return (
    <div style={styles.wrapper} className="fade-in">
      <div style={styles.header}>
        <div style={styles.titleRow}>
          <span style={styles.robotIcon}>🤖</span>
          <div>
            <div style={styles.title}>AI Analysis Report</div>
            <div style={styles.subtitle}>Beginner-friendly explanation</div>
          </div>
        </div>
        <div style={{ ...styles.recBadge, background: recColor + '20', color: recColor, borderColor: recColor + '40' }}>
          {data.recommendation}
        </div>
      </div>

      <div style={styles.explanationBox}>
        <p style={styles.explanation}>{data.ai_explanation}</p>
      </div>

      {/* Disclaimer */}
      <div style={styles.disclaimer}>
        ⚠️ <strong>Disclaimer:</strong> This analysis is for educational purposes only.
        Always do your own research and consider consulting a licensed financial advisor before investing.
        Past performance does not guarantee future results.
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    background: 'linear-gradient(135deg, #1e293b 0%, #0f1e35 100%)',
    borderRadius: 16,
    padding: 24,
    border: '1px solid #334155',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    flexWrap: 'wrap',
    gap: 12,
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  robotIcon: { fontSize: 32 },
  title: { fontSize: 18, fontWeight: 700, color: '#f1f5f9' },
  subtitle: { fontSize: 12, color: '#64748b' },
  recBadge: {
    padding: '6px 16px',
    borderRadius: 20,
    fontSize: 14,
    fontWeight: 700,
    border: '1px solid',
  },
  explanationBox: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid #334155',
    borderRadius: 12,
    padding: '16px 20px',
    marginBottom: 16,
  },
  explanation: {
    color: '#cbd5e1',
    fontSize: 15,
    lineHeight: 1.8,
  },
  disclaimer: {
    background: 'rgba(245,158,11,0.08)',
    border: '1px solid rgba(245,158,11,0.2)',
    borderRadius: 10,
    padding: '10px 14px',
    fontSize: 12,
    color: '#92400e',
    color: '#fbbf24',
    lineHeight: 1.6,
  },
};
