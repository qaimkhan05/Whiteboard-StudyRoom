import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, Sparkles, Globe, ArrowRight, ShieldCheck } from 'lucide-react';
import api from '../services/api';

const Login = ({ setToken }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      if (isRegister) {
        const res = await api.post('/auth/register', { name, email, password });
        setToken(res.data.token);
        localStorage.setItem('token', res.data.token);
      } else {
        const res = await api.post('/auth/login', { email, password });
        setToken(res.data.token);
        localStorage.setItem('token', res.data.token);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication Failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const openAsGuest = () => {
    setToken('guest');
    localStorage.setItem('token', 'guest');
    localStorage.setItem('user_type', 'guest');
  };

  return (
    <div className="auth-master-page">
      <div className="mesh-bg">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
      </div>

      <motion.div 
        className="auth-portal"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="auth-header" style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <motion.div 
            className="logo-icon"
            style={{ margin: '0 auto 1.5rem', width: '70px', height: '70px', borderRadius: '20px' }}
            whileHover={{ rotate: 360 }}
            transition={{ duration: 1 }}
          >
            <Sparkles size={35} />
          </motion.div>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'white', letterSpacing: '-1px' }}>
            {isRegister ? 'Join WhiteBoard' : 'Welcome Back'}
          </h2>
          <p style={{ color: '#94a3b8', marginTop: '0.5rem' }}>The premium workspace for digital productivity.</p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, x: -10 }} 
            animate={{ opacity: 1, x: 0 }}
            style={{ background: 'rgba(244, 63, 94, 0.1)', color: '#fb7185', padding: '12px', borderRadius: '12px', marginBottom: '1.5rem', fontSize: '0.85rem', fontWeight: 600, border: '1px solid rgba(244, 63, 94, 0.2)' }}
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <AnimatePresence mode="wait">
            {isRegister && (
              <motion.div 
                key="name"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="input-field"
              >
                <User className="field-icon" size={18} />
                <input
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="input-field">
            <Mail className="field-icon" size={18} />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-field">
            <Lock className="field-icon" size={18} />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            className="btn-submit-pro"
            disabled={isLoading}
          >
            {isLoading ? 'Authenticating...' : (
              <>
                {isRegister ? 'Get Started' : 'Sign In'}
                <ArrowRight size={20} />
              </>
            )}
          </button>
        </form>

        <div className="divider-pro"><span>or</span></div>

        <button onClick={openAsGuest} className="social-btn guest">
          <Globe size={20} /> ✨ Explore as Guest
        </button>

        <div style={{ textAlign: 'center', color: '#64748b', fontSize: '0.95rem', fontWeight: 600, marginTop: '1.5rem' }}>
          <span onClick={() => setIsRegister(!isRegister)} style={{ color: 'var(--primary)', cursor: 'pointer' }}>
            {isRegister ? 'Already have an account? Login' : "New to the platform? Sign up free"}
          </span>
        </div>

        <div style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'center', gap: '8px', color: '#334155', fontSize: '0.75rem', fontWeight: 700 }}>
          <ShieldCheck size={14} /> 256-bit SSL Encryption
        </div>
      </motion.div>
    </div>
  );
};

export default Login;