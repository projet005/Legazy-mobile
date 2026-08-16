# Legazy — App mobile (iOS & Android)

> **Organise ton présent. Construis ta legazy.**
> Application mobile Legazy (React Native / Expo) — organisation scolaire + mieux-être, un seul compte partagé avec le site web et le logiciel PC.

## Fonctionnalités (section 4 du brief produit)

- **Vue « Aujourd'hui »** — répond à « qu'est-ce que je fais maintenant ? »
- **Tâches + sous-étapes** — découpage assisté par le Coach IA (outil, jamais un ami)
- **Mode Focus / Pomodoro** — 25/5, les pauses comptent aussi
- **Focus Party** — coaccountability en direct avec de vrais amis (présence temps réel via Supabase Realtime, sans caméra ni micro)
- **Check-in d'humeur** — un tap, jamais obligatoire
- **Journal guidé** — prompts courts, privé par défaut
- **Spark** — avatar cosmétique non punitif (aucune perte, aucune pénalité)
- **Respirations guidées** — 2 minutes, entre deux cours
- **Ressources d'aide** — lignes d'écoute jeunesse par région, toujours visibles
- **Mode hors-ligne** — tâches/journal consultables sans connexion (AsyncStorage), synchronisation au retour du réseau
- **Réglages prudents < 18 ans** — date de naissance à l'inscription, groupes fermés uniquement
- **Portail parental optionnel** — résumé partagé (jamais le détail du journal), désactivable

## Prérequis

- Node.js 20+ et npm
- Un appareil/simulateur iOS ou Android, ou l'app **Expo Go**
- (Optionnel) un projet Supabase pour la synchro — sans lui, l'app tourne en **mode démo** (données locales)

## Démarrage

```bash
npm install
cp .env.example .env        # remplir avec les vraies valeurs Supabase
npm run start               # lancer Expo, scanner le QR code avec Expo Go
```

Commandes utiles :

```bash
npm run ios                 # simulateur iOS (macOS requis)
npm run android             # émulateur Android
npm run web                 # version web (debug)
npm run typecheck           # vérification TypeScript
```

## Build de production (EAS)

```bash
npm install -g eas-cli
eas login
eas build --platform ios
eas build --platform android
```

La config de base est dans `app.json` (bundle IDs `app.legazy.mobile`, icônes, splash sombre `#0E0E13`, schéma `legazy://` pour les redirections OAuth).

## Structure

```
app/                     # écrans (expo-router)
  (tabs)/                # Aujourd'hui, Tâches, Focus, Mieux-être, Profil
  onboarding.tsx         # premier lancement (bienvenue + config)
  connexion.tsx          # email/mot de passe + Google
  inscription.tsx        # date de naissance obligatoire
  focus-party.tsx        # salle de présence partagée (Realtime)
  resources.tsx          # lignes d'écoute jeunesse
src/
  theme/                 # tokens du DESIGN_SYSTEM.md (tokens.ts, ThemeProvider)
  components/ui.tsx      # Card, Button, Chip, Field, SparkAvatar
  lib/supabase.ts        # client Supabase (env EXPO_PUBLIC_*)
  lib/storage.ts         # persistance hors-ligne + ressources d'aide
  lib/ics.ts             # export .ics (RFC 5545)
```

## Variables d'environnement

Voir [`.env.example`](./.env.example) : `EXPO_PUBLIC_SUPABASE_URL` et `EXPO_PUBLIC_SUPABASE_ANON_KEY` (préfixe `EXPO_PUBLIC_` = exposées côté client ; n'y mettez jamais la clé service).

## Schéma Supabase

Toutes les tables, politiques RLS, buckets et la configuration d'authentification sont dans [`SUPABASE_SETUP.md`](../SUPABASE_SETUP.md) (dépôt racine de l'écosystème).

## Garde-fou éthique

Le Coach IA est un outil de planification, jamais un ami ou un thérapeute. En cas de détresse, l'app redirige vers les ressources humaines. Aucune notification culpabilisante (« streak perdu » est interdit dans le code), aucun dark pattern.

## Licence

Propriétaire — © 2026 Legazy. Tous droits réservés.
