import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const ImpactPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [platformImpact, setPlatformImpact] = useState(null);
  const [personalImpact, setPersonalImpact] = useState(null);
  const [adminStats, setAdminStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [shared, setShared] = useState(false);
  
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const platformRes = await API.get('/impact/platform');
      setPlatformImpact(platformRes.data);

      if (user?.role === 'donor') {
        const personalRes = await API.get('/impact/personal');
        setPersonalImpact(personalRes.data);
      }

      if (user?.role === 'admin') {
        const statsRes = await API.get('/admin/stats');
        setAdminStats(statsRes.data);
      }
    } catch (err) {
      console.error('Failed to load impact', err);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = () => {
    const text = `I've donated ${personalImpact?.total_items || 0} items through DonateConnect, saving ${personalImpact?.co2_saved_kg || 0}kg of CO2! Join me in making a difference. 🌱`;
    if (navigator.share) {
      navigator.share({ title: 'My Donation Impact', text });
    } else {
      navigator.clipboard.writeText(text);
      setShared(true);
      setTimeout(() => setShared(false), 3000);
    }
  };

  const getDashboardPath = () => `/dashboard/${user?.role}`;

  const categoryEmojis = {
    clothes: '👕', household_items: '🏠', books: '📚',
    electronics: '💻', toys: '🧸', furniture: '🪑',
  };

  if (loading) return <div style={styles.loading}>Loading impact data...</div>;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => navigate(getDashboardPath())}>← Back</button>
        <h2 style={styles.title}>🌱 Impact Dashboard</h2>
      </div>

      {/* Hero Banner */}
      <div style={styles.heroBanner}>
        <h3 style={styles.heroTitle}>Together We Make a Difference</h3>
        <p style={styles.heroSubtitle}>
          Every donation helps reduce waste and supports communities in need.
        </p>
      </div>

      {/* ── PLATFORM IMPACT ── */}
      {platformImpact && (
        <div>
          <h3 style={styles.sectionTitle}>🌍 Platform-Wide Impact</h3>
          <div style={styles.statsGrid}>
            {[
              { emoji: '👥', label: 'Active Donors',    value: platformImpact.total_donors,        color: '#1565c0' },
              { emoji: '🏢', label: 'Verified NGOs',    value: platformImpact.total_ngos,          color: '#2d6a4f' },
              { emoji: '📦', label: 'Total Donations',  value: platformImpact.total_donations,     color: '#6a1b9a' },
              { emoji: '✅', label: 'Completed',        value: platformImpact.completed_donations, color: '#2e7d32' },
            ].map((s) => (
              <div key={s.label} style={styles.statCard}>
                <div style={styles.statEmoji}>{s.emoji}</div>
                <div style={{ ...styles.statNumber, color: s.color }}>{s.value}</div>
                <div style={styles.statLabel}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Environmental Impact Cards */}
          <h3 style={styles.sectionTitle}>♻️ Environmental Impact</h3>
          <div style={styles.envGrid}>
            <div style={{ ...styles.envCard, borderColor: '#2d6a4f' }}>
              <div style={styles.envEmoji}>🗑️</div>
              <div style={{ ...styles.envValue, color: '#2d6a4f' }}>
                {platformImpact.landfill_diverted_kg} kg
              </div>
              <div style={styles.envLabel}>Waste Diverted from Landfill</div>
              <div style={styles.envDesc}>
                Items that would have been thrown away are now being reused
              </div>
            </div>
            <div style={{ ...styles.envCard, borderColor: '#1565c0' }}>
              <div style={styles.envEmoji}>🌿</div>
              <div style={{ ...styles.envValue, color: '#1565c0' }}>
                {platformImpact.co2_saved_kg} kg
              </div>
              <div style={styles.envLabel}>CO₂ Emissions Saved</div>
              <div style={styles.envDesc}>
                Based on EPA estimates of 3.6kg CO₂ saved per kg of donated items
              </div>
            </div>
            <div style={{ ...styles.envCard, borderColor: '#6a1b9a' }}>
              <div style={styles.envEmoji}>👕</div>
              <div style={{ ...styles.envValue, color: '#6a1b9a' }}>
                {platformImpact.total_items_donated}
              </div>
              <div style={styles.envLabel}>Items Donated</div>
              <div style={styles.envDesc}>
                Individual items given a second life through donation
              </div>
            </div>
          </div>

          {/* Categories Breakdown */}
          {Object.keys(platformImpact.categories_breakdown).length > 0 && (
            <div style={styles.categoryCard}>
              <h4 style={styles.cardTitle}>📊 Items by Category</h4>
              <div style={styles.categoryList}>
                {Object.entries(platformImpact.categories_breakdown).map(([cat, count]) => (
                  <div key={cat} style={styles.categoryRow}>
                    <span>{categoryEmojis[cat] || '📦'} {cat.replace('_', ' ')}</span>
                    <div style={styles.barWrapper}>
                      <div style={{
                        ...styles.bar,
                        width: `${Math.min((count / platformImpact.total_items_donated) * 100, 100)}%`
                      }} />
                    </div>
                    <span style={styles.barCount}>{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── PERSONAL IMPACT (Donor only) ── */}
      {user?.role === 'donor' && personalImpact && (
        <div>
          <h3 style={styles.sectionTitle}>🎯 Your Personal Impact</h3>
          <div style={styles.statsGrid}>
            {[
              { emoji: '📦', label: 'Donations',  value: personalImpact.total_donations,   color: '#1565c0' },
              { emoji: '✅', label: 'Completed',  value: personalImpact.completed_donations, color: '#2e7d32' },
              { emoji: '👕', label: 'Items',      value: personalImpact.total_items,        color: '#6a1b9a' },
              { emoji: '🌿', label: 'CO₂ Saved',  value: `${personalImpact.co2_saved_kg}kg`, color: '#2d6a4f' },
            ].map((s) => (
              <div key={s.label} style={styles.statCard}>
                <div style={styles.statEmoji}>{s.emoji}</div>
                <div style={{ ...styles.statNumber, color: s.color }}>{s.value}</div>
                <div style={styles.statLabel}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Personal Sustainability Card */}
          <div style={styles.sustainCard}>
            <h4 style={styles.cardTitle}>🌱 Your Environmental Contribution</h4>
            <p style={styles.sustainText}>
              You have donated <strong>{personalImpact.total_items} items</strong> weighing
              approximately <strong>{personalImpact.weight_diverted_kg} kg</strong>,
              saving an estimated <strong>{personalImpact.co2_saved_kg} kg of CO₂</strong>
              from entering the atmosphere. That's equivalent to driving a car for{' '}
              <strong>{Math.round(personalImpact.co2_saved_kg * 4)} km!</strong>
            </p>
          </div>

          {/* Share Button */}
          <button style={styles.shareBtn} onClick={handleShare}>
            {shared ? '✅ Copied to clipboard!' : '📢 Share Your Impact'}
          </button>

          {/* CTA */}
          <button style={styles.ctaBtn} onClick={() => navigate('/create-donation')}>
            ➕ Make Another Donation
          </button>
        </div>
      )}

      {/* Admin Stats */}
      {user?.role === 'admin' && adminStats && (
        <div>
          <h3 style={styles.sectionTitle}>📊 Platform KPIs</h3>
          <div style={styles.statsGrid}>
            {[
              { emoji: '🔁', label: 'Repeat Rate',       value: `${adminStats.repeat_donation_rate}%`, color: '#1565c0' },
              { emoji: '⏱️', label: 'Avg Collection',     value: adminStats.avg_collection_hours > 0 ? `${adminStats.avg_collection_hours}h` : 'N/A', color: '#2d6a4f' },
              { emoji: '⭐', label: 'Avg Rating',         value: adminStats.avg_satisfaction_rating > 0 ? `${adminStats.avg_satisfaction_rating}/5` : 'N/A', color: '#f59e0b' },
              { emoji: '✅', label: 'Completion Rate',    value: adminStats.total_donations > 0 ? `${Math.round((adminStats.completed_donations / adminStats.total_donations) * 100)}%` : 'N/A', color: '#2e7d32' },
            ].map((s) => (
              <div key={s.label} style={styles.statCard}>
                <div style={styles.statEmoji}>{s.emoji}</div>
                <div style={{ ...styles.statNumber, color: s.color }}>{s.value}</div>
                <div style={styles.statLabel}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SDG Goals */}
      <div style={styles.sdgCard}>
        <h4 style={styles.cardTitle}>🌍 UN Sustainable Development Goals</h4>
        <p style={styles.sustainText}>This platform contributes to:</p>
        <div style={styles.sdgRow}>
          {[
            { color: '#e8f5e9', text: '#2e7d32', label: 'SDG 1: No Poverty' },
            { color: '#e3f2fd', text: '#1565c0', label: 'SDG 10: Reduced Inequalities' },
            { color: '#f3e5f5', text: '#6a1b9a', label: 'SDG 12: Responsible Consumption' },
            { color: '#fff3e0', text: '#e65100', label: 'SDG 17: Partnerships' },
          ].map((s) => (
            <span key={s.label} style={{ ...styles.sdgChip, background: s.color, color: s.text }}>
              {s.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', background: '#f0f4f8', padding: '1.5rem', maxWidth: '800px', margin: '0 auto', boxSizing: 'border-box' },
  header: { display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' },
  title: { color: '#2d6a4f', margin: 0 },
  backBtn: { background: 'none', border: 'none', color: '#2d6a4f', cursor: 'pointer', fontSize: '14px' },
  heroBanner: { background: 'linear-gradient(135deg, #2d6a4f, #52b788)', color: '#fff', borderRadius: '16px', padding: '2rem', marginBottom: '2rem', textAlign: 'center' },
  heroTitle: { fontSize: '22px', margin: '0 0 8px', color: '#fff' },
  heroSubtitle: { margin: 0, opacity: 0.9, fontSize: '14px' },
  sectionTitle: { color: '#2d6a4f', marginBottom: '1rem', marginTop: '1.5rem' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1.5rem' },
  statCard: { background: '#fff', borderRadius: '12px', padding: '1.2rem', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  statEmoji: { fontSize: '28px', marginBottom: '8px' },
  statNumber: { fontSize: '26px', fontWeight: 'bold' },
  statLabel: { fontSize: '12px', color: '#888', marginTop: '4px' },
  envGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' },
  envCard: { background: '#fff', borderRadius: '12px', padding: '1.5rem', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', borderTop: '4px solid' },
  envEmoji: { fontSize: '36px', marginBottom: '10px' },
  envValue: { fontSize: '28px', fontWeight: 'bold', marginBottom: '6px' },
  envLabel: { fontSize: '13px', fontWeight: 'bold', color: '#333', marginBottom: '6px' },
  envDesc: { fontSize: '12px', color: '#888', lineHeight: '1.4' },
  categoryCard: { background: '#fff', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  cardTitle: { color: '#2d6a4f', margin: '0 0 1rem', fontSize: '15px' },
  categoryList: { display: 'flex', flexDirection: 'column', gap: '10px' },
  categoryRow: { display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px' },
  barWrapper: { flex: 1, background: '#f0f0f0', borderRadius: '4px', height: '8px' },
  bar: { height: '8px', background: '#2d6a4f', borderRadius: '4px', transition: 'width 0.5s ease' },
  barCount: { color: '#888', fontSize: '13px', minWidth: '30px', textAlign: 'right' },
  sustainCard: { background: '#fff', borderRadius: '12px', padding: '1.5rem', marginBottom: '1rem', borderLeft: '4px solid #2d6a4f', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  sustainText: { color: '#555', fontSize: '14px', lineHeight: '1.6', margin: 0 },
  shareBtn: { width: '100%', padding: '12px', background: '#1565c0', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '15px', cursor: 'pointer', marginBottom: '10px' },
  ctaBtn: { width: '100%', padding: '12px', background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '15px', cursor: 'pointer', marginBottom: '1.5rem' },
  sdgCard: { background: '#fff', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem', borderLeft: '4px solid #1565c0', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  sdgRow: { display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' },
  sdgChip: { padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' },
  loading: { textAlign: 'center', padding: '3rem', color: '#888' },
};

export default ImpactPage;