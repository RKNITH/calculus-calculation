import { useState } from 'react';
import { calculusAPI } from '../api';
import ResultDisplay from './ResultDisplay';

const EXAMPLES = [
  { expr: 'x**2', lo: '0', hi: '1' },
  { expr: 'sin(x)', lo: '0', hi: 'pi' },
  { expr: 'exp(-x**2)', lo: '0', hi: 'oo' },
  { expr: '1/sqrt(1 - x**2)', lo: '-1', hi: '1' },
];

export default function DefiniteIntegralCalc() {
  const [form, setForm] = useState({ expression: 'x**2', variable: 'x', lower: '0', upper: '1' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const compute = async () => {
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await calculusAPI.definiteIntegrate(form);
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
              onClick={() => setForm({ ...form, expression: ex.expr, lower: ex.lo, upper: ex.hi })}>
              ∫[{ex.lo}→{ex.hi}] {ex.expr.slice(0, 12)} dx
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gap: '0.75rem' }}>
        <div>
          <label>Integrand f(x)</label>
          <input value={form.expression} onChange={e => setForm({ ...form, expression: e.target.value })}
            placeholder="e.g. x**2" />
        </div>
        <div className="grid-3">
          <div>
            <label>Variable</label>
            <input value={form.variable} onChange={e => setForm({ ...form, variable: e.target.value })} placeholder="x" />
          </div>
          <div>
            <label>Lower bound (a)</label>
            <input value={form.lower} onChange={e => setForm({ ...form, lower: e.target.value })} placeholder="0" />
          </div>
          <div>
            <label>Upper bound (b)</label>
            <input value={form.upper} onChange={e => setForm({ ...form, upper: e.target.value })} placeholder="1" />
          </div>
        </div>
        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'Space Mono, monospace' }}>
          Tip: use "oo" for ∞ and "pi" for π in bounds
        </p>
        <button className="btn-primary" onClick={compute} disabled={loading}>
          {loading ? <><span className="spinner" style={{ marginRight: '0.5rem' }} /> Computing</> : 'Compute Definite Integral'}
        </button>
      </div>

      <ResultDisplay result={result} loading={loading} error={error} />
    </div>
  );
}
