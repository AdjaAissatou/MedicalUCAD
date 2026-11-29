import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { LoginForm } from "./login-form";
import { ShieldCheck, CalendarCheck, Pill, FileHeart } from "lucide-react";
import { UcadLogoMark } from "@/components/brand/ucad-logo";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Sécurisé & confidentiel",
    desc: "Données médicales protégées et tracées.",
  },
  {
    icon: CalendarCheck,
    title: "Rendez-vous simplifiés",
    desc: "Planification, créneaux et rappels.",
  },
  {
    icon: FileHeart,
    title: "Dossiers unifiés",
    desc: "Antécédents, consultations et examens.",
  },
  {
    icon: Pill,
    title: "Pharmacie intégrée",
    desc: "Ordonnances reliées au stock en temps réel.",
  },
];

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect("/tableau-de-bord");

  return (
    <main className="relative grid min-h-screen overflow-hidden lg:grid-cols-[1.05fr_1fr]">
      {/* ── Volet illustration (desktop) ─────────────────── */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#123b35] p-12 text-white lg:flex">
        <div className="aurora" aria-hidden>
          <span />
          <span />
          <span />
        </div>
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
          aria-hidden
        />
        {/* vignette basse pour la profondeur */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 80% at 50% 120%, rgba(0,0,0,0.35), transparent 60%)",
          }}
          aria-hidden
        />

        <div className="rise relative flex items-center gap-3">
          <div className="float flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-white/20">
            <UcadLogoMark className="h-8 w-8" />
          </div>
          <div>
            <p className="text-lg font-semibold leading-tight">
              UCAD <span className="text-gold">Medical</span>
            </p>
            <p className="text-sm text-white/60">Services Médicaux</p>
          </div>
        </div>

        <div
          className="rise relative space-y-8"
          style={{ animationDelay: "120ms" }}
        >
          <h1 className="text-[2.6rem] font-bold leading-[1.12] tracking-tight">
            La santé de la communauté
            <br />
            universitaire,{" "}
            <span className="text-gradient bg-clip-text">réinventée.</span>
          </h1>

          <ul className="space-y-3.5">
            {FEATURES.map((f) => (
              <li key={f.title} className="flex items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-gold ring-1 ring-white/15 backdrop-blur">
                  <f.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold leading-tight">{f.title}</p>
                  <p className="text-sm text-white/60">{f.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p
          className="rise relative text-sm text-white/45"
          style={{ animationDelay: "240ms" }}
        >
          © {new Date().getFullYear()} Université Cheikh Anta Diop de Dakar
        </p>
      </div>

      {/* ── Volet formulaire ─────────────────────────────── */}
      <div className="relative flex items-center justify-center bg-background p-6 sm:p-12">
        <div className="aurora opacity-40 lg:hidden" aria-hidden>
          <span />
          <span />
          <span />
        </div>

        <div className="rise relative w-full max-w-sm">
          {/* Marque (mobile) */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-lg shadow-primary/10 ring-1 ring-border">
              <UcadLogoMark className="h-8 w-8" />
            </div>
            <div>
              <p className="text-lg font-semibold leading-tight text-foreground">
                UCAD <span className="text-gold">Medical</span>
              </p>
              <p className="text-sm text-muted-foreground">Services Médicaux</p>
            </div>
          </div>

          <div className="glass-card rounded-2xl border border-border p-7 shadow-xl shadow-primary/5 sm:p-8">
            <h2 className="text-2xl font-bold text-foreground">
              Bon retour 👋
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Connectez-vous à votre espace de travail.
            </p>

            <div className="mt-7">
              <LoginForm />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
