import React from 'react';

/**
 * Reusable error message with optional retry button.
 *
 * Usage:
 * <ErrorMessage message="Could not load donations." onRetry={fetchDonations} />
 */
const ErrorMessage = ({ message, onRetry }) => {
  return (
    <div style={styles.container}>
      <span style={styles.icon}>⚠️</span>
      <div style={styles.content}>
        <p style={styles.message}>{message || 'Something went wrong.'}</p>
        {onRetry && (
          <button style={styles.retryBtn} onClick={onRetry}>
            🔄 Try Again
          </button>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: { display: 'flex', alignItems: 'flex-start', gap: '12px', background: '#fff8f8', border: '1px solid #fcc', borderRadius: '10px', padding: '14px 16px', marginBottom: '16px' },
  icon: { fontSize: '20px', flexShrink: 0, marginTop: '1px' },
  content: { flex: 1 },
  message: { color: '#c00', fontSize: '14px', margin: '0 0 8px', lineHeight: '1.5' },
  retryBtn: { background: '#fff', border: '1px solid #e53935', color: '#e53935', borderRadius: '6px', padding: '5px 14px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' },
};

export default ErrorMessage;