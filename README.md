# Gravel Noël

Le jeu de plateforme 3D de Noël du club cyclo BikeXplore.

**Jouer : https://jpdu01-jpg.github.io/gravel-noel/**

Guide le père Noël jusqu'à l'arrivée, ramasse les cadeaux, évite les sangliers, échappe aux loups du niveau 6 et retrouve Tessie et Eliott, cachés dans chacun des six niveaux.

Une partie commence au niveau 1 avec 5 vies pour les six niveaux (une vie en plus tous les 25 cadeaux d'un niveau). Le nom est demandé au début et le score s'enregistre tout seul à la fin.

## Commandes

| Action | Clavier | Téléphone | Manette |
|---|---|---|---|
| Courir | Flèches ou ZQSD | Joystick à gauche | Stick gauche ou croix |
| Sauter (appui long, saut plus haut) | Espace | Touche à droite | A, B, X ou Y |
| Tourner la caméra | Glisser la souris | | Stick droit |
| Pause | Échap | Bouton Pause | + ou Start |
| Son | M | Menu Pause | Menu Pause |

Si le père Noël bouge tout seul avec une manette : « Calibrer la manette », dans le menu ou la pause.

## Modifier le jeu

Le jeu tient dans `index.html`, généré à partir du dossier `src` :

- `levels.js` : les niveaux
- `audio.js` : la musique et les bruitages
- `models.js` : les personnages et les objets
- `game.js` : le moteur, les commandes et les écrans
- `pad.js` : la manette
- `scores.js` : le classement en ligne
- `test-robot.js` : un robot qui vérifie que les niveaux sont faisables (`runBot(0)` dans la console)

Pour régénérer la page :

```bash
cd src && python3 build.py
```

## Crédits

- Moteur 3D : [Three.js](https://threejs.org) r160, licence MIT
- Police : Nunito Sans, licence SIL Open Font License 1.1
- Musique, niveaux et modèles : créés pour ce jeu
- Le logo BikeXplore appartient au club BikeXplore

## Classement

En fin de niveau, le jeu demande un nom et l'envoie avec le score à un Worker Cloudflare relié à une base D1 (`serveur/worker.js`, liaison `DB`). La base garde le meilleur score par appareil et par niveau : nom choisi, score, date et numéro d'appareil aléatoire. L'adresse du serveur est dans `src/build.py` ; avec une adresse vide, le classement disparaît du jeu.
