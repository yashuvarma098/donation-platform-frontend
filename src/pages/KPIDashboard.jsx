import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

const KPIDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/admin/stats')
      .then(res => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={styles.loading}>Loading KPIs...</div>;
  if (!stats) return null;

  const kpis = [
    {
      title: 'Registered Donors',
      value: stats.total_donors,
      icon: '👥',
      color: '#1565c0',
      desc: 'Total donors on platform',
    },
    {
      title: 'Registered NGOs',
      value: `${stats.verified_ngos} / ${stats.total_ngos}`,
      icon: '🏢',
      color: '#2d6a4f',
      desc: `${stats.verified_ngos} verified, ${stats.pending_ngos} pending`,
    },
    {
      title: 'Total Donations',
      value: stats.total_donations,
      icon: '📦',
      color: '#6a1b9a',
      desc: `${stats.completed_donations} completed, ${stats.pending_donations} pending`,
    },
    {
      title: 'Repeat Donation Rate',
      value: `${stats.repeat_donation_rate}%`,
      icon: '🔁',
      color: stats.repeat_donation_rate > 30 ? '#2e7d32' : '#e65100',
      desc: `${stats.repeat_donors} donors have donated more than once`,
    },
    {
      title: 'Avg Collection Time',
      value: stats.avg_collection_hours > 0 ? `${stats.avg_collection_hours}h` : 'N/A',
      icon: '⏱️',
      color: stats.avg_collection_hours < 48 ? '#2e7d32' : '#e65100',
      desc: stats.avg_collection_hours > 0
        ? `Average time from request to completion`
        : 'No completed donations yet',
    },
    {
      title: 'User Satisfaction',
      value: stats.avg_satisfaction_rating > 0
        ? `${stats.avg_satisfaction_rating} ⭐`
        : 'N/A',
      icon: '😊',
      color: stats.avg_satisfaction_rating >= 4 ? '#2e7d32' : '#e65100',
      desc: `Based on ${stats.total_ratings} ratings`,
    },
  ];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => navigate('/dashboard/admin')}>← Back</button>
        <h2 style={styles.title}>📊 KPI Dashboard</h2>
      </div>

      <p style={styles.subtitle}>Key Performance Indicators — Real-time platform metrics</p>

      <div style={styles.grid}>
        {kpis.map((kpi) => (
          <div key={kpi.title} style={styles.card}>
            <div style={styles.iconRow}>
              <span style={styles.icon}>{kpi.icon}</span>
              <span style={{ ...styles.value, color: kpi.color }}>{kpi.value}</span>
            </div>
            <h3 style={styles.kpiTitle}>{kpi.title}</h3>
            <p style={styles.desc}>{kpi.desc}</p>
          </div>
        ))}
      </div>

      {/* Target Indicators */}
      <div style={styles.targetsCard}>
        <h3 style={styles.targetsTitle}>🎯 Performance Targets</h3>
        <div style={styles.targetsList}>
          {[
            { label: 'Repeat Rate Target', target: '30%', current: `${stats.repeat_donation_rate}%`, met: stats.repeat_donation_rate >= 30 },
            { label: 'Collection Time Target', target: '48 hours', current: stats.avg_collection_hours > 0 ? `${stats.avg_collection_hours}h` : 'N/A', met: stats.avg_collection_hours > 0 && stats.avg_collection_hours <= 48 },
            { label: 'Satisfaction Target', target: '4.0 ⭐', current: stats.avg_satisfaction_rating > 0 ? `${stats.avg_satisfaction_rating} ⭐` : 'N/A', met: stats.avg_satisfaction_rating >= 4 },
            { label: 'NGO Verification', target: '> 0 NGOs', current: `${stats.verified_ngos} NGOs`, met: stats.verified_ngos > 0 },
          ].map((t) => (
            <div key={t.label} style={styles.targetRow}>
              <div>
                <strong style={styles.targetLabel}>{t.label}</strong>
                <p style={styles.targetDesc}>Target: {t.target} | Current: {t.current}</p>
              </div>
              <span style={{ fontSize: '20px' }}>{t.met ? '✅' : '⏳'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', background: '#f0f4f8', padding: '1.5rem', maxWidth: '900px', margin: '0 auto', boxSizing: 'border-box' },
  header: { display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' },
  title: { color: '#2d6a4f', margin: 0 },
  backBtn: { background: 'none', border: 'none', color: '#2d6a4f', cursor: 'pointer', fontSize: '14px' },
  subtitle: { color: '#888', fontSize: '14px', marginBottom: '1.5rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem', marginBottom: '1.5rem' },
  card: { background: '#fff', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  iconRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
  icon: { fontSize: '32px' },
  value: { fontSize: '28px', fontWeight: 'bold' },
  kpiTitle: { color: '#333', margin: '0 0 6px', fontSize: '15px' },
  desc: { color: '#888', fontSize: '13px', margin: 0 },
  targetsCard: { background: '#fff', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  targetsTitle: { color: '#2d6a4f', margin: '0 0 1rem' },
  targetsList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  targetRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: '#f8f9fa', borderRadius: '8px' },
  targetLabel: { fontSize: '14px', color: '#333' },
  targetDesc: { fontSize: '13px', color: '#888', margin: '4px 0 0' },
  loading: { textAlign: 'center', padding: '3rem', color: '#888' },
};

export default KPIDashboard;