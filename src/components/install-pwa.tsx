"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, Share, X } from "lucide-react";

type PromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/**
 * Invite d'installation de la PWA (« Ajouter à l'écran d'accueil »).
 * Masquée si l'app est déjà installée ou l'invite rejetée. Sur iOS (pas de
 * beforeinstallprompt), affiche les instructions Safari.
 */
export function InstallPwa() {
  const [prompt, setPrompt] = useState<PromptEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let ignorer = false;
    try {
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone ===
          true;
      ignorer =
        standalone || localStorage.getItem("ucad-install-ferme") === "1";
    } catch {
      ignorer = true;
    }
    if (ignorer) return;

    let actif = true;
    const ua = window.navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) {
      // Affichage différé, hors du corps synchrone de l'effet.
      const t = setTimeout(() => {
        if (actif) {
          setIos(true);
          setVisible(true);
        }
      }, 0);
      return () => {
        actif = false;
        clearTimeout(t);
      };
    }

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as PromptEvent);
      setVisible(true);
    };
    const onInstalled = () => setVisible(false);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!visible) return null;

  function fermer() {
    setVisible(false);
    try {
      localStorage.setItem("ucad-install-ferme", "1");
    } catch {
      /* ignore */
    }
  }

  async function installer() {
    if (!prompt) return;
    await prompt.prompt();
    await prompt.userChoice;
    setVisible(false);
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-primary/20 bg-primary/5 p-4">
      <button
        type="button"
        onClick={fermer}
        aria-label="Fermer"
        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted"
      >
        <X className="h-4 w-4" />
      </button>
      <div className="flex items-start gap-3 pr-6">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Download className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="font-medium text-foreground">Installer l’application</p>
          {ios ? (
            <p className="mt-0.5 text-sm text-muted-foreground">
              Dans Safari, touchez{" "}
              <Share className="inline h-3.5 w-3.5 align-text-bottom" /> Partager,
              puis « Sur l’écran d’accueil ».
            </p>
          ) : (
            <p className="mt-0.5 text-sm text-muted-foreground">
              Ajoutez UCAD Medical à votre écran d’accueil : accès rapide, en
              plein écran, comme une appli.
            </p>
          )}
          {!ios && (
            <Button type="button" size="sm" className="mt-2.5" onClick={installer}>
              <Download className="h-4 w-4" />
              Installer
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
