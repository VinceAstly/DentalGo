import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Profile.css';
import API_URL from '../../api';

/* ── Shared SVG Icons (same as Dashboard) ── */
const HomeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);
const ServicesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
    <rect x="9" y="3" width="6" height="4" rx="2"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/>
  </svg>
);
const InfoIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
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
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
);
const LogoutIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
    <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);

const Profile = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [userData, setUserData] = useState({ fullName: '', role: 'Patient', email: '' });
  const [profileImage, setProfileImage] = useState(null);
  const [formData, setFormData] = useState({ fullName: '', email: '', phone: '', bio: '' });
  const [appointments, setAppointments] = useState([]);
  const [popupMessage, setPopupMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('dentalGoUser');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUserData(parsedUser);
      setFormData({ fullName: parsedUser.fullName || '', email: parsedUser.email || '', phone: parsedUser.phone || '', bio: '' });

      axios.get(`${API_URL}/api/users/profile/${parsedUser.email}`)
        .then(response => {
          const data = response.data;
          setFormData(prev => ({
            ...prev,
            fullName: data.fullName || prev.fullName,
            email:    data.email    || prev.email,
            phone:    data.phone    || prev.phone,
            bio:      data.bio      || '',
          }));
          if (data.profileImage) setProfileImage(`data:image/jpeg;base64,${data.profileImage}`);
        })
        .catch(err => console.error('Profile fetch error:', err));
      axios.get(`${API_URL}/api/appointments?email=${parsedUser.email}`)
        .then(r => setAppointments(r.data || []))
        .catch(() => {});
    } else {
      navigate('/login');
    }
  }, [navigate]);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const uploadData = new FormData();
    uploadData.append('file', file);
    try {
      const response = await axios.post(`${API_URL}/api/users/upload-photo/${userData.email}`, uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (response.status === 200) {
        setIsError(false);
        setPopupMessage('Profile picture uploaded successfully!');
        setProfileImage(URL.createObjectURL(file));
      }
    } catch {
      setIsError(true);
      setPopupMessage('Failed to upload profile picture. File might be too large.');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setPopupMessage('');
    try {
      const response = await axios.put(`${API_URL}/api/users/profile/edit/${formData.email}`, {
        fullName: formData.fullName, phone: formData.phone, bio: formData.bio,
      });
      if (response.status === 200) {
        setIsError(false);
        setPopupMessage('Profile updated successfully!');
        const updatedLocalUser = { ...userData, fullName: formData.fullName, phone: formData.phone };
        localStorage.setItem('dentalGoUser', JSON.stringify(updatedLocalUser));
        setUserData(updatedLocalUser);
      }
    } catch (err) {
      setIsError(true);
      setPopupMessage(err.response && typeof err.response.data === 'string' ? err.response.data : 'Network error. Check backend.');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPopupMessage('');
    if (newPassword.length < 8) { setShowPasswordModal(false); setIsError(true); setPopupMessage('Password must be at least 8 characters.'); return; }
    if (newPassword !== confirmNewPassword) { setShowPasswordModal(false); setIsError(true); setPopupMessage('Passwords do not match.'); return; }
    try {
      const response = await axios.put(`${API_URL}/api/users/change-password/${formData.email}`, { password: newPassword });
      if (response.status === 200) {
        setIsError(false); setPopupMessage('Password changed successfully!');
        setShowPasswordModal(false); setNewPassword(''); setConfirmNewPassword('');
      }
    } catch (err) {
      setShowPasswordModal(false); setIsError(true);
      setPopupMessage(err.response && typeof err.response.data === 'string' ? err.response.data : 'Network error. Check backend.');
    }
  };

  const handleLogout = () => { localStorage.removeItem('dentalGoUser'); navigate('/login'); };
  const closePopup = () => setPopupMessage('');

  return (
    <div className="dashboard-container">
      {/* ── Popup ── */}
      {popupMessage && (
        <div className="error-popup-overlay">
          <div className="error-popup-box">
            <div className="error-icon">{isError ? '⚠️' : '✅'}</div>
            <h3>{isError ? 'Error' : 'Success'}</h3>
            <p>{popupMessage}</p>
            <button onClick={closePopup} className="popup-close-btn">Close</button>
          </div>
        </div>
      )}
      {/* ── Password Modal ── */}
      {showPasswordModal && (
        <div className="error-popup-overlay">
          <div className="error-popup-box password-modal">
            <h3>Change Password</h3>
            <p className="password-subtitle">Enter your new password below.</p>
            <form onSubmit={handleChangePassword} className="password-form">
              <div className="form-group left-align"><label>New Password</label><input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required /></div>
              <div className="form-group left-align"><label>Confirm Password</label><input type="password" value={confirmNewPassword} onChange={e => setConfirmNewPassword(e.target.value)} required /></div>
              <div className="modal-action-buttons">
                <button type="submit" className="update-btn small-btn">Save</button>
                <button type="button" onClick={() => setShowPasswordModal(false)} className="popup-close-btn cancel-btn">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-top">
          <h2 className="sidebar-brand">DentalGo</h2>
          <nav className="sidebar-nav">
            <ul>
              <li onClick={() => navigate('/dashboard')}><HomeIcon /><span>Dashboard</span></li>
              <li onClick={() => navigate('/services')}><ServicesIcon /><span>Services</span></li>
              <li onClick={() => navigate('/about')}><InfoIcon /><span>About</span></li>
              <li onClick={() => navigate('/appointments')}><CalendarIcon /><span>Appointments</span></li>
              <li className="active" onClick={() => navigate('/profile')}><UserIcon /><span>Profile</span></li>
            </ul>
          </nav>
        </div>
        <div className="sidebar-bottom">
          <button className="logout-btn" onClick={handleLogout}><LogoutIcon /> Logout</button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="main-content">
        <header className="top-nav">
          <div className="top-nav-left"><span className="hamburger-menu">☰</span><h2>Profile</h2></div>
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

        <section className="profile-section">
          <h2 className="section-title">Your Profile</h2>
          <div className="profile-layout">
            <div className="profile-card">
              <div className="profile-avatar-wrapper" onClick={() => fileInputRef.current.click()}>
                {profileImage
                  ? <img src={profileImage} alt="Profile" className="profile-avatar-large" style={{ objectFit: 'cover' }} />
                  : <div className="profile-avatar-large placeholder-avatar"><span className="upload-icon">+</span></div>
                }
                <div className="avatar-hover-overlay">Upload</div>
                <input type="file" ref={fileInputRef} style={{ display: 'none' }} accept="image/jpeg,image/png,image/jpg" onChange={handleImageUpload} />
              </div>
              <h3 className="profile-display-name">{formData.fullName || 'Loading...'}</h3>
              <form onSubmit={handleUpdateProfile} className="profile-form">
                <div className="form-group left-align"><label>Full Name</label><input type="text" value={formData.fullName} onChange={e => setFormData({ ...formData, fullName: e.target.value })} required /></div>
                <div className="form-group left-align"><label>Email</label><input type="email" value={formData.email} readOnly className="read-only-input" /></div>
                <div className="form-group left-align"><label>Phone Number</label><input type="tel" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} required /></div>
                <div className="form-group left-align"><label>Bio</label><textarea placeholder="What's on your mind?" value={formData.bio} onChange={e => setFormData({ ...formData, bio: e.target.value })} /></div>
                <div className="change-password-link"><button type="button" className="link-style-btn" onClick={() => setShowPasswordModal(true)}>Change Password?</button></div>
                <button type="submit" className="update-btn">Update Changes</button>
              </form>
            </div>

            <div className="appointments-column">
              <div className="appointments-card">
                <h3>Pending Appointments</h3>
                {appointments.filter(a => a.status === 'PENDING' || !a.status).length === 0
                  ? <div className="appointment-item"><span>No pending appointments.</span></div>
                  : appointments.filter(a => a.status === 'PENDING' || !a.status).map(apt => (
                      <div className="appointment-item" key={apt.id}>
                        <div>
                          <strong>{apt.serviceName}</strong>
                          <span style={{ display: 'block', fontSize: '0.8rem', color: '#6B8B8D', marginTop: '2px' }}>
                            {apt.appointmentDate} · {apt.startTime}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, background: '#FFF7E6', color: '#B45309', padding: '3px 10px', borderRadius: '20px' }}>Pending</span>
                      </div>
                    ))
                }
              </div>
              <div className="appointments-card history-card">
                <h3>History Appointments</h3>
                {appointments.filter(a => a.status === 'CONFIRMED' || a.status === 'CANCELLED').length === 0
                  ? <div className="empty-history"><p>No past appointments found.</p></div>
                  : appointments.filter(a => a.status === 'CONFIRMED' || a.status === 'CANCELLED').map(apt => {
                      const isConfirmed = apt.status === 'CONFIRMED';
                      return (
                        <div className="appointment-item" key={apt.id}>
                          <div>
                            <strong>{apt.serviceName}</strong>
                            <span style={{ display: 'block', fontSize: '0.8rem', color: '#6B8B8D', marginTop: '2px' }}>
                              {apt.appointmentDate} · {apt.startTime}
                            </span>
                          </div>
                          <span style={{ fontSize: '0.72rem', fontWeight: 700, background: isConfirmed ? '#E8F5E9' : '#FFEBEE', color: isConfirmed ? '#2E7D32' : '#C62828', padding: '3px 10px', borderRadius: '20px' }}>
                            {apt.status}
                          </span>
                        </div>
                      );
                    })
                }
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Profile;