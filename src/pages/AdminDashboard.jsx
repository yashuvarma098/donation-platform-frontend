import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const CATEGORY_OPTIONS = ['clothes', 'household_items', 'books', 'electronics', 'toys', 'furniture'];

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [ngos, setNgos] = useState([]);
  const [donations, setDonations] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [categories, setCategories] = useState([]); // eslint-disable-line no-unused-vars
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');
  const [resolutions, setResolutions] = useState({});
  const [newCategory, setNewCategory] = useState({ name: '', item_types: [] });
  const [downloading, setDownloading] = useState('');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, ngosRes, donationsRes, complaintsRes] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/ngos'),
        API.get('/admin/donations'),
        API.get('/complaints/all'),
      ]);
      setStats(statsRes.data);
      setNgos(ngosRes.data.ngos);
      setDonations(donationsRes.data.donations);
      setComplaints(complaintsRes.data.complaints);
    } catch (err) {
      console.error('Failed to load admin data', err);
    } finally {
      setLoading(false);
    }
  };

  const showMsg = (msg) => {
    setActionMsg(msg);
    setTimeout(() => setActionMsg(''), 3000);
  };

  const handleVerify = async (ngoId, action) => {
    try {
      const res = await API.patch(`/admin/ngos/${ngoId}/${action}`);
      showMsg(res.data.message);
      await fetchData();
    } catch (err) { showMsg(err.response?.data?.detail || 'Action failed.'); }
  };

  const handleResolve = async (complaintId) => {
    const resolution = resolutions[complaintId];
    if (!resolution?.trim()) { showMsg('Please enter resolution text.'); return; }
    try {
      const res = await API.patch(`/complaints/${complaintId}/resolve`, { resolution });
      showMsg(res.data.message);
      setResolutions({ ...resolutions, [complaintId]: '' });
      await fetchData();
    } catch (err) { showMsg(err.response?.data?.detail || 'Failed.'); }
  };

  const handleAddCategory = async () => {
    if (!newCategory.name.trim()) { showMsg('Category name required.'); return; }
    try {
      const res = await API.post('/admin/categories', newCategory);
      showMsg(res.data.message);
      setNewCategory({ name: '', item_types: [] });
      await fetchData();
    } catch (err) { showMsg(err.response?.data?.detail || 'Failed.'); }
  };

  // CSV Download
  const downloadReport = async (type) => {
    setDownloading(type);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000'}/admin/reports/${type}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}_report.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      showMsg(`${type} report downloaded!`);
    } catch {
      showMsg('Download failed. Try again.');
    } finally {
      setDownloading('');
    }
  };

  const handleLogout = () => { logout(); navigate('/login'); };
  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });

  const statusColors = {
    requested: '#e65100', accepted: '#1565c0', scheduled: '#6a1b9a',
    collected: '#2e7d32', completed: '#1b5e20', cancelled: '#b71c1c',
  };

  if (!user) { navigate('/login'); return null; }

  const tabs = ['overview', 'ngos', 'donations', 'complaints', 'categories', 'reports'];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>⚙️ Admin Dashboard</h2>
          <p style={styles.subtitle}>Platform Management</p>
        </div>
        <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
      </div>

      {actionMsg && <div style={styles.actionMsg}>{actionMsg}</div>}

      {/* Tabs */}
      <div style={styles.tabs}>
        {tabs.map((tab) => (
          <button
            key={tab}
            style={{ ...styles.tab, ...(activeTab === tab ? styles.activeTab : {}) }}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'overview' ? '📊 Overview' :
             tab === 'ngos' ? '🏢 NGOs' :
             tab === 'donations' ? '📦 Donations' :
             tab === 'complaints' ? `🆘 Complaints${complaints.filter(c => c.status === 'open').length > 0 ? ` (${complaints.filter(c => c.status === 'open').length})` : ''}` :
             tab === 'categories' ? '🗂️ Categories' :
             '📄 Reports'}
          </button>
        ))}
      </div>

      {loading && <p style={styles.loading}>Loading...</p>}

      {/* ── OVERVIEW ── */}
      {!loading && activeTab === 'overview' && stats && (
        <div>
          <div style={styles.statsGrid}>
            {[
              { label: 'Total Donors',     value: stats.total_donors,        color: '#1565c0' },
              { label: 'Total NGOs',        value: stats.total_ngos,          color: '#2d6a4f' },
              { label: 'Pending NGOs',      value: stats.pending_ngos,        color: '#e65100' },
              { label: 'Verified NGOs',     value: stats.verified_ngos,       color: '#2e7d32' },
              { label: 'Total Donations',   value: stats.total_donations,     color: '#6a1b9a' },
              { label: 'Completed',         value: stats.completed_donations, color: '#1b5e20' },
              { label: 'Pending',           value: stats.pending_donations,   color: '#e65100' },
            ].map((s) => (
              <div key={s.label} style={styles.statCard}>
                <div style={{ ...styles.statNumber, color: s.color }}>{s.value}</div>
                <div style={styles.statLabel}>{s.label}</div>
              </div>
            ))}
          </div>
          {stats.pending_ngos > 0 && (
            <div style={styles.alertBox}>
              ⚠️ <strong>{stats.pending_ngos} NGO(s)</strong> waiting for verification.
              <button style={styles.alertBtn} onClick={() => setActiveTab('ngos')}>Review →</button>
            </div>
          )}
          {complaints.filter(c => c.status === 'open').length > 0 && (
            <div style={{ ...styles.alertBox, background: '#fce4ec', borderColor: '#f48fb1', marginTop: '8px' }}>
              🆘 <strong>{complaints.filter(c => c.status === 'open').length} complaint(s)</strong> need attention.
              <button style={{ ...styles.alertBtn, background: '#c62828' }} onClick={() => setActiveTab('complaints')}>Review →</button>
            </div>
          )}
        </div>
      )}

      {/* ── NGOs ── */}
      {!loading && activeTab === 'ngos' && (
        <div>
          <h3 style={styles.sectionTitle}>All NGOs ({ngos.length})</h3>
          {ngos.length === 0 && <p style={styles.empty}>No NGOs registered yet.</p>}
          {ngos.map((ngo) => (
            <div key={ngo.id} style={styles.card}>
              <div style={styles.cardRow}>
                <div style={{ flex: 1 }}>
                  <strong>{ngo.name}</strong>
                  <p style={styles.meta}>{ngo.email} • {ngo.phone}</p>
                  <p style={styles.meta}>📍 {ngo.city}, {ngo.state}</p>
                  <p style={styles.meta}>Joined: {formatDate(ngo.created_at)}</p>
                </div>
                <div style={styles.verifyCol}>
                  <span style={{ ...styles.badge, background: ngo.is_verified ? '#e8f5e9' : '#fff3e0', color: ngo.is_verified ? '#2e7d32' : '#e65100' }}>
                    {ngo.is_verified ? '✅ Verified' : '⏳ Pending'}
                  </span>
                  {!ngo.is_verified
                    ? <button style={styles.verifyBtn} onClick={() => handleVerify(ngo.id, 'verify')}>✅ Verify</button>
                    : <button style={styles.rejectBtn} onClick={() => handleVerify(ngo.id, 'reject')}>❌ Revoke</button>
                  }
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── DONATIONS ── */}
      {!loading && activeTab === 'donations' && (
        <div>
          <h3 style={styles.sectionTitle}>All Donations ({donations.length})</h3>
          {donations.length === 0 && <p style={styles.empty}>No donations yet.</p>}
          {donations.map((d) => (
            <div key={d.id} style={styles.card}>
              <div style={styles.cardRow}>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: '0 0 4px', fontWeight: 'bold', fontSize: '14px' }}>
                    {d.donor_name} → {d.ngo_name}
                  </p>
                  <p style={styles.meta}>📍 {d.city} • {d.items_count} items • {formatDate(d.created_at)}</p>
                </div>
                <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', whiteSpace: 'nowrap', color: statusColors[d.status] || '#555', background: (statusColors[d.status] || '#555') + '22' }}>
                  {d.status.toUpperCase()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── COMPLAINTS ── */}
      {!loading && activeTab === 'complaints' && (
        <div>
          <h3 style={styles.sectionTitle}>All Complaints ({complaints.length})</h3>
          {complaints.length === 0 && <p style={styles.empty}>No complaints yet.</p>}
          {complaints.map((c) => (
            <div key={c.id} style={styles.card}>
              <div style={styles.cardRow}>
                <div style={{ flex: 1 }}>
                  <strong>{c.subject}</strong>
                  <p style={styles.meta}>{c.raised_by_role.toUpperCase()} • {c.raised_by_name} • {formatDate(c.created_at)}</p>
                  <p style={{ color: '#555', fontSize: '14px', margin: '6px 0' }}>{c.description}</p>
                </div>
                <span style={{ ...styles.badge, background: c.status === 'open' ? '#fff3e0' : '#e8f5e9', color: c.status === 'open' ? '#e65100' : '#2e7d32' }}>
                  {c.status.toUpperCase()}
                </span>
              </div>
              {c.status === 'open' && (
                <div style={styles.resolveBox}>
                  <input
                    style={styles.resolveInput}
                    placeholder="Type resolution..."
                    value={resolutions[c.id] || ''}
                    onChange={e => setResolutions({ ...resolutions, [c.id]: e.target.value })}
                  />
                  <button style={styles.resolveBtn} onClick={() => handleResolve(c.id)}>✅ Resolve</button>
                </div>
              )}
              {c.resolution && (
                <div style={{ background: '#e8f5e9', borderRadius: '8px', padding: '10px', marginTop: '8px', fontSize: '13px', color: '#2e7d32' }}>
                  <strong>Resolution:</strong> {c.resolution}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── CATEGORIES ── */}
      {!loading && activeTab === 'categories' && (
        <div>
          <h3 style={styles.sectionTitle}>Item Categories</h3>
          <div style={styles.card}>
            <strong>Add New Category</strong>
            <div style={styles.resolveBox}>
              <input
                style={styles.resolveInput}
                placeholder="Category name (e.g. medicines)"
                value={newCategory.name}
                onChange={e => setNewCategory({ ...newCategory, name: e.target.value })}
              />
              <button style={styles.resolveBtn} onClick={handleAddCategory}>+ Add</button>
            </div>
          </div>
          <div style={styles.card}>
            <strong>Default Categories:</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
              {CATEGORY_OPTIONS.map(c => (
                <span key={c} style={{ background: '#e8f5e9', color: '#2d6a4f', padding: '4px 12px', borderRadius: '20px', fontSize: '13px' }}>
                  {c.replace('_', ' ')}
                </span>
              ))}
            </div>
          </div>
          {categories.map((cat) => (
            <div key={cat.id} style={styles.card}>
              <strong>{cat.name}</strong>
              <p style={styles.meta}>Item types: {cat.item_types.join(', ') || 'None'}</p>
            </div>
          ))}
        </div>
      )}

      {/* ── REPORTS ── */}
      {!loading && activeTab === 'reports' && (
        <div>
          <h3 style={styles.sectionTitle}>📄 Export Reports</h3>
          <p style={{ color: '#888', fontSize: '14px', marginBottom: '1.5rem' }}>
            Download CSV reports for offline analysis or documentation.
          </p>

          {[
            { type: 'donations', label: '📦 Donations Report', desc: `All ${stats?.total_donations || 0} donations with status, donor, NGO, city` },
            { type: 'donors',    label: '👥 Donors Report',    desc: `All ${stats?.total_donors || 0} registered donors with donation counts` },
            { type: 'ngos',      label: '🏢 NGOs Report',      desc: `All ${stats?.total_ngos || 0} NGOs with verification status` },
          ].map((report) => (
            <div key={report.type} style={styles.reportCard}>
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: '16px' }}>{report.label}</strong>
                <p style={styles.meta}>{report.desc}</p>
              </div>
              <button
                style={{
                  ...styles.downloadBtn,
                  opacity: downloading === report.type ? 0.7 : 1
                }}
                onClick={() => downloadReport(report.type)}
                disabled={downloading === report.type}
              >
                {downloading === report.type ? '⏳ Downloading...' : '⬇️ Download CSV'}
              </button>
            </div>
          ))}

          <div style={styles.reportNote}>
            <strong>💡 How to use:</strong>
            <p style={{ marginTop: '6px', fontSize: '14px', color: '#555' }}>
              CSV files can be opened in Microsoft Excel, Google Sheets, or any spreadsheet application for further analysis and reporting.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', background: '#f0f4f8', padding: '1.5rem', boxSizing: 'border-box', maxWidth: '900px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '10px' },
  title: { color: '#2d6a4f', margin: 0 },
  subtitle: { color: '#888', fontSize: '14px', margin: '4px 0 0' },
  logoutBtn: { background: '#fff', border: '2px solid #e53935', color: '#e53935', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer', fontWeight: 'bold' },
  tabs: { display: 'flex', gap: '8px', marginBottom: '1.5rem', flexWrap: 'wrap' },
  tab: { padding: '8px 14px', border: '2px solid #ddd', borderRadius: '8px', background: '#fff', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', color: '#555' },
  activeTab: { borderColor: '#2d6a4f', color: '#2d6a4f', background: '#e8f5e9' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '1rem', marginBottom: '1.5rem' },
  statCard: { background: '#fff', borderRadius: '10px', padding: '1rem', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  statNumber: { fontSize: '28px', fontWeight: 'bold' },
  statLabel: { fontSize: '12px', color: '#888', marginTop: '4px' },
  alertBox: { background: '#fff8e1', border: '1px solid #ffe082', borderRadius: '8px', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' },
  alertBtn: { background: '#e65100', color: '#fff', border: 'none', borderRadius: '6px', padding: '6px 14px', cursor: 'pointer', fontSize: '13px' },
  sectionTitle: { color: '#2d6a4f', marginBottom: '1rem' },
  card: { background: '#fff', borderRadius: '12px', padding: '1.2rem', marginBottom: '1rem', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  cardRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' },
  meta: { color: '#888', fontSize: '13px', margin: '3px 0' },
  badge: { padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', whiteSpace: 'nowrap' },
  verifyCol: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' },
  verifyBtn: { background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: '6px', padding: '6px 16px', cursor: 'pointer', fontSize: '13px' },
  rejectBtn: { background: '#fff', color: '#e53935', border: '2px solid #e53935', borderRadius: '6px', padding: '6px 16px', cursor: 'pointer', fontSize: '13px' },
  resolveBox: { display: 'flex', gap: '8px', marginTop: '10px', flexWrap: 'wrap' },
  resolveInput: { flex: 1, minWidth: '150px', padding: '8px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '13px' },
  resolveBtn: { background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: '6px', padding: '8px 16px', cursor: 'pointer', fontSize: '13px', whiteSpace: 'nowrap' },
  reportCard: { background: '#fff', borderRadius: '12px', padding: '1.5rem', marginBottom: '1rem', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' },
  downloadBtn: { background: '#1565c0', color: '#fff', border: 'none', borderRadius: '8px', padding: '10px 20px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold', whiteSpace: 'nowrap' },
  reportNote: { background: '#e3f2fd', borderRadius: '12px', padding: '1rem 1.5rem', borderLeft: '4px solid #1565c0' },
  actionMsg: { background: '#e8f5e9', color: '#2d6a4f', padding: '10px 16px', borderRadius: '8px', marginBottom: '1rem', fontWeight: 'bold' },
  loading: { textAlign: 'center', color: '#888', padding: '2rem' },
  empty: { textAlign: 'center', color: '#aaa', padding: '2rem' },
};

export default AdminDashboard;