import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { accueilParRole } from "@/lib/authz";
import { logoutAction } from "@/app/actions/auth";
import { UcadLogoMark } from "@/components/brand/ucad-logo";
import { ChangerMotDePasseForm } from "./form";
import { ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Sécurisez votre compte — UCAD Medical",
};

export const dynamic = "force-dynamic";

export default async function ChangerMotDePassePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  // Déjà sécurisé : on renvoie vers l'accueil du rôle.
  if (!user.motDePasseProvisoire) redirect(accueilParRole(user));

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden app-canvas p-6">
      <div className="aurora opacity-40" aria-hidden>
        <span />
        <span />
        <span />
      </div>

      <div className="rise relative w-full max-w-md">
        {/* Marque */}
        <div className="mb-6 flex items-center justify-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-border">
            <UcadLogoMark className="h-7 w-7" />
          </div>
          <p className="text-lg font-semibold text-foreground">
            UCAD <span className="text-gold">Medical</span>
          </p>
        </div>

        <div className="glass-card rounded-2xl border border-border p-7 shadow-xl shadow-primary/5 sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-foreground">
                Sécurisez votre compte
              </h1>
              <p className="text-sm text-muted-foreground">
                Bonjour {user.prenom}, votre mot de passe est provisoire.
              </p>
            </div>
          </div>

          <p className="mb-5 text-sm text-muted-foreground">
            Pour votre première connexion, choisissez un nouveau mot de passe
            personnel que vous seul connaissez.
          </p>

          <ChangerMotDePasseForm />
        </div>

        <form action={logoutAction} className="mt-5 text-center">
          <button
            type="submit"
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Ce n’est pas vous ? Se déconnecter
          </button>
        </form>
      </div>
    </main>
  );
}
