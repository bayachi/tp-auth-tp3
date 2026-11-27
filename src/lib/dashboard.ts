import { prisma } from "@/lib/prisma";
import type { AuthUser } from "@/lib/authz";

const DAY_MS = 24 * 60 * 60 * 1000;
const STUDENTS = { role: "ETUDIANT" } as const;
export const NOT_SET = "Non renseigné";

export type Count = { label: string; count: number };

export type LatestStudent = {
  id: number;
  name: string;
  email?: string; // présent uniquement pour ADMIN
  filiere: string | null;
  niveau: string | null;
  createdAt: string;
};

export type DashboardData =
  | {
      scope: "global";
      role: "ADMIN" | "ENSEIGNANT";
      total: number;
      last30Days: number;
      byNiveau: Count[];
      byFiliere: Count[];
      latest: LatestStudent[];
    }
  | {
      scope: "self";
      role: "ETUDIANT";
      me: {
        name: string;
        email: string;
        filiere: string | null;
        niveau: string | null;
        createdAt: string;
        daysSinceRegistration: number;
      };
    };

// ---------- Fonctions de calcul (Partie 2) : tout vient de la base ----------

/** KPI 1 : nombre total d'étudiants. */
export function countStudents() {
  return prisma.user.count({ where: STUDENTS });
}

/** KPI 2 : étudiants créés durant les N derniers jours (30 par défaut). */
export function countStudentsSince(days = 30) {
  return prisma.user.count({
    where: { ...STUDENTS, createdAt: { gte: new Date(Date.now() - days * DAY_MS) } },
  });
}

/** Les N derniers étudiants ajoutés, du plus récent au plus ancien. */
export async function getLatestStudents(
  limit = 5,
  includeEmail = false
): Promise<LatestStudent[]> {
  // `password` n'est jamais sélectionné ; `email` seulement si autorisé.
  const rows = includeEmail
    ? await prisma.user.findMany({
        where: STUDENTS,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: limit,
        select: { id: true, name: true, email: true, filiere: true, niveau: true, createdAt: true },
      })
    : await prisma.user.findMany({
        where: STUDENTS,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: limit,
        select: { id: true, name: true, filiere: true, niveau: true, createdAt: true },
      });
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    ...("email" in r ? { email: r.email } : {}),
    filiere: r.filiere,
    niveau: r.niveau,
    createdAt: r.createdAt.toISOString(),
  }));
}

/** KPI 3 : répartition par niveau ou par filière. */
export async function getDistribution(field: "niveau" | "filiere"): Promise<Count[]> {
  const rows =
    field === "niveau"
      ? (await prisma.user.groupBy({ by: ["niveau"], where: STUDENTS, _count: { _all: true } })).map(
          (r) => ({ label: r.niveau, count: r._count._all })
        )
      : (await prisma.user.groupBy({ by: ["filiere"], where: STUDENTS, _count: { _all: true } })).map(
          (r) => ({ label: r.filiere, count: r._count._all })
        );
  return rows
    .map((r) => ({ label: r.label && r.label.trim() !== "" ? r.label : NOT_SET, count: r.count }))
    .reduce<Count[]>((acc, r) => {
      // fusionne "" et null dans « Non renseigné »
      const found = acc.find((a) => a.label === r.label);
      if (found) found.count += r.count;
      else acc.push({ ...r });
      return acc;
    }, [])
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

// ---------- Point d'entrée : les permissions AVANT la lecture des données ----------

export async function getDashboardData(user: AuthUser): Promise<DashboardData> {
  // ETUDIANT : périmètre = lui-même. Aucune statistique globale n'est calculée.
  if (user.role === "ETUDIANT") {
    const me = await prisma.user.findUnique({
      where: { id: user.id },
      select: { name: true, email: true, filiere: true, niveau: true, createdAt: true },
    });
    if (!me) throw new Error("Utilisateur introuvable");
    return {
      scope: "self",
      role: "ETUDIANT",
      me: {
        ...me,
        createdAt: me.createdAt.toISOString(),
        daysSinceRegistration: Math.floor((Date.now() - me.createdAt.getTime()) / DAY_MS),
      },
    };
  }

  // ADMIN : vue globale complète. ENSEIGNANT : données pédagogiques (pas d'email).
  const includeEmail = user.role === "ADMIN";
  const [total, last30Days, byNiveau, byFiliere, latest] = await Promise.all([
    countStudents(),
    countStudentsSince(30),
    getDistribution("niveau"),
    getDistribution("filiere"),
    getLatestStudents(5, includeEmail),
  ]);
  return { scope: "global", role: user.role, total, last30Days, byNiveau, byFiliere, latest };
}
