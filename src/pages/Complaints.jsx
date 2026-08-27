import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Complaints = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ subject: '', description: '', donation_id: '' });

  useEffect(() => { fetchComplaints(); }, []);

  const fetchComplaints = async () => {
    try {
      const res = await API.get('/complaints/my');
      setComplaints(res.data.complaints);
    } catch {
      setError('Could not load complaints.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await API.post('/complaints/', formData);
      setSuccess(res.data.message);
      setShowForm(false);
      setFormData({ subject: '', description: '', donation_id: '' });
      await fetchComplaints();
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  const statusColors = {
    open: { bg: '#fff3e0', color: '#e65100' },
    resolved: { bg: '#e8f5e9', color: '#2e7d32' },
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => navigate(`/dashboard/${user?.role}`)}>← Back</button>
        <h2 style={styles.title}>My Complaints</h2>
        <button style={styles.newBtn} onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ New Complaint'}
        </button>
      </div>

      {success && <div style={styles.success}>{success}</div>}
      {error && <div style={styles.errorBox}>{error}</div>}

      {/* New Complaint Form */}
      {showForm && (
        <div style={styles.formCard}>
          <h3 style={styles.formTitle}>Raise a Complaint</h3>
          <form onSubmit={handleSubmit}>
            <label style={styles.label}>Subject *</label>
            <input
              style={styles.input}
              placeholder="Brief subject of your complaint"
              value={formData.subject}
              onChange={e => setFormData({ ...formData, subject: e.target.value })}
              required
            />
            <label style={styles.label}>Description *</label>
            <textarea
              style={{ ...styles.input, height: '100px', resize: 'vertical' }}
              placeholder="Describe your issue in detail..."
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              required
            />
            <label style={styles.label}>Donation ID (optional)</label>
            <input
              style={styles.input}
              placeholder="Paste donation ID if complaint is about a specific donation"
              value={formData.donation_id}
              onChange={e => setFormData({ ...formData, donation_id: e.target.value })}
            />
            <button style={styles.submitBtn} type="submit" disabled={submitting}>
              {submitting ? 'Submitting...' : '📨 Submit Complaint'}
            </button>
          </form>
        </div>
      )}

      {/* Complaints List */}
      {loading && <p style={styles.loadingText}>Loading...</p>}

      {!loading && complaints.length === 0 && (
        <div style={styles.emptyBox}>
          <p>📭 No complaints raised yet.</p>
          <p style={{ color: '#888', fontSize: '14px' }}>
            If you face any issue with a donation or NGO, raise a complaint here.
          </p>
        </div>
      )}

      {complaints.map((c) => {
        const s = statusColors[c.status] || {};
        return (
          <div key={c.id} style={styles.card}>
            <div style={styles.cardTop}>
              <strong style={styles.subject}>{c.subject}</strong>
              <span style={{ ...styles.statusBadge, background: s.bg, color: s.color }}>
                {c.status.toUpperCase()}
              </span>
            </div>
            <p style={styles.description}>{c.description}</p>
            {c.donation_id && (
              <p style={styles.meta}>🔗 Donation ID: {c.donation_id}</p>
            )}
            <p style={styles.meta}>📅 {formatDate(c.created_at)}</p>
            {c.resolution && (
              <div style={styles.resolutionBox}>
                <strong>✅ Admin Resolution:</strong>
                <p style={{ margin: '4px 0 0', fontSize: '14px' }}>{c.resolution}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', background: '#f0f4f8', padding: '1.5rem', maxWidth: '700px', margin: '0 auto', boxSizing: 'border-box' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  title: { color: '#2d6a4f', margin: 0 },
  backBtn: { background: 'none', border: 'none', color: '#2d6a4f', cursor: 'pointer', fontSize: '14px' },
  newBtn: { background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer', fontSize: '14px' },
  formCard: { background: '#fff', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem', boxShadow: '0 2px 10px rgba(0,0,0,0.07)' },
  formTitle: { color: '#2d6a4f', marginBottom: '1rem' },
  label: { display: 'block', fontWeight: 'bold', color: '#555', marginBottom: '4px', fontSize: '14px' },
  input: { width: '100%', padding: '10px 12px', marginBottom: '12px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box', fontFamily: 'inherit' },
  submitBtn: { width: '100%', padding: '12px', background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '15px', cursor: 'pointer' },
  card: { background: '#fff', borderRadius: '12px', padding: '1.2rem', marginBottom: '1rem', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' },
  subject: { fontSize: '15px', color: '#333' },
  statusBadge: { padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', whiteSpace: 'nowrap' },
  description: { color: '#555', fontSize: '14px', margin: '0 0 8px', lineHeight: '1.5' },
  meta: { color: '#aaa', fontSize: '12px', margin: '3px 0' },
  resolutionBox: { background: '#e8f5e9', borderRadius: '8px', padding: '10px', marginTop: '10px', fontSize: '14px', color: '#2e7d32' },
  success: { background: '#e8f5e9', color: '#2d6a4f', padding: '12px', borderRadius: '8px', marginBottom: '1rem', fontWeight: 'bold' },
  errorBox: { background: '#fee', color: '#c00', padding: '10px', borderRadius: '8px', marginBottom: '1rem' },
  emptyBox: { textAlign: 'center', padding: '3rem', background: '#fff', borderRadius: '12px' },
  loadingText: { textAlign: 'center', color: '#888' },
};

export default Complaints;