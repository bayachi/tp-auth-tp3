// Comptes de démonstration (mot de passe en clair ici uniquement pour le TP).
// Les étudiants ont des dates de création différentes pour tester les KPI (TP3).
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();
const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

const users = [
  { name: "Admin", email: "admin@test.com", password: "Admin1234", role: "ADMIN" },
  { name: "Prof Martin", email: "prof@test.com", password: "Prof12345", role: "ENSEIGNANT" },
  { name: "Alice", email: "alice@test.com", password: "Etudiant123", role: "ETUDIANT", filiere: "Informatique", niveau: "L3", createdAt: daysAgo(3) },
  { name: "Bob", email: "bob@test.com", password: "Etudiant123", role: "ETUDIANT", filiere: "Informatique", niveau: "L2", createdAt: daysAgo(8) },
  { name: "Chaima", email: "chaima@test.com", password: "Etudiant123", role: "ETUDIANT", filiere: "Informatique", niveau: "L3", createdAt: daysAgo(15) },
  { name: "Dali", email: "dali@test.com", password: "Etudiant123", role: "ETUDIANT", filiere: "Mathématiques", niveau: "L1", createdAt: daysAgo(22) },
  { name: "Eya", email: "eya@test.com", password: "Etudiant123", role: "ETUDIANT", filiere: "Mathématiques", niveau: "L2", createdAt: daysAgo(29) },
  { name: "Firas", email: "firas@test.com", password: "Etudiant123", role: "ETUDIANT", filiere: "Physique", niveau: "M1", createdAt: daysAgo(45) },
  { name: "Ghada", email: "ghada@test.com", password: "Etudiant123", role: "ETUDIANT", filiere: "Physique", niveau: "L3", createdAt: daysAgo(70) },
  { name: "Hedi", email: "hedi@test.com", password: "Etudiant123", role: "ETUDIANT", createdAt: daysAgo(120) }, // sans filière ni niveau
];

async function main() {
  for (const { password, ...u } of users) {
    const hash = await bcrypt.hash(password, 10);
    await prisma.user.upsert({
      where: { email: u.email },
      update: { ...u, password: hash },
      create: { ...u, password: hash },
    });
  }
  console.log("Seed OK :", users.map((u) => `${u.email} (${u.role})`).join(", "));
}

main().finally(() => prisma.$disconnect());
