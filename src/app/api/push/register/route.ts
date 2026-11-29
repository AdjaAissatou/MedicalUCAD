import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export const runtime = "nodejs";

const PLATEFORMES = new Set(["android", "ios", "web"]);

/**
 * Enregistre le jeton push FCM/APNs de l'appareil courant pour le compte
 * connecté. Appelé par l'app mobile (Capacitor) après autorisation.
 */
export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ erreur: "Non authentifié" }, { status: 401 });
  }

  let body: { token?: unknown; plateforme?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ erreur: "Corps invalide" }, { status: 400 });
  }

  const token = typeof body.token === "string" ? body.token.trim() : "";
  const plateforme =
    typeof body.plateforme === "string" && PLATEFORMES.has(body.plateforme)
      ? body.plateforme
      : "android";

  if (token.length < 10) {
    return NextResponse.json({ erreur: "Jeton manquant" }, { status: 400 });
  }

  // Upsert : un jeton appartient à un seul compte (réassigné si l'appareil
  // change d'utilisateur).
  await prisma.appareilPush.upsert({
    where: { token },
    create: { token, plateforme, userId: user.id },
    update: { plateforme, userId: user.id },
  });

  return NextResponse.json({ ok: true });
}

/** Désinscrit l'appareil (déconnexion / révocation). */
export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ erreur: "Non authentifié" }, { status: 401 });
  }

  let body: { token?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ erreur: "Corps invalide" }, { status: 400 });
  }

  const token = typeof body.token === "string" ? body.token.trim() : "";
  if (token) {
    await prisma.appareilPush.deleteMany({
      where: { token, userId: user.id },
    });
  }
  return NextResponse.json({ ok: true });
}
