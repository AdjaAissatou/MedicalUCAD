# Cahier des charges — UCAD Medical

**Plateforme de gestion des services médicaux de l'Université Cheikh Anta Diop de Dakar**

| | |
|---|---|
| **Projet** | UCAD Medical — digitalisation du service médical universitaire |
| **Maître d'ouvrage** | Service médical de l'UCAD (Dakar, Sénégal) |
| **Type** | Application web responsive + application mobile (étudiants) |
| **Version du document** | 1.0 |
| **Statut** | Prototype fonctionnel complet |

---

## 1. Présentation du projet

### 1.1 Contexte

L'Université Cheikh Anta Diop de Dakar accueille des dizaines de milliers d'étudiants et un personnel nombreux (enseignants, administratifs, agents). Son service médical assure consultations, suivi des dossiers, orientations vers des spécialistes, examens et dispensation de médicaments.

Aujourd'hui, **l'ensemble des dossiers est géré sur papier**. Il en résulte :

- des pertes et doublons de dossiers ;
- des délais à retrouver l'historique d'un patient ;
- aucune visibilité sur l'activité (statistiques, pilotage) ;
- une prise de rendez-vous informelle, sources de conflits de créneaux ;
- une traçabilité quasi inexistante des actes et des accès.

### 1.2 Problématique

> Comment doter le service médical de l'UCAD d'un **système d'information unique, sécurisé et simple**, qui remplace le papier, fluidifie le parcours de soin et respecte la confidentialité des données de santé ?

### 1.3 Objectifs

**Objectif général :** concevoir et réaliser une plateforme numérique de gestion des services médicaux de l'UCAD.

**Objectifs spécifiques :**

1. Centraliser les **dossiers médicaux** (étudiants et personnels).
2. Dématérialiser la **prise de rendez-vous** avec gestion des créneaux.
3. Outiller les **actes de soin** : consultations, constantes, orientations, examens.
4. Relier la **prescription** à la **pharmacie** (stock et dispensation).
5. Offrir aux **étudiants** un portail self-service (mobile inclus).
6. Donner à la **direction** un tableau de bord de pilotage anonymisé.
7. Garantir **sécurité, confidentialité et traçabilité** des données de santé.

---

## 2. Périmètre

### 2.1 Inclus

- Gestion des comptes et des rôles (authentification, habilitations).
- Dossiers patients structurés (antécédents, allergies, vaccinations, groupe sanguin).
- Rendez-vous avec créneaux disponibles et contrôle des conflits.
- Consultations (constantes vitales, diagnostic, traitement).
- Orientations vers spécialistes/structures.
- Demandes et résultats d'examens (laboratoire).
- Ordonnances reliées au stock de la pharmacie.
- Portail étudiant (dossier, RDV, suivi, notifications) + application mobile (PWA / Capacitor).
- Supervision (indicateurs agrégés) pour la direction.
- Export PDF (dossier, ordonnance), journal d'audit.

### 2.2 Hors périmètre (à ce stade)

- Facturation / paiement en ligne.
- Interconnexion avec un système national de santé.
- Téléconsultation vidéo.
- Gestion des stocks hors médicaments (consommables, matériel).

---

## 3. Acteurs et rôles

La plateforme sépare logiquement cinq espaces : **soins · accueil/dossiers · pharmacie · administration · direction**, plus le **portail patient**.

| Rôle | Espace d'accueil | Peut faire | Ne peut pas |
|---|---|---|---|
| **Administrateur** | Administration | Gérer les comptes et rôles, consulter le journal d'audit | Accéder aux données médicales nominatives |
| **Direction** | Supervision | Voir les indicateurs agrégés | Voir des données nominatives |
| **Secrétaire (accueil)** | Tableau de bord | **Créer/modifier les dossiers**, import en masse, saisie rapide, planifier les RDV | Réaliser des actes médicaux |
| **Médecin** | Tableau de bord | Consulter les dossiers, consultations, orientations, examens, **prescrire** | Créer un dossier patient |
| **Infirmier** | Tableau de bord | Consulter les dossiers, consultations, orientations, examens | Créer un dossier, prescrire |
| **Laborantin** | Examens | Traiter les demandes d'examens, saisir les résultats | Accéder aux autres modules |
| **Pharmacien** | Tableau de bord | Gérer le stock, **dispenser** les ordonnances | Prescrire |
| **Étudiant / Personnel (patient)** | Portail étudiant | Voir son dossier, prendre RDV, suivre ses soins, notifications | Accéder aux espaces du personnel |

> **Patients** = étudiants, personnels (enseignants, administratifs, agents) et externes. Les étudiants disposent d'un **accès self-service automatique** ; les enseignants relèvent d'un centre de santé dédié.

---

## 4. Besoins fonctionnels

### F1 — Authentification & sécurité d'accès
- Connexion par email institutionnel + mot de passe.
- **Mot de passe provisoire** à la création (ex. `passer123`) → **changement obligatoire à la première connexion** (page dédiée, impossible à contourner).
- Protection anti-force brute (limitation des tentatives par IP + email).
- Sessions signées, expiration automatique, déconnexion.
- Redirection vers l'espace correspondant au rôle (habilitations).

### F2 — Gestion des utilisateurs (Administrateur)
- Créer, modifier, activer/désactiver un compte.
- Spécialité **dépendante du rôle** (ex. liste de spécialités pour un médecin).
- Journal d'audit de tous les accès et modifications sensibles.

### F3 — Dossiers patients (Secrétaire)
- Créer un dossier (étudiant / personnel / autre) avec numéro de dossier unique.
- **Import en masse** (CSV/Excel) et **saisie rapide** multi-fiches (toutes les informations : matricule, identité, sexe, naissance, téléphone, email, faculté, groupe sanguin).
- **Création automatique de l'accès portail** pour un étudiant dès qu'un email institutionnel est renseigné.
- Recherche de dossiers. Dossier structuré : antécédents, allergies, vaccinations.
- Soignants (médecin/infirmier) : **recherche et consultation** du dossier, **sans création**.

### F4 — Rendez-vous
- Prise de RDV (secrétaire pour un patient, ou étudiant pour lui-même).
- **Proposition des créneaux disponibles** du médecin (pas de saisie « à l'aveugle ») : horaires d'ouverture (lun–sam 08h–17h), **fermeture le dimanche**, créneaux déjà pris et passés masqués.
- Contrôle des conflits (médecin et patient) revalidé côté serveur.
- Cycle de vie : Planifié → Confirmé → Terminé / Annulé / Absent (transitions contrôlées).

### F5 — Consultations
- Enregistrer une consultation : **constantes vitales** (tension, température, pouls, poids…), diagnostic, traitement.
- Historique et **courbes d'évolution** des constantes.

### F6 — Orientations
- Orienter un patient vers un spécialiste ou une structure externe, avec motif et suivi d'état.

### F7 — Examens (Laboratoire)
- Le soignant prescrit une demande d'examen (biologie, imagerie…).
- Le laborantin traite la demande et **saisit le résultat** ; cycle Demandé → En cours → Terminé.

### F8 — Ordonnances & Pharmacie
- Le **médecin** prescrit depuis le dossier d'un patient (une ordonnance est toujours rattachée à un patient).
- Lignes d'ordonnance (médicament, posologie, durée).
- Le **pharmacien** délivre l'ordonnance : **décrément atomique du stock**, traçabilité du dispensateur.
- Gestion du stock de médicaments (seuils, péremption).

### F9 — Portail étudiant / patient
- Accueil (prochain RDV, aperçu santé).
- Mon dossier, mes consultations (suivi), prise de RDV, profil.
- **Notifications** (RDV confirmé, résultat d'examen, ordonnance…).
- Application mobile installable (PWA) et packagée (Capacitor) avec **notifications push**.

### F10 — Supervision (Direction)
- Indicateurs **agrégés et anonymisés** : RDV par statut, consultations par mois, volumes.
- Aucune donnée nominative.

### F11 — Transverses
- **Export PDF** du dossier médical et des ordonnances.
- **Traçabilité** par dossier (qui a consulté/modifié).
- Notifications in-app + push mobile.

---

## 5. Besoins non-fonctionnels

| Catégorie | Exigence |
|---|---|
| **Sécurité** | RBAC strict par rôle ; mots de passe hachés (bcrypt) ; sessions signées (HMAC) ; secret de session obligatoire en production ; anti-force brute ; **journal d'audit** horodaté. |
| **Confidentialité** | Séparation des espaces ; l'administrateur (technique) et la direction n'accèdent pas aux données médicales nominatives ; conformité visée **CDP** (Commission de protection des données personnelles, Sénégal). |
| **Ergonomie / UX** | Interface claire, cohérente, en français ; parcours guidés ; états vides explicites ; retours d'erreur lisibles ; récapitulatifs avant action. |
| **Accessibilité** | Contrastes conformes **WCAG 2.1 AA**, focus visible, navigation clavier, libellés ARIA, respect de `prefers-reduced-motion`. |
| **Responsive & mobile** | Du mobile au desktop ; thème clair/sombre ; app installable (PWA) et native (Capacitor). |
| **Performance** | Rendu serveur (SSR), chargement ciblé des données, revalidation. |
| **Fiabilité** | Opérations critiques transactionnelles (ex. décrément de stock) ; validations **revalidées côté serveur**. |
| **Portabilité** | Base **SQLite** en développement, **PostgreSQL** en production (même schéma). |
| **Maintenabilité** | Source unique de vérité pour les habilitations ; composants réutilisables ; code typé (TypeScript). |

---

## 6. Architecture technique

### 6.1 Pile technologique

| Couche | Technologie |
|---|---|
| Framework web | **Next.js 16** (App Router, Server Actions, SSR) |
| UI | **React 19**, **Tailwind CSS v4**, design system maison |
| Accès données | **Prisma 6** (ORM) |
| Base de données | **SQLite** (dev) / **PostgreSQL** (prod) |
| Authentification | Sessions signées HMAC + **bcrypt** |
| PDF | @react-pdf/renderer |
| Mobile | **PWA** (manifest + service worker) + **Capacitor** (Android/iOS) + **FCM** (push) |
| Langage | **TypeScript** |

### 6.2 Schéma d'architecture

```mermaid
flowchart TB
    subgraph Clients
      W[Navigateur web<br/>personnel & direction]
      M[App mobile / PWA<br/>étudiants]
    end
    subgraph App["Application Next.js (SSR + Server Actions)"]
      AUTH[Authentification & RBAC]
      MOD[Modules métier<br/>dossiers · RDV · soins · pharmacie]
      API[Endpoints<br/>PDF · push · créneaux]
    end
    DB[(Base de données<br/>Prisma)]
    PUSH[[FCM / APNs]]

    W --> App
    M --> App
    App --> DB
    App -- notifications --> PUSH
    PUSH --> M
```

### 6.3 Modèle de données (entités principales)

```mermaid
erDiagram
    User ||--o{ RendezVous : "médecin"
    User ||--o{ Consultation : "médecin"
    User ||--o{ Ordonnance : "prescrit"
    User ||--o| Patient : "compte étudiant"
    User ||--o{ AppareilPush : "appareils"
    Patient ||--|| DossierMedical : "possède"
    Patient ||--o{ RendezVous : ""
    Patient ||--o{ Consultation : ""
    Patient ||--o{ Orientation : ""
    Patient ||--o{ DemandeExamen : ""
    DossierMedical ||--o{ AntecedentMedical : ""
    DossierMedical ||--o{ Allergie : ""
    DossierMedical ||--o{ Vaccination : ""
    DemandeExamen ||--o| ResultatExamen : ""
    Ordonnance ||--o{ LigneOrdonnance : ""
    Medicament ||--o{ LigneOrdonnance : ""
    User ||--o{ JournalAudit : "trace"
```

Entités : `User`, `Patient`, `DossierMedical`, `AntecedentMedical`, `Allergie`, `Vaccination`, `RendezVous`, `Consultation`, `Orientation`, `DemandeExamen`, `ResultatExamen`, `Medicament`, `Ordonnance`, `LigneOrdonnance`, `Notification`, `AppareilPush`, `JournalAudit`.

### 6.4 Exemple de flux — prise de rendez-vous

```mermaid
sequenceDiagram
    actor E as Étudiant
    participant A as Application
    participant S as Serveur (créneaux)
    participant DB as Base
    E->>A: choisit médecin + date
    A->>S: créneaux disponibles ?
    S->>DB: RDV du médecin ce jour
    DB-->>S: créneaux occupés
    S-->>A: créneaux libres (hors dimanche/passés)
    A-->>E: affiche les créneaux
    E->>A: choisit un créneau + confirme
    A->>S: réserver (revalidation conflits)
    S->>DB: crée le RDV + notifie
    S-->>E: confirmation
```

---

## 7. Règles de gestion (extraits)

1. **Un dossier n'est créé que par le secrétariat.** Les soignants le consultent mais ne le créent pas.
2. **Une ordonnance est toujours rattachée à un patient** et prescrite par un médecin ; sa dispensation décrémente le stock de façon atomique.
3. **Le service est fermé le dimanche** ; les RDV ne peuvent être pris que sur un créneau libre (lun–sam, 08h–17h).
4. **Les états ne reviennent pas en arrière** (un RDV/examen terminé ou annulé ne se rouvre pas).
5. **Première connexion = changement de mot de passe obligatoire**, pour tous les rôles.
6. **La direction et l'administrateur ne voient aucune donnée médicale nominative.**
7. **Toute action sensible est journalisée** (auteur, cible, horodatage).

---

## 8. Livrables

- Application web responsive (personnel, direction, administration).
- Portail patient + application mobile (PWA / Capacitor).
- Base de données et jeu de données de démonstration.
- Documentation : ce cahier des charges, guide mobile (`docs/mobile.md`), guide de soutenance (`docs/guide-soutenance.md`).
- Code source versionné (Git).

---

## 9. Chiffres du prototype (jeu de démonstration)

| Indicateur | Valeur |
|---|---|
| Comptes utilisateurs | 12 (8 rôles) |
| Médecins (spécialités) | 5 (générale, odontologie, gynécologie, ophtalmologie, psychiatrie) |
| Patients | 5 |
| Rendez-vous | 6 |
| Consultations | 5 |
| Médicaments en stock | 6 |
| Entités du modèle de données | 17 |

> Document de référence du projet UCAD Medical. Il accompagne la soutenance (voir `docs/guide-soutenance.md`).
