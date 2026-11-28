import { renderToBuffer } from "@react-pdf/renderer";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { peutAccederModule } from "@/lib/authz";
import { journaliser } from "@/lib/audit";
import { DossierPdf, type DossierPdfData } from "@/lib/pdf/dossier-pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return new Response("Non authentifié", { status: 401 });

  const proprietaire = user.role === "ETUDIANT" && user.patientId === id;
  if (!proprietaire && !peutAccederModule(user, "patients")) {
    return new Response("Accès refusé", { status: 403 });
  }

  const patient = await prisma.patient.findUnique({
    where: { id },
    include: {
      dossier: {
        include: {
          antecedents: { orderBy: { createdAt: "desc" } },
          allergieList: { orderBy: { createdAt: "desc" } },
          vaccinations: { orderBy: { createdAt: "desc" } },
        },
      },
      consultations: {
        orderBy: { date: "desc" },
        take: 8,
        select: { date: true, motif: true, diagnostic: true },
      },
    },
  });
  if (!patient) return new Response("Dossier introuvable", { status: 404 });

  const data: DossierPdfData = {
    nom: patient.nom,
    prenom: patient.prenom,
    matricule: patient.matricule,
    dateNaissance: patient.dateNaissance,
    sexe: patient.sexe,
    type: patient.type,
    faculte: patient.faculte,
    telephone: patient.telephone,
    email: patient.email,
    adresse: patient.adresse,
    dossier: patient.dossier
      ? {
          numeroDossier: patient.dossier.numeroDossier,
          groupeSanguin: patient.dossier.groupeSanguin,
          traitementEnCours: patient.dossier.traitementEnCours,
          observations: patient.dossier.observations,
        }
      : null,
    antecedents:
      patient.dossier?.antecedents.map((a) => ({
        libelle: a.libelle,
        annee: a.annee,
        type: a.type,
      })) ?? [],
    allergies:
      patient.dossier?.allergieList.map((a) => ({
        substance: a.substance,
        severite: a.severite,
        reaction: a.reaction,
      })) ?? [],
    vaccinations:
      patient.dossier?.vaccinations.map((v) => ({
        vaccin: v.vaccin,
        dateAdmin: v.dateAdmin,
      })) ?? [],
    consultations: patient.consultations,
  };

  const buffer = await renderToBuffer(DossierPdf({ p: data }));

  await journaliser({
    user,
    action: "dossier.export",
    cible: `patient#${id}`,
    patientId: id,
  });

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="dossier-${
        patient.matricule || id
      }.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
