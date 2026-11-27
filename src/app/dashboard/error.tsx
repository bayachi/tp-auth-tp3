"use client";

export default function DashboardError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="site-shell page-wrap" style={{ maxWidth: 640, textAlign: "center" }}>
      <h1 className="page-heading">Impossible d&apos;afficher le tableau de bord</h1>
      <p role="alert" className="page-copy">
        Une erreur est survenue lors du calcul des indicateurs. Réessayez dans un instant.
      </p>
      <button onClick={reset} className="button-primary" style={{ marginTop: 18 }}>
        Réessayer
      </button>
    </main>
  );
}
