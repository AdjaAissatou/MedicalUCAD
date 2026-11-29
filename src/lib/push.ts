import "server-only";
import crypto from "node:crypto";
import { prisma } from "./prisma";

/**
 * Notifications push mobiles via Firebase Cloud Messaging (API HTTP v1).
 *
 * Entièrement optionnel et « best-effort » : si la variable
 * FIREBASE_SERVICE_ACCOUNT n'est pas configurée, toutes les fonctions sont
 * des no-op. L'application fonctionne donc sans Firebase ; le push s'active
 * dès que vous renseignez les identifiants (voir docs/mobile.md).
 *
 * FIREBASE_SERVICE_ACCOUNT = le JSON du compte de service Firebase
 * (Paramètres du projet → Comptes de service → Générer une clé privée),
 * collé tel quel sur une seule variable d'environnement.
 */

type CompteService = {
  client_email: string;
  private_key: string;
  project_id: string;
  token_uri?: string;
};

let compteCache: CompteService | null | undefined;

function compteService(): CompteService | null {
  if (compteCache !== undefined) return compteCache;
  const brut = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!brut) {
    compteCache = null;
    return null;
  }
  try {
    const parsed = JSON.parse(brut) as CompteService;
    // Les clés privées collées en .env ont souvent des \n échappés.
    parsed.private_key = parsed.private_key.replace(/\\n/g, "\n");
    compteCache =
      parsed.client_email && parsed.private_key && parsed.project_id
        ? parsed
        : null;
  } catch {
    compteCache = null;
  }
  return compteCache;
}

/** Le push est-il configuré sur ce déploiement ? */
export function pushActif(): boolean {
  return compteService() !== null;
}

function base64url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

// Cache du jeton OAuth Google (valable ~1 h) pour éviter de le redemander.
let jetonCache: { valeur: string; expire: number } | null = null;

async function jetonAcces(compte: CompteService): Promise<string | null> {
  if (jetonCache && jetonCache.expire > Date.now() + 60_000) {
    return jetonCache.valeur;
  }
  const tokenUri = compte.token_uri || "https://oauth2.googleapis.com/token";
  const maintenant = Math.floor(Date.now() / 1000);
  const entete = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const corps = base64url(
    JSON.stringify({
      iss: compte.client_email,
      scope: "https://www.googleapis.com/auth/firebase.messaging",
      aud: tokenUri,
      iat: maintenant,
      exp: maintenant + 3600,
    })
  );
  const signature = base64url(
    crypto.sign(
      "RSA-SHA256",
      Buffer.from(`${entete}.${corps}`),
      compte.private_key
    )
  );
  const assertion = `${entete}.${corps}.${signature}`;

  const rep = await fetch(tokenUri, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  if (!rep.ok) return null;
  const data = (await rep.json()) as { access_token?: string; expires_in?: number };
  if (!data.access_token) return null;
  jetonCache = {
    valeur: data.access_token,
    expire: Date.now() + (data.expires_in ?? 3600) * 1000,
  };
  return data.access_token;
}

/**
 * Envoie une notification push à tous les appareils enregistrés d'un compte.
 * Supprime automatiquement les jetons invalides (appareil désinstallé).
 * Ne lève jamais : les erreurs sont silencieuses (notification best-effort).
 */
export async function envoyerPushAuCompte(
  userId: string,
  data: { titre: string; message?: string; lien?: string }
): Promise<void> {
  const compte = compteService();
  if (!compte) return;

  try {
    const appareils = await prisma.appareilPush.findMany({
      where: { userId },
      select: { token: true },
    });
    if (appareils.length === 0) return;

    const jeton = await jetonAcces(compte);
    if (!jeton) return;

    const url = `https://fcm.googleapis.com/v1/projects/${compte.project_id}/messages:send`;
    const lien = data.lien ?? "/espace-etudiant/notifications";

    await Promise.all(
      appareils.map(async ({ token }) => {
        try {
          const rep = await fetch(url, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${jeton}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              message: {
                token,
                notification: {
                  title: data.titre,
                  body: data.message ?? "",
                },
                data: { lien },
                android: {
                  priority: "high",
                  notification: { sound: "default", channel_id: "ucad-medical" },
                },
                apns: {
                  payload: { aps: { sound: "default" } },
                },
              },
            }),
          });
          // Jeton périmé/désinscrit → on le retire pour ne plus réessayer.
          if (rep.status === 404 || rep.status === 400) {
            await prisma.appareilPush
              .deleteMany({ where: { token } })
              .catch(() => {});
          }
        } catch {
          /* best-effort par appareil */
        }
      })
    );
  } catch {
    /* best-effort global */
  }
}
