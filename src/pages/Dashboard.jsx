import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };
  if (!user) { navigate('/login'); return null; }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Dashboard</h2>
        <div style={styles.badge}>{user.role.toUpperCase()}</div>

        <div style={styles.infoBox}>
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Phone:</strong> {user.phone}</p>
          <p><strong>City:</strong> {user.address?.city}</p>
          <p>
            <strong>Verified:</strong>{' '}
            <span style={{ color: user.is_verified ? 'green' : 'orange' }}>
              {user.is_verified ? '✅ Yes' : '⏳ Pending Admin Approval'}
            </span>
          </p>
        </div>

        {user.role === 'donor' && (
          <div style={styles.actionBox}>
            <h3>Quick Actions</h3>
            <button style={styles.actionBtn} onClick={() => navigate('/create-donation')}>
              ➕ Create New Donation
            </button>
            <button style={styles.actionBtn} onClick={() => navigate('/my-donations')}>
              📦 View My Donations
            </button>
            <button style={{ ...styles.actionBtn, background: '#fce4ec', borderColor: '#f48fb1' }} onClick={() => navigate('/complaints')}>
              🆘 Raise a Complaint
            </button>
          </div>
        )}

        <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', background: '#f0f4f8', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  card: { background: '#fff', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', width: '100%', maxWidth: '500px' },
  title: { textAlign: 'center', color: '#2d6a4f', marginBottom: '8px' },
  badge: { textAlign: 'center', background: '#2d6a4f', color: '#fff', display: 'inline-block', padding: '4px 16px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', marginBottom: '1.5rem', marginLeft: '38%' },
  infoBox: { background: '#f8fffe', border: '1px solid #d0e8d8', borderRadius: '8px', padding: '1rem', marginBottom: '1.5rem', lineHeight: '2' },
  actionBox: { marginBottom: '1.5rem' },
  actionBtn: { display: 'block', width: '100%', padding: '10px', background: '#e8f5e9', border: '1px solid #a5d6a7', borderRadius: '8px', marginBottom: '10px', cursor: 'pointer', fontSize: '14px', textAlign: 'left' },
  logoutBtn: { width: '100%', padding: '10px', background: '#fff', border: '2px solid #e53935', color: '#e53935', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
};

export default Dashboard;