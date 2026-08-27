import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const statusColors = {
  requested:  { bg: '#fff3e0', color: '#e65100' },
  accepted:   { bg: '#e3f2fd', color: '#1565c0' },
  scheduled:  { bg: '#f3e5f5', color: '#6a1b9a' },
  collected:  { bg: '#e8f5e9', color: '#2e7d32' },
  completed:  { bg: '#e8f5e9', color: '#1b5e20' },
  cancelled:  { bg: '#ffebee', color: '#b71c1c' },
};

const NGODashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => { fetchRequests(); }, []);

  const fetchRequests = async () => {
    try {
      const res = await API.get('/donations/ngo/requests');
      setDonations(res.data.donations);
    } catch {
      setError('Could not load donation requests.');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (donationId, newStatus, note) => {
    setUpdatingId(donationId);
    try {
      await API.patch(`/donations/${donationId}/status`, { status: newStatus, note });
      await fetchRequests();
    } catch (err) {
      alert(err.response?.data?.detail || 'Status update failed.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = () => { logout(); navigate('/login'); };
  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const stats = {
    total: donations.length,
    pending: donations.filter(d => d.status === 'requested').length,
    accepted: donations.filter(d => d.status === 'accepted').length,
    completed: donations.filter(d => d.status === 'completed').length,
  };

  if (!user) { navigate('/login'); return null; }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>NGO Dashboard</h2>
          <p style={styles.subtitle}>{user.name}</p>
        </div>
        <div style={styles.headerBtns}>
          <button style={styles.profileBtn} onClick={() => navigate('/ngo/profile')}>👤 My Profile</button>
          <button style={styles.complainBtn} onClick={() => navigate('/complaints')}>🆘 Complaints</button>
          <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
        </div>
      </div>

      {!user.is_verified && (
        <div style={styles.warningBox}>
          ⚠️ Account pending admin verification. You cannot accept donations yet.
        </div>
      )}

      <div style={styles.statsRow}>
        {[
          { label: 'Total',     value: stats.total,     color: '#555' },
          { label: 'Pending',   value: stats.pending,   color: '#e65100' },
          { label: 'Accepted',  value: stats.accepted,  color: '#1565c0' },
          { label: 'Completed', value: stats.completed, color: '#2e7d32' },
        ].map((s) => (
          <div key={s.label} style={styles.statCard}>
            <div style={{ ...styles.statNumber, color: s.color }}>{s.value}</div>
            <div style={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      {error && <div style={styles.error}>{error}</div>}
      {loading && <p style={styles.loading}>Loading requests...</p>}

      {!loading && donations.length === 0 && (
        <div style={styles.emptyBox}>
          <p>📭 No donation requests yet.</p>
          <p style={{ color: '#888', fontSize: '14px' }}>Requests appear here when donors select your NGO.</p>
        </div>
      )}

      {donations.map((donation) => {
        const statusStyle = statusColors[donation.status] || {};
        const isUpdating = updatingId === donation.id;
        const totalItems = donation.items.reduce((sum, i) => sum + i.quantity, 0);

        return (
          <div key={donation.id} style={styles.card}>
            <div style={styles.cardTop}>
              <span style={{ ...styles.statusBadge, background: statusStyle.bg, color: statusStyle.color }}>
                {donation.status.toUpperCase()}
              </span>
              <span style={styles.dateText}>{formatDate(donation.created_at)}</span>
            </div>
            <div style={styles.donorInfo}>
              <strong>👤 {donation.donor_name}</strong>
              <span style={{ color: '#888', fontSize: '13px' }}> • 📞 {donation.donor_phone}</span>
            </div>
            <div style={styles.itemsList}>
              {donation.items.map((item, i) => (
                <span key={i} style={styles.itemChip}>{item.quantity}x {item.item_type} ({item.condition})</span>
              ))}
              <span style={styles.totalChip}>{totalItems} items</span>
            </div>
            <p style={styles.info}>📍 {donation.pickup_address.street}, {donation.pickup_address.city}</p>
            <p style={styles.info}>🕐 Scheduled: {formatDate(donation.scheduled_time)}</p>
            <div style={styles.actionRow}>
              {donation.status === 'requested' && (
                <>
                  <button style={styles.acceptBtn} disabled={isUpdating || !user.is_verified} onClick={() => updateStatus(donation.id, 'accepted', 'Donation accepted by NGO')}>
                    {isUpdating ? '...' : '✅ Accept'}
                  </button>
                  <button style={styles.rejectBtn} disabled={isUpdating} onClick={() => updateStatus(donation.id, 'cancelled', 'Donation rejected by NGO')}>
                    {isUpdating ? '...' : '❌ Reject'}
                  </button>
                </>
              )}
              {donation.status === 'accepted' && (
                <button style={styles.scheduleBtn} disabled={isUpdating} onClick={() => updateStatus(donation.id, 'scheduled', 'Pickup scheduled')}>
                  {isUpdating ? '...' : '📅 Mark as Scheduled'}
                </button>
              )}
              {donation.status === 'scheduled' && (
                <button style={styles.collectBtn} disabled={isUpdating} onClick={() => updateStatus(donation.id, 'collected', 'Items collected')}>
                  {isUpdating ? '...' : '📦 Mark as Collected'}
                </button>
              )}
              {donation.status === 'collected' && (
                <button style={styles.completeBtn} disabled={isUpdating} onClick={() => updateStatus(donation.id, 'completed', 'Donation completed')}>
                  {isUpdating ? '...' : '🎉 Mark as Completed'}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', background: '#f0f4f8', padding: '1.5rem', boxSizing: 'border-box', maxWidth: '750px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' },
  title: { color: '#2d6a4f', margin: 0 },
  subtitle: { color: '#888', fontSize: '14px', margin: '4px 0 0' },
  headerBtns: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  profileBtn: { background: '#e8f5e9', border: '1px solid #a5d6a7', color: '#2d6a4f', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontSize: '13px' },
  complainBtn: { background: '#fce4ec', border: '1px solid #f48fb1', color: '#c62828', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontSize: '13px' },
  logoutBtn: { background: '#fff', border: '2px solid #e53935', color: '#e53935', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' },
  warningBox: { background: '#fff8e1', border: '1px solid #ffe082', borderRadius: '8px', padding: '12px', marginBottom: '1rem', fontSize: '14px' },
  statsRow: { display: 'flex', gap: '1rem', marginBottom: '1.5rem' },
  statCard: { flex: 1, background: '#fff', borderRadius: '10px', padding: '1rem', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  statNumber: { fontSize: '28px', fontWeight: 'bold' },
  statLabel: { fontSize: '12px', color: '#888', marginTop: '4px' },
  card: { background: '#fff', borderRadius: '12px', padding: '1.5rem', marginBottom: '1rem', boxShadow: '0 2px 10px rgba(0,0,0,0.07)' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
  statusBadge: { padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold' },
  dateText: { color: '#aaa', fontSize: '12px' },
  donorInfo: { marginBottom: '10px', fontSize: '15px' },
  itemsList: { display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' },
  itemChip: { background: '#e8f5e9', color: '#2d6a4f', padding: '3px 10px', borderRadius: '12px', fontSize: '12px' },
  totalChip: { background: '#f5f5f5', color: '#666', padding: '3px 10px', borderRadius: '12px', fontSize: '12px' },
  info: { color: '#555', fontSize: '14px', margin: '4px 0' },
  actionRow: { display: 'flex', gap: '10px', marginTop: '1rem', flexWrap: 'wrap' },
  acceptBtn: { padding: '8px 20px', background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  rejectBtn: { padding: '8px 20px', background: '#fff', color: '#e53935', border: '2px solid #e53935', borderRadius: '8px', cursor: 'pointer' },
  scheduleBtn: { padding: '8px 20px', background: '#1565c0', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  collectBtn: { padding: '8px 20px', background: '#6a1b9a', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  completeBtn: { padding: '8px 20px', background: '#2e7d32', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  emptyBox: { textAlign: 'center', padding: '3rem', background: '#fff', borderRadius: '12px' },
  error: { background: '#fee', color: '#c00', padding: '10px', borderRadius: '8px', marginBottom: '12px' },
  loading: { textAlign: 'center', color: '#888' },
};

export default NGODashboard;