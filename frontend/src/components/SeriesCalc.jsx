import { useState } from 'react';
import { calculusAPI } from '../api';
import ResultDisplay from './ResultDisplay';

const EXAMPLES = [
  { expr: 'sin(x)', point: '0', order: 8 },
  { expr: 'cos(x)', point: '0', order: 8 },
  { expr: 'exp(x)', point: '0', order: 6 },
  { expr: 'log(1+x)', point: '0', order: 7 },
  { expr: '1/(1-x)', point: '0', order: 6 },
];

export default function SeriesCalc() {
  const [form, setForm] = useState({ expression: 'sin(x)', variable: 'x', point: '0', order: 8 });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const compute = async () => {
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await calculusAPI.series({ ...form, order: Number(form.order) });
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
              onClick={() => setForm({ ...form, expression: ex.expr, point: ex.point, order: ex.order })}>
              {ex.expr}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gap: '0.75rem' }}>
        <div>
          <label>Expression f(x)</label>
          <input value={form.expression} onChange={e => setForm({ ...form, expression: e.target.value })}
            placeholder="e.g. sin(x)" />
        </div>
        <div className="grid-3">
          <div>
            <label>Variable</label>
            <input value={form.variable} onChange={e => setForm({ ...form, variable: e.target.value })} placeholder="x" />
          </div>
          <div>
            <label>Expand around point</label>
            <input value={form.point} onChange={e => setForm({ ...form, point: e.target.value })} placeholder="0" />
          </div>
          <div>
            <label>Order (terms)</label>
            <input type="number" min="2" max="20" value={form.order}
              onChange={e => setForm({ ...form, order: e.target.value })} />
          </div>
        </div>
        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'Space Mono, monospace' }}>
          Point = 0 → Maclaurin series. Point ≠ 0 → Taylor series
        </p>
        <button className="btn-primary" onClick={compute} disabled={loading}>
          {loading ? <><span className="spinner" style={{ marginRight: '0.5rem' }} /> Expanding</> : 'Expand Series'}
        </button>
      </div>

      <ResultDisplay result={result} loading={loading} error={error} />
    </div>
  );
}
