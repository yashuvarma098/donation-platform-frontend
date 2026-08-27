import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import RatingModal from '../components/RatingModal';

const statusColors = {
  requested:  { bg: '#fff3e0', color: '#e65100' },
  accepted:   { bg: '#e3f2fd', color: '#1565c0' },
  scheduled:  { bg: '#f3e5f5', color: '#6a1b9a' },
  collected:  { bg: '#e8f5e9', color: '#2e7d32' },
  completed:  { bg: '#e8f5e9', color: '#1b5e20' },
  cancelled:  { bg: '#ffebee', color: '#b71c1c' },
};

const MyDonations = () => {
  const navigate = useNavigate();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [ratingDonation, setRatingDonation] = useState(null);

  useEffect(() => {
    fetchDonations();
  }, []);

  const fetchDonations = async () => {
    try {
      const res = await API.get('/donations/my');
      setDonations(res.data.donations);
    } catch {
      setError('Could not load donations.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });

  const filteredDonations = filter === 'all'
    ? donations
    : donations.filter(d => d.status === filter);

  const totalItems = donations.reduce((sum, d) =>
    sum + d.items.reduce((s, i) => s + i.quantity, 0), 0
  );

return (
    <div style={styles.container}>
      {ratingDonation && (
        <RatingModal
          donation={ratingDonation}
          onClose={() => setRatingDonation(null)}
          onRated={fetchDonations}
        />
      )}
 
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => navigate('/dashboard/donor')}>← Back</button>
        <h2 style={styles.title}>My Donations</h2>
        <button style={styles.newBtn} onClick={() => navigate('/create-donation')}>+ New</button>
      </div>
 
      {donations.length > 0 && (
        <div style={styles.quickStats}>
          {[
            { label: 'Total',     value: donations.length,                                        color: '#1565c0' },
            { label: 'Completed', value: donations.filter(d => d.status === 'completed').length,  color: '#2e7d32' },
            { label: 'Items',     value: totalItems,                                              color: '#6a1b9a' },
            { label: 'Pending',   value: donations.filter(d => d.status === 'requested').length,  color: '#e65100' },
          ].map(s => (
            <div key={s.label} style={styles.quickStat}>
              <strong style={{ color: s.color, fontSize: '22px' }}>{s.value}</strong>
              <span style={{ fontSize: '12px', color: '#888' }}>{s.label}</span>
            </div>
          ))}
        </div>
      )}
 
      <div style={styles.filterRow}>
        {['all', 'requested', 'accepted', 'completed', 'cancelled'].map(f => (
          <button key={f}
            style={{ ...styles.filterBtn, ...(filter === f ? styles.activeFilter : {}) }}
            onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>
 
      {error && <div style={styles.error}>{error}</div>}
      {loading && <p style={styles.loading}>Loading donations...</p>}
 
      {!loading && filteredDonations.length === 0 && (
        <div style={styles.emptyBox}>
          <p style={{ fontSize: '40px', margin: '0 0 12px' }}>📦</p>
          <p style={{ fontWeight: 'bold', margin: '0 0 8px' }}>
            {filter === 'all' ? 'No donations yet' : `No ${filter} donations`}
          </p>
          {filter === 'all' && (
            <button style={styles.ctaBtn} onClick={() => navigate('/create-donation')}>
              Create Your First Donation
            </button>
          )}
        </div>
      )}
 
      {filteredDonations.map((donation) => {
        const statusStyle = statusColors[donation.status] || {};
        const totalDonationItems = donation.items.reduce((sum, i) => sum + i.quantity, 0);
        return (
          <div key={donation.id} style={styles.card}>
            <div style={styles.cardTop}>
              <span style={{ ...styles.statusBadge, background: statusStyle.bg, color: statusStyle.color }}>
                {donation.status.toUpperCase()}
              </span>
              <span style={styles.dateText}>{formatDate(donation.created_at)}</span>
            </div>
            <p style={styles.itemsSummary}>
              {donation.items.map(i => `${i.quantity}x ${i.item_type}`).join(', ')}
              <span style={styles.totalItems}> ({totalDonationItems} items)</span>
            </p>
            <p style={styles.info}>📍 {donation.pickup_address.city}, {donation.pickup_address.state}</p>
            <p style={styles.info}>🕐 Pickup: {formatDate(donation.scheduled_time)}</p>
 
            {donation.status_history?.length > 0 && (
              <div style={styles.historyBox}>
                <strong style={{ fontSize: '12px', color: '#888' }}>STATUS HISTORY:</strong>
                {donation.status_history.map((h, i) => (
                  <div key={i} style={styles.historyItem}>
                    <span style={{ color: statusColors[h.status]?.color || '#555', fontSize: '13px' }}>● {h.status}</span>
                    <span style={styles.historyNote}>{h.note}</span>
                  </div>
                ))}
              </div>
            )}
 
            <div style={styles.actionRow}>
              {donation.status === 'completed' && (
                <button style={styles.rateBtn} onClick={() => setRatingDonation(donation)}>
                  ⭐ Rate Experience
                </button>
              )}
              {(donation.status === 'completed' || donation.status === 'cancelled') && (
                <button style={styles.donateAgainBtn} onClick={() => navigate('/create-donation')}>
                  🔁 Donate Again
                </button>
              )}
            </div>
          </div>
        );
      })}
 
      {donations.length > 0 && (
        <div style={styles.impactBanner}>
          <span>🌱 See your sustainability impact</span>
          <button style={styles.impactBtn} onClick={() => navigate('/impact')}>View Impact →</button>
        </div>
      )}
    </div>
  );
};
 
const styles = {
  container: { minHeight: '100vh', background: '#f0f4f8', padding: '1.5rem', boxSizing: 'border-box', maxWidth: '700px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' },
  title: { color: '#2d6a4f', margin: 0 },
  backBtn: { background: 'none', border: 'none', color: '#2d6a4f', cursor: 'pointer', fontSize: '14px' },
  newBtn: { background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer', fontSize: '14px' },
  quickStats: { display: 'flex', gap: '1rem', background: '#fff', borderRadius: '12px', padding: '1rem', marginBottom: '1rem', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  quickStat: { flex: 1, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '4px' },
  filterRow: { display: 'flex', gap: '8px', marginBottom: '1rem', flexWrap: 'wrap' },
  filterBtn: { padding: '6px 14px', border: '1px solid #ddd', borderRadius: '20px', background: '#fff', cursor: 'pointer', fontSize: '12px', color: '#555' },
  activeFilter: { background: '#2d6a4f', color: '#fff', borderColor: '#2d6a4f' },
  card: { background: '#fff', borderRadius: '12px', padding: '1.5rem', marginBottom: '1rem', boxShadow: '0 2px 10px rgba(0,0,0,0.07)' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
  statusBadge: { padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold' },
  dateText: { color: '#aaa', fontSize: '12px' },
  itemsSummary: { fontWeight: 'bold', color: '#333', marginBottom: '6px', fontSize: '14px' },
  totalItems: { fontWeight: 'normal', color: '#888', fontSize: '13px' },
  info: { color: '#555', fontSize: '14px', margin: '4px 0' },
  historyBox: { background: '#f8f8f8', borderRadius: '8px', padding: '10px', marginTop: '12px' },
  historyItem: { display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '3px 0' },
  historyNote: { color: '#888', fontSize: '12px' },
  actionRow: { display: 'flex', gap: '10px', marginTop: '12px', flexWrap: 'wrap' },
  rateBtn: { padding: '8px 20px', background: '#fff8e1', border: '1px solid #f59e0b', color: '#92400e', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' },
  donateAgainBtn: { padding: '8px 20px', background: '#e8f5e9', border: '1px solid #a5d6a7', color: '#2d6a4f', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' },
  impactBanner: { background: '#fff', borderRadius: '12px', padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginTop: '0.5rem' },
  impactBtn: { background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer', fontSize: '13px' },
  emptyBox: { textAlign: 'center', padding: '3rem', background: '#fff', borderRadius: '12px' },
  ctaBtn: { padding: '10px 24px', background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', marginTop: '1rem' },
  error: { background: '#fee', color: '#c00', padding: '10px', borderRadius: '8px', marginBottom: '12px' },
  loading: { textAlign: 'center', color: '#888' },
};
 
export default MyDonations;
 