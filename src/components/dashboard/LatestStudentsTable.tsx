import type { LatestStudent } from "@/lib/dashboard";

export default function LatestStudentsTable({ students, showEmail }: { students: LatestStudent[]; showEmail: boolean }) {
  return <section className="panel"><h3 className="panel-title">Derniers étudiants</h3>{students.length === 0 ? <p className="kpi-hint">Aucun étudiant pour le moment.</p> : <div className="table-wrap"><table className="data-table"><caption className="sr-only">Les 5 derniers étudiants ajoutés</caption><thead><tr><th scope="col">Nom</th>{showEmail && <th scope="col">Email</th>}<th scope="col">Filière</th><th scope="col">Niveau</th><th scope="col">Ajouté le</th></tr></thead><tbody>{students.map((s) => <tr key={s.id}><td>{s.name}</td>{showEmail && <td>{s.email}</td>}<td>{s.filiere ?? "—"}</td><td>{s.niveau ?? "—"}</td><td>{new Date(s.createdAt).toLocaleDateString("fr-FR")}</td></tr>)}</tbody></table></div>}</section>;
}
