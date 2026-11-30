import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { gerePharmacie } from "@/lib/authz";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { Reveal } from "@/components/reveal";
import { formatDate } from "@/lib/utils";
import {
  STATUT_ORDONNANCE_LABELS,
  STATUT_ORDONNANCE_VARIANTS,
} from "@/lib/constants";
import { delivrerOrdonnance } from "@/app/actions/ordonnances";
import { ScrollText, ArrowRight, PackageCheck } from "lucide-react";

export const dynamic = "force-dynamic";

const ORDRE: Record<string, number> = {
  EN_ATTENTE: 0,
  PARTIELLE: 1,
  DELIVREE: 2,
  ANNULEE: 3,
};

export default async function OrdonnancesPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const estPharma = gerePharmacie(user);

  const ordonnances = await prisma.ordonnance.findMany({
    where: estPharma
      ? user.centre
        ? { centre: user.centre }
        : {}
      : { medecinId: user.id },
    include: {
      patient: { select: { id: true, nom: true, prenom: true, matricule: true } },
      medecin: { select: { nom: true, prenom: true } },
      lignes: { select: { delivre: true } },
    },
    orderBy: { date: "desc" },
  });
  ordonnances.sort(
    (a, b) => (ORDRE[a.statut] ?? 9) - (ORDRE[b.statut] ?? 9)
  );

  const aDelivrer = ordonnances.filter(
    (o) => o.statut === "EN_ATTENTE" || o.statut === "PARTIELLE"
  ).length;

  return (
    <div>
      <PageHeader
        title="Ordonnances"
        description={
          estPharma
            ? "Dispensez les ordonnances et mettez à jour le stock."
            : "Vos prescriptions et leur statut de dispensation."
        }
      />

      {estPharma && aDelivrer > 0 && (
        <div className="mb-5 flex items-center gap-2 rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm text-foreground">
          <PackageCheck className="h-4 w-4 text-warning" />
          {aDelivrer} ordonnance{aDelivrer > 1 ? "s" : ""} à délivrer.
        </div>
      )}

      {ordonnances.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          title="Aucune ordonnance"
          description={
            estPharma
              ? "Les ordonnances prescrites apparaîtront ici."
              : "Les ordonnances que vous établissez apparaîtront ici."
          }
        />
      ) : (
        <div className="space-y-2">
          {ordonnances.map((o, i) => {
            const total = o.lignes.length;
            const delivrees = o.lignes.filter((l) => l.delivre).length;
            const peutDelivrer =
              estPharma &&
              (o.statut === "EN_ATTENTE" || o.statut === "PARTIELLE");
            const delivrer = delivrerOrdonnance.bind(null, o.id);
            return (
              <Reveal key={o.id} index={i} variant="fade">
                <Card>
                  <CardContent className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-foreground">
                          {o.patient.prenom} {o.patient.nom}
                        </p>
                        <Badge variant={STATUT_ORDONNANCE_VARIANTS[o.statut]}>
                          {STATUT_ORDONNANCE_LABELS[o.statut] ?? o.statut}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {o.patient.matricule} · {formatDate(o.date)} · Dr{" "}
                        {o.medecin.prenom} {o.medecin.nom} · {delivrees}/{total}{" "}
                        médicament{total > 1 ? "s" : ""}
                      </p>
                    </div>
                    {peutDelivrer && (
                      <form action={delivrer}>
                        <Button type="submit" variant="accent" size="sm">
                          <PackageCheck className="h-4 w-4" />
                          Délivrer
                        </Button>
                      </form>
                    )}
                    <Link
                      href={`/ordonnances/${o.id}`}
                      className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                    >
                      Voir <ArrowRight className="h-4 w-4" />
                    </Link>
                  </CardContent>
                </Card>
              </Reveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
