import "server-only";
import { prisma } from "./prisma";
import { envoyerPushAuCompte } from "./push";

/**
 * Crée une notification pour le compte étudiant lié à un patient (s'il existe),
 * puis envoie un push mobile sur ses appareils (si le push est configuré).
 * Best-effort : n'interrompt jamais l'action métier.
 */
export async function notifierPatient(
  patientId: string,
  data: { titre: string; message?: string; lien?: string }
) {
  try {
    const compte = await prisma.user.findUnique({
      where: { patientId },
      select: { id: true },
    });
    if (!compte) return;
    await prisma.notification.create({
      data: {
        userId: compte.id,
        titre: data.titre,
        message: data.message ?? null,
        lien: data.lien ?? null,
      },
    });
    // Push mobile (no-op si Firebase non configuré).
    await envoyerPushAuCompte(compte.id, data);
  } catch {
    // Notification best-effort.
  }
}
