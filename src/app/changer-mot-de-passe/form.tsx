"use client";

import { useActionState, useState } from "react";
import {
  changerMotDePasseInitial,
  type ChangementMdpState,
} from "@/app/actions/compte";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, KeyRound, Lock, Eye, EyeOff, Check } from "lucide-react";

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1 text-xs text-destructive">{errors[0]}</p>;
}

export function ChangerMotDePasseForm() {
  const [state, action, pending] = useActionState<ChangementMdpState, FormData>(
    changerMotDePasseInitial,
    {}
  );
  const fe = state.fieldErrors ?? {};
  const [show, setShow] = useState(false);
  const [nouveau, setNouveau] = useState("");
  const [confirmation, setConfirmation] = useState("");

  const correspond = confirmation.length > 0 && nouveau === confirmation;

  return (
    <form action={action} className="space-y-4">
      {state.error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      <div>
        <Label htmlFor="nouveau" required>
          Nouveau mot de passe
        </Label>
        <div className="relative mt-1.5">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="nouveau"
            name="nouveau"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={6}
            value={nouveau}
            onChange={(e) => setNouveau(e.target.value)}
            placeholder="Au moins 6 caractères"
            className="pl-10 pr-11"
            {...(fe.nouveau ? { "aria-invalid": true } : {})}
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Masquer" : "Afficher"}
            aria-pressed={show}
            className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <FieldError errors={fe.nouveau} />
      </div>

      <div>
        <Label htmlFor="confirmation" required>
          Confirmer le mot de passe
        </Label>
        <div className="relative mt-1.5">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="confirmation"
            name="confirmation"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            required
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
            className="pl-10 pr-11"
            {...(fe.confirmation ? { "aria-invalid": true } : {})}
          />
          {correspond && (
            <Check className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-success" />
          )}
        </div>
        <FieldError errors={fe.confirmation} />
      </div>

      <Button type="submit" className="w-full" loading={pending}>
        {!pending && <KeyRound className="h-4 w-4" />}
        {pending ? "Enregistrement…" : "Enregistrer et continuer"}
      </Button>
    </form>
  );
}
