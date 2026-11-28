import { Document, Page, View, Text } from "@react-pdf/renderer";
import { styles, COLORS, Entete, Champ, PiedDePage } from "./doc-kit";
import { formatDate } from "@/lib/utils";
import { TYPE_PATIENT_LABELS } from "@/lib/constants";

const ANTECEDENT_LABELS: Record<string, string> = {
  MEDICAL: "Médical",
  CHIRURGICAL: "Chirurgical",
  FAMILIAL: "Familial",
  CHRONIQUE: "Chronique",
};

const SEVERITE_LABELS: Record<string, string> = {
  LEGERE: "légère",
  MODEREE: "modérée",
  SEVERE: "sévère",
};

export type DossierPdfData = {
  nom: string;
  prenom: string;
  matricule: string;
  dateNaissance: Date | null;
  sexe: string | null;
  type: string;
  faculte: string | null;
  telephone: string | null;
  email: string | null;
  adresse: string | null;
  dossier: {
    numeroDossier: string;
    groupeSanguin: string | null;
    traitementEnCours: string | null;
    observations: string | null;
  } | null;
  antecedents: { libelle: string; annee: string | null; type: string }[];
  allergies: { substance: string; severite: string | null; reaction: string | null }[];
  vaccinations: { vaccin: string; dateAdmin: Date | null }[];
  consultations: { date: Date; motif: string | null; diagnostic: string | null }[];
};

function Liste({ items, vide }: { items: string[]; vide: string }) {
  if (items.length === 0) return <Text style={styles.muted}>{vide}</Text>;
  return (
    <View>
      {items.map((t, i) => (
        <Text key={i} style={styles.bullet}>
          • {t}
        </Text>
      ))}
    </View>
  );
}

export function DossierPdf({ p }: { p: DossierPdfData }) {
  const d = p.dossier;
  return (
    <Document title={`Dossier médical — ${p.prenom} ${p.nom}`} author="UCAD Medical">
      <Page size="A4" style={styles.page}>
        <Entete
          type="DOSSIER MÉDICAL"
          meta={d?.numeroDossier ? `N° ${d.numeroDossier}` : undefined}
        />

        <Text style={styles.sectionTitle}>Identité</Text>
        <View style={styles.grid}>
          <Champ label="Nom & prénom" value={`${p.prenom} ${p.nom}`} />
          <Champ label="Matricule" value={p.matricule} />
          <Champ
            label="Date de naissance"
            value={p.dateNaissance ? formatDate(p.dateNaissance) : null}
          />
          <Champ
            label="Sexe"
            value={p.sexe === "M" ? "Masculin" : p.sexe === "F" ? "Féminin" : null}
          />
          <Champ label="Type" value={TYPE_PATIENT_LABELS[p.type] ?? p.type} />
          <Champ label="Faculté / service" value={p.faculte} />
          <Champ label="Téléphone" value={p.telephone} />
          <Champ label="Email" value={p.email} />
        </View>

        <Text style={styles.sectionTitle}>Informations médicales</Text>
        <View style={styles.grid}>
          <Champ label="Groupe sanguin" value={d?.groupeSanguin} />
          <Champ label="Traitement en cours" value={d?.traitementEnCours} />
        </View>

        <Text style={styles.sectionTitle}>Antécédents</Text>
        <Liste
          vide="Aucun antécédent enregistré."
          items={p.antecedents.map(
            (a) =>
              `${a.libelle} — ${ANTECEDENT_LABELS[a.type] ?? a.type}${
                a.annee ? ` · ${a.annee}` : ""
              }`
          )}
        />

        <Text style={styles.sectionTitle}>Allergies</Text>
        <Liste
          vide="Aucune allergie connue."
          items={p.allergies.map(
            (a) =>
              `${a.substance}${
                a.severite
                  ? ` (${SEVERITE_LABELS[a.severite] ?? a.severite.toLowerCase()})`
                  : ""
              }${a.reaction ? ` — ${a.reaction}` : ""}`
          )}
        />

        <Text style={styles.sectionTitle}>Vaccinations</Text>
        <Liste
          vide="Aucune vaccination enregistrée."
          items={p.vaccinations.map(
            (v) =>
              `${v.vaccin}${
                v.dateAdmin ? ` — administré le ${formatDate(v.dateAdmin)}` : ""
              }`
          )}
        />

        {p.consultations.length > 0 ? (
          <View>
            <Text style={styles.sectionTitle}>Dernières consultations</Text>
            <View
              style={[
                styles.row,
                { borderBottomWidth: 1, borderBottomColor: COLORS.line },
              ]}
            >
              <Text style={[styles.th, { width: "22%" }]}>Date</Text>
              <Text style={[styles.th, { width: "33%" }]}>Motif</Text>
              <Text style={[styles.th, { width: "45%" }]}>Diagnostic</Text>
            </View>
            {p.consultations.map((c, i) => (
              <View key={i} style={styles.row} wrap={false}>
                <Text style={[styles.td, { width: "22%" }]}>
                  {formatDate(c.date)}
                </Text>
                <Text style={[styles.td, { width: "33%" }]}>
                  {c.motif ?? "—"}
                </Text>
                <Text style={[styles.td, { width: "45%" }]}>
                  {c.diagnostic ?? "—"}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {d?.observations ? (
          <View>
            <Text style={styles.sectionTitle}>Observations</Text>
            <Text style={styles.note}>{d.observations}</Text>
          </View>
        ) : null}

        <PiedDePage />
      </Page>
    </Document>
  );
}
