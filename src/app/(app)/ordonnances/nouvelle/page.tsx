import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { peutPrescrire } from "@/lib/authz";
import { PageHeader } from "@/components/page-header";
import { OrdonnanceForm } from "@/components/ordonnances/ordonnance-form";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NouvelleOrdonnancePage({
  searchParams,
}: {
  searchParams: Promise<{ patient?: string }>;
}) {
  const user = await getSessionUser();
  if (!peutPrescrire(user)) redirect("/ordonnances");

  const { patient: patientId } = await searchParams;
  if (!patientId) redirect("/patients");

  const [patient, medicaments] = await Promise.all([
    prisma.patient.findUnique({
      where: { id: patientId },
      select: { id: true, nom: true, prenom: true },
    }),
    prisma.medicament.findMany({
      where: user?.centre ? { centre: user.centre } : {},
      orderBy: { nom: "asc" },
      select: { id: true, nom: true, dosage: true, stock: true },
    }),
  ]);
  if (!patient) redirect("/patients");

  const options = medicaments.map((m) => ({
    id: m.id,
    label: [m.nom, m.dosage].filter(Boolean).join(" "),
    stock: m.stock,
  }));

  return (
    <div className="max-w-3xl">
      <Link
        href={`/patients/${patient.id}`}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour à la fiche
      </Link>
      <PageHeader
        title="Nouvelle ordonnance"
        description="Prescrivez des médicaments ; la pharmacie assurera la dispensation et le suivi du stock."
      />
      <OrdonnanceForm
        patientId={patient.id}
        patientNom={`${patient.prenom} ${patient.nom}`}
        medicaments={options}
      />
    </div>
  );
}
