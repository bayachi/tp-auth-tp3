# TP Authentification — Next.js 15 · Prisma 6 · SQLite

## Démarrage Windows (le plus simple, Node.js 20+ requis)
Double-clic sur **DEMARRER.bat** : installe, crée la base, ajoute les comptes de test
et lance le site sur http://localhost:3000/login. Le `.env` est déjà fourni.

Comptes : admin@test.com / Admin1234 · prof@test.com / Prof12345 · alice@test.com et bob@test.com / Etudiant123

## Démarrage (Node.js 20+)

```bash
./setup.sh        # crée .env (secret aléatoire), npm install, migration Prisma
npm run dev       # http://localhost:3000
```

Sans le script : copier `.env.example` en `.env`, générer un secret
(`openssl rand -base64 32`), puis `npm install` et `npx prisma migrate dev --name init`.

## TP3 — Dashboard (`/dashboard`)
KPI calculés en base (total, 30 derniers jours, répartition niveau/filière, 5 derniers étudiants),
adaptés au rôle : ADMIN = vue globale avec emails, ENSEIGNANT = données pédagogiques sans email,
ETUDIANT = ses informations uniquement. Aucune migration nécessaire : relancer `npm run seed`
(étudiants avec dates différentes). Règles, tests et réponses : `docs/TP3_dashboard.md`.
Test automatique (site lancé) : `powershell -ExecutionPolicy Bypass -File .\scripts\test-tp3.ps1`.
Nouvelle API : `GET /api/dashboard` (401 sans session, données filtrées par rôle).

## TP2 — rôles (ADMIN / ENSEIGNANT / ETUDIANT)
Après avoir mis à jour les fichiers :
```bash
npx prisma migrate dev --name add_role_students   # ajoute role, filiere, niveau
npm run seed                                       # comptes de démo
```
Détails, matrice des permissions, tests et réponses : `docs/TP2_permissions_et_reponses.md`.
Nouvelles routes : `GET/POST /api/students`, `GET/PATCH/DELETE /api/students/[id]` ; page `/students`.

## Routes (TP1)
| Méthode | Route | Réponses |
|---|---|---|
| POST | /api/auth/register | 201, 400, 409 |
| POST | /api/auth/login | 200, 400, 401 |
| POST | /api/auth/logout | 200 |
| GET | /api/auth/me | 200, 401, 404 |

Pages : `/`, `/login`, `/register`, `/dashboard` (protégée par middleware + vérification serveur).

## Test rapide
```bash
curl -i -c cookies.txt -X POST localhost:3000/api/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@test.com","password":"motdepasse123"}'
curl -b cookies.txt localhost:3000/api/auth/me
```
