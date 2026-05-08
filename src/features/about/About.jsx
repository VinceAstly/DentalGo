import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './About.css';

const HomeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);
const ServicesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
    <rect x="9" y="3" width="6" height="4" rx="2" />
    <line x1="9" y1="12" x2="15" y2="12" /><line x1="9" y1="16" x2="13" y2="16" />
  </svg>
);
const InfoIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);
const CalendarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);
const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);
const LogoutIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

const About = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState({ fullName: '', role: 'Patient', email: '' });
  const [profileImage, setProfileImage] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('dentalGoUser');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUserData(parsedUser);
      axios.get(`http://localhost:8080/api/users/profile/${parsedUser.email}`)
        .then(response => {
          const data = response.data;
          setUserData(prev => ({
            ...prev,
            fullName: data.fullName || prev.fullName,
            role: data.role || prev.role,
          }));
          if (data.profileImage) setProfileImage(`data:image/jpeg;base64,${data.profileImage}`);
        })
        .catch(err => console.error('About profile fetch error:', err));
    } else {
      navigate('/login');
    }
  }, [navigate]);

  const handleLogout = () => { localStorage.removeItem('dentalGoUser'); navigate('/login'); };

  return (
    <div className="about-container">
      {/* ── Sidebar ── */}
      <aside className="about-sidebar">
        <div className="about-sidebar-top">
          <h2 className="about-sidebar-brand">DentalGo</h2>
          <nav className="about-sidebar-nav">
            <ul>
              <li onClick={() => navigate('/dashboard')}><HomeIcon /><span>Dashboard</span></li>
              <li onClick={() => navigate('/services')}><ServicesIcon /><span>Services</span></li>
              <li className="active"><InfoIcon /><span>About</span></li>
              <li onClick={() => navigate('/appointments')}><CalendarIcon /><span>Appointments</span></li>
              <li onClick={() => navigate('/profile')}><UserIcon /><span>Profile</span></li>
            </ul>
          </nav>
        </div>
        <div className="about-sidebar-bottom">
          <button className="about-logout-btn" onClick={handleLogout}>
            <LogoutIcon /> Logout
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="about-main">
        {/* Top Nav */}
        <header className="about-top-nav">
          <div className="about-top-nav-left">
            <span className="about-hamburger">☰</span>
            <h2>About</h2>
          </div>
          <div className="about-top-nav-right">
            <div className="about-user-mini">
              {profileImage
                ? <img src={profileImage} alt="Avatar" className="about-avatar" style={{ objectFit: 'cover' }} />
                : <div className="about-avatar about-avatar-placeholder">{userData.fullName ? userData.fullName.charAt(0).toUpperCase() : '?'}</div>
              }
              <div className="about-user-info">
                <span className="about-user-name">{userData.fullName}</span>
                <span className="about-user-role">{userData.role || 'Patient'}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Hero */}
        <section className="about-hero">
          <div className="about-hero-content">
            <div className="about-hero-badge">✦ Trusted Dental Care</div>
            <h1>Elevate Your Smile with<br />Seamless Dental Care.</h1>
            <p className="about-hero-quote">
              "DentalGo has completely transformed how I manage my appointments. It's reliable,
              efficient, and ensures my dental health is always a top priority."
            </p>
            <div className="about-hero-author">
              <span className="about-author-name">Vince Astly N. Cabungcag</span>
              <span className="about-author-title">Web Developer</span>
            </div>
          </div>
          <div className="about-hero-decoration">
            <div className="about-hero-circle about-hero-circle-1" />
            <div className="about-hero-circle about-hero-circle-2" />
          </div>
        </section>

        {/* Info Section */}
        <section className="about-info">
          <h2>Get to know more about us!</h2>
          <p className="about-tagline">Your smile is our priority, and your time is our respect.</p>
          <p className="about-body">
            DentalGo is an innovative scheduling platform designed to streamline how
            clinics and patients interact. By leveraging modern web and mobile architecture,
            we provide a unified ecosystem for seamless booking, profile management, and
            service discovery.
          </p>
          <ul className="about-features">
            <li><strong>Smart Scheduling:</strong> Real-time synchronization prevents double-booking.</li>
            <li><strong>Secure Data:</strong> Your health information is protected with enterprise-grade security.</li>
            <li><strong>Instant Access:</strong> Connect with your dentist anytime, anywhere.</li>
          </ul>
        </section>
      </main>
    </div>
  );
};

export default About;
