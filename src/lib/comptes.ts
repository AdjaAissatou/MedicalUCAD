import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

/** Mot de passe provisoire attribué aux comptes étudiants créés automatiquement. */
export const MOT_DE_PASSE_PROVISOIRE = "passer123";

/**
 * Crée automatiquement le compte portail d'un étudiant (rôle ETUDIANT) avec un
 * mot de passe provisoire, à partir de son email institutionnel.
 *
 * Sans effet si le patient n'est pas un étudiant, n'a pas d'email, ou si un
 * compte existe déjà (pour ce patient ou pour cet email). Best-effort :
 * n'interrompt jamais l'enregistrement du dossier.
 *
 * @returns true si un compte a été créé.
 */
export async function provisionnerCompteEtudiant(patient: {
  id: string;
  nom: string;
  prenom: string;
  email: string | null;
  type: string;
}): Promise<boolean> {
  try {
    if (patient.type !== "ETUDIANT") return false;
    const email = (patient.email ?? "").trim().toLowerCase();
    if (!email) return false;

    const [dejaCompte, emailPris] = await Promise.all([
      prisma.user.findUnique({
        where: { patientId: patient.id },
        select: { id: true },
      }),
      prisma.user.findUnique({ where: { email }, select: { id: true } }),
    ]);
    if (dejaCompte || emailPris) return false;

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
    return true;
  } catch {
    // Jamais bloquant pour l'enregistrement du dossier.
    return false;
  }
}
