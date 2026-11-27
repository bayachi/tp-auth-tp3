import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import type { Role } from "@/lib/roles";

export type AuthUser = { id: number; name: string; email: string; role: Role };

type Result =
  | { user: AuthUser; error?: undefined }
  | { user?: undefined; error: NextResponse };

/**
 * Utilisateur courant, lu depuis un JWT valide PUIS relu en base.
 * Le JWT ne contient que userId : le rôle vient toujours de la base.
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  const session = await getSession();
  if (!session) return null;
  const found = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, role: true },
  });
  if (!found) return null;
  return { ...found, role: found.role as Role };
}

/** Vérifie la session (401) puis le rôle (403). */
export async function requireRole(allowed: Role[]): Promise<Result> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: NextResponse.json({ error: "Non authentifié" }, { status: 401 }) };
  }
  if (!allowed.includes(user.role)) {
    return {
      error: NextResponse.json(
        { error: "Accès refusé : droits insuffisants" },
        { status: 403 }
      ),
    };
  }
  return { user };
}
