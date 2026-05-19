import { useState, useEffect } from 'react';
import { calculusAPI } from './api';
import LimitCalc from './components/LimitCalc';
import DiffCalc from './components/DiffCalc';
import IntegralCalc from './components/IntegralCalc';
import DefiniteIntegralCalc from './components/DefiniteIntegralCalc';
import ODECalc from './components/ODECalc';
import PDECalc from './components/PDECalc';
import LaplaceCalc from './components/LaplaceCalc';
import SeriesCalc from './components/SeriesCalc';
import './App.css';

const TABS = [
  { id: 'limit', label: 'Limits', symbol: 'lim', color: '#7c6af7', desc: 'Compute limits with direction' },
  { id: 'diff', label: 'Differentiation', symbol: "d/dx", color: '#f0a050', desc: 'n-th order derivatives' },
  { id: 'integral', label: 'Integration', symbol: '∫', color: '#50d080', desc: 'Indefinite integrals + C' },
  { id: 'definite', label: 'Definite Integral', symbol: '∫ₐᵇ', color: '#50c8f0', desc: 'Bounded integration' },
  { id: 'ode', label: 'ODE', symbol: "y'", color: '#f05080', desc: 'Ordinary differential equations' },
  { id: 'pde', label: 'PDE', symbol: '∂', color: '#d08050', desc: 'Partial differential equations' },
  { id: 'laplace', label: 'Laplace', symbol: 'ℒ', color: '#a050f0', desc: 'Transform & inverse' },
  { id: 'series', label: 'Series', symbol: 'Σ', color: '#50d0d0', desc: 'Taylor & Maclaurin series' },
];

const COMPONENTS = {
  limit: LimitCalc,
  diff: DiffCalc,
  integral: IntegralCalc,
  definite: DefiniteIntegralCalc,
  ode: ODECalc,
  pde: PDECalc,
  laplace: LaplaceCalc,
  series: SeriesCalc,
};

export default function App() {
  const [activeTab, setActiveTab] = useState('limit');
  const [backendStatus, setBackendStatus] = useState('checking');

  useEffect(() => {
    calculusAPI.health()
      .then(() => setBackendStatus('online'))
      .catch(() => setBackendStatus('offline'));
  }, []);

  const ActiveComponent = COMPONENTS[activeTab];
  const activeTabData = TABS.find(t => t.id === activeTab);

  return (
    <div className="app-shell">
      {/* Header */}
      <header className="app-header">
        <div className="header-inner">
          <div className="header-brand">
            <div className="brand-icon">∂</div>
            <div>
              <h1 className="brand-title">CalculusEngine</h1>
              <p className="brand-sub">Symbolic Mathematics Powered by Python · SymPy</p>
            </div>
          </div>
          <div className={`status-pill ${backendStatus}`}>
            <span className="status-dot" />
            {backendStatus === 'checking' ? 'Connecting…' : backendStatus === 'online' ? 'Engine Online' : 'Engine Offline'}
          </div>
        </div>
      </header>

      {/* Tab Nav */}
      <nav className="tab-nav">
        <div className="tab-nav-inner">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              style={{ '--tab-color': tab.color }}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="tab-symbol">{tab.symbol}</span>
              <span className="tab-label">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="app-main">
        <div className="content-wrap">
          <div className="section-header">
            <div className="section-symbol" style={{ color: activeTabData?.color }}>
              {activeTabData?.symbol}
            </div>
            <div>
              <h2 className="section-title">{activeTabData?.label}</h2>
              <p className="section-desc">{activeTabData?.desc}</p>
            </div>
          </div>

          {backendStatus === 'offline' && (
            <div style={{
              background: 'rgba(240,80,80,0.08)', border: '1px solid rgba(240,80,80,0.3)',
              borderRadius: 'var(--radius-sm)', padding: '0.9rem 1rem', marginBottom: '1.25rem',
              fontSize: '0.82rem', color: '#f08080', fontFamily: 'Space Mono, monospace'
            }}>
              ⚠ Backend is offline. Start the Python server: <strong>python app.py</strong>
            </div>
          )}

          <div className="calc-card">
            <ActiveComponent />
          </div>
        </div>

        {/* Quick Reference */}
        <div className="sidebar">
          <div className="sidebar-card">
            <h3 className="sidebar-title">Syntax Guide</h3>
            <div className="syntax-list">
              {[
                ['x**2', 'x²'],
                ['sqrt(x)', '√x'],
                ['sin(x), cos(x)', 'Trig'],
                ['exp(x)', 'eˣ'],
                ['log(x)', 'ln(x)'],
                ['pi', 'π'],
                ['oo', '∞'],
                ['E', "Euler's e"],
                ['Abs(x)', '|x|'],
              ].map(([code, meaning]) => (
                <div key={code} className="syntax-row">
                  <code className="syntax-code">{code}</code>
                  <span className="syntax-meaning">{meaning}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="sidebar-card">
            <h3 className="sidebar-title">Available Operations</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {TABS.map(tab => (
                <button key={tab.id}
                  className={`op-btn ${activeTab === tab.id ? 'op-active' : ''}`}
                  style={{ '--tab-color': tab.color }}
                  onClick={() => setActiveTab(tab.id)}>
                  <span style={{ color: tab.color, minWidth: '2rem', textAlign: 'center' }}>{tab.symbol}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <p>CalculusEngine · Powered by Python + SymPy backend · React + Vite frontend · KaTeX rendering</p>
      </footer>
    </div>
  );
}
