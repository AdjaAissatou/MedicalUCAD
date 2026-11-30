"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { peutPrescrire, gerePharmacie } from "@/lib/authz";
import { journaliser } from "@/lib/audit";
import { notifierPatient } from "@/lib/notifications";

export type LigneOrdonnanceInput = {
  medicamentId?: string | null;
  designation: string;
  posologie?: string;
  duree?: string;
  quantite: number;
};

export type OrdonnanceInput = {
  patientId: string;
  consultationId?: string | null;
  notes?: string;
  lignes: LigneOrdonnanceInput[];
};

export type OrdonnanceState = { error?: string; ok?: boolean; id?: string };

/** Crée une ordonnance (acte de prescription, réservé au médecin). */
export async function creerOrdonnance(
  input: OrdonnanceInput
): Promise<OrdonnanceState> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!peutPrescrire(user)) {
    return { error: "Seul un médecin peut établir une ordonnance." };
  }

  if (!input?.patientId) return { error: "Patient manquant." };

  // Nettoie et valide les lignes.
  const lignesPropres = (input.lignes ?? [])
    .map((l) => ({
      medicamentId: l.medicamentId || null,
      designation: (l.designation ?? "").trim(),
      posologie: (l.posologie ?? "").trim() || null,
      duree: (l.duree ?? "").trim() || null,
      quantite: Math.max(1, Math.round(Number(l.quantite) || 1)),
    }))
    .filter((l) => l.designation || l.medicamentId);
  if (lignesPropres.length === 0) {
    return { error: "Ajoutez au moins un médicament." };
  }

  // Résout la désignation depuis le catalogue si un médicament est choisi.
  const ids = lignesPropres
    .map((l) => l.medicamentId)
    .filter((x): x is string => !!x);
  const meds = ids.length
    ? await prisma.medicament.findMany({
        where: { id: { in: ids } },
        select: { id: true, nom: true, dosage: true },
      })
    : [];
  const parId = new Map(meds.map((m) => [m.id, m]));

  const lignes = lignesPropres.map((l) => {
    if (l.medicamentId && parId.has(l.medicamentId)) {
      const m = parId.get(l.medicamentId)!;
      return {
        ...l,
        designation: l.designation || [m.nom, m.dosage].filter(Boolean).join(" "),
      };
    }
    // Médicament hors catalogue : on ne garde pas d'id invalide.
    return { ...l, medicamentId: null };
  });

  if (lignes.some((l) => !l.designation)) {
    return { error: "Chaque ligne doit avoir un libellé de médicament." };
  }

  let id: string;
  try {
    const ordo = await prisma.ordonnance.create({
      data: {
        patientId: input.patientId,
        medecinId: user.id,
        // Dispensation au centre du prescripteur (stock de sa pharmacie).
        centre: user.centre ?? null,
        consultationId: input.consultationId || null,
        notes: (input.notes ?? "").trim() || null,
        statut: "EN_ATTENTE",
        lignes: { create: lignes },
      },
    });
    id = ordo.id;
  } catch {
    return { error: "Une erreur est survenue lors de l'enregistrement." };
  }

  await journaliser({
    user,
    action: "ordonnance.create",
    cible: `patient#${input.patientId}`,
    patientId: input.patientId,
    details: `${lignes.length} ligne(s)`,
  });
  await notifierPatient(input.patientId, {
    titre: "Nouvelle ordonnance",
    message: "Une ordonnance a été établie. Présentez-vous à la pharmacie.",
    lien: "/espace-etudiant/consultations",
  });

  revalidatePath("/ordonnances");
  revalidatePath(`/patients/${input.patientId}`);
  return { ok: true, id };
}

/**
 * Dispensation par la pharmacie : délivre les lignes possibles, décrémente le
 * stock des médicaments du catalogue, et met à jour le statut (DELIVREE /
 * PARTIELLE). Les lignes hors catalogue sont délivrées manuellement.
 */
export async function delivrerOrdonnance(id: string) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!gerePharmacie(user)) {
    throw new Error("Action réservée à la pharmacie.");
  }

  const ordo = await prisma.ordonnance.findUnique({
    where: { id },
    include: { lignes: { include: { medicament: true } } },
  });
  if (!ordo) throw new Error("Ordonnance introuvable.");
  // Chaque pharmacie ne délivre que les ordonnances de son centre.
  if (ordo.centre && user.centre && ordo.centre !== user.centre) {
    throw new Error("Cette ordonnance relève de la pharmacie d'un autre centre.");
  }
  if (ordo.statut === "ANNULEE" || ordo.statut === "DELIVREE") return;

  const operations = [];
  for (const ligne of ordo.lignes) {
    if (ligne.delivre) continue;
    if (ligne.medicamentId && ligne.medicament) {
      // Médicament du catalogue : on ne délivre que si le stock suffit.
      if (ligne.medicament.stock >= ligne.quantite) {
        operations.push(
          prisma.medicament.update({
            where: { id: ligne.medicamentId },
            data: { stock: { decrement: ligne.quantite } },
          })
        );
        operations.push(
          prisma.ligneOrdonnance.update({
            where: { id: ligne.id },
            data: { delivre: true },
          })
        );
      }
      // sinon : stock insuffisant → ligne laissée à délivrer (partielle).
    } else {
      // Hors catalogue : dispensation manuelle.
      operations.push(
        prisma.ligneOrdonnance.update({
          where: { id: ligne.id },
          data: { delivre: true },
        })
      );
    }
  }

  if (operations.length > 0) {
    await prisma.$transaction(operations);
  }

  // Recalcule l'état après dispensation.
  const apres = await prisma.ligneOrdonnance.findMany({
    where: { ordonnanceId: id },
    select: { delivre: true },
  });
  const toutes = apres.every((l) => l.delivre);
  const aucune = apres.every((l) => !l.delivre);
  const statut = toutes ? "DELIVREE" : aucune ? "EN_ATTENTE" : "PARTIELLE";

  await prisma.ordonnance.update({
    where: { id },
    data: {
      statut,
      delivreLe: toutes ? new Date() : ordo.delivreLe,
      delivreParId: user.id,
    },
  });

  await journaliser({
    user,
    action: "ordonnance.delivrer",
    cible: `ordonnance#${id}`,
    patientId: ordo.patientId,
    details: statut,
  });
  if (toutes || statut === "PARTIELLE") {
    await notifierPatient(ordo.patientId, {
      titre:
        statut === "DELIVREE"
          ? "Ordonnance délivrée"
          : "Ordonnance partiellement délivrée",
      message:
        statut === "DELIVREE"
          ? "Vos médicaments ont été délivrés."
          : "Une partie de vos médicaments a été délivrée (stock).",
      lien: "/espace-etudiant/consultations",
    });
  }

  revalidatePath("/ordonnances");
  revalidatePath(`/ordonnances/${id}`);
  revalidatePath("/pharmacie");
  revalidatePath(`/patients/${ordo.patientId}`);
}

/** Annule une ordonnance non délivrée (médecin prescripteur). */
export async function annulerOrdonnance(id: string) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!peutPrescrire(user)) {
    throw new Error("Action réservée au médecin.");
  }
  const ordo = await prisma.ordonnance.findUnique({ where: { id } });
  if (!ordo) throw new Error("Ordonnance introuvable.");
  if (ordo.statut === "DELIVREE") {
    throw new Error("Une ordonnance déjà délivrée ne peut être annulée.");
  }
  await prisma.ordonnance.update({
    where: { id },
    data: { statut: "ANNULEE" },
  });
  await journaliser({
    user,
    action: "ordonnance.annuler",
    cible: `ordonnance#${id}`,
    patientId: ordo.patientId,
  });
  revalidatePath("/ordonnances");
  revalidatePath(`/ordonnances/${id}`);
  revalidatePath(`/patients/${ordo.patientId}`);
}
