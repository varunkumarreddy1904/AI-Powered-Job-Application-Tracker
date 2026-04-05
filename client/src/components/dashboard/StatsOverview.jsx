/**
 * StatsOverview Component
 * 
 * Displays four stat cards showing the count of applications by status.
 * Each card has a distinct gradient color matching its status.
 */

import React from 'react';

const STATS_CONFIG = [
  { status: 'Applied', color: '#3b82f6', gradient: 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(59,130,246,0.05))', border: 'rgba(59,130,246,0.3)', icon: '📤' },
  { status: 'Interview', color: '#f59e0b', gradient: 'linear-gradient(135deg, rgba(245,158,11,0.15), rgba(245,158,11,0.05))', border: 'rgba(245,158,11,0.3)', icon: '🎤' },
  { status: 'Offer', color: '#10b981', gradient: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(16,185,129,0.05))', border: 'rgba(16,185,129,0.3)', icon: '🎉' },
  { status: 'Rejected', color: '#ef4444', gradient: 'linear-gradient(135deg, rgba(239,68,68,0.15), rgba(239,68,68,0.05))', border: 'rgba(239,68,68,0.3)', icon: '❌' },
];

export default function StatsOverview({ applications }) {
  const getCounts = (status) => applications.filter((app) => app.status === status).length;
  const total = applications.length;

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '1.5rem',
      }}
    >
      {/* Total card */}
      <div
        className="glass-card"
        style={{
          padding: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(99,102,241,0.05))',
            border: '1px solid rgba(99,102,241,0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.25rem',
          }}
        >
          📊
        </div>
        <div>
          <p style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 500 }}>Total</p>
          <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#e2e8f0' }}>{total}</p>
        </div>
      </div>

      {/* Status cards */}
      {STATS_CONFIG.map(({ status, color, gradient, border, icon }) => (
        <div
          key={status}
          className="glass-card"
          style={{
            padding: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: gradient,
              border: `1px solid ${border}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.25rem',
            }}
          >
            {icon}
          </div>
          <div>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 500 }}>{status}</p>
            <p style={{ fontSize: '1.5rem', fontWeight: 700, color: color }}>{getCounts(status)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
