"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { creerOrdonnance } from "@/app/actions/ordonnances";
import { Plus, Trash2, Save, AlertCircle, Pill } from "lucide-react";

export type MedicamentOption = { id: string; label: string; stock: number };

type Ligne = {
  medicamentId: string;
  designation: string;
  posologie: string;
  duree: string;
  quantite: number;
};

const vide = (): Ligne => ({
  medicamentId: "",
  designation: "",
  posologie: "",
  duree: "",
  quantite: 1,
});

const champ =
  "w-full rounded-md border border-input bg-card px-2.5 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60";

export function OrdonnanceForm({
  patientId,
  patientNom,
  medicaments,
}: {
  patientId: string;
  patientNom: string;
  medicaments: MedicamentOption[];
}) {
  const router = useRouter();
  const [lignes, setLignes] = useState<Ligne[]>([vide()]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function maj(i: number, cle: keyof Ligne, valeur: string | number) {
    setLignes((prev) =>
      prev.map((l, idx) => {
        if (idx !== i) return l;
        const nouvelle = { ...l, [cle]: valeur };
        // Médicament du catalogue choisi → désignation auto.
        if (cle === "medicamentId") {
          const m = medicaments.find((x) => x.id === valeur);
          nouvelle.designation = m ? m.label : "";
        }
        return nouvelle;
      })
    );
    setError(null);
  }

  function soumettre() {
    const payload = lignes
      .filter((l) => l.medicamentId || l.designation.trim())
      .map((l) => ({
        medicamentId: l.medicamentId || null,
        designation: l.designation.trim(),
        posologie: l.posologie,
        duree: l.duree,
        quantite: l.quantite,
      }));
    if (payload.length === 0) {
      setError("Ajoutez au moins un médicament.");
      return;
    }
    startTransition(async () => {
      const r = await creerOrdonnance({ patientId, lignes: payload, notes });
      if (r.error) {
        setError(r.error);
        return;
      }
      if (r.ok && r.id) router.push(`/ordonnances/${r.id}`);
    });
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardContent className="space-y-4 p-5">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Pill className="h-4 w-4 text-primary" />
            Prescription pour{" "}
            <span className="font-medium text-foreground">{patientNom}</span>
          </p>

          {error && (
            <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-3">
            {lignes.map((l, i) => (
              <div key={i} className="rounded-lg border border-border p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    Médicament {i + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setLignes((p) =>
                        p.length > 1 ? p.filter((_, idx) => idx !== i) : [vide()]
                      )
                    }
                    aria-label={`Retirer le médicament ${i + 1}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label className="text-xs">Médicament (catalogue)</Label>
                    <select
                      className={`mt-1 ${champ}`}
                      value={l.medicamentId}
                      onChange={(e) => maj(i, "medicamentId", e.target.value)}
                    >
                      <option value="">— Saisir manuellement —</option>
                      {medicaments.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label} (stock {m.stock})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label className="text-xs">Désignation</Label>
                    <input
                      className={`mt-1 ${champ}`}
                      value={l.designation}
                      onChange={(e) => maj(i, "designation", e.target.value)}
                      disabled={!!l.medicamentId}
                      placeholder="Nom du médicament"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Posologie</Label>
                    <input
                      className={`mt-1 ${champ}`}
                      value={l.posologie}
                      onChange={(e) => maj(i, "posologie", e.target.value)}
                      placeholder="Ex : 1 cp matin et soir"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Durée</Label>
                      <input
                        className={`mt-1 ${champ}`}
                        value={l.duree}
                        onChange={(e) => maj(i, "duree", e.target.value)}
                        placeholder="Ex : 7 jours"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Quantité</Label>
                      <input
                        type="number"
                        min={1}
                        className={`mt-1 ${champ}`}
                        value={l.quantite}
                        onChange={(e) =>
                          maj(i, "quantite", Math.max(1, Number(e.target.value) || 1))
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setLignes((p) => [...p, vide()])}
          >
            <Plus className="h-4 w-4" />
            Ajouter un médicament
          </Button>

          <div>
            <Label htmlFor="notes">Indications / remarques</Label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Ex : à prendre pendant les repas, revenir en cas de fièvre…"
              className="mt-1.5 w-full rounded-md border border-input bg-card p-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-3">
        <Button asChild variant="outline">
          <Link href={`/patients/${patientId}`}>Annuler</Link>
        </Button>
        <Button
          type="button"
          variant="accent"
          loading={pending}
          onClick={soumettre}
        >
          {!pending && <Save className="h-4 w-4" />}
          {pending ? "Enregistrement…" : "Établir l'ordonnance"}
        </Button>
      </div>
    </div>
  );
}
