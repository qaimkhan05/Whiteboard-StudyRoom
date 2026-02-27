import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Delete, Equal, Calculator as CalcIcon } from 'lucide-react';
import api from '../services/api';

const Calculator = () => {
  const [display, setDisplay] = useState('0');
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('calc_history');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('calc_history', JSON.stringify(history));
  }, [history]);

  const logActivity = useCallback((action, metadata = {}) => {
    if (localStorage.getItem('token') === 'guest') return;
    api.post('/logs', { action, metadata }).catch(() => {});
  }, []);

  const calculate = useCallback(() => {
    try {
      let expression = display
        .replaceAll('×', '*')
        .replaceAll('÷', '/')
        .replaceAll('−', '-')
        .replaceAll('π', 'Math.PI')
        .replaceAll('e', 'Math.E')
        .replaceAll('√', 'Math.sqrt')
        .replaceAll('^', '**')
        .replaceAll('sin', 'Math.sin')
        .replaceAll('cos', 'Math.cos')
        .replaceAll('tan', 'Math.tan')
        .replaceAll('log', 'Math.log10')
        .replaceAll('ln', 'Math.log')
        .replaceAll('exp', 'Math.exp');

      // Handle implied multiplication like 2Math.PI -> 2*Math.PI
      expression = expression.replace(/(\d)(Math\.)/g, '$1*$2');
      expression = expression.replace(/(\))(\d)/g, '$1*$2');
      expression = expression.replace(/(\d)(\()/g, '$1*$2');

      // eslint-disable-next-line no-eval
      let result = eval(expression);
      
      if (result === undefined || isNaN(result) || !isFinite(result)) throw new Error();
      
      const rounded = Number(result.toFixed(10)).toString();
      const entry = `${display} = ${rounded}`;
      setHistory(prev => [entry, ...prev].slice(0, 10));
      setDisplay(rounded);
      logActivity('calc_compute', { result: rounded, expression: display });
    } catch (error) {
      setDisplay('Error');
    }
  }, [display, logActivity]);

  const handleInput = useCallback((val) => {
    setDisplay(prev => {
      if (prev === '0' || prev === 'Error') return val;
      return prev + val;
    });
  }, []);

  const clear = () => setDisplay('0');
  const backspace = () => setDisplay(d => d.length > 1 ? d.slice(0, -1) : '0');

  const handleKeyDown = useCallback((e) => {
    if (e.key >= '0' && e.key <= '9') handleInput(e.key);
    if (e.key === '+') handleInput('+');
    if (e.key === '-') handleInput('−');
    if (e.key === '*') handleInput('×');
    if (e.key === '/') handleInput('÷');
    if (e.key === '.') handleInput('.');
    if (e.key === '(') handleInput('(');
    if (e.key === ')') handleInput(')');
    if (e.key === '^') handleInput('^');
    if (e.key === 'Enter') { e.preventDefault(); calculate(); }
    if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') clear();
    if (e.key === 'Backspace') backspace();
  }, [calculate, handleInput]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const btn = (val, type = 'num', action = null) => (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.95 }}
      onClick={action ? action : () => handleInput(val)}
      className={`calc-btn ${type}`}
    >
      {val}
    </motion.button>
  );

  return (
    <div className="pro-calculator-wrapper">
      <header style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Scientific Pro</h2>
        <p style={{ color: 'var(--text-muted)' }}>Advanced processing with full scientific support.</p>
      </header>

      <div className="calc-main card-stat">
        <div className="calc-display">
          <div className="calc-history-list">
            {history.map((h, i) => <div key={i} className="history-item">{h}</div>)}
          </div>
          <div className="current-val">{display}</div>
        </div>

        <div className="calc-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
          {btn('sin', 'sci')} {btn('cos', 'sci')} {btn('tan', 'sci')} {btn('(', 'op')} {btn(')', 'op')}
          {btn('ln', 'sci')} {btn('log', 'sci')} {btn('exp', 'sci')} {btn('^', 'op')} {btn('√', 'sci')}
          {btn('π', 'sci')} {btn('e', 'sci')} {btn('AC', 'op', clear)} {btn('DEL', 'op', backspace)} {btn('÷', 'op')}
          
          {btn('7')} {btn('8')} {btn('9')} {btn('×', 'op')} {btn('+', 'op')}
          {btn('4')} {btn('5')} {btn('6')} {btn('−', 'op')} {btn('.', 'num')}
          {btn('1')} {btn('2')} {btn('3')} {btn('0', 'num')} 
          <button className="calc-btn equal" onClick={calculate} style={{ gridColumn: 'span 1' }}><Equal size={22}/></button>
        </div>
        
        {history.length > 0 && (
          <button 
            onClick={() => {setHistory([]); localStorage.removeItem('calc_history');}}
            style={{ marginTop: '1.5rem', width: '100%', padding: '10px', background: 'transparent', border: '1px solid var(--border)', borderRadius: '12px', color: 'var(--text-muted)', fontSize: '0.8rem', cursor: 'pointer', fontWeight: 600 }}
          >
            Clear History
          </button>
        )}
      </div>
    </div>
  );
};

export default Calculator;