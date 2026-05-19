import { useState } from 'react';
import { calculusAPI } from '../api';
import ResultDisplay from './ResultDisplay';

const EXAMPLES = [
  { expr: 'x**3 + 2*x**2 - 5*x + 1', order: 1 },
  { expr: 'sin(x)*exp(x)', order: 1 },
  { expr: 'log(x**2 + 1)', order: 2 },
  { expr: 'x**5 - 3*x**3 + x', order: 3 },
];

export default function DiffCalc() {
  const [form, setForm] = useState({ expression: 'x**3 + sin(x)', variable: 'x', order: 1 });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const compute = async () => {
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await calculusAPI.differentiate({ ...form, order: Number(form.order) });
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
              onClick={() => setForm({ ...form, expression: ex.expr, order: ex.order })}>
              d^{ex.order}/dx [{ex.expr.slice(0, 14)}…]
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gap: '0.75rem' }}>
        <div>
          <label>Expression f(x)</label>
          <input value={form.expression} onChange={e => setForm({ ...form, expression: e.target.value })}
            placeholder="e.g. x**3 + sin(x)" />
        </div>
        <div className="grid-2">
          <div>
            <label>Variable</label>
            <input value={form.variable} onChange={e => setForm({ ...form, variable: e.target.value })} placeholder="x" />
          </div>
          <div>
            <label>Order (n-th derivative)</label>
            <input type="number" min="1" max="10" value={form.order}
              onChange={e => setForm({ ...form, order: e.target.value })} />
          </div>
        </div>
        <button className="btn-primary" onClick={compute} disabled={loading}>
          {loading ? <><span className="spinner" style={{ marginRight: '0.5rem' }} /> Computing</> : 'Differentiate'}
        </button>
      </div>

      <ResultDisplay result={result} loading={loading} error={error} />
    </div>
  );
}
