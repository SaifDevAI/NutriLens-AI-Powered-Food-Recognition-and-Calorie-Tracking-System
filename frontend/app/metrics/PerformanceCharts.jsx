import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line, ReferenceLine } from "recharts";

export default function PerformanceCharts({ report }) {
  const bars = ["accuracy", "precision", "recall", "f1"].map(key => ({
    name: key === "f1" ? "F1" : key[0].toUpperCase() + key.slice(1),
    score: Number((report[key] * 100).toFixed(2))
  }));
  const points = report.roc.points.map(([x, y]) => ({ x, y }));
  return (
    <div className="chartPair">
      <section className="chartBox">
        <h2>Classification scores</h2>
        <p>Overall accuracy and macro averages across 101 foods.</p>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={bars} margin={{ top: 24, right: 6 }}>
            <CartesianGrid vertical={false} stroke="#e1e9df" />
            <XAxis dataKey="name" interval={0} tick={{ fontSize: 11 }} />
            <YAxis width={32} domain={[0, 100]} tick={{ fontSize: 11 }} />
            <Tooltip formatter={value => [value + "%", "Score"]} />
            <Bar dataKey="score" fill="#277452" radius={[7,7,0,0]} isAnimationActive={false}
              label={{ position: "top", fontSize: 11, formatter: value => value + "%" }} />
          </BarChart>
        </ResponsiveContainer>
      </section>
      <section className="chartBox">
        <h2>ROC curve · {report.labels[report.food]}</h2>
        <p>One vs. all other dishes · AUC <strong>{report.roc.auc.toFixed(4)}</strong></p>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={points} margin={{ top: 10, left: 8, right: 16, bottom: 16 }}>
            <CartesianGrid stroke="#e1e9df" />
            <XAxis type="number" dataKey="x" domain={[0,1]} tick={{fontSize:11}}
              label={{ value: "False positive rate", position: "bottom", fontSize: 12 }} />
            <YAxis width={42} domain={[0,1]} tick={{fontSize:11}}
              label={{ value: "True positive rate", angle: -90, position: "insideLeft", fontSize: 12 }} />
            <ReferenceLine segment={[{x:0,y:0},{x:1,y:1}]} strokeDasharray="5 5" stroke="#899b8a" />
            <Tooltip labelFormatter={x => "False positive " + Number(x).toFixed(4)}
              formatter={y => [Number(y).toFixed(4), "True positive"]} />
            <Line type="linear" dataKey="y" dot={false} stroke="#277452" strokeWidth={3} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </section>
    </div>
  );
}
