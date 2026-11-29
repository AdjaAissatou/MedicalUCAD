# 📱 Application mobile UCAD Medical — Capacitor & publication sur les stores

Ce guide explique comment transformer l'espace étudiant en **application
native Android & iOS** avec [Capacitor](https://capacitorjs.com), activer les
**notifications push**, et **publier sur Google Play et l'App Store**.

> **Ce qui est déjà fait dans le code** (rien à refaire) :
> - `capacitor.config.ts` — configuration de l'app (`appId = sn.edu.ucad.medical`).
> - Enregistrement des appareils : `POST /api/push/register` + modèle `AppareilPush`.
> - Envoi des push relié aux notifications : `src/lib/push.ts` (FCM HTTP v1),
>   appelé automatiquement par `notifierPatient()` (RDV, résultats, ordonnances…).
> - Composant d'enregistrement natif : `PushRegistrar` (monté dans l'espace étudiant).
>
> **Ce qui dépend de vous** (comptes + machine), détaillé ci-dessous :
> comptes développeur, projet Firebase, hébergement HTTPS, et un **Mac** pour iOS.

---

## 0. Prérequis (à prévoir)

| Élément | Pourquoi | Coût |
|---|---|---|
| **Hébergement HTTPS** du site (Vercel, VPS, serveur UCAD…) | L'app native charge le site en ligne (Next.js SSR, pas d'export statique) | Variable |
| **Projet Firebase** | Envoyer les notifications push (FCM pour Android **et** iOS) | Gratuit |
| **Compte Google Play Console** | Publier sur Android | 25 $ (une fois) |
| **Compte Apple Developer** | Publier sur iOS | 99 $/an |
| **Un Mac avec Xcode** | Obligatoire pour compiler/signer iOS | — |
| Android Studio (Windows/Mac/Linux) | Compiler/signer Android | Gratuit |

---

## 1. Héberger le site et pointer l'app dessus

L'app mobile est une coque qui affiche votre site hébergé. Déployez d'abord
UCAD Medical en HTTPS (ex. `https://medical.ucad.sn`), puis indiquez cette URL
à Capacitor via une variable d'environnement **au moment du `cap sync`** :

```bash
# .env (ou variable shell)
CAPACITOR_SERVER_URL=https://medical.ucad.sn
```

> En développement, vous pouvez pointer vers votre PC sur le réseau local :
> `CAPACITOR_SERVER_URL=http://192.168.1.20:3000` (le mode `cleartext` http
> s'active automatiquement). Le téléphone doit être sur le même Wi-Fi.

---

## 2. Ajouter les plateformes natives

Sur votre machine de build, à la racine du projet :

```bash
npm install
npx cap add android      # crée le dossier android/
npx cap add ios          # crée le dossier ios/ (Mac uniquement)

# À chaque changement d'URL ou de config :
CAPACITOR_SERVER_URL=https://medical.ucad.sn npx cap sync
```

> Les dossiers `android/` et `ios/` sont **générés** : on ne les versionne pas
> ici (ils sont dans `.gitignore`). Chaque développeur les régénère avec
> `npx cap add`.

---

## 3. Configurer Firebase (notifications push)

1. [console.firebase.google.com](https://console.firebase.google.com) → **Créer un projet**.
2. **Ajouter une app Android** : package name = `sn.edu.ucad.medical`.
   Téléchargez **`google-services.json`** → placez-le dans `android/app/`.
3. **Ajouter une app iOS** : bundle id = `sn.edu.ucad.medical`.
   Téléchargez **`GoogleService-Info.plist`** → ajoutez-le dans Xcode (dossier `App`).
4. **Côté serveur** (pour envoyer les push) : Paramètres du projet →
   **Comptes de service** → *Générer une nouvelle clé privée* → un fichier JSON.
   Copiez tout son contenu dans la variable d'environnement de votre hébergeur :

   ```bash
   FIREBASE_SERVICE_ACCOUNT={"type":"service_account","project_id":"...", ... }
   ```

   > Tant que cette variable n'est pas définie, le push est **désactivé** (aucune
   > erreur) : les notifications restent visibles dans l'app, sans alerte mobile.

5. **iOS seulement** : dans la console Firebase → Cloud Messaging → importez votre
   **clé d'authentification APNs** (`.p8`) générée sur le portail Apple Developer
   (Keys → Apple Push Notifications service).

Côté natif, le plugin est déjà déclaré. Pour Android, vérifiez que le plugin
Google Services est bien appliqué (Capacitor 6 le gère via `cap sync` ; sinon
suivez la [doc push Capacitor](https://capacitorjs.com/docs/apis/push-notifications#android)).

---

## 4. Icône & écran de démarrage

Placez un logo carré `assets/icon.png` (1024×1024) et `assets/splash.png`
(2732×2732), puis :

```bash
npm i -D @capacitor/assets
npx capacitor-assets generate
```

---

## 5. Compiler & publier — Android (Google Play)

```bash
CAPACITOR_SERVER_URL=https://medical.ucad.sn npx cap sync android
npx cap open android      # ouvre Android Studio
```

Dans Android Studio :
1. **Build → Generate Signed Bundle / APK → Android App Bundle (.aab)**.
2. Créez un **keystore** (gardez-le précieusement : il signe toutes les MAJ).
3. Récupérez le fichier `.aab`.

Sur [Google Play Console](https://play.google.com/console) :
1. Créez l'application, remplissez la fiche (description, captures, politique de
   confidentialité — **obligatoire pour une app de santé**).
2. Déclaration **Data safety** : indiquez les données médicales collectées.
3. Importez le `.aab` sur une piste **Test interne**, validez, puis promouvez en
   **Production**.

---

## 6. Compiler & publier — iOS (App Store) — *Mac requis*

```bash
CAPACITOR_SERVER_URL=https://medical.ucad.sn npx cap sync ios
npx cap open ios          # ouvre Xcode
```

Dans Xcode :
1. **Signing & Capabilities** : sélectionnez votre équipe Apple Developer, ajoutez
   la capability **Push Notifications** + **Background Modes → Remote notifications**.
2. **Product → Archive**, puis **Distribute App → App Store Connect**.

Sur [App Store Connect](https://appstoreconnect.apple.com) :
1. Créez la fiche app, captures, **politique de confidentialité**.
2. Remplissez les **App Privacy** (données de santé).
3. Soumettez pour revue (prévoir quelques jours ; Apple est strict sur la santé).

---

## 7. Récapitulatif des variables d'environnement

| Variable | Où | Rôle |
|---|---|---|
| `CAPACITOR_SERVER_URL` | build mobile (`cap sync`) | URL HTTPS du site chargé par l'app |
| `FIREBASE_SERVICE_ACCOUNT` | serveur hébergé | Envoi des push (JSON du compte de service) |
| `DATABASE_URL`, `SESSION_SECRET` | serveur hébergé | Déjà requis par l'app web |

---

## 8. Tester le push de bout en bout

1. Déployez le serveur avec `FIREBASE_SERVICE_ACCOUNT` défini.
2. Installez l'app sur un téléphone réel (le push ne marche pas sur simulateur iOS),
   connectez-vous avec un compte **étudiant** → acceptez l'autorisation de notifications.
3. Vérifiez en base : une ligne apparaît dans `AppareilPush` pour ce compte.
4. Déclenchez une notification (ex. le secrétaire confirme un RDV, un résultat
   d'examen est validé) → le téléphone reçoit une alerte, et l'appui ouvre la page.

---

## ⚠️ Conformité santé

UCAD Medical traite des **données médicales**. Avant publication, prévoyez :
une **politique de confidentialité** publique, une base de **consentement**, le
**chiffrement en transit** (HTTPS — déjà le cas) et au repos, et une revue
juridique (au Sénégal : **CDP** — Commission de protection des données
personnelles). Les stores exigent ces éléments pour les apps de santé.
