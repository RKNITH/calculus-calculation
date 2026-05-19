import { useState } from 'react';
import { calculusAPI } from '../api';
import ResultDisplay from './ResultDisplay';

const EXAMPLES = [
  { expr: 'exp(-a*t)', hint: 'Exponential' },
  { expr: 'sin(t)', hint: 'Sine' },
  { expr: 't**2', hint: 'Polynomial' },
  { expr: 't*exp(-t)', hint: 't·e^(-t)' },
  { expr: 'cos(2*t)', hint: 'Cosine' },
];

const INV_EXAMPLES = [
  { expr: '1/(s+1)', hint: '1/(s+1)' },
  { expr: 's/(s**2+1)', hint: 'Cosine' },
  { expr: '1/(s**2+4)', hint: 'Sine' },
];

export default function LaplaceCalc() {
  const [mode, setMode] = useState('forward');
  const [form, setForm] = useState({ expression: 'sin(t)', variable: 't', transform_variable: 's' });
  const [invForm, setInvForm] = useState({ expression: '1/(s+1)', variable: 's', transform_variable: 't' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const compute = async () => {
    setLoading(true); setError(null); setResult(null);
    try {
      const res = mode === 'forward'
        ? await calculusAPI.laplace(form)
        : await calculusAPI.inverseLaplace(invForm);
      setResult(res.data);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <button className={mode === 'forward' ? 'btn-primary' : 'btn-ghost'}
          style={{ flex: 1 }} onClick={() => { setMode('forward'); setResult(null); setError(null); }}>
          ℒ{'{'}f(t){'}'}  →  F(s)
        </button>
        <button className={mode === 'inverse' ? 'btn-primary' : 'btn-ghost'}
          style={{ flex: 1 }} onClick={() => { setMode('inverse'); setResult(null); setError(null); }}>
          ℒ⁻¹{'{'}F(s){'}'}  →  f(t)
        </button>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.6rem' }}>Examples:</p>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {(mode === 'forward' ? EXAMPLES : INV_EXAMPLES).map((ex, i) => (
            <button key={i} className="btn-ghost" style={{ fontSize: '0.72rem', padding: '0.3rem 0.7rem' }}
              onClick={() => {
                if (mode === 'forward') setForm({ ...form, expression: ex.expr });
                else setInvForm({ ...invForm, expression: ex.expr });
              }}>
              {ex.hint}
            </button>
          ))}
        </div>
      </div>

      {mode === 'forward' ? (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <div>
            <label>f(t) — Time domain</label>
            <input value={form.expression} onChange={e => setForm({ ...form, expression: e.target.value })}
              placeholder="e.g. sin(t)" />
          </div>
          <div className="grid-2">
            <div><label>Time variable</label><input value={form.variable} onChange={e => setForm({ ...form, variable: e.target.value })} /></div>
            <div><label>Frequency variable</label><input value={form.transform_variable} onChange={e => setForm({ ...form, transform_variable: e.target.value })} /></div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <div>
            <label>F(s) — Frequency domain</label>
            <input value={invForm.expression} onChange={e => setInvForm({ ...invForm, expression: e.target.value })}
              placeholder="e.g. 1/(s+1)" />
          </div>
          <div className="grid-2">
            <div><label>Frequency variable</label><input value={invForm.variable} onChange={e => setInvForm({ ...invForm, variable: e.target.value })} /></div>
            <div><label>Time variable</label><input value={invForm.transform_variable} onChange={e => setInvForm({ ...invForm, transform_variable: e.target.value })} /></div>
          </div>
        </div>
      )}

      <div style={{ marginTop: '0.75rem' }}>
        <button className="btn-primary" onClick={compute} disabled={loading} style={{ width: '100%' }}>
          {loading ? <><span className="spinner" style={{ marginRight: '0.5rem' }} /> Computing</> : `Compute ${mode === 'forward' ? 'Laplace Transform' : 'Inverse Laplace'}`}
        </button>
      </div>

      <ResultDisplay result={result} loading={loading} error={error} />
    </div>
  );
}
