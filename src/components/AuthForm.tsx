"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const registering = mode === "register";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const data = Object.fromEntries(new FormData(e.currentTarget));
      const res = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!res.ok) { const j = await res.json().catch(() => ({})); setError(j.error ?? "Une erreur est survenue"); setLoading(false); return; }
      router.push("/dashboard"); router.refresh();
    } catch { setError("Connexion impossible. Réessaie dans un instant."); setLoading(false); }
  }

  return (
    <div className="site-shell">
      <header className="topbar"><a href="/" className="brand"><span className="brand-mark">S</span><span>STUDIA<span style={{ color: "var(--lime)" }}>.</span></span></a><a href="/" className="nav-actions">← Retour à l&apos;accueil</a></header>
      <main className="page-wrap auth-layout">
        <section className="auth-aside"><div className="eyebrow">{registering ? "Rejoins la communauté" : "Content de te revoir"}</div><h1 className="hero-heading">{registering ? <>Ton prochain<br /><span>chapitre.</span></> : <>Tout ton<br /><span>campus.</span></>}</h1><p className="hero-copy">{registering ? "Crée ton espace et retrouve les informations essentielles de ton parcours étudiant." : "Connecte-toi pour retrouver ton parcours et les informations de ton espace."}</p></section>
        <section className="auth-panel"><h2>{registering ? "Créer mon compte" : "Connexion"}</h2><p>{registering ? "Quelques infos et tu es prêt à démarrer." : "Entre tes identifiants pour continuer."}</p>
          <form onSubmit={onSubmit} className="auth-form">
            {registering && <label className="field-label">Nom complet<input className="field-input" name="name" placeholder="Ex. Amine Ben Ali" autoComplete="name" required /></label>}
            <label className="field-label">Adresse email<input className="field-input" name="email" type="email" placeholder="toi@exemple.com" autoComplete="email" required /></label>
            <label className="field-label">Mot de passe<input className="field-input" name="password" type="password" placeholder="••••••••" autoComplete={registering ? "new-password" : "current-password"} required /></label>
            {error && <p role="alert" className="error-message">{error}</p>}
            <button disabled={loading} className="button-primary">{loading ? "Un instant…" : registering ? "Créer mon compte" : "Se connecter"}<span aria-hidden="true">↗</span></button>
          </form>
          <p className="auth-switch">{registering ? "Tu as déjà un compte ? " : "Nouveau ici ? "}<a className="text-link" href={registering ? "/login" : "/register"}>{registering ? "Connecte-toi" : "Créer un compte"}</a></p>
        </section>
      </main>
    </div>
  );
}
