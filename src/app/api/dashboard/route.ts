import { NextResponse } from "next/server";
import { requireRole } from "@/lib/authz";
import { getDashboardData } from "@/lib/dashboard";

// Mêmes données que la page /dashboard, filtrées selon le rôle.
// 401 sans session ; chaque rôle ne reçoit que son périmètre.
export async function GET() {
  const auth = await requireRole(["ADMIN", "ENSEIGNANT", "ETUDIANT"]);
  if (auth.error) return auth.error;
  const data = await getDashboardData(auth.user);
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}
