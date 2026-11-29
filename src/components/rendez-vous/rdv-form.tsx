"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { creerRendezVous, type RdvFormState } from "@/app/actions/rendez-vous";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertCircle,
  AlertTriangle,
  CalendarPlus,
  CalendarClock,
  UserRound,
  Stethoscope,
  ClipboardList,
  Clock,
  CheckCircle2,
} from "lucide-react";

type Option = { id: string; label: string; sous?: string };

function FieldError({ id, errors }: { id?: string; errors?: string[] }) {
  if (!errors?.length) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-xs text-destructive">
      {errors[0]}
    </p>
  );
}

/** Props d'accessibilité pour lier un champ à son message d'erreur. */
function errorProps(field: string, errors?: string[]) {
  if (!errors?.length) return {};
  return { "aria-invalid": true, "aria-describedby": `${field}-error` } as const;
}

/** En-tête de section numérotée. */
function SectionTitle({
  n,
  icon: Icon,
  title,
  desc,
}: {
  n: number;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="relative mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-[18px] w-[18px]" />
        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
          {n}
        </span>
      </span>
      <div className="min-w-0">
        <h3 className="font-semibold text-foreground">{title}</h3>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
    </div>
  );
}

/** Ligne du récapitulatif. */
function RecapRow({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value?: string | null;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex items-start gap-2.5 py-2">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary/70" />
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="truncate text-sm font-medium text-foreground">
          {value?.trim() ? value : "—"}
        </p>
      </div>
    </div>
  );
}

function addMinutes(heure: string, mins: number): string {
  const [h, m] = heure.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return "";
  const total = h * 60 + m + mins;
  const hh = Math.floor((((total % 1440) + 1440) % 1440) / 60);
  const mm = (((total % 60) + 60) % 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function RdvForm({
  patients,
  medecins,
  patientPreselect,
}: {
  patients: Option[];
  medecins: Option[];
  patientPreselect?: string;
}) {
  const [state, formAction, pending] = useActionState<RdvFormState, FormData>(
    creerRendezVous,
    {}
  );
  const fe = state.fieldErrors ?? {};

  const aujourdhui = new Date().toISOString().slice(0, 10);

  // État local — uniquement pour le récapitulatif en direct & les garde-fous.
  const [patientId, setPatientId] = useState(patientPreselect ?? "");
  const [medecinId, setMedecinId] = useState("");
  const [date, setDate] = useState(aujourdhui);
  const [heure, setHeure] = useState("09:00");
  const [duree, setDuree] = useState("30");
  const [motif, setMotif] = useState("");

  const patient = patients.find((p) => p.id === patientId);
  const medecin = medecins.find((m) => m.id === medecinId);

  const dateObj = date ? new Date(`${date}T00:00:00`) : null;
  const estDimanche = dateObj ? dateObj.getDay() === 0 : false;
  const dateFr = dateObj
    ? dateObj.toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  const minutesJour = (() => {
    const [h, m] = heure.split(":").map(Number);
    return Number.isNaN(h) ? null : h * 60 + (m || 0);
  })();
  const horsHoraires =
    minutesJour !== null && (minutesJour < 8 * 60 || minutesJour > 17 * 60);

  const heureFin = heure ? addMinutes(heure, Number(duree) || 30) : "";
  const creneau = heure ? `${heure} – ${heureFin}` : null;

  const complet = Boolean(patientId && medecinId && date && heure);
  const bloque = estDimanche || horsHoraires;

  return (
    <form action={formAction}>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_310px] lg:items-start">
        {/* ── Colonne formulaire ───────────────────────────── */}
        <div className="space-y-5">
          {state.error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{state.error}</span>
            </div>
          )}

          {/* Section 1 — Participants */}
          <Card>
            <CardContent className="space-y-4 p-5 sm:p-6">
              <SectionTitle
                n={1}
                icon={UserRound}
                title="Participants"
                desc="Qui consulte, et avec quel praticien ?"
              />
              <div className="grid gap-4">
                <div>
                  <Label htmlFor="patientId" required>
                    Patient
                  </Label>
                  <Select
                    id="patientId"
                    name="patientId"
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    className="mt-1.5"
                    required
                    {...errorProps("patientId", fe.patientId)}
                  >
                    <option value="" disabled>
                      Sélectionner un patient…
                    </option>
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                        {p.sous ? ` — ${p.sous}` : ""}
                      </option>
                    ))}
                  </Select>
                  <FieldError id="patientId-error" errors={fe.patientId} />
                </div>

                <div>
                  <Label htmlFor="medecinId" required>
                    Médecin
                  </Label>
                  <Select
                    id="medecinId"
                    name="medecinId"
                    value={medecinId}
                    onChange={(e) => setMedecinId(e.target.value)}
                    className="mt-1.5"
                    required
                    {...errorProps("medecinId", fe.medecinId)}
                  >
                    <option value="" disabled>
                      Sélectionner un médecin…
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
              </div>
            </CardContent>
          </Card>

          {/* Section 2 — Créneau */}
          <Card>
            <CardContent className="space-y-4 p-5 sm:p-6">
              <SectionTitle
                n={2}
                icon={CalendarClock}
                title="Créneau"
                desc="Service ouvert du lundi au samedi, 08h–17h."
              />
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-1">
                  <Label htmlFor="date" required>
                    Date
                  </Label>
                  <Input
                    id="date"
                    name="date"
                    type="date"
                    min={aujourdhui}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1.5"
                    required
                    {...errorProps("date", fe.date)}
                  />
                  <FieldError id="date-error" errors={fe.date} />
                </div>
                <div>
                  <Label htmlFor="heure" required>
                    Heure
                  </Label>
                  <Input
                    id="heure"
                    name="heure"
                    type="time"
                    value={heure}
                    onChange={(e) => setHeure(e.target.value)}
                    className="mt-1.5"
                    required
                    {...errorProps("heure", fe.heure)}
                  />
                  <FieldError id="heure-error" errors={fe.heure} />
                </div>
                <div>
                  <Label htmlFor="duree">Durée</Label>
                  <Select
                    id="duree"
                    name="duree"
                    value={duree}
                    onChange={(e) => setDuree(e.target.value)}
                    className="mt-1.5"
                  >
                    {[15, 20, 30, 45, 60].map((d) => (
                      <option key={d} value={d}>
                        {d} min
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              {/* Garde-fous en direct (le serveur revalide de toute façon). */}
              {estDimanche && (
                <p className="flex items-center gap-2 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-xs font-medium text-warning-foreground">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-warning" />
                  Le service médical est fermé le dimanche. Choisissez un autre
                  jour.
                </p>
              )}
              {!estDimanche && horsHoraires && (
                <p className="flex items-center gap-2 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-xs font-medium text-warning-foreground">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-warning" />
                  Les consultations ont lieu entre 08h00 et 17h00.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Section 3 — Détails */}
          <Card>
            <CardContent className="space-y-4 p-5 sm:p-6">
              <SectionTitle
                n={3}
                icon={ClipboardList}
                title="Détails"
                desc="Motif et informations complémentaires (facultatif)."
              />
              <div className="grid gap-4">
                <div>
                  <Label htmlFor="motif">Motif</Label>
                  <Input
                    id="motif"
                    name="motif"
                    value={motif}
                    onChange={(e) => setMotif(e.target.value)}
                    placeholder="Ex : Consultation générale, suivi, vaccination…"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea id="notes" name="notes" className="mt-1.5" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ── Colonne récapitulatif (collante) ─────────────── */}
        <aside className="lg:sticky lg:top-6">
          <Card className="overflow-hidden">
            {/* Bandeau forêt */}
            <div className="relative overflow-hidden bg-[#123b35] px-5 py-4 text-white">
              <div className="aurora opacity-50" aria-hidden>
                <span />
                <span />
                <span />
              </div>
              <div className="relative flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
                  <CalendarClock className="h-5 w-5 text-gold" />
                </span>
                <div>
                  <p className="text-sm font-semibold leading-tight">
                    Récapitulatif
                  </p>
                  <p className="text-[11px] text-white/60">
                    Vérifiez avant de planifier
                  </p>
                </div>
              </div>
            </div>

            <CardContent className="p-5">
              <div className="divide-y divide-border">
                <RecapRow label="Patient" value={patient?.label} icon={UserRound} />
                <RecapRow
                  label="Médecin"
                  value={medecin?.label}
                  icon={Stethoscope}
                />
                <RecapRow
                  label="Date"
                  value={dateFr ? dateFr.charAt(0).toUpperCase() + dateFr.slice(1) : null}
                  icon={CalendarClock}
                />
                <RecapRow label="Créneau" value={creneau} icon={Clock} />
                <RecapRow label="Motif" value={motif} icon={ClipboardList} />
              </div>

              {complet && !bloque && (
                <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-success/10 px-3 py-2 text-xs font-medium text-success">
                  <CheckCircle2 className="h-4 w-4" />
                  Prêt à être planifié
                </p>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end lg:flex-col">
            <Button asChild variant="outline" className="lg:w-full">
              <Link href="/rendez-vous">Annuler</Link>
            </Button>
            <Button
              type="submit"
              variant="accent"
              loading={pending}
              className="lg:w-full"
            >
              {!pending && <CalendarPlus className="h-4 w-4" />}
              {pending ? "Enregistrement…" : "Planifier le rendez-vous"}
            </Button>
          </div>
        </aside>
      </div>
    </form>
  );
}
