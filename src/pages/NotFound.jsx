import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NotFound = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const goHome = () => {
    if (!user) navigate('/login');
    else navigate(`/dashboard/${user.role}`);
  };

  return (
    <div style={styles.container}>
      <div style={styles.box}>
        <div style={styles.emoji}>🔍</div>
        <h1 style={styles.code}>404</h1>
        <h2 style={styles.title}>Page Not Found</h2>
        <p style={styles.msg}>
          Yeh page exist nahi karta. Ho sakta hai URL galat ho ya page move ho gaya ho.
        </p>
        <button style={styles.btn} onClick={goHome}>
          ← Go to Dashboard
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', background: '#f0f4f8', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  box: { background: '#fff', borderRadius: '16px', padding: '3rem 2rem', textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', maxWidth: '400px', width: '100%' },
  emoji: { fontSize: '64px', marginBottom: '1rem' },
  code: { fontSize: '72px', color: '#2d6a4f', margin: 0 },
  title: { color: '#333', marginBottom: '1rem' },
  msg: { color: '#888', fontSize: '14px', lineHeight: '1.6', marginBottom: '2rem' },
  btn: { background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: '8px', padding: '12px 24px', fontSize: '15px', cursor: 'pointer' },
};

export default NotFound;