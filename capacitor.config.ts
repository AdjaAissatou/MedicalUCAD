import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Configuration Capacitor — application mobile « UCAD Medical » (étudiants).
 *
 * UCAD Medical est une application Next.js rendue côté serveur : il n'existe
 * pas d'export statique. L'app native charge donc le site **hébergé** via
 * `server.url`. Renseignez l'URL HTTPS de votre déploiement dans la variable
 * d'environnement CAPACITOR_SERVER_URL avant `npx cap sync`, par ex. :
 *
 *   CAPACITOR_SERVER_URL=https://medical.ucad.sn npx cap sync
 *
 * En développement, pointez-la vers votre PC sur le réseau local
 * (http://192.168.x.x:3000) et activez `cleartext` ci-dessous.
 */
const serverUrl = process.env.CAPACITOR_SERVER_URL;

const config: CapacitorConfig = {
  appId: "sn.edu.ucad.medical",
  appName: "UCAD Medical",
  // Dossier web local — requis par Capacitor même quand on charge `server.url`.
  webDir: "public",
  server: serverUrl
    ? {
        url: serverUrl,
        // Mettre à true UNIQUEMENT pour un serveur de dev en http:// local.
        cleartext: serverUrl.startsWith("http://"),
      }
    : undefined,
  plugins: {
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"],
    },
  },
};

export default config;
