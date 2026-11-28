import { Document, Page, View, Text } from "@react-pdf/renderer";
import { styles, COLORS, Entete, Champ, PiedDePage } from "./doc-kit";
import { formatDate, age } from "@/lib/utils";

export type OrdoPdfData = {
  id: string;
  date: Date;
  statut: string;
  notes: string | null;
  delivreLe: Date | null;
  patient: {
    nom: string;
    prenom: string;
    matricule: string;
    dateNaissance: Date | null;
  };
  medecin: { nom: string; prenom: string; specialite: string | null };
  lignes: {
    designation: string;
    posologie: string | null;
    duree: string | null;
    quantite: number;
  }[];
};

export function OrdonnancePdf({ ordo }: { ordo: OrdoPdfData }) {
  return (
    <Document
      title={`Ordonnance — ${ordo.patient.prenom} ${ordo.patient.nom}`}
      author="UCAD Medical"
    >
      <Page size="A4" style={styles.page}>
        <Entete type="ORDONNANCE" meta={`Établie le ${formatDate(ordo.date)}`} />

        <View style={styles.grid}>
          <Champ
            label="Prescripteur"
            value={`Dr ${ordo.medecin.prenom} ${ordo.medecin.nom}${
              ordo.medecin.specialite ? ` · ${ordo.medecin.specialite}` : ""
            }`}
          />
          <Champ
            label="Patient"
            value={`${ordo.patient.prenom} ${ordo.patient.nom}`}
          />
          <Champ label="Matricule" value={ordo.patient.matricule} />
          <Champ
            label="Âge"
            value={ordo.patient.dateNaissance ? age(ordo.patient.dateNaissance) : null}
          />
        </View>

        <Text style={styles.sectionTitle}>Médicaments prescrits</Text>
        <View
          style={[
            styles.row,
            { borderBottomWidth: 1, borderBottomColor: COLORS.line },
          ]}
        >
          <Text style={[styles.th, { width: "44%" }]}>Médicament</Text>
          <Text style={[styles.th, { width: "30%" }]}>Posologie</Text>
          <Text style={[styles.th, { width: "16%" }]}>Durée</Text>
          <Text style={[styles.th, { width: "10%", textAlign: "right" }]}>Qté</Text>
        </View>
        {ordo.lignes.map((l, i) => (
          <View key={i} style={styles.row} wrap={false}>
            <Text style={[styles.td, { width: "44%" }]}>{l.designation}</Text>
            <Text style={[styles.td, { width: "30%" }]}>{l.posologie ?? "—"}</Text>
            <Text style={[styles.td, { width: "16%" }]}>{l.duree ?? "—"}</Text>
            <Text style={[styles.td, { width: "10%", textAlign: "right" }]}>
              {l.quantite}
            </Text>
          </View>
        ))}

        {ordo.notes ? (
          <View>
            <Text style={styles.sectionTitle}>Indications</Text>
            <Text style={styles.note}>{ordo.notes}</Text>
          </View>
        ) : null}

        <View style={{ marginTop: 30, alignItems: "flex-end" }}>
          <Text style={{ fontSize: 8, color: COLORS.muted }}>
            Signature et cachet du médecin
          </Text>
          <View
            style={{
              marginTop: 32,
              width: 170,
              borderTopWidth: 0.5,
              borderTopColor: COLORS.line,
            }}
          />
        </View>

        <PiedDePage />
      </Page>
    </Document>
  );
}
