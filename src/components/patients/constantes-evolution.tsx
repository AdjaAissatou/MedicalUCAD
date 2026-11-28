import type { ReactNode } from "react";
import { Activity } from "lucide-react";
import { ConstanteChart, type PointC } from "./constante-chart";

export type ConstanteVitale = {
  date: Date;
  poids: number | null;
  temperature: number | null;
  tensionArt: string | null;
  pouls: number | null;
};

/** Parse une tension « 12/8 » → { sys, dia }. */
function parseTension(s: string | null): { sys: number; dia: number } | null {
  if (!s) return null;
  const m = s
    .trim()
    .match(/^(\d+(?:[.,]\d+)?)\s*[/.]\s*(\d+(?:[.,]\d+)?)$/);
  if (!m) return null;
  return {
    sys: Number(m[1].replace(",", ".")),
    dia: Number(m[2].replace(",", ".")),
  };
}

/**
 * Courbes d'évolution des constantes vitales d'un patient, calculées à partir
 * de ses consultations. Une courbe n'apparaît que si la constante a été
 * mesurée au moins deux fois.
 */
export function ConstantesEvolution({
  consultations,
}: {
  consultations: ConstanteVitale[];
}) {
  const cons = [...consultations].sort(
    (a, b) => a.date.getTime() - b.date.getTime()
  );
  const label = (d: Date) =>
    d.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "2-digit",
    });

  const serie = (pick: (c: ConstanteVitale) => number | null): PointC[] =>
    cons
      .map((c) => ({ label: label(c.date), v: pick(c) }))
      .filter((p): p is PointC => p.v != null);

  const poids = serie((c) => c.poids);
  const temperature = serie((c) => c.temperature);
  const pouls = serie((c) => c.pouls);

  const tens = cons
    .map((c) => ({ label: label(c.date), t: parseTension(c.tensionArt) }))
    .filter((x): x is { label: string; t: { sys: number; dia: number } } => !!x.t);
  const sys: PointC[] = tens.map((x) => ({ label: x.label, v: x.t.sys }));
  const dia: PointC[] = tens.map((x) => ({ label: x.label, v: x.t.dia }));

  const cartes: ReactNode[] = [];
  if (poids.length >= 2)
    cartes.push(
      <ConstanteChart
        key="poids"
        titre="Poids"
        unite="kg"
        lignes={[{ cle: "poids", points: poids }]}
        decimals={1}
      />
    );
  if (sys.length >= 2)
    cartes.push(
      <ConstanteChart
        key="ta"
        titre="Tension artérielle"
        unite="cmHg"
        lignes={[
          { cle: "sys", nom: "Sys", points: sys },
          { cle: "dia", nom: "Dia", points: dia },
        ]}
        decimals={0}
      />
    );
  if (temperature.length >= 2)
    cartes.push(
      <ConstanteChart
        key="temp"
        titre="Température"
        unite="°C"
        lignes={[{ cle: "temp", points: temperature }]}
        decimals={1}
      />
    );
  if (pouls.length >= 2)
    cartes.push(
      <ConstanteChart
        key="pouls"
        titre="Pouls"
        unite="bpm"
        lignes={[{ cle: "pouls", points: pouls }]}
        decimals={0}
      />
    );

  if (cartes.length === 0) return null;

  return (
    <div>
      <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
        <Activity className="h-4 w-4 text-primary" /> Évolution des constantes
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">{cartes}</div>
    </div>
  );
}
