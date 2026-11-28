import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { gerePharmacie, peutPrescrire } from "@/lib/authz";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { UcadLogoMark } from "@/components/brand/ucad-logo";
import { formatDate, formatDateHeure, age, cn } from "@/lib/utils";
import {
  STATUT_ORDONNANCE_LABELS,
  STATUT_ORDONNANCE_VARIANTS,
} from "@/lib/constants";
import {
  delivrerOrdonnance,
  annulerOrdonnance,
} from "@/app/actions/ordonnances";
import { PrintButton } from "../print-button";
import { ArrowLeft, PackageCheck, Ban, Check, Download } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function OrdonnanceDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const ordo = await prisma.ordonnance.findUnique({
    where: { id },
    include: {
      patient: true,
      medecin: { select: { nom: true, prenom: true, specialite: true } },
      delivrePar: { select: { nom: true, prenom: true } },
      lignes: { include: { medicament: { select: { stock: true } } } },
    },
  });
  if (!ordo) notFound();

  const estPharma = gerePharmacie(user);
  const peutDelivrer =
    estPharma && (ordo.statut === "EN_ATTENTE" || ordo.statut === "PARTIELLE");
  const peutAnnuler = peutPrescrire(user) && ordo.statut === "EN_ATTENTE";
  const delivrer = delivrerOrdonnance.bind(null, ordo.id);
  const annuler = annulerOrdonnance.bind(null, ordo.id);

  return (
    <div className="max-w-3xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/ordonnances"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Ordonnances
        </Link>
        <div className="flex items-center gap-2">
          {peutAnnuler && (
            <form action={annuler}>
              <Button type="submit" variant="outline" size="sm">
                <Ban className="h-4 w-4" />
                Annuler
              </Button>
            </form>
          )}
          {peutDelivrer && (
            <form action={delivrer}>
              <Button type="submit" variant="accent" size="sm">
                <PackageCheck className="h-4 w-4" />
                Délivrer
              </Button>
            </form>
          )}
          <a
            href={`/ordonnances/${ordo.id}/pdf`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            <Download className="h-4 w-4" />
            PDF
          </a>
          <PrintButton />
        </div>
      </div>

      <Card>
        <CardContent className="p-6 sm:p-8">
          {/* En-tête de l'ordonnance */}
          <div className="flex items-start justify-between gap-4 border-b border-border pb-5">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-white ring-1 ring-border">
                <UcadLogoMark className="h-8 w-8" />
              </span>
              <div>
                <p className="text-base font-bold text-foreground">
                  UCAD <span className="text-gold">Medical</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Service médical · Université Cheikh Anta Diop de Dakar
                </p>
              </div>
            </div>
            <Badge variant={STATUT_ORDONNANCE_VARIANTS[ordo.statut]}>
              {STATUT_ORDONNANCE_LABELS[ordo.statut] ?? ordo.statut}
            </Badge>
          </div>

          {/* Prescripteur / patient */}
          <div className="grid gap-4 py-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Prescripteur
              </p>
              <p className="mt-0.5 text-sm font-medium text-foreground">
                Dr {ordo.medecin.prenom} {ordo.medecin.nom}
              </p>
              {ordo.medecin.specialite && (
                <p className="text-xs text-muted-foreground">
                  {ordo.medecin.specialite}
                </p>
              )}
              <p className="mt-1 text-xs text-muted-foreground">
                Le {formatDate(ordo.date)}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Patient
              </p>
              <p className="mt-0.5 text-sm font-medium text-foreground">
                {ordo.patient.prenom} {ordo.patient.nom}
              </p>
              <p className="text-xs text-muted-foreground">
                {ordo.patient.matricule}
                {ordo.patient.dateNaissance
                  ? ` · ${age(ordo.patient.dateNaissance)}`
                  : ""}
              </p>
            </div>
          </div>

          {/* Médicaments prescrits */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-y border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="py-2 pr-3 font-medium">Médicament</th>
                  <th className="py-2 pr-3 font-medium">Posologie</th>
                  <th className="py-2 pr-3 font-medium">Durée</th>
                  <th className="py-2 pr-3 font-medium">Qté</th>
                  <th className="py-2 font-medium">Délivré</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {ordo.lignes.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2.5 pr-3">
                      <p className="font-medium text-foreground">
                        {l.designation}
                      </p>
                      {!l.medicamentId && (
                        <p className="text-xs text-muted-foreground">
                          Hors catalogue pharmacie
                        </p>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 text-muted-foreground">
                      {l.posologie ?? "—"}
                    </td>
                    <td className="py-2.5 pr-3 text-muted-foreground">
                      {l.duree ?? "—"}
                    </td>
                    <td className="py-2.5 pr-3 text-muted-foreground">
                      {l.quantite}
                    </td>
                    <td className="py-2.5">
                      {l.delivre ? (
                        <span className="inline-flex items-center gap-1 text-success">
                          <Check className="h-4 w-4" />
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {ordo.notes && (
            <div className="mt-5 rounded-lg bg-muted/50 p-3 text-sm">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Indications
              </p>
              <p className="mt-1 whitespace-pre-wrap text-foreground">
                {ordo.notes}
              </p>
            </div>
          )}

          {ordo.delivreLe && (
            <p className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">
              Délivrée le {formatDateHeure(ordo.delivreLe)}
              {ordo.delivrePar
                ? ` par ${ordo.delivrePar.prenom} ${ordo.delivrePar.nom}`
                : ""}
              .
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
