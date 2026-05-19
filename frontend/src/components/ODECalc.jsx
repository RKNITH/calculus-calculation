import { useState } from 'react';
import { calculusAPI } from '../api';
import ResultDisplay from './ResultDisplay';

const EXAMPLES = [
  { eq: "y' - y = 0", hint: 'Exponential growth' },
  { eq: "y'' + y = 0", hint: 'Simple harmonic' },
  { eq: "y' = x*y", hint: 'Separable' },
  { eq: "y'' - 3*y' + 2*y = 0", hint: '2nd order linear' },
];

export default function ODECalc() {
  const [form, setForm] = useState({ equation: "y' - y = 0", function: 'y', variable: 'x' });
  const [icsStr, setIcsStr] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const compute = async () => {
    setLoading(true); setError(null); setResult(null);
    try {
      let ics = {};
      if (icsStr.trim()) {
        icsStr.split(',').forEach(pair => {
          const [k, v] = pair.split('=').map(s => s.trim());
          if (k && v) ics[k] = parseFloat(v);
        });
      }
      const res = await calculusAPI.ode({ ...form, initial_conditions: ics });
      setResult(res.data);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.6rem' }}>Examples:</p>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {EXAMPLES.map((ex, i) => (
            <button key={i} className="btn-ghost" style={{ fontSize: '0.72rem', padding: '0.3rem 0.7rem' }}
              title={ex.hint} onClick={() => setForm({ ...form, equation: ex.eq })}>
              {ex.eq}
            </button>
          ))}
        </div>
      </div>

      <div style={{
        background: 'rgba(240,160,80,0.07)', border: '1px solid rgba(240,160,80,0.2)',
        borderRadius: 'var(--radius-sm)', padding: '0.75rem', marginBottom: '1rem', fontSize: '0.78rem',
        color: 'var(--accent-2)', fontFamily: 'Space Mono, monospace'
      }}>
        Use y' for dy/dx, y'' for d²y/dx², y for y(x)
      </div>

      <div style={{ display: 'grid', gap: '0.75rem' }}>
        <div>
          <label>ODE Equation</label>
          <input value={form.equation} onChange={e => setForm({ ...form, equation: e.target.value })}
            placeholder="e.g. y' + 2*y = 0" />
        </div>
        <div className="grid-2">
          <div>
            <label>Function name</label>
            <input value={form.function} onChange={e => setForm({ ...form, function: e.target.value })} placeholder="y" />
          </div>
          <div>
            <label>Independent Variable</label>
            <input value={form.variable} onChange={e => setForm({ ...form, variable: e.target.value })} placeholder="x" />
          </div>
        </div>
        <div>
          <label>Initial Conditions (optional)</label>
          <input value={icsStr} onChange={e => setIcsStr(e.target.value)}
            placeholder="e.g. y(0)=1, y'(0)=0 → Enter as: 0=1 (x_val=y_val)" />
          <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
            Format: x_value=y_value, e.g. 0=1
          </p>
        </div>
        <button className="btn-primary" onClick={compute} disabled={loading}>
          {loading ? <><span className="spinner" style={{ marginRight: '0.5rem' }} /> Solving</> : 'Solve ODE'}
        </button>
      </div>

      <ResultDisplay result={result} loading={loading} error={error} />
    </div>
  );
}
