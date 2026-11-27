import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nom : 2 caractères minimum"),
  email: z.string().trim().toLowerCase().email("Email invalide"),
  password: z.string().min(8, "Mot de passe : 8 caractères minimum"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email invalide"),
  password: z.string().min(1, "Mot de passe requis"),
});

// ---- TP2 : étudiants ----
const optionalText = z.string().trim().max(100);

export const createStudentSchema = z
  .object({
    name: z.string().trim().min(2, "Nom : 2 caractères minimum"),
    email: z.string().trim().toLowerCase().email("Email invalide"),
    password: z.string().min(8, "Mot de passe : 8 caractères minimum"),
    filiere: optionalText.optional(),
    niveau: optionalText.optional(),
  })
  .strict(); // refuse tout champ inconnu (ex. role)

const notEmpty = (o: object) => Object.keys(o).length > 0;

// ADMIN : tous les champs modifiables
export const adminUpdateSchema = z
  .object({
    name: z.string().trim().min(2, "Nom : 2 caractères minimum").optional(),
    email: z.string().trim().toLowerCase().email("Email invalide").optional(),
    filiere: optionalText.optional(),
    niveau: optionalText.optional(),
  })
  .strict()
  .refine(notEmpty, "Aucun champ à modifier");

// ENSEIGNANT : uniquement les informations pédagogiques
export const TEACHER_FIELDS = ["filiere", "niveau"];
export const teacherUpdateSchema = z
  .object({
    filiere: optionalText.optional(),
    niveau: optionalText.optional(),
  })
  .strict()
  .refine(notEmpty, "Aucun champ à modifier");
