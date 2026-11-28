import { renderToBuffer } from "@react-pdf/renderer";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { peutAccederModule, estSoignant, gereDossiers } from "@/lib/authz";
import { OrdonnancePdf } from "@/lib/pdf/ordonnance-pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return new Response("Non authentifié", { status: 401 });

  const ordo = await prisma.ordonnance.findUnique({
    where: { id },
    include: {
      patient: {
        select: {
          nom: true,
          prenom: true,
          matricule: true,
          dateNaissance: true,
        },
      },
      medecin: { select: { nom: true, prenom: true, specialite: true } },
      lignes: {
        select: {
          designation: true,
          posologie: true,
          duree: true,
          quantite: true,
        },
      },
    },
  });
  if (!ordo) return new Response("Ordonnance introuvable", { status: 404 });

  const proprietaire =
    user.role === "ETUDIANT" &&
    !!user.patientId &&
    user.patientId === ordo.patientId;
  const autorise =
    proprietaire ||
    peutAccederModule(user, "ordonnances") ||
    estSoignant(user) ||
    gereDossiers(user);
  if (!autorise) return new Response("Accès refusé", { status: 403 });

  const buffer = await renderToBuffer(OrdonnancePdf({ ordo }));
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="ordonnance-${
        ordo.patient.matricule || ordo.id
      }.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
