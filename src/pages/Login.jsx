import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState('');
  const [sessionMsg, setSessionMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });

  useEffect(() => {
    if (searchParams.get('session') === 'expired') {
      setSessionMsg('⚠️ Your session has expired. Please login again.');
    }
  }, [searchParams]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const form = new URLSearchParams();
      form.append('username', formData.email);
      form.append('password', formData.password);
      const res = await API.post('/auth/login', form, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      login(res.data.user, res.data.access_token);
      const role = res.data.user.role;
      if (role === 'donor') navigate('/dashboard/donor');
      else if (role === 'ngo') navigate('/dashboard/ngo');
      else if (role === 'admin') navigate('/dashboard/admin');
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Check email and password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>

        {/* Logo + Title */}
        <div style={styles.logoArea}>
          <span style={styles.logo}>🤝</span>
          <h2 style={styles.title}>Donation & Reuse Platform</h2>
          <p style={styles.subtitle}>
            Connecting donors with verified NGOs
          </p>
        </div>

        {/* Session expired message */}
        {sessionMsg && <div style={styles.sessionMsg}>{sessionMsg}</div>}
        {error && <div style={styles.error}>{error}</div>}

        {/* Login Form */}
        <h3 style={styles.formTitle}>Login to your account</h3>

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Email Address</label>
          <input
            style={styles.input}
            name="email"
            type="email"
            placeholder="your@email.com"
            onChange={handleChange}
            required
            autoComplete="email"
          />

          <label style={styles.label}>Password</label>
          <input
            style={styles.input}
            name="password"
            type="password"
            placeholder="••••••••"
            onChange={handleChange}
            required
            autoComplete="current-password"
          />

          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? '⏳ Logging in...' : 'Login →'}
          </button>
        </form>

        {/* Divider */}
        <div style={styles.divider}>
          <span style={styles.dividerLine} />
          <span style={styles.dividerText}>New to the platform?</span>
          <span style={styles.dividerLine} />
        </div>

        {/* Register Link */}
        <Link to="/register" style={styles.registerBtn}>
          Create a New Account
        </Link>

        {/* Role Info */}
        <div style={styles.roleInfo}>
          <p style={styles.roleTitle}>You can register as:</p>
          <div style={styles.roleRow}>
            <span style={styles.roleChip}>🙋 Donor</span>
            <span style={styles.roleChip}>🏢 NGO</span>
          </div>
        </div>

      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f4f8', padding: '1rem' },
  card: { background: '#fff', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 24px rgba(0,0,0,0.1)', width: '100%', maxWidth: '420px' },
  logoArea: { textAlign: 'center', marginBottom: '1.5rem' },
  logo: { fontSize: '48px' },
  title: { color: '#2d6a4f', marginBottom: '4px', marginTop: '8px', fontSize: '20px' },
  subtitle: { color: '#888', fontSize: '13px', margin: 0 },
  formTitle: { color: '#333', fontSize: '16px', margin: '0 0 1rem', fontWeight: '600' },
  label: { display: 'block', fontWeight: '600', color: '#555', marginBottom: '6px', fontSize: '14px' },
  input: { width: '100%', padding: '10px 14px', marginBottom: '16px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' },
  button: { width: '100%', padding: '12px', background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer', fontWeight: 'bold', marginTop: '4px' },
  error: { background: '#fee', color: '#c00', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px', border: '1px solid #fcc' },
  sessionMsg: { background: '#fff8e1', color: '#e65100', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px', border: '1px solid #ffe082' },
  divider: { display: 'flex', alignItems: 'center', gap: '10px', margin: '1.5rem 0 1rem' },
  dividerLine: { flex: 1, height: '1px', background: '#eee' },
  dividerText: { color: '#aaa', fontSize: '13px', whiteSpace: 'nowrap' },
  registerBtn: { display: 'block', width: '100%', padding: '11px', border: '2px solid #2d6a4f', borderRadius: '8px', color: '#2d6a4f', textAlign: 'center', fontWeight: 'bold', fontSize: '15px', textDecoration: 'none', boxSizing: 'border-box' },
  roleInfo: { marginTop: '1.5rem', background: '#f8fffe', borderRadius: '10px', padding: '12px 16px', border: '1px solid #d0e8d8' },
  roleTitle: { color: '#555', fontSize: '13px', margin: '0 0 8px', fontWeight: '600' },
  roleRow: { display: 'flex', gap: '10px' },
  roleChip: { background: '#e8f5e9', color: '#2d6a4f', padding: '4px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: 'bold' },
};

export default Login;