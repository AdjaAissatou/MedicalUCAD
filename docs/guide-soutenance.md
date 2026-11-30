# Guide de soutenance — UCAD Medical

Tout ce qu'il faut pour **présenter** le projet : pitch, plan de diapositives (avec notes de l'orateur), scénario de démonstration en direct, questions probables et check-list.

---

## 1. Fiche express

**Pitch (30 secondes)**
> UCAD Medical est une plateforme qui digitalise le service médical de l'UCAD. Elle remplace les dossiers papier par un système unique et sécurisé : dossiers médicaux, rendez-vous avec créneaux, consultations, orientations, examens de laboratoire et pharmacie. Chaque rôle (secrétaire, médecin, infirmier, laborantin, pharmacien, direction, administrateur) a son espace, et les étudiants disposent d'une application mobile pour gérer leur santé. Le tout respecte la confidentialité des données de santé et trace chaque action.

**Chiffres clés** : 8 rôles · 11 modules · 17 entités · web + mobile · 5 spécialités médicales.

**Pile** : Next.js 16 · React 19 · Prisma · PostgreSQL · Tailwind · Capacitor (mobile) · TypeScript.

---

## 2. Plan de présentation (≈ 15 diapositives)

> Durée cible : 15–20 min + démo. Les **notes** sont ce que vous dites ; le titre est ce qui est à l'écran.

**Diapo 1 — Page de titre**
UCAD Medical · votre nom · filière · encadrant · date.
*Note : « Je vais vous présenter UCAD Medical, une plateforme de gestion des services médicaux de l'Université Cheikh Anta Diop. »*

**Diapo 2 — Contexte**
Le service médical de l'UCAD : beaucoup d'étudiants et de personnels, **tout sur papier**.
*Note : pertes de dossiers, délais, pas de statistiques, RDV informels, aucune traçabilité.*

**Diapo 3 — Problématique**
« Comment doter le service médical d'un système unique, sécurisé et simple ? »
*Note : poser clairement la question à laquelle le projet répond.*

**Diapo 4 — Objectifs**
Centraliser les dossiers · dématérialiser les RDV · outiller les soins · relier prescription et pharmacie · portail étudiant · pilotage · sécurité.

**Diapo 5 — Les acteurs**
Schéma des 8 rôles et de leurs espaces (soins / accueil / pharmacie / administration / direction / patient).
*Note : insister sur la séparation des espaces = confidentialité.*

**Diapo 6 — Architecture**
Reprendre le schéma `flowchart` du cahier des charges (clients → app Next.js → base ; push mobile).
*Note : application rendue côté serveur, une seule base, notifications vers le mobile.*

**Diapo 7 — Modèle de données**
Le diagramme entités-relations (17 entités).
*Note : montrer Patient ↔ Dossier ↔ (antécédents, allergies, vaccinations), et Ordonnance ↔ Médicament.*

**Diapo 8 — Fonctionnalité phare : dossiers & accueil**
Création par le secrétariat, import en masse, saisie rapide, accès portail automatique pour l'étudiant.
*Note : « le médecin ne crée pas de dossier, il le consulte » = règle métier forte.*

**Diapo 9 — Fonctionnalité phare : rendez-vous**
Créneaux **proposés** (pas de saisie à l'aveugle), fermeture le dimanche, conflits bloqués.
*Note : capture d'écran de la grille de créneaux.*

**Diapo 10 — Soins : consultations, orientations, examens**
Constantes vitales + courbes d'évolution ; orientations ; examens traités par le laborantin.

**Diapo 11 — Ordonnances ↔ Pharmacie**
Le médecin prescrit depuis le dossier ; le pharmacien délivre → **stock décrémenté automatiquement**.

**Diapo 12 — Portail étudiant & mobile**
Application installable (PWA / Capacitor), notifications push, dossier et RDV en self-service.

**Diapo 13 — Sécurité & confidentialité**
RBAC, mots de passe hachés, changement forcé à la 1re connexion, anti-force brute, **journal d'audit**, direction/admin sans données nominatives, visée **CDP**.

**Diapo 14 — Pilotage (Direction)**
Tableau de bord d'indicateurs agrégés et anonymisés.

**Diapo 15 — Démonstration / Conclusion / Perspectives**
Lancer la démo live. Perspectives : facturation, téléconsultation, interconnexion.

---

## 3. Scénario de démonstration (live)

> Avant la démo : `npm run db:seed` puis `npm run dev`. Mot de passe commun : **`passer123`**. Astuce : sur la page de connexion, les **boutons de démonstration remplissent les identifiants en un clic**.

**Parcours recommandé (≈ 6 min), raconté comme une histoire :**

1. **Secrétaire** (`secretaire@ucad.edu.sn`)
   - Montrer le tableau de bord, puis **créer un dossier** (saisie rapide, avec email → accès portail auto).
   - Planifier un **rendez-vous** : choisir un médecin, une date → la grille de **créneaux disponibles** s'affiche ; choisir un créneau ; montrer le récapitulatif « Prêt à être planifié ».

2. **Étudiant** (`aissatou.faye@ucad.edu.sn`)
   - Portail : prochain RDV, « Mon dossier ».
   - **Prendre un rendez-vous chez la gynécologue** → sélecteur de créneaux.
   - Montrer l'invite d'**installation de l'application** (mobile).

3. **Médecin** (`medecin@ucad.edu.sn`)
   - Ouvrir un dossier patient, saisir une **consultation** (constantes), montrer la **courbe d'évolution**.
   - **Prescrire une ordonnance** depuis le dossier.

4. **Pharmacien** (`pharmacie@ucad.edu.sn`)
   - Ouvrir l'ordonnance et la **délivrer** → montrer que le **stock diminue**.

5. **Direction** (`direction@ucad.edu.sn`)
   - Tableau de bord **agrégé** (RDV par statut, consultations par mois), **sans aucun nom**.

6. **Administrateur** (`admin@ucad.edu.sn`)
   - Gestion des utilisateurs + **journal d'audit** (traçabilité).

**Bonus si le temps le permet :** se connecter avec un **nouveau compte** → la plateforme **force le changement de mot de passe** (page dédiée).

---

## 4. Points forts à mettre en avant

- **Règles métier réelles** (pas une maquette) : seul le secrétariat crée les dossiers ; seul le médecin prescrit ; dispensation = stock décrémenté.
- **UX soignée** : créneaux proposés au lieu de deviner, récapitulatifs, états vides, thème clair/sombre.
- **Sécurité sérieuse** : RBAC, audit, changement de mot de passe forcé, anti-force brute.
- **Confidentialité par conception** : espaces séparés, direction/admin sans nominatif (esprit CDP).
- **Multi-plateforme** : web + mobile (PWA/Capacitor) avec notifications push.
- **Qualité logicielle** : TypeScript, source unique de vérité pour les droits, validations revalidées serveur.

---

## 5. Questions probables & réponses

**« Pourquoi pas une simple base Excel / un logiciel existant ? »**
Excel ne gère ni les droits par rôle, ni la confidentialité, ni la traçabilité, ni le self-service étudiant, ni le lien prescription–stock. Un progiciel générique n'épouse pas les règles de l'UCAD.

**« Les données de santé, c'est sensible — comment les protégez-vous ? »**
Mots de passe hachés, sessions signées, accès strictement par rôle, journal d'audit, et séparation des espaces : la direction et l'administrateur ne voient aucune donnée nominative. Conformité visée avec la CDP.

**« Comment les étudiants obtiennent-ils un compte ? »**
Automatiquement : quand le secrétariat enregistre un étudiant avec son email institutionnel, un accès au portail est créé avec un mot de passe provisoire, changé de force à la première connexion.

**« Que se passe-t-il si deux personnes réservent le même créneau ? »**
Les créneaux déjà pris ne sont pas proposés, et le serveur **revalide** la disponibilité au moment de la confirmation : le conflit est bloqué.

**« Est-ce prêt pour la production ? »**
Le schéma est compatible PostgreSQL ; il reste l'hébergement, la configuration (secret de session, Firebase pour le push) et les comptes développeur pour les stores — détaillés dans `docs/mobile.md`.

**« Pourquoi le médecin ne peut-il pas créer un dossier ? »**
C'est une règle d'organisation de l'UCAD : l'accueil (secrétariat) enregistre les patients ; les soignants consultent et soignent. Cela évite les doublons et clarifie les responsabilités.

**« Technologies ? Pourquoi Next.js ? »**
Rendu serveur (rapide et sûr), un seul langage (TypeScript) du front au back, Server Actions pour la logique métier, et le même code sert le web et la coque mobile.

---

## 6. Check-list avant la soutenance

- [ ] `git pull` · `npm install` · `npm run db:push` · `npm run db:seed` · `npm run dev`.
- [ ] Vérifier la connexion avec chaque compte de démonstration.
- [ ] Préparer les onglets : connexion, portail étudiant, dossier patient.
- [ ] Tester la démo **de bout en bout** une fois, chronométrée.
- [ ] Prévoir une **capture d'écran de secours** de chaque étape (au cas où la démo live échoue).
- [ ] Mode sombre testé (si vous le montrez).
- [ ] Diapositives exportées en PDF (indépendant du réseau).
- [ ] Charger l'ordinateur ; prévoir l'adaptateur vidéo.

---

## 7. Conseils de présentation

- **Racontez un parcours** (un patient, de l'accueil à la pharmacie) plutôt que de lister des écrans.
- Montrez **une règle métier** en action (la dispensation qui décrémente le stock marque les esprits).
- Assumez le périmètre : dites clairement ce qui est fait et ce qui est en perspective.
- Gardez la démo **courte et répétée** ; parlez en montrant, ne lisez pas l'écran.
- Terminez sur les **perspectives** (production, téléconsultation, interconnexion) : cela montre de la hauteur.

> Bonne soutenance ! Ce guide accompagne le `docs/cahier-des-charges.md`.
