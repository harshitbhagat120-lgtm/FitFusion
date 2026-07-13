import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../services/supabase';

/**
 * Navbar component for FitFusion
 * Displays the branding logo and user auth action (Logout) when active
 * @param {object} props - component props
 * @param {object} props.user - authenticated user object from Supabase auth
 * @param {function} props.onLogout - callback function when user logs out
 */
export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogoutClick = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      if (onLogout) {
        onLogout();
      }
      navigate('/');
    } catch (error) {
      console.error('Error logging out:', error.message);
    }
  };

  return (
    <header className="navbar">
      <div className="container navbar-container">
        <Link to={user ? "/dashboard" : "/"} className="logo">
          <div className="logo-icon">F</div>
          FitFusion
        </Link>
        
        {user && (
          <div className="nav-links">
            <span className="nav-user">
              {user.email}
            </span>
            <button onClick={handleLogoutClick} className="btn-nav-logout">
              Log Out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
