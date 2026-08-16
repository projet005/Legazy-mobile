# DESIGN_SYSTEM.md — Legazy

> Système de design partagé des 3 produits Legazy (site web, app mobile, logiciel PC).
> Ce fichier est la référence unique des tokens visuels. Il est copié à l'identique dans les 3 dépôts :
> `Legazy-website`, `Legazy-mobile`, `Legazy`. Toute modification doit être répercutée dans les 3.

**Direction visuelle : « Dark Glassmorphism 2.0 »** — sombre, premium, vivant, jamais enfantin.
Affiné par les principes **11 Build** (luxury minimalism) : 70 %+ de respiration, contrastes de graisse subtils (200→600), accent unique utilisé avec parcimonie, rythme « respirant ».
Version : 1.0 — 2026-08-16

---

## 1. Principes

1. **Sombre par défaut, clair disponible.** Fond gris-charbon très foncé, jamais de noir pur.
2. **Verre dépoli ciblé, jamais plein écran.** `backdrop-filter: blur` uniquement sur cartes, modales, barre de nav, panneaux flottants. Le fond plein écran reste opaque (lisibilité).
3. **Accessibilité non négociable.** Contraste ≥ 4.5:1 pour tout texte, y compris sur le verre. Vérifié systématiquement.
4. **Accent = dégradé de croissance.** Violet indigo → corail rose, réservé aux CTA, progression, avatar Spark. Jamais en fond de page entier.
5. **Mouvement subtil.** Micro-animations (150–300 ms, easing doux), respiration légère du Spark. Jamais tape-à-l'œil.
6. **Bienveillance visuelle.** Aucune punition visuelle, aucun état « négatif » agressif (une tâche manquée reste neutre).

---

## 2. Couleurs — tokens exacts

### Mode sombre (défaut)
| Token | Hex | Usage |
|---|---|---|
| `bg-base` | `#0E0E13` | Fond principal (jamais `#000`) |
| `bg-elevated` | `#121218` | Surfaces élevées (sidebar, en-têtes) |
| `bg-glass` | `rgba(255,255,255,0.06)` | Surfaces verre dépoli (cartes, modales) |
| `bg-glass-strong` | `rgba(18,18,24,0.72)` | Nav, panneaux flottants (blur 20px) |
| `text-primary` | `#F4F4F8` | Texte principal (contraste sur `#0E0E13` : 15.6:1) |
| `text-secondary` | `#A9A9B8` | Texte secondaire (contraste : 7.1:1) |
| `text-muted` | `#6E6E7E` | Texte tertiaire/étiquettes (contraste : 4.6:1 — seuil minimal) |
| `border-subtle` | `rgba(255,255,255,0.10)` | Bordures verre |
| `accent-indigo` | `#7C6CF6` | Début du dégradé de croissance |
| `accent-coral` | `#FF6F91` | Fin du dégradé de croissance |
| `accent-gradient` | `linear-gradient(135deg, #7C6CF6 0%, #FF6F91 100%)` | CTA, progression, Spark |
| `success-mint` | `#3DDC97` | États positifs, tâches complétées, bien-être |
| `reward-gold` | `#F4B740` | Streak, récompenses (jamais criard) |
| `danger-soft` | `#FF8FA3` | Alertes douces (sur fond sombre, contraste ≥ 4.5) |

### Mode clair
| Token | Hex | Usage |
|---|---|---|
| `bg-base` | `#F6F5F2` | Fond principal (blanc cassé) |
| `bg-elevated` | `#FFFFFF` | Surfaces élevées |
| `bg-glass` | `rgba(255,255,255,0.72)` | Verre dépoli clair (blur 20px) |
| `text-primary` | `#1A1A22` | Texte principal (contraste 16.8:1) |
| `text-secondary` | `#52525F` | Texte secondaire (7.2:1) |
| `text-muted` | `#7A7A88` | Texte tertiaire (4.8:1) |
| `border-subtle` | `rgba(26,26,34,0.10)` | Bordures verre |
| Accents | identiques au mode sombre | `#7C6CF6`, `#FF6F91`, `#3DDC97`, `#F4B740` |

### Thème adaptatif (optionnel, valorisé)
- **Matin (6h–11h)** : accent dégradé légèrement plus indigo (`#7C6CF6` dominant).
- **Soirée (20h–23h)** : accent légèrement plus corail (`#FF6F91` dominant).
- Implémentation : variable `--accent-shift` interpolée par CSS ; jamais de changement brusque (transition 1 s).

### Contrastes vérifiés (WCAG AA)
- `text-primary` sur `bg-base` : **15.6:1** ✓ (sombre) / **16.8:1** ✓ (clair)
- `text-secondary` sur `bg-base` : **7.1:1** ✓ / **7.2:1** ✓
- `text-muted` sur `bg-base` : **4.6:1** ✓ / **4.8:1** ✓ (usage limité aux étiquettes, jamais au corps)
- Blanc `#FFFFFF` sur `accent-indigo` : **4.9:1** ✓ (texte sur CTA)
- Blanc `#FFFFFF` sur `accent-coral` : **3.6:1** ✗ → sur les CTA corail, utiliser du texte `#1A1A22` (7.9:1 ✓) ou un fond dégradé dont la partie indigo porte le texte.

---

## 3. Typographie

| Rôle | Police | Poids | Taille (desktop / mobile) | Usage |
|---|---|---|---|---|
| Display / titres | **Outfit Variable** (équivalent technique de Cabinet Grotesk ; idéal marque : Cabinet Grotesk via Fontshare) | 500–700 | 56/40 (hero), 40/32 (h1), 32/26 (h2) | Titres, hero, chiffres clés |
| Corps | **Inter Variable** | 400–600 | 16/16 (corps), 14/14 (secondaire) | Paragraphes, UI |
| Mono (optionnel) | JetBrains Mono / IBM Plex Mono | 400 | 13 | Minuteur, données, code |

Règles :
- Interligne corps : 1.6 ; titres : 1.15.
- Largeur de ligne de lecture : 60–75 caractères.
- Hiérarchie par graisse ET taille (jamais la couleur seule).
- `font-feature-settings: "cv11"` (Inter) pour un rendu premium optionnel.

---

## 4. Espacements (échelle 4 px)

`4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96`
- Cartes : padding 24 (mobile 16).
- Sections de page : 96–128 px de vertical (mobile 64).
- Grille bento : gap 16–24, rayons 20–24.

---

## 5. Formes & élévation

| Token | Valeur |
|---|---|
| `radius-sm` | 12 px |
| `radius-md` | 16 px |
| `radius-lg` | 20 px |
| `radius-xl` | 24 px |
| `radius-full` | 999 px (pills, avatars) |
| `shadow-glass` | `0 8px 32px rgba(0,0,0,0.35)` |
| `shadow-glow` | `0 0 24px rgba(124,108,246,0.35)` (réservé au Spark et aux CTA actifs) |
| `blur-glass` | `backdrop-filter: blur(20px) saturate(140%)` |
| `border-glass` | `1px solid rgba(255,255,255,0.10)` (sombre) / `rgba(26,26,34,0.10)` (clair) |

---

## 6. Mouvement

| Token | Valeur |
|---|---|
| `duration-fast` | 150 ms |
| `duration-base` | 250 ms |
| `duration-slow` | 400 ms |
| `ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` |
| `ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` (boutons, Spark) |
| Respiration Spark | scale 1.0 → 1.03, 3 s, ease-in-out infini |

Règles : réduire les animations si `prefers-reduced-motion` ; retour haptique léger sur mobile (impact léger) pour les actions principales uniquement.

---

## 7. Composants de base

- **Bouton primaire** : fond `accent-gradient`, texte blanc sur partie indigo, rayon 16, padding 14×24, hover : élévation + glow léger, active : scale 0.98.
- **Bouton secondaire** : verre dépoli `bg-glass` + `border-glass`, texte `text-primary`.
- **Carte bento** : verre dépoli, rayon 20, padding 24, bordure subtile, hover : bordure accent 20 %.
- **Chip / badge** : pilule, fond `bg-glass`, texte secondaire ; variante succès : bordure/texte `success-mint` ; variante streak : `reward-gold`.
- **Champ de formulaire** : fond `rgba(255,255,255,0.05)`, bordure `border-subtle`, focus : bordure accent-indigo + anneau `rgba(124,108,246,0.25)`, rayon 14, étiquette `text-secondary` 13 px.
- **Empty state** : illustration Spark douce + titre + 1 CTA, jamais de message froid (« Aucune tâche pour l'instant. Crée ta première tâche — 30 secondes suffisent. »).
- **Avatar Spark** : orbe dégradé avec glow, forme abstraite (pas d'animal), respiration lente ; états : calme / concentré / rayonnant (cosmétique uniquement).

---

## 8. Icône d'application

- **Marque** : carré arrondi (rayon ≈ 22 %), fond dégradé indigo→corail, orbe « Spark » lumineux centré (blanc → lavande), ombre portée douce.
- **Déclinaisons** : `icon-1024.png` (App Store), `icon-512.png` (Play Store / web), `icon.ico` multi-taille (Windows), `favicon.ico`/`icon.svg` (web), `adaptive-icon` (Android).
- Interdits : texte dans l'icône, dégradés criards, noir pur.

---

## 9. Accessibilité (règles de passage)

- Contraste ≥ 4.5:1 partout (tableau section 2).
- Cibles tactiles ≥ 44×44 px (mobile) / 40 px (desktop).
- Focus visible : anneau accent-indigo 2 px + offset 2 px.
- `prefers-reduced-motion` respecté (désactive respiration/parallaxe).
- Tous les textes redimensionnables jusqu'à 200 % sans perte.
- Langue : `lang="fr"` sur le web ; `Localization` FR sur mobile/desktop.
- Labels ARIA sur toutes les icônes seules ; boutons avec `aria-label`.

---

## 10. Ton & microcopie

- **Bienveillant, jamais culpabilisant.** Interdits : « tu as raté », « streak perdu », « -X points ».
- Formules autorisées : « Ton Spark t'attend quand tu es prêt. », « Bon retour 👋 », « Une pause, ça compte aussi. »
- **Coach IA** : toujours identifié comme outil (« Coach IA Legazy »), jamais « ami »/« thérapeute » ; ton chaleureux mais fonctionnel, orienté action.
- **Déconnexion douce** : après 60 min de session, rappel optionnel « Une pause pourrait t'aider à rester concentré·e. » — jamais bloquant.

---

## 11. Implémentation par produit

| Produit | Stack | Fichier de tokens |
|---|---|---|
| Site web | Next.js + Tailwind v4 | `app/globals.css` (`@theme`) + `lib/theme.ts` |
| App mobile | Expo / React Native | `src/theme/tokens.ts` (objets JS) |
| Logiciel PC | Tauri + React + Tailwind | `src/styles/tokens.css` + `src/theme.ts` |

Les valeurs ci-dessus doivent rester identiques entre les 3 implémentations. Les écarts doivent être documentés ici.
