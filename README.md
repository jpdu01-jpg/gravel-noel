# Gravel Noël

Le jeu de plateforme 3D de Noël du club cyclo BikeXplore.

**Jouer : https://jpdu01-jpg.github.io/gravel-noel/**

Guide le père Noël jusqu'à l'arrivée, ramasse les cadeaux, évite les sangliers et retrouve Tessie et Eliott, cachés dans chacun des trois niveaux.

## Commandes

| Action | Clavier | Téléphone |
|---|---|---|
| Courir | Flèches ou ZQSD | Joystick à gauche |
| Sauter (appui long, saut plus haut) | Espace | Touche à droite |
| Tourner la caméra | Glisser la souris | |
| Pause | Échap | Bouton Pause |
| Son | M | Menu Pause |

## Modifier le jeu

Le jeu tient dans `index.html`, généré à partir du dossier `src` :

- `levels.js` : les niveaux
- `audio.js` : la musique et les bruitages
- `models.js` : les personnages et les objets
- `game.js` : le moteur, les commandes et les écrans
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
