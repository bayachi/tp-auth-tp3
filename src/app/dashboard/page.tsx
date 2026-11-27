import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/authz";
import { getDashboardData } from "@/lib/dashboard";
import type { Role } from "@/lib/roles";
import LogoutButton from "@/components/LogoutButton";
import KpiCard from "@/components/dashboard/KpiCard";
import BarChart from "@/components/dashboard/BarChart";
import LatestStudentsTable from "@/components/dashboard/LatestStudentsTable";

// Données propres à chaque utilisateur : jamais de cache partagé.
export const dynamic = "force-dynamic";

const PERIMETER: Record<Role, string> = {
  ADMIN: "Vue globale : tous les indicateurs et les emails des étudiants.",
  ENSEIGNANT: "Données pédagogiques uniquement : pas d'email ni de compte non étudiant.",
  ETUDIANT: "Vos informations personnelles uniquement.",
};

export default async function DashboardPage() {
  // 1. Session vérifiée côté serveur, rôle relu en base (TP2)
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  // 2. Les permissions décident QUELLES données sont lues
  const data = await getDashboardData(user);

  return (
    <main className="site-shell">
      <header className="topbar"><Link href="/" className="brand"><span className="brand-mark">S</span><span>STUDIA<span style={{ color: "var(--lime)" }}>.</span></span></Link><nav className="dashboard-actions"><Link href="/students">{user.role === "ETUDIANT" ? "Mes informations" : "Gérer les étudiants"}</Link><LogoutButton /></nav></header>
      <div className="page-wrap">
      <header className="dashboard-top"><div><div className="eyebrow">{PERIMETER[user.role]}</div><h1>Bonjour, {user.name}<span style={{color:"var(--lime)"}}>.</span></h1><span className="role-chip">{user.role}</span></div></header>

      {data.scope === "self" ? (
        <section aria-label="Mes informations">
          <div className="kpi-grid self-grid">
            <KpiCard label="Ma filière" value={data.me.filiere || "—"} />
            <KpiCard label="Mon niveau" value={data.me.niveau || "—"} />
            <KpiCard
              label="Inscrit depuis"
              value={`${data.me.daysSinceRegistration} jour(s)`}
              hint={`Le ${new Date(data.me.createdAt).toLocaleDateString("fr-FR")}`}
            />
            <KpiCard label="Mon email" value={data.me.email} />
          </div>
          <p className="page-copy" style={{ marginTop: 18 }}>
            Les statistiques globales sont réservées aux enseignants et aux administrateurs.
          </p>
        </section>
      ) : data.total === 0 ? (
        <p className="empty-state">
          Aucun étudiant en base pour le moment.
          {data.role === "ADMIN" && " Créez-en depuis « Gérer les étudiants » ou lancez npm run seed."}
        </p>
      ) : (
        <>
          <div className="kpi-grid">
            <KpiCard label="Nombre total d'étudiants" value={data.total} />
            <KpiCard
              label="Créés ces 30 derniers jours"
              value={data.last30Days}
              hint={`${Math.round((data.last30Days / data.total) * 100)} % du total`}
            />
            <KpiCard
              label="Niveaux représentés"
              value={data.byNiveau.length}
              hint={`${data.byFiliere.length} filière(s)`}
            />
          </div>
          <div className="charts-grid">
            <BarChart title="Répartition par niveau" data={data.byNiveau} />
            <BarChart title="Répartition par filière" data={data.byFiliere} />
          </div>
          <LatestStudentsTable students={data.latest} showEmail={data.role === "ADMIN"} />
        </>
      )}
      </div>
    </main>
  );
}
