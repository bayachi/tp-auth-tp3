# TP3 — Dashboarding

## Modèle de données (aucune migration nécessaire)
Le TP3 réutilise le modèle `User` du TP2. Les « étudiants » sont les utilisateurs de rôle `ETUDIANT`.
Champs utilisés : `createdAt` (KPI 2 et tableau), `niveau` et `filiere` (KPI 3, répartition), `role`.
`password` n'est jamais sélectionné dans les requêtes du dashboard.

## Indicateurs (calculés en base, rien en dur) — `src/lib/dashboard.ts`
| KPI | Fonction | Requête Prisma |
|---|---|---|
| 1. Total d'étudiants | `countStudents()` | `count({ where: { role: "ETUDIANT" } })` |
| 2. Créés sur 30 jours | `countStudentsSince(30)` | `count` + `createdAt: { gte: now - 30 j }` |
| 3. Répartition niveau / filière | `getDistribution("niveau" \| "filiere")` | `groupBy` + `_count` |
| Tableau | `getLatestStudents(5)` | `findMany` + `orderBy createdAt desc` + `take 5` |

`getDashboardData(user)` appelle les requêtes indépendantes avec `Promise.all`.
Les valeurs vides (`null` ou `""`) sont regroupées sous « Non renseigné ».

## Règles par rôle
| Rôle | Ce qu'il voit | Ce qu'il ne voit pas |
|---|---|---|
| ADMIN | Vue globale : 3 KPI, 2 graphiques, 5 derniers étudiants **avec email**, lien de gestion | — |
| ENSEIGNANT | Mêmes KPI et graphiques, 5 derniers étudiants **sans email** (données pédagogiques : nom, filière, niveau, date) | Emails, comptes non étudiants |
| ETUDIANT | **Ses informations uniquement** : filière, niveau, ancienneté, email | Toute statistique globale (elle n'est même pas calculée) |

Sécurité côté serveur (le masquage de boutons ne protège rien) :
1. `/dashboard` : le middleware redirige vers `/login` sans cookie ; la page revérifie la session (`getCurrentUser`) et relit le rôle en base.
2. Les permissions sont appliquées **avant** la lecture : `getDashboardData` choisit les requêtes et les champs selon le rôle.
3. `GET /api/dashboard` renvoie les mêmes données filtrées (401 sans session). Un étudiant ne reçoit jamais de totaux.
4. `export const dynamic = "force-dynamic"` : pas de cache partagé, car chaque utilisateur voit des données différentes.

## États de l'interface
- **Chargement** : `src/app/dashboard/loading.tsx` (squelettes).
- **Erreur** : `src/app/dashboard/error.tsx` (message + bouton « Réessayer »).
- **Absence de données** : message dédié si aucun étudiant ; graphiques et tableau vides gérés.
- Lisibilité : contrastes élevés, grille responsive (1 colonne sur mobile), tableau défilant horizontalement, valeurs des graphiques écrites en texte (pas seulement en couleur), `caption` et `scope` sur le tableau.

## Installation et lancement
Voir `README.md` (double-clic sur `DEMARRER.bat`, ou `npm install`, `npx prisma migrate deploy`, `npm run seed`, `npm run dev`).
`npm run seed` crée 8 étudiants avec des dates différentes (3 à 120 jours) pour que les KPI soient parlants.
Comptes : admin@test.com / Admin1234 · prof@test.com / Prof12345 · alice@test.com / Etudiant123 (et chaima, dali, eya, firas, ghada, hedi @test.com, même mot de passe).

## Tests (Partie 5)
Automatique (site lancé, seed fait) :
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\test-tp3.ps1
```
Il vérifie : `/dashboard` sans session (redirection), `/api/dashboard` sans session (401), la vue ADMIN / ENSEIGNANT / ETUDIANT, l'absence de `password`, l'absence d'email côté enseignant, l'absence de statistiques globales côté étudiant, l'accès au profil d'un autre étudiant (403), suppression et création interdites (403), et la cohérence KPI total = nombre d'étudiants en base.

Manuel (captures à joindre au rendu) :
1. Sans session : ouvrir http://localhost:3000/dashboard → redirection vers /login.
2. ADMIN : se connecter, capture du dashboard complet.
3. ENSEIGNANT : capture (pas de colonne Email).
4. ETUDIANT : capture (informations personnelles seulement).
5. Accès direct non autorisé : connecté en Alice, ouvrir http://localhost:3000/api/students/3 → 403 (ou l'ID d'un autre étudiant, visible dans Prisma Studio).
6. Données sensibles : ouvrir http://localhost:3000/api/dashboard dans chaque rôle : aucun `password`.
7. Cohérence : `npx prisma studio` et comparer le nombre d'étudiants au KPI « total ».

## Réponses aux questions
1. **KPI vs graphique** : un KPI est une valeur synthétique unique (ex. « 8 étudiants ») qui répond à une question précise d'un coup d'œil ; un graphique montre une distribution ou une évolution (plusieurs valeurs comparées). Le KPI donne le chiffre, le graphique donne le contexte.
2. **Calcul côté serveur** : c'est là que sont la base de données et les contrôles d'accès. On ne transmet au navigateur que le résultat autorisé (pas toutes les lignes), c'est plus rapide et plus sûr, et le client ne peut pas falsifier le calcul ni lire des données hors de son périmètre.
3. **Pas de chiffres en dur** : ils deviendraient faux dès la moindre création, modification ou suppression ; le tableau de bord mentirait. Les valeurs doivent refléter l'état réel de la base à chaque affichage.
4. **Limiter ce que voit un enseignant** : appliquer le périmètre dans la requête côté serveur (`select` sans `email`, `where role = ETUDIANT`) et pas seulement masquer des colonnes dans l'interface ; vérifier le rôle relu en base ; appliquer la même règle à la page et à l'API ; tester que le JSON de l'API ne contient pas le champ interdit.
5. **Tests du contrôle d'accès** : accès sans session (redirection / 401) ; un test par rôle (ADMIN, ENSEIGNANT, ETUDIANT) sur la page et sur l'API ; accès direct à une URL ou API non autorisée (403) ; vérification que `password` et les emails interdits n'apparaissent dans aucune réponse ; test IDOR (étudiant A → profil de B) ; cohérence des KPI avec la base.

## Checklist avant remise
- [x] KPI calculés depuis la base (fonctions de `dashboard.ts`).
- [x] Données filtrées selon le rôle, avant la lecture.
- [x] Page et API protégées côté serveur.
- [x] États chargement, erreur et vide prévus.
- [x] README et documentation pour lancer et tester.
- [ ] À faire par toi : les captures d'écran des trois rôles, et l'exécution du script de test.
