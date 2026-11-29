import type { Metadata } from "next";
import { UcadLogoMark } from "@/components/brand/ucad-logo";
import { WifiOff } from "lucide-react";

export const metadata: Metadata = { title: "Hors ligne — UCAD Medical" };

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-8 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white ring-1 ring-border">
        <UcadLogoMark className="h-10 w-10" />
      </span>
      <div className="flex items-center gap-2 text-muted-foreground">
        <WifiOff className="h-5 w-5" />
        <span className="text-sm font-medium">Vous êtes hors ligne</span>
      </div>
      <h1 className="text-xl font-bold text-foreground">Connexion indisponible</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        Vérifiez votre connexion internet, puis réessayez. Vos données restent
        en sécurité sur le serveur.
      </p>
      <a
        href="/espace-etudiant"
        className="mt-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
      >
        Réessayer
      </a>
    </div>
  );
}
