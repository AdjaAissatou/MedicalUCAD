"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { ajusterStock, supprimerMedicament } from "@/app/actions/medicaments";
import { Minus, Plus, MoreVertical, Pencil, Trash2 } from "lucide-react";

const LARGEUR = 176; // w-44

export function StockActions({ id }: { id: string }) {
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
    if (r) setCoords({ top: r.bottom + 4, left: Math.max(8, r.right - LARGEUR) });
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      const t = e.target as Node;
      if (menuRef.current?.contains(t) || btnRef.current?.contains(t)) return;
      setOpen(false);
    }
    function onClose() {
      setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    window.addEventListener("scroll", onClose, true);
    window.addEventListener("resize", onClose);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("scroll", onClose, true);
      window.removeEventListener("resize", onClose);
    };
  }, [open]);

  return (
    <div className="flex items-center justify-end gap-1">
      <button
        onClick={() => startTransition(() => ajusterStock(id, -1))}
        disabled={pending}
        aria-label="Retirer une unité"
        className="flex h-7 w-7 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40 cursor-pointer"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <button
        onClick={() => startTransition(() => ajusterStock(id, 1))}
        disabled={pending}
        aria-label="Ajouter une unité"
        className="flex h-7 w-7 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40 cursor-pointer"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>

      <button
        ref={btnRef}
        onClick={ouvrir}
        disabled={pending}
        aria-label="Plus d'actions"
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40 cursor-pointer"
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
            className="reveal-scale z-[100] w-44 rounded-lg border border-border bg-card p-1.5 text-left shadow-lg"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                router.push(`/pharmacie/${id}/modifier`);
              }}
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-foreground hover:bg-muted cursor-pointer"
            >
              <Pencil className="h-4 w-4" />
              Modifier
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                if (confirm("Supprimer ce médicament du catalogue ?")) {
                  setOpen(false);
                  startTransition(() => supprimerMedicament(id));
                }
              }}
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-destructive hover:bg-destructive/10 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              Supprimer
            </button>
          </div>,
          document.body
        )}
    </div>
  );
}
