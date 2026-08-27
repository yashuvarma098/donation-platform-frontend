import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

const CATEGORIES = ['clothes', 'household_items', 'books', 'electronics', 'toys', 'furniture'];

const NGOProfile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    org_name: '',
    registration_number: '',
    description: '',
    categories_accepted: [],
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await API.get('/ngos/profile/me');
      if (res.data.profile) {
        setProfile(res.data.profile);
        setFormData({
          org_name: res.data.profile.org_name,
          registration_number: res.data.profile.registration_number,
          description: res.data.profile.description || '',
          categories_accepted: res.data.profile.categories_accepted,
        });
      }
    } catch {
      setError('Could not load profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const toggleCategory = (cat) => {
    const current = formData.categories_accepted;
    if (current.includes(cat)) {
      setFormData({ ...formData, categories_accepted: current.filter(c => c !== cat) });
    } else {
      setFormData({ ...formData, categories_accepted: [...current, cat] });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await API.post('/ngos/profile', formData);
      setSuccess(res.data.message);
      setProfile(res.data.profile);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={styles.loading}>Loading profile...</div>;

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <button style={styles.backBtn} onClick={() => navigate('/dashboard/ngo')}>← Back</button>
        <h2 style={styles.title}>NGO Profile</h2>

        {/* Verification Status */}
        {profile && (
          <div style={{
            ...styles.statusBox,
            background: profile.verification_status === 'verified' ? '#e8f5e9' : '#fff8e1',
            borderColor: profile.verification_status === 'verified' ? '#a5d6a7' : '#ffe082',
          }}>
            <strong>Profile Status: </strong>
            <span style={{ color: profile.verification_status === 'verified' ? '#2e7d32' : '#e65100' }}>
              {profile.verification_status === 'verified' ? '✅ Verified' : '⏳ Pending Admin Review'}
            </span>
          </div>
        )}

        {error && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>{success}</div>}

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Organization Name *</label>
          <input
            style={styles.input}
            name="org_name"
            placeholder="e.g. Helping Hands Foundation"
            value={formData.org_name}
            onChange={handleChange}
            required
          />

          <label style={styles.label}>Registration Number *</label>
          <input
            style={styles.input}
            name="registration_number"
            placeholder="e.g. NGO/MH/2020/001234"
            value={formData.registration_number}
            onChange={handleChange}
            required
          />

          <label style={styles.label}>About Your Organization</label>
          <textarea
            style={{ ...styles.input, height: '80px', resize: 'vertical' }}
            name="description"
            placeholder="Brief description of your NGO and what you do..."
            value={formData.description}
            onChange={handleChange}
          />

          <label style={styles.label}>Categories Accepted *</label>
          <p style={styles.hint}>Select what types of donations your NGO accepts:</p>
          <div style={styles.categoriesGrid}>
            {CATEGORIES.map((cat) => (
              <div
                key={cat}
                style={{
                  ...styles.categoryChip,
                  background: formData.categories_accepted.includes(cat) ? '#2d6a4f' : '#f5f5f5',
                  color: formData.categories_accepted.includes(cat) ? '#fff' : '#555',
                  border: formData.categories_accepted.includes(cat) ? '2px solid #2d6a4f' : '2px solid #ddd',
                }}
                onClick={() => toggleCategory(cat)}
              >
                {cat === 'clothes' ? '👕 Clothes' :
                 cat === 'household_items' ? '🏠 Household Items' :
                 cat === 'books' ? '📚 Books' :
                 cat === 'electronics' ? '💻 Electronics' :
                 cat === 'toys' ? '🧸 Toys' :
                 cat === 'furniture' ? '🪑 Furniture' : cat}
              </div>
            ))}
          </div>

          <button style={styles.button} type="submit" disabled={saving}>
            {saving ? 'Saving...' : profile ? '💾 Update Profile' : '✅ Create Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', background: '#f0f4f8', padding: '2rem', boxSizing: 'border-box' },
  card: { background: '#fff', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', maxWidth: '600px', margin: '0 auto' },
  title: { color: '#2d6a4f', marginBottom: '1.5rem' },
  label: { display: 'block', fontWeight: 'bold', color: '#555', marginBottom: '4px', fontSize: '14px' },
  hint: { color: '#888', fontSize: '12px', margin: '-4px 0 8px' },
  input: { width: '100%', padding: '10px 12px', marginBottom: '16px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box', fontFamily: 'inherit' },
  button: { width: '100%', padding: '12px', background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer', marginTop: '8px' },
  error: { background: '#fee', color: '#c00', padding: '10px', borderRadius: '8px', marginBottom: '12px', fontSize: '14px' },
  success: { background: '#e8f5e9', color: '#2d6a4f', padding: '10px', borderRadius: '8px', marginBottom: '12px', fontSize: '14px' },
  backBtn: { background: 'none', border: 'none', color: '#2d6a4f', cursor: 'pointer', marginBottom: '1rem', fontSize: '14px' },
  statusBox: { padding: '12px', borderRadius: '8px', border: '1px solid', marginBottom: '1.5rem', fontSize: '14px' },
  categoriesGrid: { display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' },
  categoryChip: { padding: '8px 16px', borderRadius: '20px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', userSelect: 'none' },
  loading: { textAlign: 'center', padding: '3rem', color: '#888' },
};

export default NGOProfile;