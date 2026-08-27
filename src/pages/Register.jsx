import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api/axios';

const Register = () => {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'donor',
    phone: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await API.post('/auth/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        phone: formData.phone,
        address: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        },
      });

      alert('Registration successful! Please login.');
      navigate('/login');
    } catch (err) {
      const errDetail = err.response?.data?.detail;
      const errMsg = typeof errDetail === 'string'
      ? errDetail
      : Array.isArray(errDetail)
      ? errDetail.map(e => e.msg || JSON.stringify(e)).join(', ')
      : 'Registration failed. Try again.';
      setError(errMsg);
      
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Create Account</h2>
        <p style={styles.subtitle}>Donation & Reuse Platform</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <input style={styles.input} name="name" placeholder="Full Name" onChange={handleChange} required />
          <input style={styles.input} name="email" type="email" placeholder="Email" onChange={handleChange} required />
          <input style={styles.input} name="password" type="password" placeholder="Password (min 8 chars)" onChange={handleChange} required />
          <input style={styles.input} name="phone" placeholder="Phone Number" onChange={handleChange} required />

          <select style={styles.input} name="role" onChange={handleChange}>
            <option value="donor">Donor</option>
            <option value="ngo">NGO / Beneficiary</option>
          </select>

          <p style={styles.sectionLabel}>Address</p>
          <input style={styles.input} name="street" placeholder="Street" onChange={handleChange} required />
          <input style={styles.input} name="city" placeholder="City" onChange={handleChange} required />
          <input style={styles.input} name="state" placeholder="State" onChange={handleChange} required />
          <input style={styles.input} name="pincode" placeholder="Pincode" onChange={handleChange} required />

          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        <p style={styles.loginLink}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f4f8' },
  card: { background: '#fff', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', width: '100%', maxWidth: '420px' },
  title: { textAlign: 'center', color: '#2d6a4f', marginBottom: '4px' },
  subtitle: { textAlign: 'center', color: '#888', marginBottom: '1.5rem', fontSize: '14px' },
  input: { width: '100%', padding: '10px 12px', marginBottom: '12px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' },
  button: { width: '100%', padding: '12px', background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer', marginTop: '8px' },
  error: { background: '#fee', color: '#c00', padding: '10px', borderRadius: '8px', marginBottom: '12px', fontSize: '14px' },
  sectionLabel: { fontWeight: 'bold', color: '#555', marginBottom: '6px', fontSize: '14px' },
  loginLink: { textAlign: 'center', marginTop: '1rem', fontSize: '14px' },
};

export default Register;