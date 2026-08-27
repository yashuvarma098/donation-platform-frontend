import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await API.get('/notifications/my');
      setNotifications(res.data.notifications);
      setUnreadCount(res.data.unread_count);
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await API.patch('/notifications/read-all');
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch {}
  };

  const markOneRead = async (id) => {
    try {
      await API.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch {}
  };

  const handleLogout = () => { logout(); navigate('/login'); };
  const getDashboardPath = () => !user ? '/login' : `/dashboard/${user.role}`;
  const formatTime = (dateStr) => {
    const diff = Math.floor((new Date() - new Date(dateStr)) / 60000);
    if (diff < 1) return 'Just now';
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    return `${Math.floor(diff / 1440)}d ago`;
  };

  const typeIcons = {
    donation_created: '📦', new_request: '🔔', status_update: '🔄',
    ngo_verified: '✅', ngo_rejected: '❌', general: '💬',
  };

  return (
    <nav style={styles.navbar}>
      <div style={styles.logo} onClick={() => navigate(getDashboardPath())}>
        🤝 DonateConnect
      </div>
 
      {user && (
        <div style={styles.rightSection}>
          <span style={{
            ...styles.roleBadge,
            background: user.role === 'admin' ? '#e53935' : user.role === 'ngo' ? '#1565c0' : '#1b5e20'
          }}>
            {user.role.toUpperCase()}
          </span>
 
          <span style={styles.userName}>{user.name}</span>
 
          <div style={styles.bellWrapper} ref={dropdownRef}>
            <button style={styles.bellBtn} onClick={() => setShowDropdown(!showDropdown)}>
              🔔
              {unreadCount > 0 && (
                <span style={styles.badge}>{unreadCount > 9 ? '9+' : unreadCount}</span>
              )}
            </button>
 
            {showDropdown && (
              <div style={styles.dropdown}>
                <div style={styles.dropdownHeader}>
                  <strong style={{ fontSize: '14px', color: '#333' }}>Notifications</strong>
                  {unreadCount > 0 && (
                    <button style={styles.markAllBtn} onClick={markAllRead}>Mark all read</button>
                  )}
                </div>
                <div style={styles.notifList}>
                  {notifications.length === 0 && (
                    <div style={styles.emptyNote}>No notifications yet</div>
                  )}
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      style={{ ...styles.notifItem, background: n.is_read ? '#fff' : '#f0f7ff' }}
                      onClick={() => !n.is_read && markOneRead(n.id)}
                    >
                      <span style={styles.notifIcon}>{typeIcons[n.type] || '💬'}</span>
                      <div style={styles.notifContent}>
                        <p style={styles.notifMsg}>{n.message}</p>
                        <p style={styles.notifTime}>{formatTime(n.created_at)}</p>
                      </div>
                      {!n.is_read && <span style={styles.unreadDot} />}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
 
          <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
        </div>
      )}
    </nav>
  );
};
 
const styles = {
  navbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#2d6a4f', color: '#fff', padding: '0 1rem', minHeight: '60px', position: 'sticky', top: 0, zIndex: 1000, boxShadow: '0 2px 8px rgba(0,0,0,0.2)', flexWrap: 'wrap', gap: '8px' },
  logo: { fontSize: '18px', fontWeight: 'bold', cursor: 'pointer', color: '#fff', whiteSpace: 'nowrap', padding: '8px 0' },
  rightSection: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', padding: '8px 0' },
  roleBadge: { padding: '3px 8px', borderRadius: '12px', fontSize: '10px', fontWeight: 'bold', color: '#fff', whiteSpace: 'nowrap' },
  userName: { fontSize: '13px', color: '#d4edda', whiteSpace: 'nowrap', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis' },
  bellWrapper: { position: 'relative' },
  bellBtn: { background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', position: 'relative', padding: '4px 8px', lineHeight: 1 },
  badge: { position: 'absolute', top: '0px', right: '0px', background: '#e53935', color: '#fff', fontSize: '9px', fontWeight: 'bold', borderRadius: '10px', padding: '1px 4px', minWidth: '15px', textAlign: 'center', lineHeight: '14px' },
 
  // KEY FIX: position fixed + min() for width
  dropdown: { position: 'fixed', top: '65px', right: '8px', background: '#fff', borderRadius: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.18)', width: 'min(320px, calc(100vw - 16px))', maxHeight: '420px', zIndex: 2000, border: '1px solid #e0e0e0', overflow: 'hidden' },
  dropdownHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid #f0f0f0', background: '#fff' },
  markAllBtn: { background: 'none', border: 'none', color: '#2d6a4f', fontSize: '12px', cursor: 'pointer', fontWeight: 'bold', padding: 0 },
  notifList: { overflowY: 'auto', maxHeight: '360px' },
  notifItem: { display: 'flex', alignItems: 'flex-start', padding: '12px 16px', borderBottom: '1px solid #f5f5f5', cursor: 'pointer', gap: '10px' },
  notifIcon: { fontSize: '18px', marginTop: '1px', flexShrink: 0 },
  notifContent: { flex: 1, minWidth: 0 },         // minWidth:0 = text wraps
  notifMsg: { margin: 0, fontSize: '13px', color: '#333', lineHeight: '1.4', wordBreak: 'break-word' },
  notifTime: { margin: '4px 0 0', fontSize: '11px', color: '#aaa' },
  unreadDot: { width: '8px', height: '8px', borderRadius: '50%', background: '#2d6a4f', marginTop: '6px', flexShrink: 0 },
  emptyNote: { padding: '32px 16px', textAlign: 'center', color: '#aaa', fontSize: '14px' },
  logoutBtn: { background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)', color: '#fff', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', fontSize: '12px', whiteSpace: 'nowrap' },
};
 
export default Navbar;
 