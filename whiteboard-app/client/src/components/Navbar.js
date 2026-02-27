import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Navbar = ({ logout }) => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <nav className="navbar">
      <h1>WhiteBoard Platform</h1>
      <div className="links">
        <Link to="/">Dashboard</Link>
        <Link to="/whiteboard">Whiteboard</Link>
        <Link to="/calculator">Calculator</Link>
        <Link to="/timer">Study Timer</Link>
        <button className="theme-toggle" onClick={toggleTheme}>
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
        <button className="logout-btn" onClick={logout}>Logout</button>
      </div>
    </nav>
  );
};

export default Navbar;