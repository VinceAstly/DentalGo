import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Login          from './features/auth/Login';
import Register       from './features/auth/Register';
import Dashboard      from './features/dashboard/Dashboard';
import Profile        from './features/profile/Profile';
import Services       from './features/services/Services';
import Appointments   from './features/appointments/Appointments';
import About          from './features/about/About';
import AdminDashboard from './features/admin/AdminDashboard';

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"             element={<Navigate to="/login" replace />} />
        <Route path="/login"        element={<Login />}          />
        <Route path="/register"     element={<Register />}       />
        <Route path="/dashboard"    element={<Dashboard />}      />
        <Route path="/profile"      element={<Profile />}        />
        <Route path="/services"     element={<Services />}       />
        <Route path="/about"        element={<About />}          />
        <Route path="/appointments" element={<Appointments />}   />
        <Route path="/admin"        element={<AdminDashboard />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;