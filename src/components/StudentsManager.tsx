"use client";
import { useCallback, useEffect, useState } from "react";
import type { Role } from "@/lib/roles";

type Student = {
  id: number;
  name: string;
  email: string;
  filiere: string | null;
  niveau: string | null;
  createdAt: string;
};

const cls = "form-input";

export default function StudentsManager({ role }: { role: Role }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Student | null>(null);

  const isAdmin = role === "ADMIN";
  const canEditPedago = role === "ADMIN" || role === "ENSEIGNANT";

  // Appel API + messages explicites pour 401 / 403
  const call = useCallback(async (url: string, init?: RequestInit) => {
    setError("");
    const res = await fetch(url, {
      ...init,
      headers: { "Content-Type": "application/json" },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401) setError("401 – Session expirée : reconnectez-vous.");
      else if (res.status === 403) setError(`403 – ${data.error ?? "Accès refusé."}`);
      else setError(data.error ?? "Une erreur est survenue");
      return null;
    }
    return data;
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await call("/api/students");
    if (data) setStudents(data);
    setLoading(false);
  }, [call]);

  useEffect(() => {
    load();
  }, [load]);

  async function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    if (await call("/api/students", { method: "POST", body: JSON.stringify(body) })) {
      form.reset();
      load();
    }
  }

  async function onUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const body = isAdmin
      ? { name: f.name, email: f.email, filiere: f.filiere, niveau: f.niveau }
      : { filiere: f.filiere, niveau: f.niveau };
    if (await call(`/api/students/${editing.id}`, { method: "PATCH", body: JSON.stringify(body) })) {
      setEditing(null);
      load();
    }
  }

  async function onDelete(s: Student) {
    if (!confirm(`Supprimer ${s.name} ?`)) return;
    if (await call(`/api/students/${s.id}`, { method: "DELETE" })) load();
  }

  return (
    <div className="manager-stack">
      {error && (
          <p role="alert" className="error-message">
          {error}
        </p>
      )}

      {isAdmin && (
        <form onSubmit={onCreate} className="manager-card form-grid">
          <h2 className="form-wide">Créer un étudiant</h2>
          <input name="name" placeholder="Nom" required className={cls} />
          <input name="email" type="email" placeholder="Email" required className={cls} />
          <input name="password" type="password" placeholder="Mot de passe (8 min.)" required className={cls} />
          <input name="filiere" placeholder="Filière" className={cls} />
          <input name="niveau" placeholder="Niveau" className={cls} />
          <button className="button-primary">Créer un étudiant <span aria-hidden="true">↗</span></button>
        </form>
      )}

      {editing && (
        <form onSubmit={onUpdate} className="manager-card form-grid">
          <h2 className="form-wide">Modifier {editing.name}</h2>
          {isAdmin && (
            <>
              <input name="name" defaultValue={editing.name} required className={cls} />
              <input name="email" type="email" defaultValue={editing.email} required className={cls} />
            </>
          )}
          <input name="filiere" defaultValue={editing.filiere ?? ""} placeholder="Filière" className={cls} />
          <input name="niveau" defaultValue={editing.niveau ?? ""} placeholder="Niveau" className={cls} />
          <div className="flex gap-2">
            <button className="button-primary">Enregistrer</button>
            <button type="button" onClick={() => setEditing(null)} className="button-quiet">
              Annuler
            </button>
          </div>
        </form>
      )}

      {loading ? (
          <p className="page-copy">Chargement...</p>
      ) : (
        <div className="manager-card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>Filière</th>
                <th>Niveau</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.email}</td>
                  <td>{s.filiere ?? "—"}</td>
                  <td>{s.niveau ?? "—"}</td>
                  <td>
                    {canEditPedago && (
                      <button onClick={() => setEditing(s)} className="link-button">
                        Modifier
                      </button>
                    )}
                    {isAdmin && (
                      <button onClick={() => onDelete(s)} className="link-button danger">
                        Supprimer
                      </button>
                    )}
                    {!canEditPedago && "—"}
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    Aucun étudiant
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      <p className="manager-note">
        Ces boutons améliorent l&apos;UX : la vraie protection est côté serveur (API).
      </p>
    </div>
  );
}
