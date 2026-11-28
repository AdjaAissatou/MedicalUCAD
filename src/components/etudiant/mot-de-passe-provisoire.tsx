"use client";

import { useActionState } from "react";
import { changerMotDePasseProvisoire } from "@/app/actions/etudiant";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldCheck, AlertCircle, KeyRound } from "lucide-react";

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1 text-xs text-destructive">{errors[0]}</p>;
}

export function MotDePasseProvisoire({ prenom }: { prenom: string }) {
  const [state, action, pending] = useActionState(
    changerMotDePasseProvisoire,
    {}
  );
  const fe = state.fieldErrors ?? {};

  return (
    <div className="mx-auto max-w-md">
      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-lg font-bold text-foreground">
                Sécurisez votre compte
              </h1>
              <p className="text-sm text-muted-foreground">
                Bonjour {prenom}, votre mot de passe est provisoire.
              </p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Pour continuer, choisissez un nouveau mot de passe personnel que vous
            seul connaissez.
          </p>

          <form action={action} className="space-y-4">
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
              <Label htmlFor="nouveau" required>
                Nouveau mot de passe
              </Label>
              <Input
                id="nouveau"
                name="nouveau"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                placeholder="Au moins 6 caractères"
                className="mt-1.5"
              />
              <FieldError errors={fe.nouveau} />
            </div>
            <div>
              <Label htmlFor="confirmation" required>
                Confirmer le mot de passe
              </Label>
              <Input
                id="confirmation"
                name="confirmation"
                type="password"
                autoComplete="new-password"
                required
                className="mt-1.5"
              />
              <FieldError errors={fe.confirmation} />
            </div>
            <Button type="submit" className="w-full" loading={pending}>
              {!pending && <KeyRound className="h-4 w-4" />}
              {pending ? "Enregistrement…" : "Enregistrer et continuer"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
