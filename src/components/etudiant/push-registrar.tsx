"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Capacitor } from "@capacitor/core";

/**
 * Enregistre l'appareil pour les notifications push — **uniquement dans
 * l'app mobile native** (Capacitor). Sur le web/PWA, ne fait rien (le plugin
 * n'est importé que sur plateforme native).
 *
 * Flux : demande l'autorisation → enregistre auprès de FCM/APNs → envoie le
 * jeton à /api/push/register. Un appui sur la notification ouvre le lien.
 */
export function PushRegistrar() {
  const router = useRouter();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let annule = false;

    (async () => {
      try {
        const { PushNotifications } = await import(
          "@capacitor/push-notifications"
        );

        let perm = await PushNotifications.checkPermissions();
        if (perm.receive === "prompt" || perm.receive === "prompt-with-rationale") {
          perm = await PushNotifications.requestPermissions();
        }
        if (perm.receive !== "granted" || annule) return;

        await PushNotifications.addListener("registration", async (jeton) => {
          try {
            await fetch("/api/push/register", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                token: jeton.value,
                plateforme: Capacitor.getPlatform(),
              }),
            });
          } catch {
            /* réessaiera au prochain lancement */
          }
        });

        // Appui sur une notification → navigation vers le lien fourni.
        await PushNotifications.addListener(
          "pushNotificationActionPerformed",
          (action) => {
            const lien = action.notification.data?.lien;
            if (typeof lien === "string" && lien.startsWith("/")) {
              router.push(lien);
            }
          }
        );

        await PushNotifications.register();
      } catch {
        /* plugin indisponible : on ignore silencieusement */
      }
    })();

    return () => {
      annule = true;
    };
  }, [router]);

  return null;
}
