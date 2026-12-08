# Fridge Fuzz, version 2 : conception

Date : 8 décembre 2026
Point de départ : le prototype jouable (branche `main`, commit 128dbea).

## Intention

Fridge Fuzz est un jeu idle mobile (Expo / React Native). Le joueur incarne une moisissure
qui colonise le frigo d'un colocataire, Max, parti en vacances. Max rentre au bout de
3 jours et nettoie tout ; la moisissure garde son ADN et recommence (« rebirth »).

Le prototype a validé la boucle et le rythme idle. La version 2 en fait un jeu publiable :
un vrai parcours d'entrée (chargement, menu), de la variété d'une partie à l'autre, une
progression longue, du son, et le modèle économique (pubs + achat « Sans pub »).

Le jeu est international : anglais par défaut, traduit en français, espagnol, allemand,
portugais et italien ; toute clé non traduite retombe sur l'anglais.

## Objectifs

1. **Écran de chargement** au lancement, pendant le chargement des polices, des sons et de la
   sauvegarde.
2. **Menu principal** : Continuer, Nouvelle partie, Collection, Boutique, Réglages. Le même
   menu est accessible en jeu.
3. **Frigos aléatoires** : chaque partie tire ses 8 aliments dans une réserve, sans jamais
   reproduire une combinaison déjà jouée.
4. **Difficulté croissante** à chaque retour de Max, compensée par l'ADN.
5. **Skins** de frigo et souches de moisissure : aléatoires à chaque partie, ou choisies par
   le joueur s'il les a débloquées avec de l'ADN.
6. **Son** : musique de fond en boucle et bruitages.
7. **Pubs et boutique** : pubs imposées à des moments précis, pubs récompensées au choix,
   achat « Sans pub ».
8. **Nouveau look du frigo**, choisi par le propriétaire du projet parmi 2 ou 3 directions.

## Non-objectifs (pour cette version)

- Brancher les vraies pubs (AdMob) et les vrais achats (RevenueCat / stores) : on code
  derrière une interface, avec de fausses pubs et de faux achats qui marchent dans Expo Go.
  Le branchement réel se fera quand les comptes développeur existeront.
- Notifications push (« Max rentre dans 1 h ») : prévues dans les réglages, codées plus tard.
- Plusieurs emplacements de sauvegarde : une seule partie à la fois.
- Cosmétiques payants en argent réel.

## Anti-objectifs (ce qui serait un échec même si ça marche)

- Une pub au lancement de l'app, pendant le jeu, ou pendant la toute première partie.
- Un rythme qui redevient « clicker » : la progression doit rester surtout hors ligne.
- Une partie après rebirth plus facile que la précédente, ou au contraire bloquante.
- Une interface générique (cartes arrondies, dégradés décoratifs) : le jeu garde son
  identité « intérieur de frigo », étiquettes, post-it, affichage à points.
- Des sons qui fatiguent : rien de strident, des bruitages courts, une musique discrète.

## Contraintes

- Expo SDK 58, React Native 0.88, TypeScript. Navigation avec **Expo Router** (règle du
  projet, `AGENTS.md`), routes dans `src/app/`.
- Doit tourner dans **Expo Go** (donc pas de module natif hors Expo pour l'instant).
- Le serveur de développement cloud ne peut joindre ni expo.dev ni les sites de sons libres :
  les essais visuels se font en version web.
- Musique Suno : le compte du propriétaire est en offre gratuite, sans droit commercial.
  La musique générée maintenant sert au prototype ; elle devra être régénérée avec un
  abonnement Pro avant la publication.
- Toutes les chaînes visibles passent par `src/i18n` (6 langues).

## Approches envisagées

**Sons**
- A. Générer : musique avec Suno, bruitages avec ElevenLabs. Original, mais consomme des
  crédits et demande des abonnements payants pour l'usage commercial.
- B. Sons libres existants (Kenney, Freesound CC0) : gratuits, mais génériques et à
  télécharger par le propriétaire.
- C. Synthétiser en code : gratuit, unique, réglable ; faible pour la musique.
- **Retenu (choix du propriétaire) : musique Suno, bruitages synthétisés en code.**

**Pubs et achats**
- Pub imposée quand Max rentre et à chaque nouvelle partie (sauf la toute première).
- Pubs récompensées au choix : ×2 sur les gains hors ligne, coupure de courant prolongée.
- « Sans pub » à 2,99 € : supprime les pubs imposées et donne les récompenses sans vidéo.
- **Retenu par le propriétaire.** (0,99 € a été envisagé ; 2,99 € retenu sur conseil.)

**Cosmétiques**
- Skins aléatoires à chaque partie, ou débloqués avec de l'ADN : le propriétaire veut les
  deux et m'a laissé décider de l'articulation (voir ci-dessous).

## Ce qui est décidé

### Parcours

```
Lancement ─► Chargement ─► Menu principal ─┬─► Continuer ─► Jeu
                                            ├─► Nouvelle partie ─► (avertissement si sauvegarde) ─► pub* ─► Jeu
                                            ├─► Collection
                                            ├─► Boutique
                                            └─► Réglages
Jeu ─► bouton menu ─► même menu (Continuer = revenir au jeu)
Jeu ─► Max rentre ─► post-it ─► pub* ─► nouveau frigo
* sauf « Sans pub », et jamais lors de la toute première partie
```

- **Chargement** : logo « Fridge Fuzz » et une barre qui se couvre de moisissure à mesure
  que les polices, les sons et la sauvegarde se chargent.
- **Nouvelle partie** avec une sauvegarde existante : avertissement « Ta partie actuelle sera
  effacée, avec ton ADN » et deux boutons (annuler / effacer et recommencer).
- **Charger sa partie** = Continuer (un seul emplacement).

### Frigos aléatoires

- Réserve d'environ **32 aliments**, répartis en **8 paliers** de rareté (4 par palier).
  Le palier fixe le coût, la production et le temps de colonisation (les valeurs actuelles
  du prototype servent de référence par palier).
- Chaque partie tire **un aliment par palier** (4^8 = 65 536 combinaisons).
- Une combinaison déjà jouée n'est jamais retirée (historique des combinaisons dans la
  sauvegarde). L'aliment d'un palier change aussi par rapport à la partie précédente.
- Chaque aliment a son illustration SVG, sa moisissure (couleurs) et son nom dans les 6 langues.

### Difficulté croissante

- À chaque rebirth, les coûts des aliments et des mutations sont multipliés par
  `1,25 ^ nombre de rebirths`.
- L'ADN compense. Le réglage est validé par la simulation : avec un joueur qui passe
  4 fois par jour, chaque partie doit atteindre au moins un palier de plus que la
  précédente, sans jamais tout débloquer le premier jour.

### ADN et cosmétiques

- Deux compteurs : **ADN total** (donne le bonus de production, ne baisse jamais) et
  **ADN disponible** (se dépense en cosmétiques). Dépenser de l'ADN ne fait donc jamais
  perdre de production.
- **Collection** : skins de frigo (ex. frigo de camping, frigo de resto, frigo vintage) et
  souches de moisissure (palettes de couleurs appliquées à toutes les moisissures).
- Par défaut, chaque partie tire un skin de frigo au hasard parmi ceux débloqués. Le joueur
  peut en fixer un dans la Collection.
- Prix en ADN réglés pour débloquer environ un cosmétique toutes les 2 ou 3 parties.

### Son

- Musique : une boucle Suno (lo-fi calme, bourdonnement de frigo), volume réglable.
- Bruitages synthétisés en code (fichiers WAV générés par un script Node versionné) :
  tapotement, colonisation, achat, mutation, coupure de courant, retour de Max, bouton.
- Lecture avec `expo-audio`. La musique se coupe quand l'app passe en arrière-plan.

### Réglages

- Langue (par défaut celle du téléphone, sinon choix parmi les 6).
- Volume de la musique, bruitages oui/non, vibrations oui/non.
- Notifications : interrupteur présent mais désactivé (« bientôt »).
- Restaurer les achats.
- Crédits (musique, polices).

### Boutique

- « Sans pub » 2,99 € (achat unique), et Restaurer les achats.
- Interface `Purchases` et `Ads` avec une implémentation factice (dialogue « fausse pub,
  3 s ») pour Expo Go. Le branchement réel (react-native-google-mobile-ads, RevenueCat)
  se fera dans une version suivante, avec une development build.

### Look du frigo

- 2 ou 3 directions visuelles, montrées en captures avant de coder ; le propriétaire choisit.
- Les skins de frigo de la Collection sont des variantes de la direction choisie.

## Laissé au builder

- Le choix exact des 32 aliments et leurs illustrations, dans le style actuel (trait encré,
  aplats, ombre portée).
- Les valeurs exactes de difficulté et de prix en ADN, tant que la simulation respecte les
  critères ci-dessus.
- Le format de la sauvegarde v2. Une sauvegarde v1 du prototype peut être ignorée (pas
  encore de joueurs).
- La conception sonore précise des bruitages.

## Décisions prises par Claude (à vérifier)

- Le « Sans pub » donne aussi les récompenses des vidéos sans les regarder.
- Pas de pub imposée pendant la toute première partie.
- Les cosmétiques coûtent de l'ADN disponible, séparé de l'ADN total qui donne le bonus.
- Un seul emplacement de sauvegarde.
- Notifications reportées.
