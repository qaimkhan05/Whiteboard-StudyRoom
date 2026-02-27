import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer
} from 'recharts';
import { Clock, BookOpen, Activity, ChevronRight, Download } from 'lucide-react';
import api from '../services/api';

const Dashboard = () => {
  const [sessionHistory, setSessionHistory] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sessionRes, logRes] = await Promise.all([
          api.get('/session/history'),
          api.get('/logs')
        ]);
        setSessionHistory(sessionRes.data);
        setLogs(logRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const downloadCSV = () => {
    const headers = ['Action', 'Timestamp', 'Metadata'];
    const csvRows = [
      headers.join(','),
      ...logs.map(log => [
        log.action,
        new Date(log.timestamp).toLocaleString(),
        JSON.stringify(log.metadata || {}).replace(/,/g, ';')
      ].join(','))
    ];
    
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `productivity-logs-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
      <motion.div 
        animate={{ rotate: 360 }} 
        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        style={{ width: 40, height: 40, border: '4px solid var(--primary)', borderTopColor: 'transparent', borderRadius: '50%' }}
      />
    </div>
  );

  const totalSeconds = sessionHistory.reduce((acc, curr) => acc + (curr.duration || 0), 0);
  const chartData = sessionHistory.slice(0, 7).reverse().map(s => ({
    name: new Date(s.startTime).toLocaleDateString([], { weekday: 'short' }),
    mins: Math.round(s.duration / 60)
  }));

  return (
    <div className="dashboard-content">
      <header style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 800 }}>Productivity Overview</h2>
          <p style={{ color: 'var(--text-muted)' }}>Analyze your study habits and session statistics.</p>
        </div>
        <button 
          onClick={downloadCSV}
          className="btn-action primary"
          style={{ height: '50px' }}
        >
          <Download size={18} /> Export Data
        </button>
      </header>

      <div className="dashboard-grid">
        <div className="card-stat">
          <h4><Clock size={16} /> Total Study Time</h4>
          <div className="val">{(totalSeconds / 3600).toFixed(1)} <span style={{ fontSize: '1rem', opacity: 0.5 }}>hrs</span></div>
        </div>
        <div className="card-stat">
          <h4><BookOpen size={16} /> Completed Sessions</h4>
          <div className="val">{sessionHistory.length}</div>
        </div>
        <div className="card-stat" style={{ background: 'var(--primary)', color: 'white' }}>
          <h4 style={{ color: 'rgba(255,255,255,0.7)' }}><Activity size={16} /> Daily Velocity</h4>
          <div className="val">{chartData.length > 0 ? (totalSeconds / (3600 * Math.max(1, chartData.length))).toFixed(1) : 0} <span style={{ fontSize: '1rem', opacity: 0.7 }}>hrs</span></div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginTop: '1rem' }}>
        <div className="card-stat" style={{ height: '450px' }}>
          <h4>Study Velocity (Minutes)</h4>
          <div style={{ width: '100%', height: '350px', marginTop: '1.5rem' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorMins" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'var(--text-muted)', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: 'var(--text-muted)', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: 'var(--shadow-lg)', background: 'var(--bg-card)', color: 'var(--text-main)' }} 
                  itemStyle={{ color: 'var(--primary)' }}
                />
                <Area type="monotone" dataKey="mins" stroke="var(--primary)" strokeWidth={4} fillOpacity={1} fill="url(#colorMins)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-stat" style={{ height: '450px', display: 'flex', flexDirection: 'column' }}>
          <h4>Recent Activity</h4>
          <div style={{ flex: 1, overflowY: 'auto', marginTop: '1.5rem', paddingRight: '10px' }}>
            {logs.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>No recent activity found.</div>
            ) : logs.slice(0, 15).map((log, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{log.action.replace(/_/g, ' ').toUpperCase()}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(log.timestamp).toLocaleString()}</div>
                </div>
                <ChevronRight size={14} color="var(--text-muted)" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;