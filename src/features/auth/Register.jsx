import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './Register.css';
import API_URL from '../../api';

const Register = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [popupError, setPopupError] = useState(''); 
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setPopupError(''); 

    if (fullName.trim().length < 2) {
      setPopupError('Please enter your full name.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setPopupError('Please enter a valid email address.');
      return;
    }

    if (phone.trim().length < 7) { 
      setPopupError('Please enter a valid phone number.');
      return;
    }

    if (password.length < 8) {
      setPopupError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setPopupError('Passwords do not match. Please try again.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await axios.post(`${API_URL}/api/users/register`, {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password: password
      });

      if (response.status === 200 || response.status === 201) {
        localStorage.setItem('dentalGoUser', JSON.stringify(response.data));
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('Registration Error:', err);
      if (err.response && err.response.data) {
        setPopupError(typeof err.response.data === 'string' ? err.response.data : 'Registration failed. Please verify your details.');
      } else {
        setPopupError('Server error. Please make sure the backend is running.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const closePopup = () => setPopupError('');

  return (
    <div className="register-container">
      
      {popupError && (
        <div className="error-popup-overlay">
          <div className="error-popup-box">
            <div className="error-icon">⚠️</div>
            <h3>Registration Error</h3>
            <p>{popupError}</p>
            <button onClick={closePopup} className="popup-close-btn">Close</button>
          </div>
        </div>
      )}

      <div className="register-card">
        
        <div className="register-info-section">
          <div className="info-content">
            <h2 className="brand-logo-white">DentalGo</h2>
            <h2>Seamless Scheduling<br/>for Every Smile.</h2>
            <p className="quote">
              "DentalGo has completely eliminated the back-and-forth of booking. My patients love the real-time availability, and our clinic has never been more organized."
            </p>
            
            <div className="author-block">
              <div className="avatar"></div>
              <div className="author-details">
                <span className="author-name">Astly Cabungcag</span>
                <span className="author-title">Web Developer</span>
              </div>
            </div>
          </div>

          <div className="info-footer">
            <span>DentalGo</span>
            <div className="footer-line"></div>
          </div>
        </div>

        <div className="register-form-section">
          <div className="register-header">
            <h1>Register</h1>
            <p>Create your DentalGo account here.</p>
          </div>

          <form onSubmit={handleRegister} className="register-form">
            
            <div className="input-group">
              <label htmlFor="fullName">Full Name</label>
              <input type="text" id="fullName" placeholder="Enter Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>

            <div className="input-group">
              <label htmlFor="email">Email</label>
              <input type="email" id="email" placeholder="Enter Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>

            <div className="input-group">
              <label htmlFor="phone">Phone Number</label>
              <input type="tel" id="phone" placeholder="Enter Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>

            <div className="input-group">
              <label htmlFor="password">Password</label>
              <input type="password" id="password" placeholder="Enter Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>

            <div className="input-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input type="password" id="confirmPassword" placeholder="Enter Confirm Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
            </div>

            <button type="submit" className="sign-up-btn" disabled={isLoading}>
              {isLoading ? 'Registering...' : 'Sign up'}
            </button>
          </form>

          <div className="back-prompt">
            <Link to="/login">Back</Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Register;