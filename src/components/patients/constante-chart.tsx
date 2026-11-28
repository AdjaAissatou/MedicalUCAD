"use client";

import { useState } from "react";

export type PointC = { label: string; v: number };
export type LigneC = { cle: string; nom?: string; points: PointC[] };

const COULEURS = ["var(--chart-1)", "var(--chart-2)"];

// Repère de dessin (unités viewBox ; mise à l'échelle uniforme → points ronds).
const W = 300;
const H = 80;
const PAD = { l: 6, r: 6, t: 12, b: 12 };
const innerW = W - PAD.l - PAD.r;
const innerH = H - PAD.t - PAD.b;

export function ConstanteChart({
  titre,
  unite,
  lignes,
  decimals = 0,
}: {
  titre: string;
  unite: string;
  lignes: LigneC[];
  decimals?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const fmt = (v: number) =>
    v.toLocaleString("fr-FR", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

  const n = Math.max(...lignes.map((l) => l.points.length));
  const toutes = lignes.flatMap((l) => l.points.map((p) => p.v));
  let min = Math.min(...toutes);
  let max = Math.max(...toutes);
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const marge = (max - min) * 0.18;
  min -= marge;
  max += marge;

  const x = (i: number) =>
    n <= 1 ? PAD.l + innerW / 2 : PAD.l + (i / (n - 1)) * innerW;
  const y = (v: number) => PAD.t + innerH * (1 - (v - min) / (max - min));
  const seg = n > 1 ? innerW / (n - 1) : innerW;

  const labels = lignes[0]?.points ?? [];

  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-xs font-medium text-muted-foreground">{titre}</p>
        <div className="flex items-baseline gap-2">
          {lignes.map((l, i) => {
            const dernier = l.points[l.points.length - 1]?.v;
            return (
              <span
                key={l.cle}
                className="text-sm font-semibold"
                style={{ color: COULEURS[i] }}
              >
                {lignes.length > 1 && (
                  <span className="mr-0.5 text-[10px] font-normal text-muted-foreground">
                    {l.nom}
                  </span>
                )}
                {dernier != null ? fmt(dernier) : "—"}
              </span>
            );
          })}
          <span className="text-[10px] text-muted-foreground">{unite}</span>
        </div>
      </div>

      <div className="relative mt-1.5">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Évolution ${titre}`}>
          {hover !== null && (
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1={PAD.t - 4}
              y2={H - PAD.b + 4}
              stroke="var(--border)"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          )}
          {lignes.map((l, li) => (
            <g key={l.cle}>
              <path
                d={l.points
                  .map((p, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${y(p.v)}`)
                  .join(" ")}
                fill="none"
                stroke={COULEURS[li]}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              {l.points.map((p, i) => (
                <circle
                  key={i}
                  cx={x(i)}
                  cy={y(p.v)}
                  r={hover === i ? 4 : 2.5}
                  fill={COULEURS[li]}
                />
              ))}
            </g>
          ))}
          {/* Zones de survol (une colonne par point). */}
          {Array.from({ length: n }).map((_, i) => (
            <rect
              key={i}
              x={x(i) - seg / 2}
              y={0}
              width={seg}
              height={H}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            />
          ))}
        </svg>

        {hover !== null && labels[hover] && (
          <div
            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 -translate-y-full rounded-md border border-border bg-card px-2 py-1 text-[11px] leading-tight shadow-md"
            style={{ left: `${(x(hover) / W) * 100}%` }}
          >
            <p className="font-medium text-foreground">{labels[hover].label}</p>
            {lignes.map((l, i) => (
              <p key={l.cle} style={{ color: COULEURS[i] }}>
                {lignes.length > 1 ? `${l.nom} ` : ""}
                {l.points[hover] != null ? fmt(l.points[hover].v) : "—"} {unite}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
