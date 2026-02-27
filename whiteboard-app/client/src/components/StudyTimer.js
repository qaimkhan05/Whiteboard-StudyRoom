import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Coffee, BookOpen, Bell } from 'lucide-react';
import api from '../services/api';

const StudyTimer = () => {
  const [seconds, setSeconds] = useState(1500); // 25 mins
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState('study'); 
  const [sessionId, setSessionId] = useState(null);

  const logActivity = useCallback((action, metadata = {}) => {
    if (localStorage.getItem('token') === 'guest') return;
    api.post('/logs', { action, metadata }).catch(() => {});
  }, []);

  const handleFinish = useCallback(() => {
    try {
      new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3').play();
      if (Notification.permission === "granted") {
        new Notification("Session Finished!", { body: mode === 'study' ? "Great job! Time for a break." : "Break over! Ready to focus?" });
      }
      logActivity('timer_finish', { mode, duration: mode === 'study' ? 1500 : 300 });
    } catch (e) {}
  }, [mode, logActivity]);

  useEffect(() => {
    let interval = null;
    if (isActive && seconds > 0) {
      interval = setInterval(() => setSeconds(s => s - 1), 1000);
    } else if (seconds === 0) {
      setIsActive(false);
      handleFinish();
    }
    return () => clearInterval(interval);
  }, [isActive, seconds, handleFinish]);

  const requestNotification = () => {
    Notification.requestPermission();
  };

  const toggle = async () => {
    if (!isActive && mode === 'study') {
      try {
        const res = await api.post('/session/start');
        setSessionId(res.data._id);
        setIsActive(true);
        logActivity('timer_start', { mode });
      } catch (err) { 
        setIsActive(true); 
        logActivity('timer_start_offline', { mode });
      }
    } else if (isActive && mode === 'study') {
      if (sessionId && localStorage.getItem('token') !== 'guest') {
        try {
          await api.post('/session/stop', { sessionId });
        } catch (e) {}
      }
      setIsActive(false);
      logActivity('timer_stop', { mode });
    } else {
      setIsActive(!isActive);
      logActivity(isActive ? 'timer_pause' : 'timer_resume', { mode });
    }
  };

  const reset = () => {
    setIsActive(false);
    setSeconds(mode === 'study' ? 1500 : 300);
    logActivity('timer_reset', { mode });
  };

  const format = (s) => {
    const m = Math.floor(s / 60);
    const rs = s % 60;
    return `${m.toString().padStart(2, '0')}:${rs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="pro-timer-container">
      <header style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Deep Focus</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Master your time with the pro Pomodoro engine.</p>
        <button 
          onClick={requestNotification}
          style={{ marginTop: '1rem', background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', margin: '1rem auto', fontWeight: 700 }}
        >
          <Bell size={16} /> Enable Notifications
        </button>
      </header>

      <div className="timer-card">
        <div className="mode-selector">
          <button 
            className={`nav-item ${mode === 'study' ? 'active' : ''}`} 
            onClick={() => { setMode('study'); setSeconds(1500); setIsActive(false); logActivity('timer_mode_change', {to: 'study'}); }}
            style={{ border: 'none', cursor: 'pointer' }}
          >
            <BookOpen size={20} /> Focus
          </button>
          <button 
            className={`nav-item ${mode === 'break' ? 'active' : ''}`} 
            onClick={() => { setMode('break'); setSeconds(300); setIsActive(false); logActivity('timer_mode_change', {to: 'break'}); }}
            style={{ border: 'none', cursor: 'pointer' }}
          >
            <Coffee size={20} /> Break
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div 
            className="time-main"
            key={seconds}
            initial={{ opacity: 0.8 }}
            animate={{ opacity: 1 }}
          >
            {format(seconds)}
          </motion.div>
        </AnimatePresence>

        <div className="timer-actions">
          <motion.button 
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            className="btn-submit-pro" 
            onClick={toggle}
            style={{ width: '90px', height: '90px', borderRadius: '50%', background: isActive ? 'var(--secondary)' : 'var(--primary)', boxShadow: isActive ? '0 10px 25px rgba(244, 63, 94, 0.3)' : '0 10px 25px var(--primary-glow)' }}
          >
            {isActive ? <Pause size={35} /> : <Play size={35} style={{ marginLeft: 6 }} />}
          </motion.button>
          
          <button className="nav-item" onClick={reset} style={{ width: 'auto', border: 'none', cursor: 'pointer', background: 'transparent' }}>
            <RotateCcw size={28} />
          </button>
        </div>
      </div>
      
      <div style={{ marginTop: '4rem', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
        <div className="card-stat" style={{ textAlign: 'center', padding: '1.5rem' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-muted)' }}>SESSIONS</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>4 / 8</div>
        </div>
        <div className="card-stat" style={{ textAlign: 'center', padding: '1.5rem' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-muted)' }}>GOAL</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>4.0 <span style={{fontSize: '0.8rem'}}>hrs</span></div>
        </div>
        <div className="card-stat" style={{ textAlign: 'center', padding: '1.5rem' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-muted)' }}>STREAK</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>5 <span style={{fontSize: '0.8rem'}}>days</span></div>
        </div>
      </div>
    </div>
  );
};

export default StudyTimer;