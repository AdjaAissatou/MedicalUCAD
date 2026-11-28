import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

/** Mot de passe provisoire attribué aux comptes étudiants créés automatiquement. */
export const MOT_DE_PASSE_PROVISOIRE = "passer123";

/** Résultat du provisionnement automatique d'un compte étudiant. */
export type ResultatProvision =
  | "cree" // compte portail créé
  | "non_etudiant" // patient non étudiant : aucun compte attendu
  | "sans_email" // pas d'email : impossible de créer un accès
  | "compte_existant" // le patient a déjà un accès
  | "email_pris"; // email déjà utilisé par un autre compte (conflit à signaler)

/**
 * Crée automatiquement le compte portail d'un étudiant (rôle ETUDIANT) avec un
 * mot de passe provisoire, à partir de son email institutionnel.
 *
 * Renvoie l'issue précise pour que l'appelant puisse signaler un conflit
 * d'email (« email_pris ») plutôt que de l'ignorer silencieusement.
 * Best-effort : n'interrompt jamais l'enregistrement du dossier.
 */
export async function provisionnerCompteEtudiant(patient: {
  id: string;
  nom: string;
  prenom: string;
  email: string | null;
  type: string;
}): Promise<ResultatProvision> {
  try {
    if (patient.type !== "ETUDIANT") return "non_etudiant";
    const email = (patient.email ?? "").trim().toLowerCase();
    if (!email) return "sans_email";

    const dejaCompte = await prisma.user.findUnique({
      where: { patientId: patient.id },
      select: { id: true },
    });
    if (dejaCompte) return "compte_existant";

    const emailPris = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (emailPris) return "email_pris";

    await prisma.user.create({
      data: {
        email,
        motDePasse: await bcrypt.hash(MOT_DE_PASSE_PROVISOIRE, 10),
        nom: patient.nom,
        prenom: patient.prenom,
        role: "ETUDIANT",
        patientId: patient.id,
        motDePasseProvisoire: true,
      },
    });
    return "cree";
  } catch {
    // Conflit probable (course sur l'email unique) : accès non créé.
    return "email_pris";
  }
}
