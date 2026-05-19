import { useState } from 'react';
import { calculusAPI } from '../api';
import ResultDisplay from './ResultDisplay';

const EXAMPLES = [
  { eq: "f(x,y).diff(x) + f(x,y).diff(y) = 0", hint: 'Transport equation' },
  { eq: "f(x,y).diff(x,x) + f(x,y).diff(y,y) = 0", hint: 'Laplace equation' },
  { eq: "u(x,t).diff(t) - u(x,t).diff(x,x) = 0", hint: 'Heat equation' },
];

export default function PDECalc() {
  const [equation, setEquation] = useState("f(x,y).diff(x) + f(x,y).diff(y) = 0");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const compute = async () => {
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await calculusAPI.pde({ equation });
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
              title={ex.hint} onClick={() => setEquation(ex.eq)}>
              {ex.hint}
            </button>
          ))}
        </div>
      </div>

      <div style={{
        background: 'rgba(80,200,240,0.07)', border: '1px solid rgba(80,200,240,0.2)',
        borderRadius: 'var(--radius-sm)', padding: '0.75rem', marginBottom: '1rem', fontSize: '0.78rem',
        color: 'var(--accent-3)', fontFamily: 'Space Mono, monospace'
      }}>
        PDE notation: f(x,y).diff(x) for ∂f/∂x, f(x,y).diff(x,x) for ∂²f/∂x²<br />
        Use f(x,y) or u(x,t) as the unknown function
      </div>

      <div style={{ display: 'grid', gap: '0.75rem' }}>
        <div>
          <label>PDE Equation</label>
          <textarea value={equation} onChange={e => setEquation(e.target.value)}
            rows={3} style={{ resize: 'vertical' }}
            placeholder="e.g. f(x,y).diff(x) + f(x,y).diff(y) = 0" />
        </div>
        <button className="btn-primary" onClick={compute} disabled={loading}>
          {loading ? <><span className="spinner" style={{ marginRight: '0.5rem' }} /> Solving</> : 'Solve PDE'}
        </button>
      </div>

      <ResultDisplay result={result} loading={loading} error={error} />
    </div>
  );
}
