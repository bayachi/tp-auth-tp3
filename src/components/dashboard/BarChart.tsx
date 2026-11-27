import type { Count } from "@/lib/dashboard";

export default function BarChart({ title, data }: { title: string; data: Count[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((s, d) => s + d.count, 0);
  return <section className="panel chart-panel"><h3 className="panel-title">{title}</h3>{data.length === 0 ? <p className="kpi-hint">Aucune donnée à afficher.</p> : <ul className="chart-list">{data.map((d) => <li key={d.label} className="chart-row"><div className="chart-meta"><span>{d.label}</span><span>{d.count}{total > 0 && ` · ${Math.round((d.count / total) * 100)} %`}</span></div><div className="chart-track" aria-hidden="true"><div className="chart-fill" style={{ width: `${(d.count / max) * 100}%` }} /></div></li>)}</ul>}</section>;
}
