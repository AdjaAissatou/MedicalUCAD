import { prisma } from "./prisma";

/**
 * Vérifie qu'un identifiant correspond à un praticien actif.
 * Par défaut médecin ou infirmier ; `medecinSeulement` restreint aux médecins
 * (ex. le médecin d'un rendez-vous). Garde-fou d'intégrité côté serveur :
 * évite d'affecter un acte à un compte qui n'est pas un soignant.
 */
export async function estPraticienValide(
  id: string,
  opts?: { medecinSeulement?: boolean }
): Promise<boolean> {
  if (!id) return false;
  const roles = opts?.medecinSeulement
    ? ["MEDECIN"]
    : ["MEDECIN", "INFIRMIER"];
  const u = await prisma.user.findFirst({
    where: { id, actif: true, role: { in: roles } },
    select: { id: true },
  });
  return !!u;
}
