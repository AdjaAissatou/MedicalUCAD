import { View, Text, StyleSheet } from "@react-pdf/renderer";

export const COLORS = {
  forest: "#123B35",
  emerald: "#087F72",
  gold: "#B8860B",
  ink: "#1F2D28",
  muted: "#6B7A73",
  line: "#DCE4E0",
  soft: "#F1F6F3",
};

export const styles = StyleSheet.create({
  page: {
    paddingTop: 42,
    paddingBottom: 56,
    paddingHorizontal: 46,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: COLORS.ink,
    lineHeight: 1.4,
  },
  brandRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.emerald,
    paddingBottom: 10,
    marginBottom: 14,
  },
  brand: { fontSize: 15, fontFamily: "Helvetica-Bold", color: COLORS.forest },
  brandGold: { color: COLORS.gold },
  brandSub: { fontSize: 8, color: COLORS.muted, marginTop: 2 },
  docType: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: COLORS.emerald,
    textAlign: "right",
  },
  docMeta: { fontSize: 8, color: COLORS.muted, textAlign: "right", marginTop: 2 },
  sectionTitle: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: COLORS.emerald,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 14,
    marginBottom: 6,
  },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  field: { width: "50%", marginBottom: 7, paddingRight: 10 },
  fieldLabel: {
    fontSize: 7.5,
    color: COLORS.muted,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  fieldValue: { fontSize: 10, marginTop: 1 },
  row: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.line,
    paddingVertical: 5,
  },
  th: {
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    color: COLORS.muted,
    textTransform: "uppercase",
  },
  td: { fontSize: 9.5 },
  bullet: { fontSize: 9.5, marginBottom: 3 },
  muted: { fontSize: 9.5, color: COLORS.muted },
  note: {
    backgroundColor: COLORS.soft,
    padding: 8,
    borderRadius: 4,
    marginTop: 4,
    fontSize: 9.5,
  },
  footer: {
    position: "absolute",
    bottom: 26,
    left: 46,
    right: 46,
    borderTopWidth: 0.5,
    borderTopColor: COLORS.line,
    paddingTop: 6,
    fontSize: 7.5,
    color: COLORS.muted,
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

export function Entete({ type, meta }: { type: string; meta?: string }) {
  return (
    <View style={styles.brandRow}>
      <View>
        <Text style={styles.brand}>
          UCAD <Text style={styles.brandGold}>Medical</Text>
        </Text>
        <Text style={styles.brandSub}>
          Service médical · Université Cheikh Anta Diop de Dakar
        </Text>
      </View>
      <View>
        <Text style={styles.docType}>{type}</Text>
        {meta ? <Text style={styles.docMeta}>{meta}</Text> : null}
      </View>
    </View>
  );
}

export function Champ({ label, value }: { label: string; value?: string | null }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.fieldValue}>{value && value.trim() ? value : "—"}</Text>
    </View>
  );
}

export function PiedDePage() {
  return (
    <View style={styles.footer} fixed>
      <Text>UCAD Medical — Document confidentiel</Text>
      <Text
        render={({ pageNumber, totalPages }) =>
          `Page ${pageNumber} / ${totalPages}`
        }
      />
    </View>
  );
}
