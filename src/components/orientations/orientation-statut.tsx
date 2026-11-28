"use client";

import { useTransition } from "react";
import { changerStatutOrientation } from "@/app/actions/orientations";
import { TRANSITIONS_ORIENTATION } from "@/lib/constants";

const LABELS: Record<string, string> = {
  EN_ATTENTE: "En attente",
  REALISEE: "Réalisée",
  ANNULEE: "Annulée",
};

export function OrientationStatut({
  id,
  statut,
}: {
  id: string;
  statut: string;
}) {
  const [pending, startTransition] = useTransition();
  const suivants = TRANSITIONS_ORIENTATION[statut] ?? [];

  // Statut final (ex. « Réalisée ») : plus de changement possible.
  if (suivants.length === 0) {
    return (
      <span className="inline-flex h-8 items-center rounded-md border border-input bg-muted/40 px-2 text-xs text-muted-foreground">
        {LABELS[statut] ?? statut}
      </span>
    );
  }

  const options = [statut, ...suivants];
  return (
    <select
      aria-label="Changer le statut"
      value={statut}
      disabled={pending}
      onChange={(e) =>
        startTransition(() => changerStatutOrientation(id, e.target.value))
      }
      className="h-8 rounded-md border border-input bg-card px-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer disabled:opacity-50"
    >
      {options.map((s) => (
        <option key={s} value={s}>
          {LABELS[s] ?? s}
        </option>
      ))}
    </select>
  );
}
