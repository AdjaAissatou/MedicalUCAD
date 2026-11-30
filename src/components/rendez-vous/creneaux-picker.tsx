"use client";

import { cn } from "@/lib/utils";
import { Clock, Loader2, Info, CalendarX } from "lucide-react";

/**
 * Sélecteur de créneaux — présentationnel (partagé étudiant / secrétaire).
 * Le parent gère le chargement des créneaux ; ce composant n'affiche que l'état.
 */
export function CreneauxPicker({
  medecinChoisi,
  chargement,
  estDimanche,
  creneaux,
  heure,
  onPick,
}: {
  medecinChoisi: boolean;
  chargement: boolean;
  estDimanche: boolean;
  creneaux: string[];
  heure: string;
  onPick: (creneau: string) => void;
}) {
  return (
    <div>
      <div className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
        <Clock className="h-4 w-4 text-primary" />
        Créneaux disponibles <span className="text-destructive">*</span>
      </div>

      {!medecinChoisi ? (
        <p className="flex items-center gap-2 rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground">
          <Info className="h-4 w-4 shrink-0" />
          Choisissez d’abord un médecin pour voir ses créneaux.
        </p>
      ) : chargement ? (
        <p className="flex items-center gap-2 rounded-lg border border-border p-3 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
          Recherche des créneaux…
        </p>
      ) : estDimanche ? (
        <p className="flex items-center gap-2 rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm font-medium text-warning-foreground">
          <CalendarX className="h-4 w-4 shrink-0 text-warning" />
          Le service médical est fermé le dimanche. Choisissez un autre jour.
        </p>
      ) : creneaux.length === 0 ? (
        <p className="flex items-center gap-2 rounded-lg border border-border p-3 text-sm text-muted-foreground">
          <CalendarX className="h-4 w-4 shrink-0" />
          Aucun créneau disponible ce jour. Essayez une autre date.
        </p>
      ) : (
        <div
          role="radiogroup"
          aria-label="Créneaux disponibles"
          className="grid grid-cols-3 gap-2 sm:grid-cols-4"
        >
          {creneaux.map((c) => {
            const actif = heure === c;
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={actif}
                onClick={() => onPick(c)}
                className={cn(
                  "rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                  actif
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-primary/5"
                )}
              >
                {c}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
