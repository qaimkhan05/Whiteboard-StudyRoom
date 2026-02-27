import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  Palette, 
  Calculator as CalcIcon, 
  Timer, 
  LogOut, 
  User as UserIcon,
  Moon,
  Sun
} from 'lucide-react';

import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Whiteboard from './components/Whiteboard';
import Calculator from './components/Calculator';
import StudyTimer from './components/StudyTimer';
import Contact from './components/Contact';
import Login from './components/Login';
import api from './services/api';

const PageWrapper = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.3 }}
    style={{ height: '100%' }}
  >
    {children}
  </motion.div>
);

function AppContent() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const location = useLocation();

  useEffect(() => {
    if (token) {
      api.defaults.headers.common['Authorization'] = token === 'guest' ? 'Bearer GUEST' : `Bearer ${token}`;
    }
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [token, theme]);

  const logout = () => {
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user_type');
    delete api.defaults.headers.common['Authorization'];
  };

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  if (!token) {
    return <Login setToken={setToken} />;
  }

  return (
    <div className="app-layout">
      <Sidebar logout={logout} theme={theme} toggleTheme={toggleTheme} />
      
      <main className="main-viewport">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<PageWrapper><Dashboard /></PageWrapper>} />
            <Route path="/whiteboard" element={<PageWrapper><Whiteboard /></PageWrapper>} />
            <Route path="/calculator" element={<PageWrapper><Calculator /></PageWrapper>} />
            <Route path="/timer" element={<PageWrapper><StudyTimer /></PageWrapper>} />
            <Route path="/contact" element={<PageWrapper><Contact /></PageWrapper>} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </AnimatePresence>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;