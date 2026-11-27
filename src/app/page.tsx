import Link from "next/link";

export default function Home() {
  return (
    <main className="site-shell">
      <header className="topbar">
        <Link href="/" className="brand"><span className="brand-mark">S</span><span>STUDIA<span style={{ color: "var(--lime)" }}>.</span></span></Link>
        <nav className="nav-actions" aria-label="Navigation"><Link href="/login">Connexion</Link><Link className="pill-link" href="/register">Créer un compte <span aria-hidden="true">↗</span></Link></nav>
      </header>
      <section className="hero">
        <div className="eyebrow">Plateforme de vie étudiante</div>
        <h1 className="hero-heading">Choisis ton<br /><span>espace.</span></h1>
        <p className="hero-copy">Toutes les infos de ton parcours au même endroit. Choisis ton espace et reprends là où tu en étais.</p>
        <div className="side-label"><strong>Deux espaces. Une seule communauté.</strong><span>Choisis ta porte d&apos;entrée ↓</span></div>
        <div className="world-grid">
          <Link href="/login" className="world-card student">
            <div className="card-top"><span className="card-index">Espace 01</span><span>Étudiants</span></div>
            <div className="card-art" aria-hidden="true"><span className="art-glyph">✳</span></div>
            <div className="card-bottom"><h2>Mon parcours</h2><p>Mes infos · Ma filière · Mon niveau</p><span className="card-enter" aria-hidden="true">↗</span></div>
          </Link>
          <Link href="/login" className="world-card staff">
            <div className="card-top"><span className="card-index">Espace 02</span><span>Équipe pédagogique</span></div>
            <div className="card-art" aria-hidden="true"><span className="art-glyph">⌘</span></div>
            <div className="card-bottom"><h2>Vue d&apos;ensemble</h2><p>Effectifs · Filières · Gestion</p><span className="card-enter" aria-hidden="true">↗</span></div>
          </Link>
        </div>
        <div className="feature-row"><span>Simple à utiliser</span><span>Données sécurisées</span><span>Fait pour avancer</span></div>
      </section>
    </main>
  );
}
