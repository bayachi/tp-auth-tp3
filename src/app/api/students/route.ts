import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/authz";
import { createStudentSchema } from "@/lib/validation";
import { studentSelect } from "@/lib/students";

// ADMIN / ENSEIGNANT : tous les étudiants. ETUDIANT : uniquement lui-même.
export async function GET() {
  const auth = await requireRole(["ADMIN", "ENSEIGNANT", "ETUDIANT"]);
  if (auth.error) return auth.error;
  const { user } = auth;

  const students = await prisma.user.findMany({
    where:
      user.role === "ETUDIANT"
        ? { id: user.id }
        : { role: "ETUDIANT" },
    select: studentSelect,
    orderBy: { id: "asc" },
  });
  return NextResponse.json(students);
}

// ADMIN uniquement. Le rôle créé est toujours ETUDIANT.
export async function POST(req: Request) {
  const auth = await requireRole(["ADMIN"]);
  if (auth.error) return auth.error;

  const body = await req.json().catch(() => null);
  const parsed = createStudentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }
  const { password, ...rest } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email: rest.email } });
  if (existing) {
    return NextResponse.json({ error: "Cet email est déjà utilisé" }, { status: 409 });
  }

  const student = await prisma.user.create({
    data: { ...rest, password: await bcrypt.hash(password, 10), role: "ETUDIANT" },
    select: studentSelect,
  });
  return NextResponse.json(student, { status: 201 });
}
