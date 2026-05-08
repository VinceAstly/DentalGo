import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';
import API_URL from '../../api';

/* ── SVG Icons ── */
const HomeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);
const ServicesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
    <rect x="9" y="3" width="6" height="4" rx="2"/>
    <line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/>
  </svg>
);
const InfoIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
  </svg>
);
const CalendarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);
const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);
const LogoutIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
    <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);

const servicesList = [
  { name: 'Basic Dental Procedures', icon: '🦷', desc: 'Routine checkups, fillings & cleaning' },
  { name: 'Orthodontics',            icon: '😁', desc: 'Braces, retainers & alignment care'  },
  { name: 'Teeth Whitening',         icon: '✨', desc: 'Professional whitening treatments'   },
  { name: 'Endodontics',             icon: '🔬', desc: 'Root canal & pulp treatments'         },
  { name: 'Prosthodontics',          icon: '🦴', desc: 'Crowns, bridges & dentures'            },
  { name: 'Specialized Care',        icon: '⚕️', desc: 'Oral surgery & advanced procedures'  },
];



const Dashboard = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState({ fullName: '', role: 'Patient', email: '' });
  const [profileImage, setProfileImage] = useState(null);
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    const storedUser = localStorage.getItem('dentalGoUser');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUserData(parsedUser);
      axios.get(`${API_URL}/api/users/profile/${parsedUser.email}`)
        .then(response => {
          const data = response.data;
          setUserData(prev => ({
            ...prev,
            fullName: data.fullName || prev.fullName,
            role:     data.role     || prev.role,
          }));
          if (data.profileImage) setProfileImage(`data:image/jpeg;base64,${data.profileImage}`);
        })
        .catch(err => console.error('Dashboard profile fetch error:', err));
      axios.get(`${API_URL}/api/appointments?email=${parsedUser.email}`)
        .then(r => setAppointments(r.data || []))
        .catch(() => {});
    } else {
      navigate('/login');
    }
  }, [navigate]);

  const handleLogout = () => { localStorage.removeItem('dentalGoUser'); navigate('/login'); };

  return (
    <div className="dashboard-container">
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-top">
          <h2 className="sidebar-brand">DentalGo</h2>
          <nav className="sidebar-nav">
            <ul>
              <li className="active"          onClick={() => navigate('/dashboard')}>   <HomeIcon />     <span>Dashboard</span>    </li>
              <li                             onClick={() => navigate('/services')}>    <ServicesIcon /> <span>Services</span>      </li>
              <li                             onClick={() => navigate('/about')}>      <InfoIcon />     <span>About</span>         </li>
              <li                             onClick={() => navigate('/appointments')}> <CalendarIcon /> <span>Appointments</span>  </li>
              <li                             onClick={() => navigate('/profile')}>     <UserIcon />     <span>Profile</span>       </li>
            </ul>
          </nav>
        </div>
        <div className="sidebar-bottom">
          <button className="logout-btn" onClick={handleLogout}>
            <LogoutIcon /> Logout
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="main-content">
        <header className="top-nav">
          <div className="top-nav-left">
            <span className="hamburger-menu">☰</span>
            <h2>Dashboard</h2>
          </div>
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

        {/* Hero */}
        <section className="hero-banner">
          <div className="hero-content">

            <h1>Elevate Your Smile with<br />Seamless Dental Care.</h1>
            <p className="hero-quote">
              "DentalGo has completely transformed how I manage my appointments. It's reliable,
              efficient, and ensures my dental health is always a top priority."
            </p>
            <div className="hero-author-block">
              <span className="hero-author-name">Vince Astly N. Cabungcag</span>
              <span className="hero-author-title">Web Developer</span>
            </div>
          </div>
          <div className="hero-decoration">
            <div className="hero-circle hero-circle-1" />
            <div className="hero-circle hero-circle-2" />
          </div>
        </section>

        {/* Upcoming Appointments */}
        {appointments.length > 0 && (
          <section className="dash-appointments-section">
            <div className="services-header">
              <h2>Upcoming Appointments</h2>
              <button className="view-all-btn" onClick={() => navigate('/appointments')}>View All →</button>
            </div>
            <div className="dash-apt-list">
              {appointments.slice(0, 3).map((apt, i) => {
                const statusColors = {
                  PENDING:   { bg: '#FFF7E6', color: '#B45309' },
                  CONFIRMED: { bg: '#E8F5E9', color: '#2E7D32' },
                  CANCELLED: { bg: '#FFEBEE', color: '#C62828' },
                };
                const st = statusColors[apt.status] || statusColors.PENDING;
                return (
                  <div className="dash-apt-item" key={i}>
                    <div className="dash-apt-left">
                      <span className="dash-apt-service">{apt.serviceName}</span>
                      <span className="dash-apt-time">{apt.appointmentDate} · {apt.startTime}</span>
                    </div>
                    <span className="dash-apt-badge" style={{ background: st.bg, color: st.color }}>
                      {apt.status || 'PENDING'}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Services */}
        <section className="services-section">
          <div className="services-header">
            <h2>Our Services</h2>
            <button className="view-all-btn" onClick={() => navigate('/services')}>View All →</button>
          </div>
          <div className="services-grid">
            {servicesList.map((svc, i) => (
              <div className="service-card" key={i} onClick={() => navigate('/services')}>
                <div className="service-icon">{svc.icon}</div>
                <p className="service-title">{svc.name}</p>
                <p className="service-desc">{svc.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;