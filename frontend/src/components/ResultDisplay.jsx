import { InlineMath, BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';

function SafeMath({ formula, block = false }) {
  try {
    return block ? <BlockMath math={formula} /> : <InlineMath math={formula} />;
  } catch {
    return <code style={{ color: 'var(--accent-bright)', fontSize: '0.9rem' }}>{formula}</code>;
  }
}

export default function ResultDisplay({ result, loading, error }) {
  if (loading) {
    return (
      <div className="result-box animate-in" style={{ textAlign: 'center', padding: '2rem' }}>
        <span className="spinner" />
        <p style={{ marginTop: '0.75rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          Computing…
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="result-box animate-in">
        <div className="badge-error">
          <strong>Error:</strong> {error}
        </div>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="result-box animate-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Result</span>
        <span className="badge-success">✓ Computed</span>
      </div>

      <div className="result-latex">
        <SafeMath formula={result.latex || result.result || ''} block />
      </div>

      {result.numerical && (
        <div style={{ textAlign: 'center', marginBottom: '0.75rem' }}>
          <span className="tag">Numerical: {result.numerical}</span>
        </div>
      )}

      {result.classification && (
        <div style={{ marginBottom: '0.75rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>ODE Type: </span>
          <span className="tag">{result.classification}</span>
        </div>
      )}

      {result.region_of_convergence && (
        <div style={{ marginBottom: '0.75rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>ROC: </span>
          <span className="tag">Re(s) &gt; {result.region_of_convergence}</span>
        </div>
      )}

      {result.steps && result.steps.length > 0 && (
        <div>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>
            Steps
          </p>
          <ul className="steps-list">
            {result.steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
