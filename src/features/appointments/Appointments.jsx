import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Appointments.css';
import API_URL from '../../api';

const HomeIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>);
const ServicesIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="2"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/></svg>);
const InfoIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>);
const CalendarIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>);
const UserIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>);
const LogoutIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>);

const DEFAULT_SERVICES = [
  { id: '1', name: 'Basic Dental Procedures', price: '₱500'    },
  { id: '2', name: 'Orthodontics',            price: '₱15,000' },
  { id: '3', name: 'Teeth Whitening',         price: '₱3,000'  },
  { id: '4', name: 'Endodontics',             price: '₱5,000'  },
  { id: '5', name: 'Prosthodontics',          price: '₱8,000'  },
  { id: '6', name: 'Specialized Care',        price: '₱4,000'  },
];

const TIME_SLOTS = ['08:00 AM','09:00 AM','10:00 AM','11:00 AM','01:00 PM','02:00 PM','03:00 PM','04:00 PM'];

const STATUS_STYLES = {
  PENDING:    { bg: '#FFF7E6', color: '#B45309', label: 'Pending'   },
  CONFIRMED:  { bg: '#E8F5E9', color: '#2E7D32', label: 'Confirmed' },
  CANCELLED:  { bg: '#FFEBEE', color: '#C62828', label: 'Cancelled' },
  COMPLETED:  { bg: '#E8F0FE', color: '#1A56DB', label: 'Completed' },
};

const Appointments = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState({ fullName: '', role: 'Patient', email: '' });
  const [profileImage, setProfileImage] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [services, setServices]         = useState(DEFAULT_SERVICES);
  const [loading, setLoading]           = useState(false);
  const [popup, setPopup]               = useState({ msg: '', isError: false });

  const [form, setForm] = useState({ serviceName: '', appointmentDate: '', startTime: '', notes: '' });

  useEffect(() => {
    const storedUser = localStorage.getItem('dentalGoUser');
    if (!storedUser) { navigate('/login'); return; }
    const parsedUser = JSON.parse(storedUser);
    setUserData(parsedUser);
    if (parsedUser.profileImage) setProfileImage(`data:image/jpeg;base64,${parsedUser.profileImage}`);
    fetchAppointments(parsedUser.email);

    // Load services dynamically from backend
    axios.get(`${API_URL}/api/services`)
      .then(r => { if (r.data && r.data.length > 0) setServices(r.data); })
      .catch(() => {}); // keep DEFAULT_SERVICES as fallback
  }, [navigate]);

  const fetchAppointments = (email) => {
    axios.get(`${API_URL}/api/appointments?email=${email}`)
      .then(r => setAppointments(r.data || []))
      .catch(() => {});
  };

  const handleBook = async (e) => {
    e.preventDefault();
    if (!form.serviceName || !form.appointmentDate || !form.startTime) {
      setPopup({ msg: 'Please fill in all required fields.', isError: true }); return;
    }

    // Client-side check: catches same-user duplicates instantly
    const duplicate = appointments.find(apt =>
      !apt.deleted &&
      apt.status !== 'CANCELLED' &&
      apt.appointmentDate === form.appointmentDate &&
      apt.startTime === form.startTime
    );
    if (duplicate) {
      setPopup({
        msg: `The time slot ${form.startTime} on ${form.appointmentDate} is already taken. Please choose a different date or time.`,
        isError: true
      });
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_URL}/api/appointments`, {
        patientEmail: userData.email,
        serviceName:  form.serviceName,
        appointmentDate: form.appointmentDate,
        startTime:    form.startTime,
        notes:        form.notes,
      });
      setPopup({ msg: 'Appointment booked! Status: Pending confirmation.', isError: false });
      setForm({ serviceName: '', appointmentDate: '', startTime: '', notes: '' });
      fetchAppointments(userData.email);
    } catch (err) {
      // Handle 409 Conflict (duplicate slot) from backend
      const msg = err.response?.status === 409 && typeof err.response.data === 'string'
        ? err.response.data
        : 'Failed to book appointment. Please try again.';
      setPopup({ msg, isError: true });
    } finally { setLoading(false); }
  };

  const handleLogout = () => { localStorage.removeItem('dentalGoUser'); navigate('/login'); };
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="dashboard-container">
      {/* Popup */}
      {popup.msg && (
        <div className="error-popup-overlay">
          <div className="error-popup-box">
            <div className="error-icon">{popup.isError ? '⚠️' : '✅'}</div>
            <h3>{popup.isError ? 'Error' : 'Success'}</h3>
            <p>{popup.msg}</p>
            <button className="popup-close-btn" onClick={() => setPopup({ msg: '', isError: false })}>Close</button>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-top">
          <h2 className="sidebar-brand">DentalGo</h2>
          <nav className="sidebar-nav">
            <ul>
              <li onClick={() => navigate('/dashboard')}><HomeIcon /><span>Dashboard</span></li>
              <li onClick={() => navigate('/services')}><ServicesIcon /><span>Services</span></li>
              <li onClick={() => navigate('/about')}><InfoIcon /><span>About</span></li>
              <li className="active" onClick={() => navigate('/appointments')}><CalendarIcon /><span>Appointments</span></li>
              <li onClick={() => navigate('/profile')}><UserIcon /><span>Profile</span></li>
            </ul>
          </nav>
        </div>
        <div className="sidebar-bottom">
          <button className="logout-btn" onClick={handleLogout}><LogoutIcon /> Logout</button>
        </div>
      </aside>

      {/* Main */}
      <main className="main-content">
        <header className="top-nav">
          <div className="top-nav-left"><span className="hamburger-menu">☰</span><h2>Appointments</h2></div>
          <div className="top-nav-right">
            <div className="user-profile-mini">
              {profileImage
                ? <img src={profileImage} alt="Avatar" className="user-avatar" style={{ objectFit: 'cover' }} />
                : <div className="user-avatar user-avatar-placeholder">{userData.fullName ? userData.fullName.charAt(0).toUpperCase() : '?'}</div>
              }
              <div className="user-info">
                <span className="user-name">{userData.fullName}</span>
                <span className="user-role">{userData.role || 'Patient'}</span>
              </div>
            </div>
          </div>
        </header>

        <div className="appointments-page-content">
          <div className="apts-layout">
            {/* Booking Form */}
            <div className="booking-panel">
              <h2 className="panel-title">📅 Book an Appointment</h2>
              <p className="panel-subtitle">Fill in the details and we'll confirm your slot.</p>
              <form onSubmit={handleBook} className="booking-form">
                <div className="book-field">
                  <label>Service *</label>
                  <select value={form.serviceName} onChange={e => setForm({ ...form, serviceName: e.target.value })} required>
                    <option value="">Select a service...</option>
                    {services.map(s => <option key={s.id || s.name} value={s.name}>{s.name}</option>)}
                  </select>
                </div>
                <div className="book-field">
                  <label>Date *</label>
                  <input type="date" min={today} value={form.appointmentDate} onChange={e => setForm({ ...form, appointmentDate: e.target.value })} required />
                </div>
                <div className="book-field">
                  <label>Time Slot *</label>
                  <div className="time-grid">
                    {TIME_SLOTS.map(t => (
                      <button
                        type="button"
                        key={t}
                        className={`time-slot ${form.startTime === t ? 'selected' : ''}`}
                        onClick={() => setForm({ ...form, startTime: t })}
                      >{t}</button>
                    ))}
                  </div>
                </div>
                <div className="book-field">
                  <label>Notes (optional)</label>
                  <textarea placeholder="Any special requests or concerns?" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3} />
                </div>
                <button type="submit" className="book-submit-btn" disabled={loading}>
                  {loading ? 'Booking...' : 'Confirm Appointment'}
                </button>
              </form>
            </div>

            {/* Appointment Summary */}
            <div className="apt-list-panel">
              <h2 className="panel-title">Appointment Summary</h2>
              <p className="panel-subtitle">Your current booking details</p>

              {/* Live preview */}
              <div className="apt-summary-preview">
                <div className="apt-summary-row">
                  <span className="apt-summary-label">Service</span>
                  <span className="apt-summary-value">
                    {form.serviceName || <span className="apt-summary-empty">Not selected</span>}
                  </span>
                </div>
                <div className="apt-summary-row">
                  <span className="apt-summary-label">Price</span>
                  <span className="apt-summary-value apt-summary-price">
                    {form.serviceName
                      ? (services.find(s => s.name === form.serviceName)?.price || '—')
                      : <span className="apt-summary-empty">—</span>}
                  </span>
                </div>
                <div className="apt-summary-row">
                  <span className="apt-summary-label">Date</span>
                  <span className="apt-summary-value">
                    {form.appointmentDate || <span className="apt-summary-empty">Not selected</span>}
                  </span>
                </div>
                <div className="apt-summary-row">
                  <span className="apt-summary-label">Time</span>
                  <span className="apt-summary-value">
                    {form.startTime || <span className="apt-summary-empty">Not selected</span>}
                  </span>
                </div>
                {form.notes && (
                  <div className="apt-summary-row">
                    <span className="apt-summary-label">Notes</span>
                    <span className="apt-summary-value">{form.notes}</span>
                  </div>
                )}
                <div className="apt-summary-divider" />
                <div className="apt-summary-row apt-summary-total">
                  <span className="apt-summary-label">Total</span>
                  <span className="apt-summary-value apt-summary-price">
                    {form.serviceName
                      ? (services.find(s => s.name === form.serviceName)?.price || '—')
                      : '—'}
                  </span>
                </div>
              </div>

              {/* Booked Appointments History */}
              <h3 className="apt-history-title">Booked Appointments</h3>
              <div className="apt-list">
                {appointments.length === 0
                  ? <div className="apt-empty">No appointments yet. Book your first one!</div>
                  : appointments.map(apt => {
                      const st = STATUS_STYLES[apt.status] || STATUS_STYLES.PENDING;
                      return (
                        <div className="apt-item" key={apt.id}>
                          <div className="apt-item-left">
                            <div className="apt-service">{apt.serviceName}</div>
                            <div className="apt-time">{apt.appointmentDate} &middot; {apt.startTime}</div>
                            {apt.notes && <div className="apt-notes">📝 {apt.notes}</div>}
                          </div>
                          <span className="apt-status-badge" style={{ background: st.bg, color: st.color }}>{st.label}</span>
                        </div>
                      );
                    })
                }
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Appointments;
