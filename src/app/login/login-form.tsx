"use client";

import { useActionState, useState } from "react";
import { loginAction, type LoginState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertCircle,
  LogIn,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  Building2,
  Stethoscope,
  ClipboardList,
  HeartPulse,
  Pill,
  FlaskConical,
  GraduationCap,
  Sparkles,
} from "lucide-react";

const initial: LoginState = {};

const MDP_DEMO = "passer123";
const DEMOS = [
  { label: "Admin", email: "admin@ucad.edu.sn", icon: ShieldCheck },
  { label: "Direction", email: "direction@ucad.edu.sn", icon: Building2 },
  { label: "Médecin", email: "medecin@ucad.edu.sn", icon: Stethoscope },
  { label: "Secrétaire", email: "secretaire@ucad.edu.sn", icon: ClipboardList },
  { label: "Infirmier", email: "infirmier@ucad.edu.sn", icon: HeartPulse },
  { label: "Pharmacien", email: "pharmacie@ucad.edu.sn", icon: Pill },
  { label: "Laborantin", email: "laborantin@ucad.edu.sn", icon: FlaskConical },
  { label: "Étudiant", email: "aissatou.faye@ucad.edu.sn", icon: GraduationCap },
] as const;

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initial);
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [showPw, setShowPw] = useState(false);

  function remplir(demoEmail: string) {
    setEmail(demoEmail);
    setMotDePasse(MDP_DEMO);
  }

  return (
    <div>
      <form action={formAction} className="space-y-5">
        {state.error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{state.error}</span>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="email">Adresse email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="prenom.nom@ucad.edu.sn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="motDePasse">Mot de passe</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="motDePasse"
              name="motDePasse"
              type={showPw ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              className="pl-10 pr-11"
              required
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              aria-label={showPw ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              aria-pressed={showPw}
              className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <Button type="submit" className="w-full" loading={pending}>
          {!pending && <LogIn className="h-4 w-4" />}
          {pending ? "Connexion…" : "Se connecter"}
        </Button>

        <details className="text-center text-xs text-muted-foreground">
          <summary className="cursor-pointer list-none hover:text-foreground">
            Mot de passe oublié ?
          </summary>
          <p className="mt-2 rounded-lg border border-border bg-muted/40 p-2.5 text-left">
            <span className="font-medium text-foreground">Étudiant :</span>{" "}
            rapprochez-vous du secrétariat du centre médical, qui réinitialisera
            votre accès. Vous choisirez un nouveau mot de passe à la connexion
            suivante.{" "}
            <span className="font-medium text-foreground">Personnel :</span>{" "}
            contactez l’administrateur.
          </p>
        </details>
      </form>

      {/* Accès de démonstration — remplissage en un clic */}
      <div className="mt-7 border-t border-border pt-5">
        <div className="mb-3 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-gold" />
          Accès de démonstration — cliquez pour remplir
        </div>
        <div className="grid grid-cols-2 gap-2">
          {DEMOS.map((d) => (
            <button
              key={d.email}
              type="button"
              onClick={() => remplir(d.email)}
              className="group flex items-center gap-2 rounded-lg border border-border bg-card/60 px-2.5 py-2 text-left text-xs transition-colors hover:border-primary/40 hover:bg-primary/5"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                <d.icon className="h-3.5 w-3.5" />
              </span>
              <span className="truncate font-medium text-foreground">
                {d.label}
              </span>
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-center text-[11px] text-muted-foreground">
          Mot de passe commun :{" "}
          <span className="font-mono font-medium text-foreground">
            passer123
          </span>
        </p>
      </div>
    </div>
  );
}
