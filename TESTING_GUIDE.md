# 🧪 Guide de Test - Nouvelles Fonctionnalités Premium

Ce guide vous explique comment tester les 3 nouvelles fonctionnalités majeures implémentées sur Eventify.

> **Pré-requis** : Assurez-vous que votre serveur de développement tourne et que les assets sont compilés.
> ```bash
> php artisan serve
> npm run dev
> ```

---

## 1. Expérience Utilisateur Premium (Midnight Theme) ✨
L'interface a été transformée avec un thème "Midnight Blue" et des effets de verre (Glassmorphism) animés.

**Comment tester :**
1. Naviguez sur la page d'accueil ou le tableau de bord.
2. Observez le fond d'écran qui n'est plus noir uni mais un dégradé profond.
3. survolez les cartes (ex: sur la page `/dashboard`) ou les boutons. Vous devriez voir :
   - Un effet de "shimmer" (reflet lumineux) qui traverse la carte.
   - Une animation de soulèvement (float).
   - Une ombre portée colorée dynamique.

---

## 2. Dynamic Pricing (Tarification Dynamique) 💸
Cette fonctionnalité permet de créer des billets "Early Bird" qui se distinguent des billets standards.

**Comment tester :**
1. Connectez-vous en tant qu'**Organisateur**.
2. Allez sur **Créer un événement** (`/events/create`).
3. Remplissez les **Étape 1** et **Étape 2** avec des données fictives.
4. À l'**Étape 3 (Final Sync)**, descendez à la section "Revenue Protocol".
5. Entrez un "Standard Price" (ex: `100`).
6. Cochez **"Enable Early Bird Dynamic Pricing"**.
7. Remplissez les champs apparus :
   - **EB Price** : Mettez un prix réduit (ex: `50`).
   - **Limit** : Mettez une petite quantité (ex: `10`).
8. Validez en cliquant sur "Initialize Nexus".
9. Une fois redirigé, allez voir la page de l'événement. Vous devriez voir **deux types de billets** disponibles à l'achat : "Early Bird Access" et "General Admission".

---

## 3. Mode Kiosque (Scanner QR) 📱
Une interface dédiée pour les tablettes à l'entrée des événements.

**Comment tester :**
1. Connectez-vous en tant qu'**Organisateur**.
2. Accédez directement à l'URL : `http://127.0.0.1:8000/kiosk/scanner`
3. **Interface** : Vous verrez une interface sombre, épurée, faite pour économiser la batterie et être lisible.
4. **Simulation** : Comme vous n'avez pas de caméra active ni de vrai QR Code sous la main, utilisez les boutons de simulation en bas :
   - Cliquez sur **"Simulate Valid"** : Écran vert + Bip de succès positif + Incrémentation du compteur.
   - Cliquez sur **"Simulate Invalid"** : Écran rouge + Buzzer d'erreur.

---

## Résumé Technique des Modifications
- **Frontend** : Ajout de `framer-motion` pour les animations, refonte de `GlassCard.jsx`, nouvelles couleurs dans `tailwind.config.js`.
- **Backend** : Migration DB pour les prix, Logique de création de tickets multiples dans `EventsController`.
- **Routes** : Nouvelle route `/kiosk/scanner`.
