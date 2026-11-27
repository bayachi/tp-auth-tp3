export default function KpiCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return <section className="panel"><h3 className="kpi-label">{label}</h3><p className="kpi-value">{value}</p>{hint && <p className="kpi-hint">{hint}</p>}</section>;
}
