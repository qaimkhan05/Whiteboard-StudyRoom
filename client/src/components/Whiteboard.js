import React, { useRef, useState, useEffect, useCallback } from 'react';
import Draggable from 'react-draggable';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Pencil, Move, 
  ZoomIn, ZoomOut, Maximize2, Download,
  Square, Circle, ArrowUpRight, StickyNote,
  Undo2, Redo2, Trash2, Sliders, Eraser,
  Play, Pause, RotateCcw, Minus
} from 'lucide-react';
import api from '../services/api';

const Whiteboard = () => {
  const canvasRef = useRef(null);
  const contextRef = useRef(null);
  
  // App State
  const [tool, setTool] = useState('pencil');
  const [color, setColor] = useState('#6366f1');
  const [brushSize, setBrushSize] = useState(4);
  const [bgType, setBgType] = useState('grid');
  const [isFullScreen, setIsFullScreen] = useState(false);
  
  // Navigation State
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDrawing, setIsDrawing] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [lastPos, setLastPos] = useState({ x: 0, y: 0 });
  
  // Widgets
  const [time, setTime] = useState(new Date());
  const [timer, setTimer] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [stickyNotes, setStickyNotes] = useState(() => {
    const saved = localStorage.getItem('whiteboard_notes');
    return saved ? JSON.parse(saved) : [];
  });
  
  // History
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  // Live Clock & Stopwatch
  useEffect(() => {
    const clockId = setInterval(() => setTime(new Date()), 1000);
    let stopwatchId;
    if (timerActive) stopwatchId = setInterval(() => setTimer(t => t + 1), 1000);
    return () => { clearInterval(clockId); clearInterval(stopwatchId); };
  }, [timerActive]);

  useEffect(() => {
    localStorage.setItem('whiteboard_notes', JSON.stringify(stickyNotes));
  }, [stickyNotes]);

  // Logging
  const logActivity = useCallback((action, metadata = {}) => {
    if (localStorage.getItem('token') === 'guest') return;
    api.post('/logs', { action, metadata }).catch(() => {});
  }, []);

  // Initialization
  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = 4000;
    canvas.height = 3000;
    const ctx = canvas.getContext('2d', { alpha: true });
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.clearRect(0, 0, 4000, 3000);
    contextRef.current = ctx;

    const saved = localStorage.getItem('whiteboard_pro_final');
    if (saved) {
      const img = new Image();
      img.src = saved;
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
        pushToHistory();
      };
    } else {
      pushToHistory();
    }
    
    logActivity('whiteboard_session_start');
  }, [logActivity]);

  const pushToHistory = useCallback(() => {
    const data = canvasRef.current.toDataURL('image/png');
    setUndoStack(prev => [...prev.slice(-29), data]);
    setRedoStack([]);
    localStorage.setItem('whiteboard_pro_final', data);
  }, []);

  const handleUndo = () => {
    if (undoStack.length <= 1) return;
    const nextUndo = [...undoStack];
    const current = nextUndo.pop();
    setRedoStack(prev => [...prev, current]);
    setUndoStack(nextUndo);
    applyState(nextUndo[nextUndo.length - 1]);
    logActivity('whiteboard_undo');
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const nextRedo = [...redoStack];
    const nextState = nextRedo.pop();
    setRedoStack(nextRedo);
    setUndoStack(prev => [...prev, nextState]);
    applyState(nextState);
    logActivity('whiteboard_redo');
  };

  const applyState = (dataUrl) => {
    const img = new Image();
    img.src = dataUrl;
    img.onload = () => {
      contextRef.current.clearRect(0, 0, 4000, 3000);
      contextRef.current.drawImage(img, 0, 0);
    };
  };

  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvasRef.current.width / rect.width),
      y: (e.clientY - rect.top) * (canvasRef.current.height / rect.height)
    };
  };

  const startDrawing = (e) => {
    if (tool === 'pan') { setIsPanning(true); return; }
    const pos = getPos(e);
    setLastPos(pos);
    const ctx = contextRef.current;
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color;
    }
    
    ctx.lineWidth = brushSize * 2;
    ctx.globalAlpha = tool === 'marker' ? 0.4 : 1;
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (isPanning) {
      setPan(prev => ({ x: prev.x + e.movementX, y: prev.y + e.movementY }));
      return;
    }
    if (!isDrawing) return;
    const pos = getPos(e);
    const ctx = contextRef.current;
    
    if (['pencil', 'eraser', 'marker'].includes(tool)) {
      const midPoint = { x: lastPos.x + (pos.x - lastPos.x) / 2, y: lastPos.y + (pos.y - lastPos.y) / 2 };
      ctx.quadraticCurveTo(lastPos.x, lastPos.y, midPoint.x, midPoint.y);
      ctx.stroke();
      setLastPos(pos);
    }
  };

  const endDrawing = () => {
    if (isDrawing) {
      contextRef.current.closePath();
      setIsDrawing(false);
      pushToHistory();
    }
    setIsPanning(false);
  };

  const drawShape = (type) => {
    const ctx = contextRef.current;
    ctx.globalCompositeOperation = 'source-over';
    const x = 500; const y = 500; 
    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize * 2;
    ctx.globalAlpha = 1;
    ctx.beginPath();
    if (type === 'square') ctx.rect(x, y, 300, 200);
    if (type === 'circle') ctx.arc(x + 150, y + 100, 100, 0, Math.PI * 2);
    if (type === 'arrow') {
      ctx.moveTo(x, y); ctx.lineTo(x + 200, y - 200);
      ctx.lineTo(x + 140, y - 200); ctx.moveTo(x + 200, y - 200); ctx.lineTo(x + 200, y - 140);
    }
    ctx.stroke();
    pushToHistory();
    logActivity(`whiteboard_draw_${type}`);
  };

  const formatTimer = (s) => {
    const m = Math.floor(s / 60);
    const rs = s % 60;
    return `${m.toString().padStart(2, '0')}:${rs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`whiteboard-pro-wrapper ${isFullScreen ? 'fullscreen' : ''}`}>
      <header className="wb-pro-header">
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div className="live-badge">PRO WORKSPACE</div>
          <div className="v-sep" />
          <div className="bg-selector">
            {['grid', 'dots', 'plain'].map(b => (
              <button key={b} onClick={() => {setBgType(b); logActivity('whiteboard_change_bg', {bg: b});}} className={bgType === b ? 'active' : ''}>{b}</button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div className="nav-controls">
            <button onClick={() => setZoom(z => Math.max(0.1, z - 0.1))}><ZoomOut size={18}/></button>
            <span className="zoom-val">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom(z => Math.min(3, z + 0.1))}><ZoomIn size={18}/></button>
          </div>
          <div className="v-sep" />
          <button className="btn-action" onClick={() => setIsFullScreen(!isFullScreen)}><Maximize2 size={18}/></button>
          <button className="btn-action primary" onClick={() => {
            logActivity('whiteboard_export');
            const link = document.createElement('a');
            link.download = `whiteboard-${new Date().getTime()}.png`;
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = 4000;
            tempCanvas.height = 3000;
            const tctx = tempCanvas.getContext('2d');
            tctx.fillStyle = '#ffffff';
            tctx.fillRect(0, 0, 4000, 3000);
            tctx.drawImage(canvasRef.current, 0, 0);
            link.href = tempCanvas.toDataURL();
            link.click();
          }} style={{marginLeft: '10px'}}><Download size={18}/> Export</button>
        </div>
      </header>

      <div className="wb-viewport">
        <div className="wb-pro-sidebar">
          <button className={`t-btn ${tool === 'pencil' ? 'active' : ''}`} onClick={() => setTool('pencil')}><Pencil size={22}/></button>
          <button className={`t-btn ${tool === 'marker' ? 'active' : ''}`} onClick={() => setTool('marker')}><Minus size={22} strokeWidth={8}/></button>
          <button className={`t-btn ${tool === 'eraser' ? 'active' : ''}`} onClick={() => setTool('eraser')}><Eraser size={22}/></button>
          <button className={`t-btn ${tool === 'pan' ? 'active' : ''}`} onClick={() => setTool('pan')}><Move size={22}/></button>
          <div className="h-sep" />
          <button className="t-btn" onClick={() => drawShape('square')}><Square size={22}/></button>
          <button className="t-btn" onClick={() => drawShape('circle')}><Circle size={22}/></button>
          <button className="t-btn" onClick={() => drawShape('arrow')}><ArrowUpRight size={22}/></button>
          <button className="t-btn" onClick={() => {
            setStickyNotes([...stickyNotes, { id: Date.now(), x: 100, y: 100, text: '' }]);
            logActivity('whiteboard_add_note');
          }}><StickyNote size={22}/></button>
          <div className="h-sep" />
          <button className="t-btn" onClick={handleUndo} disabled={undoStack.length <= 1}><Undo2 size={22}/></button>
          <button className="t-btn" onClick={handleRedo} disabled={redoStack.length === 0}><Redo2 size={22}/></button>
          <button className="t-btn danger" onClick={() => {
            if(window.confirm('Clear everything?')) {
              contextRef.current.clearRect(0, 0, 4000, 3000);
              pushToHistory();
              logActivity('whiteboard_clear');
            }
          }}><Trash2 size={22}/></button>
        </div>

        <Draggable bounds="parent">
          <div className="wb-widget clock-widget">
            <div className="widget-time main">{time.toLocaleTimeString([], { hour12: false })}</div>
            <div className="widget-time sub">{formatTimer(timer)}</div>
            <div className="widget-actions">
              <button onClick={() => setTimerActive(!timerActive)} className={timerActive ? 'active' : ''}>
                {timerActive ? <Pause size={16}/> : <Play size={16}/>}
              </button>
              <button onClick={() => {setTimer(0); setTimerActive(false);}}>
                <RotateCcw size={16}/>
              </button>
            </div>
          </div>
        </Draggable>

        <div className="wb-pro-dock">
          <div className="color-preview">
            <div style={{ background: color, width: '100%', height: '100%' }} />
            <input type="color" value={color} onChange={(e) => {setColor(e.target.value); logActivity('whiteboard_change_color', {color: e.target.value});}} />
          </div>
          <div className="v-sep" />
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <Sliders size={18} color="var(--text-muted)" />
            <input type="range" min="1" max="50" value={brushSize} onChange={(e) => setBrushSize(parseInt(e.target.value))} style={{ width: '120px', accentColor: 'var(--primary)' }} />
            <span style={{ fontSize: '0.85rem', fontWeight: 800, minWidth: '35px' }}>{brushSize}px</span>
          </div>
        </div>

        {stickyNotes.map(note => (
          <Draggable 
            key={note.id} 
            bounds="parent" 
            defaultPosition={{x: note.x, y: note.y}}
            onStop={(e, data) => {
              const newNotes = stickyNotes.map(n => n.id === note.id ? {...n, x: data.x, y: data.y} : n);
              setStickyNotes(newNotes);
            }}
          >
            <div className="pro-sticky">
              <textarea 
                placeholder="Write note..." 
                defaultValue={note.text}
                onChange={(e) => {
                  const newNotes = stickyNotes.map(n => n.id === note.id ? {...n, text: e.target.value} : n);
                  setStickyNotes(newNotes);
                }}
              />
              <button className="del-sticky" onClick={() => {
                setStickyNotes(stickyNotes.filter(n => n.id !== note.id));
                logActivity('whiteboard_delete_note');
              }}>×</button>
            </div>
          </Draggable>
        ))}

        <div 
          className={`infinite-canvas-surface bg-${bgType}`}
          style={{ 
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0',
            transition: isPanning || isDrawing ? 'none' : 'transform 0.1s ease-out',
            backgroundColor: 'white'
          }}
        >
          <canvas
            ref={canvasRef}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={endDrawing}
            onMouseLeave={endDrawing}
            style={{ cursor: tool === 'pan' ? 'grab' : 'crosshair' }}
          />
        </div>
      </div>
    </div>
  );
};

export default Whiteboard;