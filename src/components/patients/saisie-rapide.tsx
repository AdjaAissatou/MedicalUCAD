"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { importerPatients, type ResultatImport } from "@/app/actions/import-patients";
import type { LigneBrute } from "@/lib/import-patients";
import { TYPES_PATIENT, TYPE_PATIENT_LABELS } from "@/lib/constants";
import {
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Save,
  Info,
  UserRound,
} from "lucide-react";

type Ligne = {
  matricule: string;
  nom: string;
  prenom: string;
  type: string;
  sexe: string;
  naissance: string;
  telephone: string;
  email: string;
  faculte: string;
  groupe: string;
};

const vide = (): Ligne => ({
  matricule: "",
  nom: "",
  prenom: "",
  type: "ETUDIANT",
  sexe: "",
  naissance: "",
  telephone: "",
  email: "",
  faculte: "",
  groupe: "",
});

const GROUPES = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"];

/** Champ étiqueté compact. */
function Champ({
  label,
  htmlFor,
  required,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={htmlFor} required={required} className="text-xs">
        {label}
      </Label>
      <div className="mt-1">{children}</div>
      {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function SaisieRapide() {
  const [lignes, setLignes] = useState<Ligne[]>([vide(), vide()]);
  const [resultat, setResultat] = useState<ResultatImport | null>(null);
  const [pending, startTransition] = useTransition();

  const pretes = useMemo(
    () => lignes.filter((l) => l.matricule && l.nom && l.prenom).length,
    [lignes]
  );

  function maj(i: number, cle: keyof Ligne, valeur: string) {
    setLignes((prev) =>
      prev.map((l, idx) => (idx === i ? { ...l, [cle]: valeur } : l))
    );
    setResultat(null);
  }

  function ajouter() {
    setLignes((prev) => [...prev, vide()]);
  }

  function retirer(i: number) {
    setLignes((prev) =>
      prev.length > 1 ? prev.filter((_, idx) => idx !== i) : [vide()]
    );
  }

  function enregistrer() {
    const candidates: LigneBrute[] = lignes
      .filter((l) => l.matricule || l.nom || l.prenom)
      .map((l) => ({
        matricule: l.matricule,
        nom: l.nom,
        prenom: l.prenom,
        type: l.type,
        sexe: l.sexe,
        naissance: l.naissance,
        telephone: l.telephone,
        email: l.email,
        faculte: l.faculte,
        groupe: l.groupe,
      }));
    if (candidates.length === 0) return;
    setResultat(null);
    startTransition(async () => {
      const r = await importerPatients(candidates);
      setResultat(r);
      if (
        r.crees > 0 &&
        r.rejets.length === 0 &&
        r.ignores.length === 0 &&
        !(r.accesIgnores && r.accesIgnores.length)
      ) {
        setLignes([vide(), vide()]);
      }
    });
  }

  return (
    <div className="space-y-5">
      {/* Note : accès portail automatique */}
      <div className="flex items-start gap-2.5 rounded-xl border border-primary/20 bg-primary/5 p-3.5 text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p className="text-muted-foreground">
          Pour un <span className="font-medium text-foreground">étudiant</span>,
          renseignez son <span className="font-medium text-foreground">email
          institutionnel</span> : un accès au portail est créé automatiquement
          (mot de passe provisoire{" "}
          <span className="font-mono text-foreground">passer123</span>). Les
          champs <span className="font-medium text-foreground">Matricule, Nom
          et Prénom</span> sont obligatoires ; le reste est facultatif.
        </p>
      </div>

      {/* Fiches patients */}
      <div className="space-y-4">
        {lignes.map((l, i) => {
          const prete = Boolean(l.matricule && l.nom && l.prenom);
          return (
            <Card key={i}>
              <CardContent className="p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <UserRound className="h-4 w-4" />
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      Patient {i + 1}
                    </span>
                    {prete && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-medium text-success">
                        <CheckCircle2 className="h-3 w-3" /> Prêt
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => retirer(i)}
                    aria-label={`Retirer le patient ${i + 1}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  <Champ label="Matricule" htmlFor={`m-${i}`} required>
                    <Input
                      id={`m-${i}`}
                      value={l.matricule}
                      onChange={(e) => maj(i, "matricule", e.target.value)}
                      placeholder="N° carte / matricule"
                    />
                  </Champ>
                  <Champ label="Nom" htmlFor={`n-${i}`} required>
                    <Input
                      id={`n-${i}`}
                      value={l.nom}
                      onChange={(e) => maj(i, "nom", e.target.value)}
                    />
                  </Champ>
                  <Champ label="Prénom" htmlFor={`p-${i}`} required>
                    <Input
                      id={`p-${i}`}
                      value={l.prenom}
                      onChange={(e) => maj(i, "prenom", e.target.value)}
                    />
                  </Champ>
                  <Champ label="Type" htmlFor={`t-${i}`}>
                    <Select
                      id={`t-${i}`}
                      value={l.type}
                      onChange={(e) => maj(i, "type", e.target.value)}
                    >
                      {TYPES_PATIENT.map((t) => (
                        <option key={t} value={t}>
                          {TYPE_PATIENT_LABELS[t] ?? t}
                        </option>
                      ))}
                    </Select>
                  </Champ>
                  <Champ label="Sexe" htmlFor={`s-${i}`}>
                    <Select
                      id={`s-${i}`}
                      value={l.sexe}
                      onChange={(e) => maj(i, "sexe", e.target.value)}
                    >
                      <option value="">—</option>
                      <option value="M">Masculin</option>
                      <option value="F">Féminin</option>
                    </Select>
                  </Champ>
                  <Champ label="Date de naissance" htmlFor={`d-${i}`}>
                    <Input
                      id={`d-${i}`}
                      type="date"
                      value={l.naissance}
                      max={new Date().toISOString().slice(0, 10)}
                      onChange={(e) => maj(i, "naissance", e.target.value)}
                    />
                  </Champ>
                  <Champ label="Téléphone" htmlFor={`tel-${i}`}>
                    <Input
                      id={`tel-${i}`}
                      type="tel"
                      value={l.telephone}
                      onChange={(e) => maj(i, "telephone", e.target.value)}
                      placeholder="77 123 45 67"
                    />
                  </Champ>
                  <Champ
                    label="Email"
                    htmlFor={`e-${i}`}
                    hint={
                      l.type === "ETUDIANT" ? "Crée l’accès au portail" : undefined
                    }
                  >
                    <Input
                      id={`e-${i}`}
                      type="email"
                      value={l.email}
                      onChange={(e) => maj(i, "email", e.target.value)}
                      placeholder="prenom.nom@ucad.edu.sn"
                    />
                  </Champ>
                  <Champ label="Faculté / service" htmlFor={`f-${i}`}>
                    <Input
                      id={`f-${i}`}
                      value={l.faculte}
                      onChange={(e) => maj(i, "faculte", e.target.value)}
                      placeholder="Ex : FST, FMPO…"
                    />
                  </Champ>
                  <Champ label="Groupe sanguin" htmlFor={`g-${i}`}>
                    <Select
                      id={`g-${i}`}
                      value={l.groupe}
                      onChange={(e) => maj(i, "groupe", e.target.value)}
                    >
                      <option value="">—</option>
                      {GROUPES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </Select>
                  </Champ>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Barre d'action */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card/70 p-4 backdrop-blur">
        <Button type="button" variant="outline" size="sm" onClick={ajouter}>
          <Plus className="h-4 w-4" />
          Ajouter un patient
        </Button>
        <span className="text-sm text-muted-foreground">
          {pretes} fiche{pretes > 1 ? "s" : ""} prête{pretes > 1 ? "s" : ""}
        </span>
        <Button
          type="button"
          variant="accent"
          size="sm"
          className="ml-auto"
          loading={pending}
          disabled={pretes === 0 || pending}
          onClick={enregistrer}
        >
          {!pending && <Save className="h-4 w-4" />}
          {pending
            ? "Enregistrement…"
            : `Enregistrer ${pretes} dossier${pretes > 1 ? "s" : ""}`}
        </Button>
      </div>

      {resultat && (
        <Card>
          <CardContent className="space-y-2 p-5">
            {resultat.erreur ? (
              <p className="flex items-center gap-2 text-sm text-destructive">
                <AlertTriangle className="h-4 w-4" /> {resultat.erreur}
              </p>
            ) : (
              <>
                <p className="flex items-center gap-2 font-medium text-success">
                  <CheckCircle2 className="h-5 w-5" />
                  {resultat.crees} dossier{resultat.crees > 1 ? "s" : ""} enregistré
                  {resultat.crees > 1 ? "s" : ""}.
                </p>
                {resultat.accesIgnores && resultat.accesIgnores.length > 0 && (
                  <p className="text-sm text-warning-foreground">
                    Dossier créé mais accès portail non créé (email déjà utilisé) :{" "}
                    {resultat.accesIgnores.join(", ")}
                  </p>
                )}
                {resultat.ignores.length > 0 && (
                  <p className="text-sm text-muted-foreground">
                    Déjà existants :{" "}
                    {resultat.ignores.map((r) => r.matricule).join(", ")}
                  </p>
                )}
                {resultat.rejets.length > 0 && (
                  <ul className="list-inside list-disc text-sm text-muted-foreground">
                    {resultat.rejets.map((r, i) => (
                      <li key={i}>
                        Ligne {r.ligne || "?"}
                        {r.matricule ? ` (${r.matricule})` : ""} —{" "}
                        {r.raisons.join(", ")}
                      </li>
                    ))}
                  </ul>
                )}
                {resultat.crees > 0 && (
                  <Link
                    href="/patients"
                    className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                  >
                    Voir les dossiers <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
