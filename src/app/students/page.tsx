import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import type { Role } from "@/lib/roles";
import StudentsManager from "@/components/StudentsManager";

export default async function StudentsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const user = await prisma.user.findUnique({ where: { id: session.userId }, select: { role: true } });
  if (!user) redirect("/login");
  const role = user.role as Role;
  return <main className="site-shell"><header className="topbar"><Link href="/" className="brand"><span className="brand-mark">S</span><span>STUDIA<span style={{ color: "var(--lime)" }}>.</span></span></Link><Link href="/dashboard" className="nav-actions">← Tableau de bord</Link></header><div className="page-wrap"><div className="eyebrow">Espace de gestion</div><h1 className="page-heading">{role === "ETUDIANT" ? "Mon parcours" : "Les étudiants"}<span style={{color:"var(--lime)"}}>.</span></h1><p className="page-copy">{role === "ETUDIANT" ? "Consulte les informations liées à ton parcours." : "Retrouve et mets à jour les informations des étudiants."}</p><div style={{marginTop:32}}><StudentsManager role={role} /></div></div></main>;
}
