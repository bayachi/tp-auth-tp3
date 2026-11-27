export default function Loading() {
  return (
    <main className="site-shell page-wrap" aria-busy="true">
      <p className="sr-only" role="status">Chargement du tableau de bord...</p>
      <div className="panel h-8 w-64 animate-pulse" />
      <div className="kpi-grid">
        {[0, 1, 2].map((i) => (
          <div key={i} className="panel h-24 animate-pulse" />
        ))}
      </div>
      <div className="panel h-48 animate-pulse" />
    </main>
  );
}
