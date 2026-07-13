import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from './services/supabase';
import Navbar from './components/Navbar';
import Signup from './pages/Signup';
import UserDetails from './pages/UserDetails';
import Dashboard from './pages/Dashboard';
import './App.css';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Check current session on mount
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) throw error;
        setUser(session?.user || null);
      } catch (err) {
        console.error('Error fetching session:', err.message);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    // 2. Set up listener for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = () => {
    setUser(null);
  };

  if (loading) {
    return (
      <div className="loading-fullscreen">
        <div className="loader-container">
          <div className="spinner" style={{ width: '50px', height: '50px' }}></div>
          <p style={{ marginTop: '10px', fontSize: '1.1rem', letterSpacing: '0.5px' }}>
            Initializing FitFusion...
          </p>
        </div>
      </div>
    );
  }

  // Helper component to protect routes
  const ProtectedRoute = ({ children }) => {
    if (!user) {
      return <Navigate to="/" replace />;
    }
    return children;
  };

  return (
    <Router>
      <Navbar user={user} onLogout={handleLogout} />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Routes>
          {/* Auth Route: Sign Up / Login */}
          <Route path="/" element={<Signup user={user} />} />

          {/* Protected Route: User intake form */}
          <Route
            path="/details"
            element={
              <ProtectedRoute>
                <UserDetails user={user} />
              </ProtectedRoute>
            }
          />

          {/* Protected Route: User Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />

          {/* Fallback routing */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </Router>
  );
}
