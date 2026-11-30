import type { BadgeProps } from "@/components/ui/badge";

export const ROLES = [
  "ADMIN",
  "DIRECTION",
  "MEDECIN",
  "INFIRMIER",
  "LABORANTIN",
  "PHARMACIEN",
  "SECRETAIRE",
] as const;

export const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrateur",
  DIRECTION: "Direction",
  MEDECIN: "Médecin",
  INFIRMIER: "Infirmier",
  LABORANTIN: "Laborantin",
  PHARMACIEN: "Pharmacien",
  SECRETAIRE: "Secrétaire",
  ETUDIANT: "Étudiant",
};

// Rôle réservé aux comptes self-service liés à un dossier patient.
// Non proposé dans le formulaire de création d'utilisateur du personnel.
export const ROLE_ETUDIANT = "ETUDIANT";

// ─────────────────────────────────────────────────────────────
// Centres de santé de l'UCAD — une seule base partagée, mais chaque
// centre a son équipe et sa pharmacie (stock propre).
// ─────────────────────────────────────────────────────────────
export const CENTRES = ["ESP", "CAMPUS_SOCIAL", "CLAUDEL"] as const;
export type Centre = (typeof CENTRES)[number];

export const CENTRE_LABELS: Record<string, string> = {
  ESP: "ESP — École Supérieure Polytechnique",
  CAMPUS_SOCIAL: "Campus social",
  CLAUDEL: "Centre Claudel",
};

/** Libellé court (badges, en-têtes). */
export const CENTRE_LABELS_COURT: Record<string, string> = {
  ESP: "ESP",
  CAMPUS_SOCIAL: "Campus social",
  CLAUDEL: "Claudel",
};

export const TYPES_PATIENT = ["ETUDIANT", "PERSONNEL", "AUTRE"] as const;

export const TYPE_PATIENT_LABELS: Record<string, string> = {
  ETUDIANT: "Étudiant",
  PERSONNEL: "Personnel UCAD (agent, administratif)",
  AUTRE: "Autre (externe)",
};

export const STATUTS_RDV = [
  "PLANIFIE",
  "CONFIRME",
  "EN_COURS",
  "TERMINE",
  "ANNULE",
  "ABSENT",
] as const;

export const STATUT_RDV_LABELS: Record<string, string> = {
  PLANIFIE: "Planifié",
  CONFIRME: "Confirmé",
  EN_COURS: "En cours",
  TERMINE: "Terminé",
  ANNULE: "Annulé",
  ABSENT: "Absent",
};

export const STATUT_RDV_VARIANTS: Record<string, BadgeProps["variant"]> = {
  PLANIFIE: "info",
  CONFIRME: "primary",
  EN_COURS: "warning",
  TERMINE: "success",
  ANNULE: "neutral",
  ABSENT: "destructive",
};

// Machine à états des rendez-vous : transitions autorisées depuis chaque statut.
// « Terminé » est un état final ; « Annulé » / « Absent » peuvent être reprogrammés.
export const TRANSITIONS_RDV: Record<string, readonly string[]> = {
  PLANIFIE: ["CONFIRME", "EN_COURS", "ANNULE", "ABSENT"],
  CONFIRME: ["EN_COURS", "PLANIFIE", "ANNULE", "ABSENT"],
  EN_COURS: ["TERMINE", "ANNULE", "ABSENT"],
  TERMINE: [],
  ANNULE: ["PLANIFIE"],
  ABSENT: ["PLANIFIE"],
};

export const GROUPES_SANGUINS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;

export const FACULTES = [
  "Faculté de Médecine (FMPO)",
  "Faculté des Sciences et Techniques (FST)",
  "Faculté des Lettres et Sciences Humaines (FLSH)",
  "Faculté des Sciences Juridiques et Politiques (FSJP)",
  "Faculté des Sciences Économiques et de Gestion (FASEG)",
  "Faculté des Sciences et Technologies de l'Éducation (FASTEF)",
  "École Supérieure Polytechnique (ESP)",
  "Personnel administratif et technique",
  "Autre",
] as const;

// ─── Examens ───
export const STATUTS_EXAMEN = [
  "DEMANDE",
  "EN_COURS",
  "TERMINE",
  "ANNULE",
] as const;

export const STATUT_EXAMEN_LABELS: Record<string, string> = {
  DEMANDE: "Demandé",
  EN_COURS: "En cours",
  TERMINE: "Terminé",
  ANNULE: "Annulé",
};

export const STATUT_EXAMEN_VARIANTS: Record<string, BadgeProps["variant"]> = {
  DEMANDE: "info",
  EN_COURS: "warning",
  TERMINE: "success",
  ANNULE: "neutral",
};

export const CATEGORIES_EXAMEN = ["BIOLOGIE", "IMAGERIE", "AUTRE"] as const;

export const CATEGORIE_EXAMEN_LABELS: Record<string, string> = {
  BIOLOGIE: "Biologie",
  IMAGERIE: "Imagerie",
  AUTRE: "Autre",
};

export const PRIORITES_EXAMEN = ["NORMALE", "URGENTE"] as const;

export const PRIORITE_EXAMEN_LABELS: Record<string, string> = {
  NORMALE: "Normale",
  URGENTE: "Urgente",
};

// ─── Spécialités (proposées selon le rôle) ───
export const SPECIALITES_MEDECIN = [
  "Médecine générale",
  "Médecine du travail",
  "Odontologie (dentaire)",
  "Cardiologie",
  "Dermatologie",
  "Gynécologie",
  "Pédiatrie",
  "Ophtalmologie",
  "Oto-rhino-laryngologie (ORL)",
  "Psychiatrie",
  "Gastro-entérologie",
  "Pneumologie",
] as const;

export const SPECIALITES_INFIRMIER = [
  "Soins infirmiers généraux",
  "Soins d'urgence",
  "Santé communautaire",
] as const;

/** Spécialités disponibles par rôle (absent = champ spécialité masqué). */
export const SPECIALITES_PAR_ROLE: Record<string, readonly string[]> = {
  MEDECIN: SPECIALITES_MEDECIN,
  INFIRMIER: SPECIALITES_INFIRMIER,
};

// ─── Ordonnances ───
export const STATUTS_ORDONNANCE = [
  "EN_ATTENTE",
  "DELIVREE",
  "PARTIELLE",
  "ANNULEE",
] as const;

export const STATUT_ORDONNANCE_LABELS: Record<string, string> = {
  EN_ATTENTE: "À délivrer",
  DELIVREE: "Délivrée",
  PARTIELLE: "Partiellement délivrée",
  ANNULEE: "Annulée",
};

export const STATUT_ORDONNANCE_VARIANTS: Record<string, BadgeProps["variant"]> = {
  EN_ATTENTE: "warning",
  DELIVREE: "success",
  PARTIELLE: "info",
  ANNULEE: "neutral",
};

// Libellés lisibles des actions du journal d'audit.
export const ACTION_LABELS: Record<string, string> = {
  "patient.create": "Dossier créé",
  "patient.update": "Dossier modifié",
  "patient.delete": "Dossier supprimé",
  "patient.import": "Dossiers importés",
  "dossier.view": "Dossier consulté",
  "dossier.export": "Dossier exporté (PDF)",
  "antecedent.add": "Antécédent ajouté",
  "antecedent.delete": "Antécédent retiré",
  "allergie.add": "Allergie ajoutée",
  "allergie.delete": "Allergie retirée",
  "vaccination.add": "Vaccination ajoutée",
  "vaccination.delete": "Vaccination retirée",
  "consultation.create": "Consultation enregistrée",
  "consultation.update": "Consultation modifiée",
  "ordonnance.create": "Ordonnance établie",
  "ordonnance.delivrer": "Ordonnance délivrée",
  "ordonnance.annuler": "Ordonnance annulée",
  "examen.demande": "Examen demandé",
  "examen.statut": "Statut d'examen modifié",
  "examen.resultat": "Résultat d'examen saisi",
  "examen.delete": "Demande d'examen supprimée",
  "utilisateur.create": "Utilisateur créé",
  "utilisateur.update": "Utilisateur modifié",
  "utilisateur.activation": "Activation modifiée",
  "utilisateur.delete": "Utilisateur supprimé",
};

// Machine à états des examens : « Terminé » est final ; un examen annulé peut
// être relancé (→ Demandé).
export const TRANSITIONS_EXAMEN: Record<string, readonly string[]> = {
  DEMANDE: ["EN_COURS", "TERMINE", "ANNULE"],
  EN_COURS: ["TERMINE", "ANNULE"],
  TERMINE: [],
  ANNULE: ["DEMANDE"],
};

// Machine à états des orientations : « Réalisée » est final ; une orientation
// annulée peut être réactivée (→ En attente).
export const TRANSITIONS_ORIENTATION: Record<string, readonly string[]> = {
  EN_ATTENTE: ["REALISEE", "ANNULEE"],
  REALISEE: [],
  ANNULEE: ["EN_ATTENTE"],
};
