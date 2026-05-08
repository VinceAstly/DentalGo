import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Services.css';

const HomeIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>);
const ServicesIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="2"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/></svg>);
const InfoIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>);
const CalendarIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>);
const UserIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>);
const LogoutIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>);

const DEFAULT_SERVICES = [
  { id: '1', name: 'Basic Dental Procedures', description: 'Routine checkups, fillings, scaling and polishing to keep your teeth healthy.', price: '₱500', durationMinutes: 45, category: 'General', icon: '🦷' },
  { id: '2', name: 'Orthodontics',            description: 'Braces, clear aligners, and retainers to straighten and align your teeth.',   price: '₱15,000', durationMinutes: 60, category: 'Specialty', icon: '😁' },
  { id: '3', name: 'Teeth Whitening',         description: 'Professional in-office whitening treatment for a brighter, confident smile.',  price: '₱3,000', durationMinutes: 90, category: 'Cosmetic',  icon: '✨' },
  { id: '4', name: 'Endodontics',             description: 'Root canal therapy to save infected teeth and relieve severe tooth pain.',      price: '₱5,000', durationMinutes: 120, category: 'Specialty', icon: '🔬' },
  { id: '5', name: 'Prosthodontics',          description: 'Crowns, bridges, dentures, and implants to restore missing or damaged teeth.', price: '₱8,000', durationMinutes: 90, category: 'Restorative', icon: '🦴' },
  { id: '6', name: 'Specialized Care',        description: 'Oral surgery, extractions, and advanced treatments for complex dental needs.',  price: '₱4,000', durationMinutes: 60, category: 'Surgery',   icon: '⚕️' },
];

const Services = () => {
  const navigate = useNavigate();
  const [userData, setUserData]     = useState({ fullName: '', role: 'Patient', email: '' });
  const [profileImage, setProfileImage] = useState(null);
  const [services, setServices]     = useState(DEFAULT_SERVICES);
  const [search, setSearch]         = useState('');
  const [activeCategory, setCategory] = useState('All');

  useEffect(() => {
    const storedUser = localStorage.getItem('dentalGoUser');
    if (!storedUser) { navigate('/login'); return; }
    const parsedUser = JSON.parse(storedUser);
    setUserData(parsedUser);
    if (parsedUser.profileImage) setProfileImage(`data:image/jpeg;base64,${parsedUser.profileImage}`);

    axios.get('http://localhost:8080/api/services')
      .then(r => { if (r.data && r.data.length > 0) setServices(r.data); })
      .catch(() => {}); // fallback to defaults silently
  }, [navigate]);

  const handleLogout = () => { localStorage.removeItem('dentalGoUser'); navigate('/login'); };

  const categories = ['All', ...new Set(DEFAULT_SERVICES.map(s => s.category))];
  const filtered = services.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchCat    = activeCategory === 'All' || s.category === activeCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <div className="sidebar-top">
          <h2 className="sidebar-brand">DentalGo</h2>
          <nav className="sidebar-nav">
            <ul>
              <li onClick={() => navigate('/dashboard')}><HomeIcon /><span>Dashboard</span></li>
              <li className="active" onClick={() => navigate('/services')}><ServicesIcon /><span>Services</span></li>
              <li onClick={() => navigate('/about')}><InfoIcon /><span>About</span></li>
              <li onClick={() => navigate('/appointments')}><CalendarIcon /><span>Appointments</span></li>
              <li onClick={() => navigate('/profile')}><UserIcon /><span>Profile</span></li>
            </ul>
          </nav>
        </div>
        <div className="sidebar-bottom">
          <button className="logout-btn" onClick={handleLogout}><LogoutIcon /> Logout</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="top-nav">
          <div className="top-nav-left"><span className="hamburger-menu">☰</span><h2>Services</h2></div>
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

        <div className="services-page-content">
          {/* Page Header */}
          <div className="services-page-header">
            <div>
              <h1 className="services-page-title">Our Dental Services</h1>
              <p className="services-page-subtitle">Quality care for every smile — browse our full range of treatments</p>
            </div>
            <button className="book-now-btn" onClick={() => navigate('/appointments')}>📅 Book Appointment</button>
          </div>

          {/* Search + Filters */}
          <div className="services-controls">
            <div className="search-wrapper">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search services..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="services-search"
              />
            </div>
            <div className="category-filters">
              {categories.map(cat => (
                <button
                  key={cat}
                  className={`cat-btn ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}
                >{cat}</button>
              ))}
            </div>
          </div>

          {/* Grid */}
          <div className="services-full-grid">
            {filtered.length === 0
              ? <div className="services-empty">No services match your search.</div>
              : filtered.map(svc => (
                  <div className="service-full-card" key={svc.id || svc.name}>
                    <div className="sfc-icon">{svc.icon || '🦷'}</div>
                    <div className="sfc-body">
                      <div className="sfc-category">{svc.category}</div>
                      <h3 className="sfc-name">{svc.name}</h3>
                      <p className="sfc-desc">{svc.description}</p>
                    </div>
                    <div className="sfc-footer">
                      <div className="sfc-meta">
                        <span className="sfc-price">{svc.price || 'Contact us'}</span>
                        {svc.durationMinutes && <span className="sfc-duration">⏱ {svc.durationMinutes} min</span>}
                      </div>
                      <button className="sfc-book-btn" onClick={() => navigate('/appointments')}>Book Now</button>
                    </div>
                  </div>
                ))
            }
          </div>
        </div>
      </main>
    </div>
  );
};

export default Services;
