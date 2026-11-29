"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn, initiales } from "@/lib/utils";
import { logoutAction } from "@/app/actions/auth";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Home,
  CalendarDays,
  FileHeart,
  Stethoscope,
  User,
  Bell,
  LogOut,
} from "lucide-react";
import { UcadLogoMark } from "@/components/brand/ucad-logo";
import type { SessionUser } from "@/lib/session";

const NAV = [
  { href: "/espace-etudiant", label: "Accueil", icon: Home, exact: true },
  { href: "/espace-etudiant/rendez-vous", label: "Rendez-vous", icon: CalendarDays },
  { href: "/espace-etudiant/dossier", label: "Dossier", icon: FileHeart },
  { href: "/espace-etudiant/consultations", label: "Suivi", icon: Stethoscope },
  { href: "/espace-etudiant/profil", label: "Profil", icon: User },
];

function actif(pathname: string, href: string, exact?: boolean) {
  return exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");
}

export function EtudiantShell({
  user,
  children,
  notifications = 0,
}: {
  user: SessionUser;
  children: React.ReactNode;
  notifications?: number;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen app-canvas">
      {/* En-tête */}
      <header className="sticky top-0 z-20 border-b border-border bg-card/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/espace-etudiant" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white ring-1 ring-border">
              <UcadLogoMark className="h-6 w-6" />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-bold text-foreground">
                UCAD <span className="text-gold">Medical</span>
              </span>
              <span className="block text-[11px] text-muted-foreground">
                Espace étudiant
              </span>
            </span>
          </Link>

          {/* Nav desktop */}
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map(({ href, label, icon: Icon, exact }) => {
              const a = actif(pathname, href, exact);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    a
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/espace-etudiant/notifications"
              className="relative flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Notifications"
            >
              <Bell className="h-[18px] w-[18px]" />
              {notifications > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">
                  {notifications > 9 ? "9+" : notifications}
                </span>
              )}
            </Link>
            <ThemeToggle className="h-8 w-8" />
            <span className="hidden sm:flex flex-col items-end leading-tight">
              <span className="whitespace-nowrap text-sm font-medium text-foreground">
                {user.prenom} {user.nom}
              </span>
              <span className="text-[11px] text-muted-foreground">Étudiant</span>
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
              {initiales(user.prenom, user.nom)}
            </span>
            <form action={logoutAction}>
              <button
                type="submit"
                aria-label="Se déconnecter"
                className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-destructive cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Contenu */}
      <main
        key={pathname}
        className="reveal-fade mx-auto max-w-5xl px-4 pb-28 pt-6 sm:px-6 lg:pb-10"
      >
        {children}
      </main>

      {/* Barre d'onglets mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-3xl items-stretch justify-around">
          {NAV.map(({ href, label, icon: Icon, exact }) => {
            const a = actif(pathname, href, exact);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors",
                  a ? "text-primary" : "text-muted-foreground"
                )}
                aria-current={a ? "page" : undefined}
              >
                <Icon className={cn("h-5 w-5", a && "scale-110")} />
                {label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
