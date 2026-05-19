import { useState } from 'react';
import { calculusAPI } from '../api';
import ResultDisplay from './ResultDisplay';

const EXAMPLES = [
  { expr: 'sin(x)/x', point: '0', dir: '+-' },
  { expr: '(1 + 1/x)**x', point: 'oo', dir: '+' },
  { expr: '(x**2 - 1)/(x - 1)', point: '1', dir: '+-' },
  { expr: 'exp(-x)', point: 'oo', dir: '-' },
];

export default function LimitCalc() {
  const [form, setForm] = useState({ expression: 'sin(x)/x', variable: 'x', point: '0', direction: '+-' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const compute = async () => {
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await calculusAPI.limit(form);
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
              onClick={() => setForm({ ...form, expression: ex.expr, point: ex.point, direction: ex.dir })}>
              lim {ex.expr} → {ex.point}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gap: '0.75rem' }}>
        <div>
          <label>Expression f(x)</label>
          <input value={form.expression} onChange={e => setForm({ ...form, expression: e.target.value })}
            placeholder="e.g. sin(x)/x" />
        </div>
        <div className="grid-3">
          <div>
            <label>Variable</label>
            <input value={form.variable} onChange={e => setForm({ ...form, variable: e.target.value })} placeholder="x" />
          </div>
          <div>
            <label>Point (use oo for ∞)</label>
            <input value={form.point} onChange={e => setForm({ ...form, point: e.target.value })} placeholder="0" />
          </div>
          <div>
            <label>Direction</label>
            <select value={form.direction} onChange={e => setForm({ ...form, direction: e.target.value })}>
              <option value="+-">Both (±)</option>
              <option value="+">Right (+)</option>
              <option value="-">Left (−)</option>
            </select>
          </div>
        </div>
        <button className="btn-primary" onClick={compute} disabled={loading}>
          {loading ? <><span className="spinner" style={{ marginRight: '0.5rem' }} /> Computing</> : 'Compute Limit'}
        </button>
      </div>

      <ResultDisplay result={result} loading={loading} error={error} />
    </div>
  );
}
