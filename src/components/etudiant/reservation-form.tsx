"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import {
  reserverRendezVous,
  creneauxMedecinEtudiant,
  type RdvEtudiantState,
} from "@/app/actions/etudiant";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  AlertCircle,
  CalendarCheck,
  Clock,
  Loader2,
  Info,
  CalendarX,
} from "lucide-react";

type Medecin = { id: string; label: string; sous?: string };

function FieldError({ id, errors }: { id?: string; errors?: string[] }) {
  if (!errors?.length) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-xs text-destructive">
      {errors[0]}
    </p>
  );
}

export function ReservationForm({ medecins }: { medecins: Medecin[] }) {
  const [state, formAction, pending] = useActionState<
    RdvEtudiantState,
    FormData
  >(reserverRendezVous, {});
  const fe = state.fieldErrors ?? {};
  const aujourdhui = new Date().toISOString().slice(0, 10);

  const [medecinId, setMedecinId] = useState("");
  const [date, setDate] = useState(aujourdhui);
  const [heure, setHeure] = useState("");
  const [creneaux, setCreneaux] = useState<string[]>([]);
  const [chargement, startCharger] = useTransition();

  const estDimanche = date
    ? new Date(`${date}T00:00:00`).getDay() === 0
    : false;

  function charger(medId: string, dateVal: string) {
    setHeure("");
    if (!medId || !dateVal) {
      setCreneaux([]);
      return;
    }
    startCharger(async () => {
      const c = await creneauxMedecinEtudiant(medId, dateVal);
      setCreneaux(c);
    });
  }

  return (
    <form action={formAction}>
      <input type="hidden" name="heure" value={heure} />
      <Card>
        <CardContent className="space-y-5 p-5">
          {state.error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{state.error}</span>
            </div>
          )}

          <div>
            <Label htmlFor="medecinId" required>
              Médecin
            </Label>
            <Select
              id="medecinId"
              name="medecinId"
              value={medecinId}
              onChange={(e) => {
                setMedecinId(e.target.value);
                charger(e.target.value, date);
              }}
              required
              className="mt-1.5"
              {...(fe.medecinId
                ? { "aria-invalid": true, "aria-describedby": "medecinId-error" }
                : {})}
            >
              <option value="" disabled>
                Choisir un médecin…
              </option>
              {medecins.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                  {m.sous ? ` — ${m.sous}` : ""}
                </option>
              ))}
            </Select>
            <FieldError id="medecinId-error" errors={fe.medecinId} />
          </div>

          <div>
            <Label htmlFor="date" required>
              Date
            </Label>
            <Input
              id="date"
              name="date"
              type="date"
              min={aujourdhui}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                charger(medecinId, e.target.value);
              }}
              required
              className="mt-1.5 sm:max-w-xs"
              {...(fe.date
                ? { "aria-invalid": true, "aria-describedby": "date-error" }
                : {})}
            />
            <FieldError id="date-error" errors={fe.date} />
          </div>

          {/* Sélecteur de créneaux */}
          <div>
            <Label>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-primary" />
                Créneaux disponibles
                <span className="text-destructive">*</span>
              </span>
            </Label>

            <div className="mt-2">
              {!medecinId ? (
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
                  Le service médical est fermé le dimanche. Choisissez un autre
                  jour.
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
                        onClick={() => setHeure(c)}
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
            <FieldError id="heure-error" errors={fe.heure} />
          </div>

          <div>
            <Label htmlFor="motif">Motif (facultatif)</Label>
            <Textarea
              id="motif"
              name="motif"
              placeholder="Ex : fièvre, mal de tête, contrôle…"
              className="mt-1.5"
            />
          </div>
        </CardContent>
      </Card>

      <div className="mt-5 flex items-center gap-3">
        <Button asChild variant="outline" className="flex-1">
          <Link href="/espace-etudiant/rendez-vous">Annuler</Link>
        </Button>
        <Button
          type="submit"
          variant="accent"
          loading={pending}
          disabled={pending || !heure}
          className="flex-1"
        >
          {!pending && <CalendarCheck className="h-4 w-4" />}
          {pending ? "Réservation…" : "Confirmer"}
        </Button>
      </div>
    </form>
  );
}
