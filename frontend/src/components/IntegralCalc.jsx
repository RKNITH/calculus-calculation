import { useState } from 'react';
import { calculusAPI } from '../api';
import ResultDisplay from './ResultDisplay';

const EXAMPLES = [
  { expr: 'x**2 + 3*x + 1' },
  { expr: 'sin(x)*cos(x)' },
  { expr: '1/(x**2 + 1)' },
  { expr: 'exp(x)*sin(x)' },
  { expr: 'log(x)' },
];

export default function IntegralCalc() {
  const [form, setForm] = useState({ expression: 'x**2 + sin(x)', variable: 'x' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const compute = async () => {
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await calculusAPI.integrate(form);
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
              onClick={() => setForm({ ...form, expression: ex.expr })}>
              ∫ {ex.expr.slice(0, 16)} dx
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gap: '0.75rem' }}>
        <div>
          <label>Integrand f(x)</label>
          <input value={form.expression} onChange={e => setForm({ ...form, expression: e.target.value })}
            placeholder="e.g. x**2 + sin(x)" />
        </div>
        <div>
          <label>Variable</label>
          <input value={form.variable} onChange={e => setForm({ ...form, variable: e.target.value })}
            placeholder="x" style={{ maxWidth: '200px' }} />
        </div>
        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'Space Mono, monospace' }}>
          Result will include + C (constant of integration)
        </p>
        <button className="btn-primary" onClick={compute} disabled={loading}>
          {loading ? <><span className="spinner" style={{ marginRight: '0.5rem' }} /> Computing</> : 'Compute Integral ∫'}
        </button>
      </div>

      <ResultDisplay result={result} loading={loading} error={error} />
    </div>
  );
}
