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
    // Check if redirected due to session expiry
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
        <div style={styles.logoArea}>
          <span style={styles.logo}>🤝</span>
          <h2 style={styles.title}>Welcome Back</h2>
          <p style={styles.subtitle}>Donation & Reuse Platform</p>
        </div>

        {/* Session expired message */}
        {sessionMsg && <div style={styles.sessionMsg}>{sessionMsg}</div>}

        {/* Error */}
        {error && <div style={styles.error}>{error}</div>}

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
            {loading ? (
              <span>⏳ Logging in...</span>
            ) : (
              <span>Login →</span>
            )}
          </button>
        </form>

        <p style={styles.registerLink}>
          New here? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f4f8', padding: '1rem' },
  card: { background: '#fff', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 24px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px' },
  logoArea: { textAlign: 'center', marginBottom: '1.5rem' },
  logo: { fontSize: '48px' },
  title: { color: '#2d6a4f', marginBottom: '4px', marginTop: '8px' },
  subtitle: { color: '#888', fontSize: '14px', margin: 0 },
  label: { display: 'block', fontWeight: '600', color: '#555', marginBottom: '6px', fontSize: '14px' },
  input: { width: '100%', padding: '10px 14px', marginBottom: '16px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box', transition: 'border-color 0.2s' },
  button: { width: '100%', padding: '12px', background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer', fontWeight: 'bold', marginTop: '4px' },
  error: { background: '#fee', color: '#c00', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px', border: '1px solid #fcc' },
  sessionMsg: { background: '#fff8e1', color: '#e65100', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px', border: '1px solid #ffe082' },
  registerLink: { textAlign: 'center', marginTop: '1.5rem', fontSize: '14px', color: '#888' },
};

export default Login;