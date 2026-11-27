# TP2 — Gestion des rôles : choix et réponses

## Matrice des permissions (implémentée)
| Action | ADMIN | ENSEIGNANT | ETUDIANT |
|---|---|---|---|
| Lister les étudiants (`GET /api/students`) | Tous | Tous | Lui-même seulement |
| Créer (`POST /api/students`) | Oui | 403 | 403 |
| Modifier (`PATCH /api/students/[id]`) | Tous les champs | **Filière et niveau uniquement** (autre champ → 403) | 403 |
| Supprimer (`DELETE /api/students/[id]`) | Oui | 403 | 403 |
| Consulter un profil (`GET /api/students/[id]`) | Oui | Étudiants | Le sien (autre → 403) |

Règle enseignant (documentée) : il modifie les informations pédagogiques (filière, niveau),
jamais l'identité (nom, email), le mot de passe ni le rôle.
Politique anti-IDOR : profil d'un autre → **403** pour un étudiant.
Le rôle est relu en base à chaque requête (`requireRole`) ; le JWT ne contient que `userId`.

## Comptes de démonstration (`npm run seed`)
admin@test.com / Admin1234 · prof@test.com / Prof12345 · alice@test.com et bob@test.com / Etudiant123

## Tests de sécurité (PowerShell, `curl.exe`)
```powershell
# Se connecter en tant que X (cookie dans un fichier)
curl.exe -s -c admin.txt -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin@test.com\",\"password\":\"Admin1234\"}"
curl.exe -s -c prof.txt  -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"prof@test.com\",\"password\":\"Prof12345\"}"
curl.exe -s -c alice.txt -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"alice@test.com\",\"password\":\"Etudiant123\"}"

curl.exe -i http://localhost:3000/api/students                                   # 401 (non connecté)
curl.exe -i -b alice.txt -X DELETE http://localhost:3000/api/students/4          # 403 (étudiant)
curl.exe -i -b prof.txt -X POST http://localhost:3000/api/students -H "Content-Type: application/json" -d "{\"name\":\"Zed\",\"email\":\"z@test.com\",\"password\":\"motdepasse1\"}"   # 403 (enseignant)
curl.exe -i -b alice.txt http://localhost:3000/api/students/4                    # 403 (Alice -> profil de Bob, IDOR)
curl.exe -i -b prof.txt -X PATCH http://localhost:3000/api/students/3 -H "Content-Type: application/json" -d "{\"niveau\":\"M1\"}"   # 200
curl.exe -i -b prof.txt -X PATCH http://localhost:3000/api/students/3 -H "Content-Type: application/json" -d "{\"name\":\"Hack\"}"  # 403
curl.exe -i -b admin.txt http://localhost:3000/api/students                      # 200, jamais de "password"
```
(Les ids 3 et 4 sont Alice et Bob après le seed ; vérifie dans Prisma Studio.)

## Questions de réflexion
1. **Authentification vs autorisation** : l'authentification prouve qui est l'utilisateur (login, JWT) ; l'autorisation décide ce qu'il a le droit de faire (rôle, permissions).
2. **401 vs 403** : 401 = non authentifié (pas de session valide) ; 403 = authentifié mais droits insuffisants.
3. **Masquer un bouton** ne protège rien : l'API reste appelable avec curl ou DevTools. Seul le contrôle serveur est fiable.
4. **IDOR** (Insecure Direct Object Reference) : accéder à la ressource d'un autre en changeant un identifiant (`/api/students/4`) faute de vérifier que l'utilisateur en est propriétaire ou y a droit.
5. **Ne pas accepter le rôle du client** : le client contrôle tout ce qu'il envoie ; il pourrait s'attribuer `ADMIN`. Le rôle vient de la base, relu côté serveur (et `.strict()` Zod refuse un champ `role`).
