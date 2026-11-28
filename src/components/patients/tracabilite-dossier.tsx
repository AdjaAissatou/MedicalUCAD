import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ACTION_LABELS, ROLE_LABELS } from "@/lib/constants";
import { formatDateHeure } from "@/lib/utils";
import { History } from "lucide-react";

/**
 * Frise de traçabilité d'un dossier : qui a créé / modifié quoi et quand.
 * S'appuie sur le journal d'audit (les simples consultations sont exclues
 * pour se concentrer sur les modifications du dossier).
 */
export async function TracabiliteDossier({ patientId }: { patientId: string }) {
  const entrees = await prisma.journalAudit.findMany({
    where: { patientId, action: { not: "dossier.view" } },
    orderBy: { createdAt: "desc" },
    take: 25,
  });
  if (entrees.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <History className="h-4 w-4 text-primary" /> Traçabilité du dossier
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {entrees.map((e) => (
            <li key={e.id} className="flex gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary/40" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  {ACTION_LABELS[e.action] ?? e.action}
                  {e.details ? (
                    <span className="font-normal text-muted-foreground">
                      {" "}
                      — {e.details}
                    </span>
                  ) : null}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDateHeure(e.createdAt)} · {e.userEmail ?? "système"}
                  {e.userRole ? ` (${ROLE_LABELS[e.userRole] ?? e.userRole})` : ""}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
