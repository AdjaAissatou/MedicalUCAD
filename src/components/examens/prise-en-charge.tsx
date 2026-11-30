"use client";

import { useTransition } from "react";
import { changerStatutExamen } from "@/app/actions/examens";
import { Button } from "@/components/ui/button";
import { UserCheck } from "lucide-react";

/**
 * Marque la prise en charge d'un examen : le patient s'est présenté au
 * laboratoire (DEMANDE → EN_COURS). Rend le flux cohérent avant la saisie
 * du résultat.
 */
export function PriseEnCharge({ demandeId }: { demandeId: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      type="button"
      variant="outline"
      loading={pending}
      onClick={() =>
        start(async () => {
          await changerStatutExamen(demandeId, "EN_COURS");
        })
      }
    >
      {!pending && <UserCheck className="h-4 w-4" />}
      Prendre en charge (patient présent)
    </Button>
  );
}
