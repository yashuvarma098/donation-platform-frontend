import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={styles.container}>
          <div style={styles.box}>
            <div style={styles.emoji}>⚠️</div>
            <h2 style={styles.title}>Something went wrong</h2>
            <p style={styles.msg}>
              An unexpected error occurred. Please try refreshing the page.
            </p>
            <p style={styles.errorDetail}>
              {this.state.error?.message || 'Unknown error'}
            </p>
            <button
              style={styles.btn}
              onClick={() => window.location.reload()}
            >
              🔄 Refresh Page
            </button>
            <button
              style={styles.homeBtn}
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.href = '/login';
              }}
            >
              ← Go to Login
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const styles = {
  container: { minHeight: '100vh', background: '#f0f4f8', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' },
  box: { background: '#fff', borderRadius: '16px', padding: '2.5rem 2rem', textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', maxWidth: '420px', width: '100%' },
  emoji: { fontSize: '56px', marginBottom: '1rem' },
  title: { color: '#e65100', margin: '0 0 10px' },
  msg: { color: '#555', fontSize: '14px', lineHeight: '1.6', marginBottom: '10px' },
  errorDetail: { color: '#aaa', fontSize: '12px', fontFamily: 'monospace', background: '#f8f8f8', padding: '8px', borderRadius: '6px', marginBottom: '1.5rem', wordBreak: 'break-word' },
  btn: { width: '100%', padding: '12px', background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '15px', cursor: 'pointer', marginBottom: '10px', fontWeight: 'bold' },
  homeBtn: { width: '100%', padding: '10px', background: '#fff', color: '#2d6a4f', border: '2px solid #2d6a4f', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' },
};

export default ErrorBoundary;