import React, { useState, useEffect } from 'react';
import API from '../api/axios';

const RatingModal = ({ donation, onClose, onRated }) => {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [alreadyRated, setAlreadyRated] = useState(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    checkExistingRating();
  }, []);

  const checkExistingRating = async () => {
    try {
      const res = await API.get(`/ratings/check/${donation.id}`);
      if (res.data.rated) {
        setAlreadyRated(res.data);
        setRating(res.data.rating);
        setFeedback(res.data.feedback || '');
      }
    } catch {}
  };

  const handleSubmit = async () => {
    if (rating === 0) { setError('Please select a rating!'); return; }
    setSubmitting(true);
    setError('');
    try {
      const res = await API.post('/ratings/', {
        donation_id: donation.id,
        rating,
        feedback,
      });
      setSuccess(res.data.message);
      setTimeout(() => { onRated(); onClose(); }, 1500);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to submit rating.');
    } finally {
      setSubmitting(false);
    }
  };

  const labels = { 1: '😞 Poor', 2: '😐 Fair', 3: '🙂 Good', 4: '😊 Very Good', 5: '🤩 Excellent' };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <button style={styles.closeBtn} onClick={onClose}>✕</button>
        <h3 style={styles.title}>Rate Your Donation Experience</h3>
        <p style={styles.subtitle}>
          {donation.items.map(i => `${i.quantity}x ${i.item_type}`).join(', ')}
        </p>

        {success && <div style={styles.success}>{success}</div>}
        {error && <div style={styles.error}>{error}</div>}

        {/* Star Rating */}
        <div style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              style={{
                ...styles.star,
                color: star <= (hover || rating) ? '#f59e0b' : '#d1d5db',
              }}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHover(star)}
              onMouseLeave={() => setHover(0)}
            >
              ★
            </span>
          ))}
        </div>

        {/* Label */}
        {(hover || rating) > 0 && (
          <p style={styles.ratingLabel}>{labels[hover || rating]}</p>
        )}

        {/* Feedback */}
        <label style={styles.label}>Feedback (optional)</label>
        <textarea
          style={styles.textarea}
          placeholder="Share your experience with this donation..."
          value={feedback}
          onChange={e => setFeedback(e.target.value)}
          rows={3}
        />

        {alreadyRated && (
          <p style={styles.alreadyRated}>
            ✏️ You rated this {alreadyRated.rating} stars. You can update your rating.
          </p>
        )}

        <button
          style={styles.submitBtn}
          onClick={handleSubmit}
          disabled={submitting || rating === 0}
        >
          {submitting ? 'Submitting...' : alreadyRated ? '✅ Update Rating' : '⭐ Submit Rating'}
        </button>
      </div>
    </div>
  );
};

const styles = {
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3000, padding: '1rem' },
  modal: { background: '#fff', borderRadius: '16px', padding: '2rem', width: '100%', maxWidth: '420px', position: 'relative', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' },
  closeBtn: { position: 'absolute', top: '12px', right: '16px', background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#888' },
  title: { color: '#2d6a4f', margin: '0 0 6px', fontSize: '18px' },
  subtitle: { color: '#888', fontSize: '13px', margin: '0 0 1.5rem' },
  starsRow: { display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '8px' },
  star: { fontSize: '48px', cursor: 'pointer', transition: 'color 0.1s, transform 0.1s', userSelect: 'none' },
  ratingLabel: { textAlign: 'center', fontSize: '16px', fontWeight: 'bold', color: '#f59e0b', margin: '0 0 1rem' },
  label: { display: 'block', fontWeight: 'bold', color: '#555', marginBottom: '6px', fontSize: '14px' },
  textarea: { width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px', fontFamily: 'inherit', resize: 'vertical', boxSizing: 'border-box', marginBottom: '12px' },
  submitBtn: { width: '100%', padding: '12px', background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '15px', cursor: 'pointer', fontWeight: 'bold' },
  success: { background: '#e8f5e9', color: '#2d6a4f', padding: '10px', borderRadius: '8px', marginBottom: '12px', fontSize: '14px' },
  error: { background: '#fee', color: '#c00', padding: '10px', borderRadius: '8px', marginBottom: '12px', fontSize: '14px' },
  alreadyRated: { color: '#888', fontSize: '13px', marginBottom: '10px', fontStyle: 'italic' },
};

export default RatingModal;