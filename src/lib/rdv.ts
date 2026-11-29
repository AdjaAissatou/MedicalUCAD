import { prisma } from "./prisma";

/** Durée par défaut d'un rendez-vous, en minutes. */
export const DUREE_RDV_DEFAUT = 30;

/** Horaires d'ouverture du service (minutes depuis minuit). */
const HORAIRE_DEBUT = 8 * 60; // 08h00
const HORAIRE_FIN = 17 * 60; // 17h00

/** Marge de récupération des rendez-vous voisins (pour tester les chevauchements). */
const FENETRE_MS = 2 * 60 * 60 * 1000;

/** Statuts qui n'occupent plus le créneau (donc libèrent la place). */
const STATUTS_LIBERES = ["ANNULE", "ABSENT"];

export type RaisonIndispo =
  | "dimanche"
  | "hors_horaires"
  | "medecin_occupe"
  | "patient_occupe";

/** Message lisible pour une raison d'indisponibilité. */
export function messageIndispo(raison: RaisonIndispo, self = false): string {
  switch (raison) {
    case "dimanche":
      return "Le service médical est fermé le dimanche.";
    case "hors_horaires":
      return "Les consultations ont lieu entre 08h00 et 17h00.";
    case "medecin_occupe":
      return "Ce créneau n'est plus disponible pour ce médecin. Choisissez une autre heure.";
    case "patient_occupe":
      return self
        ? "Vous avez déjà un rendez-vous sur ce créneau."
        : "Ce patient a déjà un rendez-vous sur ce créneau.";
  }
}

/**
 * Vérifie qu'un créneau est réservable :
 *  - dans les horaires d'ouverture (lun–sam, 08h–17h) ;
 *  - sans chevauchement avec un rendez-vous existant du médecin ;
 *  - sans chevauchement avec un autre rendez-vous du patient.
 * Renvoie la raison du refus, ou `null` si le créneau est libre.
 */
export async function verifierDisponibilite(opts: {
  medecinId: string;
  patientId?: string;
  dateHeure: Date;
  duree?: number;
  /** Rendez-vous à ignorer (utile lors d'une modification). */
  ignorerRdvId?: string;
}): Promise<RaisonIndispo | null> {
  const duree = opts.duree ?? DUREE_RDV_DEFAUT;

  // Horaires d'ouverture.
  const jour = opts.dateHeure.getDay(); // 0 = dimanche
  const minutes = opts.dateHeure.getHours() * 60 + opts.dateHeure.getMinutes();
  if (jour === 0) return "dimanche";
  if (minutes < HORAIRE_DEBUT || minutes > HORAIRE_FIN) return "hors_horaires";

  const debut = opts.dateHeure.getTime();
  const fin = debut + duree * 60_000;
  const chevauche = (autreDebut: number, autreDuree: number) => {
    const autreFin = autreDebut + (autreDuree || DUREE_RDV_DEFAUT) * 60_000;
    return autreDebut < fin && debut < autreFin;
  };
  const plage = {
    gte: new Date(debut - FENETRE_MS),
    lte: new Date(fin + FENETRE_MS),
  };
  const exclure = opts.ignorerRdvId ? { id: { not: opts.ignorerRdvId } } : {};

  // Chevauchement côté médecin.
  const rdvMedecin = await prisma.rendezVous.findMany({
    where: {
      medecinId: opts.medecinId,
      statut: { notIn: STATUTS_LIBERES },
      dateHeure: plage,
      ...exclure,
    },
    select: { dateHeure: true, duree: true },
  });
  if (rdvMedecin.some((r) => chevauche(r.dateHeure.getTime(), r.duree))) {
    return "medecin_occupe";
  }

  // Chevauchement côté patient.
  if (opts.patientId) {
    const rdvPatient = await prisma.rendezVous.findMany({
      where: {
        patientId: opts.patientId,
        statut: { notIn: STATUTS_LIBERES },
        dateHeure: plage,
        ...exclure,
      },
      select: { dateHeure: true, duree: true },
    });
    if (rdvPatient.some((r) => chevauche(r.dateHeure.getTime(), r.duree))) {
      return "patient_occupe";
    }
  }

  return null;
}

/** Pas entre deux créneaux proposés (minutes). */
export const PAS_CRENEAU = 30;

function minutesEnHHMM(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/**
 * Liste les créneaux réservables (HH:MM) d'un médecin pour une date donnée :
 * dans les horaires d'ouverture, hors dimanche, hors créneaux déjà occupés et
 * hors créneaux déjà passés (si la date est aujourd'hui).
 */
export async function creneauxDisponibles(
  medecinId: string,
  dateISO: string,
  duree = DUREE_RDV_DEFAUT
): Promise<string[]> {
  const base = new Date(`${dateISO}T00:00:00`);
  if (!medecinId || Number.isNaN(base.getTime())) return [];
  if (base.getDay() === 0) return []; // service fermé le dimanche

  // Créneaux théoriques : 08h00 → (17h00 − durée), par pas de PAS_CRENEAU.
  const theoriques: string[] = [];
  for (let m = HORAIRE_DEBUT; m + duree <= HORAIRE_FIN; m += PAS_CRENEAU) {
    theoriques.push(minutesEnHHMM(m));
  }

  const debutJour = new Date(base);
  const finJour = new Date(base);
  finJour.setHours(23, 59, 59, 999);

  const occupes = await prisma.rendezVous.findMany({
    where: {
      medecinId,
      statut: { notIn: STATUTS_LIBERES },
      dateHeure: { gte: debutJour, lte: finJour },
    },
    select: { dateHeure: true, duree: true },
  });

  const maintenant = Date.now();
  return theoriques.filter((hhmm) => {
    const [h, mi] = hhmm.split(":").map(Number);
    const debut = new Date(base);
    debut.setHours(h, mi, 0, 0);
    if (debut.getTime() <= maintenant) return false; // créneau passé
    const fin = debut.getTime() + duree * 60_000;
    return !occupes.some((r) => {
      const rd = r.dateHeure.getTime();
      const rf = rd + (r.duree || DUREE_RDV_DEFAUT) * 60_000;
      return rd < fin && debut.getTime() < rf;
    });
  });
}
