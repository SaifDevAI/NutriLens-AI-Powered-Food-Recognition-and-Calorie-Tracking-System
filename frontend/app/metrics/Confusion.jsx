export default function Confusion({ report, onSelect }) {
  const { matrix, food, labels, support } = report;
  const errors = matrix[food].map((count, i) => ({ count, i }))
    .filter(item => item.i !== food && item.count > 0)
    .sort((a, b) => b.count - a.count);
  return (
    <section className="chartBox confusion">
      <div>
        <h2>Confusion matrix</h2>
        <p>Rows are actual dishes. Columns are predictions. Select a row to inspect it. Green marks correct matches and orange marks mistakes.</p>
        <div className="matrix">
          {matrix.map((row, i) => (
            <button key={labels[i]} aria-label={"Inspect " + labels[i]} aria-pressed={food === i}
              onClick={() => onSelect(i)}>
              {row.map((count, j) => (
                <span key={labels[j]} title={labels[i] + " → " + labels[j] + ": " + count}
                  style={{background: i === j ? "rgba(17,63,48," + count / support[i] + ")" :
                    count ? "rgba(213,97,20," + Math.min(1, .28 + count / 15) + ")" : "#f1f5ed"}} />
              ))}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h2>{labels[food]}</h2>
        <p>{matrix[food][food]} of {support[food]} correctly identified</p>
        <strong>Predicted instead</strong>
        {!errors.length && <p>No mistakes for this dish.</p>}
        <div className="mistakes">
          {errors.map(({i,count}) => <div key={labels[i]}><span>{labels[i]}</span><b>{count}</b></div>)}
        </div>
      </div>
    </section>
  );
}
