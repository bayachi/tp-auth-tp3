import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/authz";
import {
  adminUpdateSchema,
  teacherUpdateSchema,
  TEACHER_FIELDS,
} from "@/lib/validation";
import { parseId, studentSelect } from "@/lib/students";

type Ctx = { params: Promise<{ id: string }> };

const bad = (msg: string, status: number) =>
  NextResponse.json({ error: msg }, { status });

// Consulter un profil. Politique anti-IDOR : un ETUDIANT qui demande
// le profil d'un autre reçoit 403 (avant même de toucher la base).
export async function GET(_req: Request, { params }: Ctx) {
  const auth = await requireRole(["ADMIN", "ENSEIGNANT", "ETUDIANT"]);
  if (auth.error) return auth.error;
  const { user } = auth;

  const id = parseId((await params).id);
  if (id === null) return bad("Identifiant invalide", 400);
  if (user.role === "ETUDIANT" && id !== user.id) {
    return bad("Accès refusé : vous ne pouvez consulter que votre profil", 403);
  }

  const target = await prisma.user.findUnique({ where: { id }, select: studentSelect });
  // Un enseignant ne voit que les étudiants (et lui-même).
  if (!target || (user.role === "ENSEIGNANT" && target.role !== "ETUDIANT" && target.id !== user.id)) {
    return bad("Introuvable", 404);
  }
  return NextResponse.json(target);
}

// ADMIN : tous les champs. ENSEIGNANT : filière et niveau uniquement.
export async function PATCH(req: Request, { params }: Ctx) {
  const auth = await requireRole(["ADMIN", "ENSEIGNANT"]);
  if (auth.error) return auth.error;
  const { user } = auth;

  const id = parseId((await params).id);
  if (id === null) return bad("Identifiant invalide", 400);

  const body = await req.json().catch(() => null);
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return bad("Corps de requête invalide", 400);
  }

  if (
    user.role === "ENSEIGNANT" &&
    Object.keys(body).some((k) => !TEACHER_FIELDS.includes(k))
  ) {
    return bad("Un enseignant ne peut modifier que la filière et le niveau", 403);
  }
  const parsed = (
    user.role === "ENSEIGNANT" ? teacherUpdateSchema : adminUpdateSchema
  ).safeParse(body);
  if (!parsed.success) return bad(parsed.error.issues[0].message, 400);

  const target = await prisma.user.findUnique({ where: { id }, select: { role: true } });
  if (!target || target.role !== "ETUDIANT") return bad("Étudiant introuvable", 404);

  try {
    const updated = await prisma.user.update({
      where: { id },
      data: parsed.data,
      select: studentSelect,
    });
    return NextResponse.json(updated);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return bad("Cet email est déjà utilisé", 409);
    }
    throw e;
  }
}

// ADMIN uniquement.
export async function DELETE(_req: Request, { params }: Ctx) {
  const auth = await requireRole(["ADMIN"]);
  if (auth.error) return auth.error;

  const id = parseId((await params).id);
  if (id === null) return bad("Identifiant invalide", 400);

  const target = await prisma.user.findUnique({ where: { id }, select: { role: true } });
  if (!target || target.role !== "ETUDIANT") return bad("Étudiant introuvable", 404);

  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
