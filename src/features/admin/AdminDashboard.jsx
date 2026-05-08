import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminDashboard.css';
import API_URL from '../../api';

const HomeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);
const CalendarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);
const ServiceIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" /><rect x="9" y="3" width="6" height="4" rx="2" />
    <line x1="9" y1="12" x2="15" y2="12" /><line x1="9" y1="16" x2="13" y2="16" />
  </svg>
);
const PeopleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);
const LogoutIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);
const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const EditIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);
const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4h6v2" />
  </svg>
);

const BASE = `${API_URL}/api`;

const DEFAULT_SERVICES = [
  { id: '1', name: 'Basic Dental Procedures', description: 'Routine checkups, fillings, scaling and polishing to keep your teeth healthy.', price: '₱500', durationMinutes: 45, category: 'General', icon: '🦷' },
  { id: '2', name: 'Orthodontics', description: 'Braces, clear aligners, and retainers to straighten and align your teeth.', price: '₱15,000', durationMinutes: 60, category: 'Specialty', icon: '😁' },
  { id: '3', name: 'Teeth Whitening', description: 'Professional in-office whitening treatment for a brighter, confident smile.', price: '₱3,000', durationMinutes: 90, category: 'Cosmetic', icon: '✨' },
  { id: '4', name: 'Endodontics', description: 'Root canal therapy to save infected teeth and relieve severe tooth pain.', price: '₱5,000', durationMinutes: 120, category: 'Specialty', icon: '🔬' },
  { id: '5', name: 'Prosthodontics', description: 'Crowns, bridges, dentures, and implants to restore missing or damaged teeth.', price: '₱8,000', durationMinutes: 90, category: 'Restorative', icon: '🦴' },
  { id: '6', name: 'Specialized Care', description: 'Oral surgery, extractions, and advanced treatments for complex dental needs.', price: '₱4,000', durationMinutes: 60, category: 'Surgery', icon: '⚕️' },
];

const STATUS_STYLES = {
  PENDING: { bg: '#FFF7E6', color: '#B45309', label: 'Pending' },
  CONFIRMED: { bg: '#E8F5E9', color: '#2E7D32', label: 'Confirmed' },
  CANCELLED: { bg: '#FFEBEE', color: '#C62828', label: 'Cancelled' },
  COMPLETED: { bg: '#E8F0FE', color: '#1A56DB', label: 'Completed' },
};

const Toast = ({ msg, type, onClose }) => (
  <div className={`adm-toast adm-toast--${type}`}>
    <span>{type === 'success' ? '✅' : '⚠️'} {msg}</span>
    <button onClick={onClose}>✕</button>
  </div>
);

const ConfirmModal = ({ label, onCancel, onConfirm }) => (
  <div className="adm-overlay">
    <div className="adm-confirm-box">
      <div className="adm-confirm-icon">🗑️</div>
      <h3>Confirm Delete</h3>
      <p>Delete <strong>{label}</strong>? This cannot be undone.</p>
      <div className="adm-confirm-actions">
        <button className="adm-btn-ghost" onClick={onCancel}>Cancel</button>
        <button className="adm-btn-danger" onClick={onConfirm}>Delete</button>
      </div>
    </div>
  </div>
);

const EMPTY_SVC = { name: '', description: '', price: '', durationMinutes: '', category: '', imageUrl: '' };
const ServiceModal = ({ initial, onClose, onSave }) => {
  const [form, setForm] = useState(initial ?? { ...EMPTY_SVC });
  const isEdit = !!initial?.id;

  return (
    <div className="adm-overlay">
      <div className="adm-svc-modal">
        <div className="adm-modal-header">
          <h3>{isEdit ? 'Edit Service' : 'Add New Service'}</h3>
          <button className="adm-modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="adm-modal-body">
          <div className="adm-field">
            <label>Service Name *</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Teeth Whitening" />
          </div>
          <div className="adm-field">
            <label>Description</label>
            <textarea rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Brief description" />
          </div>
          <div className="adm-field-row">
            <div className="adm-field">
              <label>Price</label>
              <input value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="e.g. ₱3,000" />
            </div>
            <div className="adm-field">
              <label>Duration (min)</label>
              <input type="number" value={form.durationMinutes} onChange={e => setForm(f => ({ ...f, durationMinutes: e.target.value }))} placeholder="e.g. 60" />
            </div>
          </div>
          <div className="adm-field">
            <label>Category</label>
            <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
              <option value="">— Select —</option>
              {['General', 'Orthodontics', 'Whitening', 'Endodontics', 'Prosthodontics', 'Specialized'].map(c =>
                <option key={c} value={c}>{c}</option>
              )}
            </select>
          </div>
        </div>
        <div className="adm-modal-footer">
          <button className="adm-btn-ghost" onClick={onClose}>Cancel</button>
          <button className="adm-btn-primary" disabled={!form.name.trim()} onClick={() => onSave(form)}>
            {isEdit ? 'Save Changes' : 'Create Service'}
          </button>
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState('dashboard');
  const [admin, setAdmin] = useState({});
  const [profileImage, setProfileImage] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [stats, setStats] = useState({});
  const [aptFilter, setAptFilter] = useState('ALL');
  const [userSearch, setUserSearch] = useState('');
  const [toast, setToast] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [svcModal, setSvcModal] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    const stored = localStorage.getItem('dentalGoUser');
    if (!stored) { navigate('/login'); return; }
    const user = JSON.parse(stored);
    if (user.role !== 'ADMIN') { navigate('/dashboard'); return; }
    setAdmin(user);
    if (user.profileImage) setProfileImage(`data:image/jpeg;base64,${user.profileImage}`);

    axios.get(`${BASE}/users/profile/${user.email}`)
      .then(r => { if (r.data.profileImage) setProfileImage(`data:image/jpeg;base64,${r.data.profileImage}`); })
      .catch(() => { });
  }, [navigate]);

  const loadAppointments = useCallback(() =>
    axios.get(`${BASE}/admin/appointments`).then(r => setAppointments(r.data || [])).catch(() => { }), []);
  const loadUsers = useCallback(() =>
    axios.get(`${BASE}/admin/users`).then(r => setUsers(r.data || [])).catch(() => { }), []);
  const loadServices = useCallback(async () => {
    try {
      const r = await axios.get(`${BASE}/services`);
      if (r.data && r.data.length > 0) {
        setServices(r.data);
      } else {
        try {
          await Promise.all(
            DEFAULT_SERVICES.map(({ id, icon, ...rest }) =>
              axios.post(`${BASE}/services`, rest)
            )
          );
          const reloaded = await axios.get(`${BASE}/services`);
          setServices(reloaded.data || DEFAULT_SERVICES);
        } catch {
          setServices(DEFAULT_SERVICES);
        }
      }
    } catch {
      setServices(DEFAULT_SERVICES);
    }
  }, []);
  const loadStats = useCallback(() =>
    axios.get(`${BASE}/admin/stats`).then(r => setStats(r.data || {})).catch(() => { }), []);

  useEffect(() => { loadAppointments(); loadUsers(); loadServices(); loadStats(); },
    [loadAppointments, loadUsers, loadServices, loadStats]);

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`${BASE}/admin/appointments/${id}/status`, { status });
      loadAppointments(); loadStats();
      showToast(`Appointment ${status.toLowerCase()}`);
    } catch { showToast('Failed to update status', 'error'); }
  };

  const deleteAppointment = async (id) => {
    try {
      await axios.delete(`${BASE}/admin/appointments/${id}`);
      loadAppointments(); loadStats();
      showToast('Appointment deleted');
    } catch { showToast('Delete failed', 'error'); }
    setConfirmDel(null);
  };

  const updateRole = async (id, role) => {
    try {
      await axios.put(`${BASE}/admin/users/${id}/role`, { role });
      loadUsers();
      showToast(`Role updated to ${role}`);
    } catch { showToast('Failed to update role', 'error'); }
  };

  const saveService = async (data) => {
    try {
      if (data.id) await axios.put(`${BASE}/services/${data.id}`, data);
      else await axios.post(`${BASE}/services`, data);
      loadServices(); loadStats();
      showToast(data.id ? 'Service updated' : 'Service created');
      setSvcModal(null);
    } catch { showToast('Failed to save service', 'error'); }
  };

  const deleteService = async (id) => {
    try {
      await axios.delete(`${BASE}/services/${id}`);
      loadServices(); loadStats();
      showToast('Service deleted');
    } catch { showToast('Delete failed', 'error'); }
    setConfirmDel(null);
  };

  const handleLogout = () => { localStorage.removeItem('dentalGoUser'); navigate('/login'); };

  const filteredApts = aptFilter === 'ALL' ? appointments : appointments.filter(a => a.status === aptFilter);
  const filteredUsers = users.filter(u =>
    u.fullName?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email?.toLowerCase().includes(userSearch.toLowerCase())
  );

  const NAV = [
    { id: 'dashboard', label: 'Dashboard', Icon: HomeIcon },
    { id: 'appointments', label: 'Appointments', Icon: CalendarIcon },
    { id: 'services', label: 'Services', Icon: ServiceIcon },
    { id: 'users', label: 'Users', Icon: PeopleIcon },
  ];

  const PAGE_TITLE = {
    dashboard: 'Admin Dashboard',
    appointments: 'Appointments',
    services: 'Services',
    users: 'Users',
  };

  const pendingApts = appointments.filter(a => a.status === 'PENDING');
  const recentApts = [...appointments].reverse().slice(0, 5);

  return (
    <div className="dashboard-container">

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {confirmDel && (
        <ConfirmModal
          label={confirmDel.label}
          onCancel={() => setConfirmDel(null)}
          onConfirm={() => confirmDel.type === 'appointment' ? deleteAppointment(confirmDel.id) : deleteService(confirmDel.id)}
        />
      )}

      {svcModal && <ServiceModal initial={svcModal.data} onClose={() => setSvcModal(null)} onSave={saveService} />}

      <aside className="sidebar">
        <div className="sidebar-top">
          <h2 className="sidebar-brand">DentalGo</h2>
          <nav className="sidebar-nav">
            <ul>
              {NAV.map(n => (
                <li key={n.id}
                  className={tab === n.id ? 'active' : ''}
                  onClick={() => setTab(n.id)}>
                  <n.Icon /><span>{n.label}</span>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="sidebar-bottom">
          <button className="logout-btn" onClick={handleLogout}>
            <LogoutIcon /> Logout
          </button>
        </div>
      </aside>

      <main className="main-content">

        <header className="top-nav">
          <div className="top-nav-left">
            <span className="hamburger-menu">☰</span>
            <h2>{PAGE_TITLE[tab]}</h2>
          </div>
          <div className="top-nav-right">
            <div className="user-profile-mini">
              {profileImage
                ? <img src={profileImage} alt="Avatar" className="user-avatar" style={{ objectFit: 'cover' }} />
                : <div className="user-avatar user-avatar-placeholder">{admin.fullName?.charAt(0)?.toUpperCase() || 'A'}</div>
              }
              <div className="user-info">
                <span className="user-name">{admin.fullName || 'Admin'}</span>
                <span className="user-role">Dentist</span>
              </div>
            </div>
          </div>
        </header>

        {tab === 'dashboard' && (
          <div className="adm-page-content">

            <section className="hero-banner">
              <div className="hero-content">

                <h1>Welcome back,<br />{admin.fullName || 'Admin'}!</h1>
                <p className="hero-quote">
                  "Manage appointments, services, and patients — all from one place. Keep DentalGo running smoothly."
                </p>
                <div className="hero-author-block">
                  <span className="hero-author-name">DentalGo Administration</span>
                  <span className="hero-author-title">Dentist Dashboard</span>
                </div>
              </div>
              <div className="hero-decoration">
                <div className="hero-circle hero-circle-1" />
                <div className="hero-circle hero-circle-2" />
              </div>
            </section>

            <div className="stats-strip">
              <div className="stat-item">
                <span className="stat-value">{stats.totalUsers ?? 0}</span>
                <span className="stat-label">Patients</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">{stats.totalAppointments ?? 0}</span>
                <span className="stat-label">Total Appointments</span>
              </div>
              <div className="stat-item">
                <span className="stat-value" style={{ color: '#B45309' }}>{stats.pendingCount ?? 0}</span>
                <span className="stat-label">Pending</span>
              </div>
              <div className="stat-item">
                <span className="stat-value" style={{ color: '#2E7D32' }}>{stats.confirmedCount ?? 0}</span>
                <span className="stat-label">Confirmed</span>
              </div>
              <div className="stat-item">
                <span className="stat-value" style={{ color: '#C62828' }}>{stats.cancelledCount ?? 0}</span>
                <span className="stat-label">Cancelled</span>
              </div>
              <div className="stat-item">
                <span className="stat-value" style={{ color: '#1A56DB' }}>{stats.completedCount ?? 0}</span>
                <span className="stat-label">Completed</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">{services.length}</span>
                <span className="stat-label">Services</span>
              </div>
            </div>

            <section className="adm-quick-section">
              <div className="adm-quick-cards">
                <div className="adm-quick-card" onClick={() => setTab('appointments')}>
                  <div className="adm-quick-icon">📅</div>
                  <div className="adm-quick-body">
                    <div className="adm-quick-title">Manage Appointments</div>
                    <div className="adm-quick-sub">Confirm or cancel bookings</div>
                  </div>
                  <span className="adm-quick-arrow">→</span>
                </div>
                <div className="adm-quick-card adm-quick-card--alert" onClick={() => setTab('appointments')}>
                  <div className="adm-quick-icon">⏳</div>
                  <div className="adm-quick-body">
                    <div className="adm-quick-title">Pending Review</div>
                    <div className="adm-quick-sub">{pendingApts.length} appointment{pendingApts.length !== 1 ? 's' : ''} need attention</div>
                  </div>
                  <span className="adm-quick-arrow">→</span>
                </div>
                <div className="adm-quick-card" onClick={() => setTab('services')}>
                  <div className="adm-quick-icon">🦷</div>
                  <div className="adm-quick-body">
                    <div className="adm-quick-title">Manage Services</div>
                    <div className="adm-quick-sub">{services.length} active service{services.length !== 1 ? 's' : ''}</div>
                  </div>
                  <span className="adm-quick-arrow">→</span>
                </div>
                <div className="adm-quick-card" onClick={() => setTab('users')}>
                  <div className="adm-quick-icon">👥</div>
                  <div className="adm-quick-body">
                    <div className="adm-quick-title">View Patients</div>
                    <div className="adm-quick-sub">{stats.totalUsers ?? 0} registered patient{stats.totalUsers !== 1 ? 's' : ''}</div>
                  </div>
                  <span className="adm-quick-arrow">→</span>
                </div>
              </div>
            </section>

            <section className="dash-appointments-section">
              <div className="services-header">
                <h2>Recent Appointments</h2>
                <button className="view-all-btn" onClick={() => setTab('appointments')}>View All →</button>
              </div>
              <div className="dash-apt-list">
                {recentApts.length === 0 ? (
                  <div style={{ color: '#6B8B8D', fontSize: '0.9rem', padding: '20px 0' }}>No appointments yet.</div>
                ) : recentApts.map((apt, i) => {
                  const st = STATUS_STYLES[apt.status] || STATUS_STYLES.PENDING;
                  return (
                    <div className="dash-apt-item" key={apt.id || i}>
                      <div className="dash-apt-left">
                        <span className="dash-apt-service">{apt.serviceName}</span>
                        <span className="dash-apt-time">{apt.patientEmail} · {apt.appointmentDate} · {apt.startTime}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span className="dash-apt-badge" style={{ background: st.bg, color: st.color }}>
                          {st.label}
                        </span>
                        {apt.status === 'PENDING' && (
                          <button className="adm-btn-confirm" style={{ fontSize: '0.75rem', padding: '4px 10px' }}
                            onClick={() => updateStatus(apt.id, 'CONFIRMED')}>
                            Confirm
                          </button>
                        )}
                        {apt.status === 'CONFIRMED' && (
                          <button className="adm-btn-done" style={{ fontSize: '0.75rem', padding: '4px 10px' }}
                            onClick={() => updateStatus(apt.id, 'COMPLETED')}>
                            ✓ Done
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

          </div>
        )}

        {tab === 'appointments' && (
          <div className="adm-page-content">

            <div className="stats-strip">
              <div className="stat-item">
                <span className="stat-value">{stats.totalAppointments ?? 0}</span>
                <span className="stat-label">Total</span>
              </div>
              <div className="stat-item">
                <span className="stat-value" style={{ color: '#B45309' }}>{stats.pendingCount ?? 0}</span>
                <span className="stat-label">Pending</span>
              </div>
              <div className="stat-item">
                <span className="stat-value" style={{ color: '#2E7D32' }}>{stats.confirmedCount ?? 0}</span>
                <span className="stat-label">Confirmed</span>
              </div>
              <div className="stat-item">
                <span className="stat-value" style={{ color: '#C62828' }}>{stats.cancelledCount ?? 0}</span>
                <span className="stat-label">Cancelled</span>
              </div>
              <div className="stat-item">
                <span className="stat-value" style={{ color: '#1A56DB' }}>{stats.completedCount ?? 0}</span>
                <span className="stat-label">Completed</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">{stats.totalUsers ?? 0}</span>
                <span className="stat-label">Patients</span>
              </div>
            </div>

            <div className="adm-filter-bar">
              {['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map(f => (
                <button
                  key={f}
                  className={`adm-filter-pill ${aptFilter === f ? 'active' : ''}`}
                  onClick={() => setAptFilter(f)}>
                  {f === 'ALL' ? 'All' : STATUS_STYLES[f].label}
                  <span className="adm-pill-count">
                    {f === 'ALL' ? appointments.length : appointments.filter(a => a.status === f).length}
                  </span>
                </button>
              ))}
            </div>

            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Id</th>
                    <th>Patient Email</th>
                    <th>Service</th>
                    <th>Phone</th>
                    <th>Appointment Date</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApts.map((apt, i) => {
                    const st = STATUS_STYLES[apt.status] || STATUS_STYLES.PENDING;
                    return (
                      <tr key={apt.id}>
                        <td className="adm-td-id">{i + 1}</td>
                        <td className="adm-td-email">{apt.patientEmail}</td>
                        <td>{apt.serviceName}</td>
                        <td>{apt.patientPhone || '—'}</td>
                        <td>{apt.appointmentDate}</td>
                        <td>{apt.startTime}</td>
                        <td>
                          <span className="adm-status-badge" style={{ background: st.bg, color: st.color }}>
                            {st.label}
                          </span>
                        </td>
                        <td>
                          <div className="adm-action-group">
                            {apt.status === 'PENDING' && (
                              <button className="adm-btn-confirm" onClick={() => updateStatus(apt.id, 'CONFIRMED')}>
                                Confirm
                              </button>
                            )}
                            {apt.status === 'CONFIRMED' && (
                              <button className="adm-btn-done" onClick={() => updateStatus(apt.id, 'COMPLETED')}>
                                ✓ Done
                              </button>
                            )}
                            {apt.status !== 'CANCELLED' && apt.status !== 'COMPLETED' && (
                              <button className="adm-btn-cancel" onClick={() => updateStatus(apt.id, 'CANCELLED')}>
                                Cancel
                              </button>
                            )}
                            <button className="adm-btn-icon-del" title="Delete"
                              onClick={() => setConfirmDel({ type: 'appointment', id: apt.id, label: `${apt.serviceName} on ${apt.appointmentDate}` })}>
                              <TrashIcon />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredApts.length === 0 && (
                    <tr><td colSpan={8} className="adm-empty-row">No appointments found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'services' && (
          <div className="adm-page-content">
            <div className="adm-section-header">
              <span className="adm-section-count">{services.length} service{services.length !== 1 ? 's' : ''}</span>
              <button className="adm-add-btn" onClick={() => setSvcModal({ data: null })}>
                <PlusIcon /> Add Service
              </button>
            </div>

            {services.length === 0 ? (
              <div className="adm-empty-state">
                <div className="adm-empty-icon">🦷</div>
                <p>No services yet. Add your first service!</p>
                <button className="adm-add-btn" onClick={() => setSvcModal({ data: null })}>
                  <PlusIcon /> Add Service
                </button>
              </div>
            ) : (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>#</th><th>Name</th><th>Description</th><th>Category</th><th>Price</th><th>Duration</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {services.map((svc, i) => (
                      <tr key={svc.id}>
                        <td className="adm-td-id">{i + 1}</td>
                        <td><strong style={{ color: '#07393C' }}>{svc.name}</strong></td>
                        <td className="adm-td-desc">{svc.description || '—'}</td>
                        <td>{svc.category
                          ? <span className="adm-category-tag">{svc.category}</span>
                          : '—'}
                        </td>
                        <td><strong style={{ color: '#07393C' }}>{svc.price || '—'}</strong></td>
                        <td>{svc.durationMinutes ? `${svc.durationMinutes} min` : '—'}</td>
                        <td>
                          <div className="adm-action-group">
                            <button className="adm-btn-confirm" onClick={() => setSvcModal({ data: svc })}>
                              <EditIcon /> Edit
                            </button>
                            <button className="adm-btn-cancel"
                              onClick={() => setConfirmDel({ type: 'service', id: svc.id, label: svc.name })}>
                              <TrashIcon /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'users' && (
          <div className="adm-page-content">
            <div className="adm-section-header">
              <input
                className="adm-search"
                placeholder="🔍  Search by name or email…"
                value={userSearch}
                onChange={e => setUserSearch(e.target.value)}
              />
              <span className="adm-section-count">{filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''}</span>
            </div>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>#</th><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Change Role</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u, i) => (
                    <tr key={u.id}>
                      <td className="adm-td-id">{i + 1}</td>
                      <td>
                        <div className="adm-user-cell">
                          <div className="adm-mini-avatar">{u.fullName?.charAt(0) || '?'}</div>
                          {u.fullName || '—'}
                        </div>
                      </td>
                      <td className="adm-td-email">{u.email}</td>
                      <td>{u.phone || '—'}</td>
                      <td>
                        <span className={`adm-role-tag adm-role-tag--${(u.role || 'patient').toLowerCase()}`}>
                          {u.role || 'Patient'}
                        </span>
                      </td>
                      <td>
                        <select
                          className="adm-role-select"
                          value={u.role || 'Patient'}
                          onChange={e => updateRole(u.id, e.target.value)}>
                          <option>Patient</option>
                          <option>ADMIN</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr><td colSpan={6} className="adm-empty-row">No users found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default AdminDashboard;
