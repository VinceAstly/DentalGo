import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './Login.css';
import API_URL from '../../api';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [popupError, setPopupError] = useState(''); 
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setPopupError(''); 

    if (!email || !password) {
      setPopupError('Please enter both your email and password.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await axios.post(`${API_URL}/api/users/login`, {
        email: email.trim(),
        password: password
      });

      if (response.status === 200) {
        localStorage.setItem('dentalGoUser', JSON.stringify(response.data));
        const role = response.data.role;
        navigate(role === 'ADMIN' ? '/admin' : '/dashboard');
      }
    } catch (err) {
      console.error('Login Error:', err);
      if (err.response && err.response.data) {
        setPopupError(typeof err.response.data === 'string' ? err.response.data : 'Invalid credentials provided.');
      } else {
        setPopupError('Server error. Please check if the backend is running.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const closePopup = () => setPopupError('');

  return (
    <div className="login-container">
      
      {popupError && (
        <div className="error-popup-overlay">
          <div className="error-popup-box">
            <div className="error-icon">⚠️</div>
            <h3>Login Error</h3>
            <p>{popupError}</p>
            <button onClick={closePopup} className="popup-close-btn">Close</button>
          </div>
        </div>
      )}

      <div className="login-card">
        
        <div className="login-form-section">
          <h2 className="brand-logo">DentalGo</h2>
          
          <div className="login-header">
            <h1>Welcome!</h1>
            <p>Sign in to access your DentalGo account.</p>
          </div>

          <form onSubmit={handleLogin} className="login-form">
            <div className="input-group">
              <label htmlFor="email">Email</label>
              <input 
                type="email" 
                id="email" 
                placeholder="Enter your email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>

            <div className="input-group">
              <label htmlFor="password">Password</label>
              <input 
                type="password" 
                id="password" 
                placeholder="Enter your password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>

            <div className="forgot-password">
              <a href="#forgot">Forgot password?</a>
            </div>

            <button type="submit" className="sign-in-btn" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="signup-prompt">
            <p>Don't have an account? <Link to="/register">Sign up</Link></p>
          </div>
        </div>

        <div className="login-info-section">
          <div className="info-content">
            <h2>Your Clinic’s Centralized<br/>Scheduling Hub</h2>
            <p className="quote">
              "No more phone tag or scheduling errors. DentalGo's unified tool ensures our backend and mobile components work in perfect harmony."
            </p>
            
            <div className="author-block">
              <div className="avatar"></div>
              <div className="author-details">
                <span className="author-name">Vince Astly N. Cabungcag</span>
                <span className="author-title">Web Developer</span>
              </div>
            </div>
          </div>

          <div className="info-footer">
            <span>DentalGo</span>
            <div className="footer-line"></div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;