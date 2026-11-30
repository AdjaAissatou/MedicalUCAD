"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  basculerActivation,
  supprimerUtilisateur,
} from "@/app/actions/utilisateurs";
import { MoreVertical, Pencil, Power, Trash2 } from "lucide-react";

const LARGEUR = 192; // w-48

export function UtilisateurActions({
  id,
  actif,
  estMoi,
}: {
  id: string;
  actif: boolean;
  estMoi: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(
    null
  );
  const [pending, startTransition] = useTransition();
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  function ouvrir() {
    if (open) {
      setOpen(false);
      return;
    }
    const r = btnRef.current?.getBoundingClientRect();
    if (r) {
      setCoords({
        top: r.bottom + 4,
        left: Math.max(8, r.right - LARGEUR),
      });
    }
    setOpen(true);
  }

  // Fermeture : clic extérieur, défilement, redimensionnement, Échap.
  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      const t = e.target as Node;
      if (
        menuRef.current?.contains(t) ||
        btnRef.current?.contains(t)
      )
        return;
      setOpen(false);
    }
    function onClose() {
      setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    window.addEventListener("scroll", onClose, true);
    window.addEventListener("resize", onClose);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("scroll", onClose, true);
      window.removeEventListener("resize", onClose);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const itemClass =
    "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted cursor-pointer";

  return (
    <>
      <button
        ref={btnRef}
        onClick={ouvrir}
        disabled={pending}
        className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50 cursor-pointer"
        aria-label="Actions"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <MoreVertical className="h-4 w-4" />
      </button>

      {open &&
        coords &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{ position: "fixed", top: coords.top, left: coords.left }}
            className="reveal-scale z-[100] w-48 rounded-lg border border-border bg-card p-1.5 text-left shadow-lg"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                router.push(`/administration/utilisateurs/${id}/modifier`);
              }}
              className={`${itemClass} text-foreground`}
            >
              <Pencil className="h-4 w-4" />
              Modifier
            </button>

            {!estMoi && (
              <>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() =>
                    startTransition(async () => {
                      setOpen(false);
                      await basculerActivation(id);
                    })
                  }
                  className={`${itemClass} text-foreground`}
                >
                  <Power className="h-4 w-4" />
                  {actif ? "Désactiver" : "Réactiver"}
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    if (
                      confirm(
                        "Supprimer définitivement cet utilisateur ? Cette action est irréversible."
                      )
                    ) {
                      setOpen(false);
                      startTransition(() => supprimerUtilisateur(id));
                    }
                  }}
                  className={`${itemClass} text-destructive hover:bg-destructive/10`}
                >
                  <Trash2 className="h-4 w-4" />
                  Supprimer
                </button>
              </>
            )}
          </div>,
          document.body
        )}
    </>
  );
}
