import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, TrendingUp, Trophy, Lightbulb, PlusCircle, History, LogOut } from 'lucide-react';
import './Navbar.css';

const Navbar = ({ user, onLogout }) => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/dashboard" className="navbar-brand">
          <span className="brand-icon">🌿</span>
          <span className="brand-name">GreenSync</span>
        </Link>

        <div className="navbar-menu">
          <Link 
            to="/dashboard" 
            className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
          >
            <Home size={20} />
            <span>Dashboard</span>
          </Link>

          <Link 
            to="/add-consumption" 
            className={`nav-link ${isActive('/add-consumption') ? 'active' : ''}`}
          >
            <PlusCircle size={20} />
            <span>Add Data</span>
          </Link>

          <Link 
            to="/history" 
            className={`nav-link ${isActive('/history') ? 'active' : ''}`}
          >
            <History size={20} />
            <span>History</span>
          </Link>

          <Link 
            to="/predictions" 
            className={`nav-link ${isActive('/predictions') ? 'active' : ''}`}
          >
            <TrendingUp size={20} />
            <span>Predictions</span>
          </Link>

          <Link 
            to="/leaderboard" 
            className={`nav-link ${isActive('/leaderboard') ? 'active' : ''}`}
          >
            <Trophy size={20} />
            <span>Leaderboard</span>
          </Link>

          <Link 
            to="/tips" 
            className={`nav-link ${isActive('/tips') ? 'active' : ''}`}
          >
            <Lightbulb size={20} />
            <span>Tips</span>
          </Link>
        </div>

        <div className="navbar-user">
          <div className="user-info">
            <span className="user-name">{user?.name}</span>
            <span className="user-district">{user?.district}</span>
          </div>
          <button onClick={onLogout} className="btn-logout">
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
