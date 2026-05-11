import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Application from './pages/Application';
import Dashboard from './pages/Dashboard';

// Configure Axios Defaults
axios.defaults.baseURL = 'http://localhost:8080';

// Register global interceptors outside of React to prevent race conditions
axios.interceptors.request.use(
  (config) => {
    const currentToken = localStorage.getItem('token');
    if (currentToken) {
      config.headers['Authorization'] = `Bearer ${currentToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login'; // Force redirect on 401
    }
    return Promise.reject(error);
  }
);

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <Router>
      <Navbar token={token} setToken={setToken} user={user} />
      <div className="min-h-screen bg-gray-50 pt-16">
        <Routes>
          <Route path="/login" element={!token ? <Login setToken={setToken} /> : <Navigate to="/" />} />
          <Route path="/register" element={!token ? <Register /> : <Navigate to="/" />} />
          
          {/* Default entry point */}
          <Route path="/" element={token ? (user.role === 'ADMIN' ? <Navigate to="/admin/dashboard" /> : <Navigate to="/dashboard" />) : <Navigate to="/login" />} />
          
          {/* User Routes */}
          <Route path="/dashboard" element={token && user.role === 'USER' ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/apply" element={token && user.role === 'USER' ? <Application /> : <Navigate to="/login" />} />
          
          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={token && user.role === 'ADMIN' ? <Dashboard /> : <Navigate to="/login" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
