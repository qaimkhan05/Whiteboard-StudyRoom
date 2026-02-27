import React, { useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  Mail, Phone, Instagram, Facebook, 
  Linkedin, Twitter, MessageCircle, 
  Globe, Share2, MapPin 
} from 'lucide-react';
import api from '../services/api';

const Contact = () => {
  const logActivity = useCallback((action, metadata = {}) => {
    if (localStorage.getItem('token') === 'guest') return;
    api.post('/logs', { action, metadata }).catch(() => {});
  }, []);

  const contactOptions = [
    { 
      id: 'whatsapp', 
      name: 'WhatsApp', 
      icon: <MessageCircle size={30} />, 
      handle: '+1234567890', 
      link: 'https://wa.me/1234567890', 
      color: '#25D366' 
    },
    { 
      id: 'insta', 
      name: 'Instagram', 
      icon: <Instagram size={30} />, 
      handle: '@whiteboard_pro', 
      link: 'https://instagram.com/', 
      color: '#E4405F' 
    },
    { 
      id: 'fb', 
      name: 'Facebook', 
      icon: <Facebook size={30} />, 
      handle: 'WhiteBoard Productivity', 
      link: 'https://facebook.com/', 
      color: '#1877F2' 
    },
    { 
      id: 'linkedin', 
      name: 'LinkedIn', 
      icon: <Linkedin size={30} />, 
      handle: 'WhiteBoard Platform', 
      link: 'https://linkedin.com/', 
      color: '#0A66C2' 
    },
    { 
      id: 'twitter', 
      name: 'X (Twitter)', 
      icon: <Twitter size={30} />, 
      handle: '@whiteboard_app', 
      link: 'https://twitter.com/', 
      color: '#000000' 
    },
    { 
      id: 'mail', 
      name: 'Email Support', 
      icon: <Mail size={30} />, 
      handle: 'support@whiteboard.pro', 
      link: 'mailto:support@whiteboard.pro', 
      color: '#6366f1' 
    }
  ];

  return (
    <div className="contact-container">
      <header style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Get in Touch</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Have questions or feedback? Connect with us on your favorite platform.</p>
      </header>

      <div className="contact-grid">
        <div className="card-stat" style={{ padding: '3rem', textAlign: 'center', background: 'var(--primary)', color: 'white' }}>
          <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '24px', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Share2 size={40} />
            </div>
          </div>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '1rem' }}>Our Social Media</h3>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontWeight: 600 }}>Follow us for updates, tips, and professional productivity hacks.</p>
        </div>

        <div className="card-stat" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', justifyContent: 'center' }}>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <div className="contact-icon-wrapper"><MapPin size={24} /></div>
            <div>
              <h4 style={{ fontWeight: 800 }}>Location</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Silicon Valley, CA, USA</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <div className="contact-icon-wrapper"><Phone size={24} /></div>
            <div>
              <h4 style={{ fontWeight: 800 }}>Phone</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>+1 (555) 000-1234</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <div className="contact-icon-wrapper"><Globe size={24} /></div>
            <div>
              <h4 style={{ fontWeight: 800 }}>Website</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>www.whiteboard.pro</p>
            </div>
          </div>
        </div>
      </div>

      <div className="social-platforms">
        {contactOptions.map((option, index) => (
          <motion.a
            key={option.id}
            href={option.link}
            target="_blank"
            rel="noopener noreferrer"
            className="platform-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => logActivity('contact_platform_click', { platform: option.id })}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <div className="platform-icon" style={{ color: option.color }}>
              {option.icon}
            </div>
            <h4 style={{ fontWeight: 800, marginBottom: '5px' }}>{option.name}</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>{option.handle}</p>
          </motion.a>
        ))}
      </div>

      <div style={{ marginTop: '4rem', padding: '3rem', background: 'var(--bg-card)', borderRadius: '3rem', border: '1px solid var(--border)', textAlign: 'center' }}>
        <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1rem' }}>Need Direct Assistance?</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', maxWidth: '600px', margin: '0 auto 2rem' }}>Our team is available 24/7 to help you with any technical issues or productivity questions you might have.</p>
        <button 
          className="btn-submit-pro" 
          style={{ width: 'auto', padding: '18px 40px' }}
          onClick={() => window.location.href = 'mailto:support@whiteboard.pro'}
        >
          Send us a Message
        </button>
      </div>
    </div>
  );
};

export default Contact;