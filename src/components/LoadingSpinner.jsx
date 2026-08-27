import React from 'react';

const LoadingSpinner = ({ message = 'Loading...', fullPage = false }) => {
  if (fullPage) {
    return (
      <div style={styles.fullPage}>
        <div style={styles.spinner} />
        <p style={styles.message}>{message}</p>
      </div>
    );
  }

  return (
    <div style={styles.inline}>
      <div style={styles.spinnerSmall} />
      <span style={styles.inlineMsg}>{message}</span>
    </div>
  );
};

const spin = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

// Inject keyframes once
if (!document.getElementById('spinner-style')) {
  const style = document.createElement('style');
  style.id = 'spinner-style';
  style.innerHTML = spin;
  document.head.appendChild(style);
}

const styles = {
  fullPage: {
    minHeight: '60vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
  },
  spinner: {
    width: '48px',
    height: '48px',
    border: '5px solid #e0e0e0',
    borderTop: '5px solid #2d6a4f',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  spinnerSmall: {
    width: '20px',
    height: '20px',
    border: '3px solid #e0e0e0',
    borderTop: '3px solid #2d6a4f',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
    flexShrink: 0,
  },
  message: {
    color: '#888',
    fontSize: '15px',
    margin: 0,
  },
  inline: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '1.5rem',
    justifyContent: 'center',
  },
  inlineMsg: {
    color: '#888',
    fontSize: '14px',
  },
};

export default LoadingSpinner;