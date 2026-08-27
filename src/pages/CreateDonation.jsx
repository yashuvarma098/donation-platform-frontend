import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['clothes', 'household_items', 'books', 'electronics', 'toys', 'furniture'];

const CreateDonation = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [allNgos, setAllNgos] = useState([]);
  const [filteredNgos, setFilteredNgos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filters
  const [cityFilter, setCityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const [formData, setFormData] = useState({
    ngo_id: '',
    scheduled_time: '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    pincode: user?.address?.pincode || '',
  });

  const [items, setItems] = useState([
    { category: 'clothes', item_type: '', quantity: 1, condition: 'good', description: '' }
  ]);

  // Fetch NGOs on load
  useEffect(() => {
    fetchNGOs();
  }, []);

  // Apply filters whenever filter values or NGO list changes
  useEffect(() => {
    let filtered = allNgos;

    if (cityFilter.trim()) {
      filtered = filtered.filter(ngo =>
        ngo.city.toLowerCase().includes(cityFilter.toLowerCase())
      );
    }

    if (categoryFilter) {
      filtered = filtered.filter(ngo =>
        ngo.categories_accepted.includes(categoryFilter)
      );
    }

    setFilteredNgos(filtered);
  }, [cityFilter, categoryFilter, allNgos]);

  const fetchNGOs = async () => {
    try {
      const res = await API.get('/ngos/verified');
      setAllNgos(res.data.ngos);
      setFilteredNgos(res.data.ngos);
    } catch {
      setError('Could not load NGOs. Make sure backend is running.');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleItemChange = (index, e) => {
    const updated = [...items];
    updated[index][e.target.name] = e.target.name === 'quantity'
      ? parseInt(e.target.value) : e.target.value;
    setItems(updated);
  };

  const addItem = () => {
    setItems([...items, { category: 'clothes', item_type: '', quantity: 1, condition: 'good', description: '' }]);
  };

  const removeItem = (index) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await API.post('/donations/', {
        ngo_id: formData.ngo_id,
        scheduled_time: new Date(formData.scheduled_time).toISOString(),
        pickup_address: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        },
        items: items,
      });
      setSuccess('Donation created successfully! 🎉');
      setTimeout(() => navigate('/my-donations'), 1500);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create donation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <button style={styles.backBtn} onClick={() => navigate('/dashboard/donor')}>← Back</button>
        <h2 style={styles.title}>Create Donation</h2>

        {error && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>{success}</div>}

        <form onSubmit={handleSubmit}>

          {/* NGO Filter Row */}
          <label style={styles.label}>Find NGO *</label>
          <div style={styles.filterRow}>
            <input
              style={{ ...styles.input, marginBottom: 0, flex: 1 }}
              placeholder="🔍 Filter by city (e.g. Pune)"
              value={cityFilter}
              onChange={e => setCityFilter(e.target.value)}
            />
            <select
              style={{ ...styles.input, marginBottom: 0, flex: 1 }}
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              {CATEGORIES.map(c => (
                <option key={c} value={c}>{c.replace('_', ' ')}</option>
              ))}
            </select>
          </div>

          {/* NGO Select */}
          <select
            style={styles.input}
            name="ngo_id"
            onChange={handleChange}
            required
          >
            <option value="">
              {filteredNgos.length === 0
                ? '-- No NGOs found for this filter --'
                : `-- Select from ${filteredNgos.length} NGO(s) --`}
            </option>
            {filteredNgos.map((ngo) => (
              <option key={ngo.user_id} value={ngo.user_id}>
                {ngo.org_name} — {ngo.city}, {ngo.state}
                {ngo.categories_accepted.length > 0
                  ? ` (${ngo.categories_accepted.join(', ')})`
                  : ''}
              </option>
            ))}
          </select>

          {/* Pickup Date */}
          <label style={styles.label}>Pickup Date & Time *</label>
          <input
            style={styles.input}
            type="datetime-local"
            name="scheduled_time"
            onChange={handleChange}
            required
          />

          {/* Pickup Address */}
          <label style={styles.label}>Pickup Address *</label>
          <input style={styles.input} name="street" placeholder="Street" value={formData.street} onChange={handleChange} required />
          <input style={styles.input} name="city" placeholder="City" value={formData.city} onChange={handleChange} required />
          <input style={styles.input} name="state" placeholder="State" value={formData.state} onChange={handleChange} required />
          <input style={styles.input} name="pincode" placeholder="Pincode" value={formData.pincode} onChange={handleChange} required />

          {/* Items */}
          <div style={styles.itemsHeader}>
            <label style={styles.label}>Items to Donate *</label>
            <button type="button" style={styles.addBtn} onClick={addItem}>+ Add Item</button>
          </div>

          {items.map((item, index) => (
            <div key={index} style={styles.itemBox}>
              <div style={styles.itemHeader}>
                <strong>Item {index + 1}</strong>
                {items.length > 1 && (
                  <button type="button" style={styles.removeBtn} onClick={() => removeItem(index)}>✕ Remove</button>
                )}
              </div>
              <select style={styles.input} name="category" value={item.category} onChange={(e) => handleItemChange(index, e)}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
              </select>
              <input style={styles.input} name="item_type" placeholder="Item type (e.g. shirts, blankets)" value={item.item_type} onChange={(e) => handleItemChange(index, e)} required />
              <input style={styles.input} name="quantity" type="number" min="1" placeholder="Quantity" value={item.quantity} onChange={(e) => handleItemChange(index, e)} required />
              <select style={styles.input} name="condition" value={item.condition} onChange={(e) => handleItemChange(index, e)}>
                <option value="new">New</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
              </select>
              <input style={styles.input} name="description" placeholder="Description (optional)" value={item.description} onChange={(e) => handleItemChange(index, e)} />
            </div>
          ))}

          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? 'Submitting...' : '📦 Submit Donation'}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', background: '#f0f4f8', padding: '2rem', boxSizing: 'border-box' },
  card: { background: '#fff', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', maxWidth: '600px', margin: '0 auto' },
  title: { color: '#2d6a4f', marginBottom: '1.5rem' },
  label: { display: 'block', fontWeight: 'bold', color: '#555', marginBottom: '4px', fontSize: '14px' },
  input: { width: '100%', padding: '10px 12px', marginBottom: '12px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' },
  filterRow: { display: 'flex', gap: '10px', marginBottom: '12px' },
  button: { width: '100%', padding: '12px', background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer', marginTop: '8px' },
  error: { background: '#fee', color: '#c00', padding: '10px', borderRadius: '8px', marginBottom: '12px', fontSize: '14px' },
  success: { background: '#e8f5e9', color: '#2d6a4f', padding: '10px', borderRadius: '8px', marginBottom: '12px', fontSize: '14px' },
  backBtn: { background: 'none', border: 'none', color: '#2d6a4f', cursor: 'pointer', marginBottom: '1rem', fontSize: '14px' },
  itemsHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  addBtn: { background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', fontSize: '13px' },
  itemBox: { border: '1px solid #d0e8d8', borderRadius: '8px', padding: '1rem', marginBottom: '1rem', background: '#f8fffe' },
  itemHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
  removeBtn: { background: '#fee', color: '#c00', border: 'none', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer', fontSize: '12px' },
};

export default CreateDonation;