import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Palette, 
  Calculator, 
  Timer, 
  LogOut,
  Sun,
  Moon,
  Phone
} from 'lucide-react';

const Sidebar = ({ logout, theme, toggleTheme }) => {
  const menuItems = [
    { path: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { path: '/whiteboard', icon: <Palette size={20} />, label: 'Whiteboard' },
    { path: '/calculator', icon: <Calculator size={20} />, label: 'Calculator' },
    { path: '/timer', icon: <Timer size={20} />, label: 'Study Timer' },
    { path: '/contact', icon: <Phone size={20} />, label: 'Contact Us' },
  ];

  const userName = localStorage.getItem('user_type') === 'guest' ? 'Guest Explorer' : 'Active Student';

  return (
    <aside className="sidebar">
      <div className="logo-area">
        <div className="logo-icon">W</div>
        <span className="logo-text">WhiteBoard</span>
      </div>

      <nav className="nav-links">
        {menuItems.map((item) => (
          <NavLink 
            key={item.path} 
            to={item.path} 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-profile">
          <div className="avatar">
            {userName[0]}
          </div>
          <div className="user-info">
            <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-main)' }}>{userName}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Pro Member</div>
          </div>
        </div>

        <button 
          className="nav-item" 
          onClick={toggleTheme} 
          style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
        </button>

        <button 
          className="nav-item" 
          onClick={logout} 
          style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--secondary)' }}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;