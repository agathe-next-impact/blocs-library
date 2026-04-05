# Animated Background Block — Taches de peinture

Bloc Gutenberg personnalisé qui affiche une animation SVG de taches de peinture en arrière-plan.  
Compatible WordPress 6.4+ / PHP 8.0+.

## Installation

1. **Uploader** le dossier `animated-bg-block/` dans `/wp-content/plugins/`
2. **Activer** le plugin dans Plugins → Extensions installées
3. Dans l'éditeur Gutenberg, chercher **« Section fond animé »** (catégorie Design)

## Utilisation

- Insérer le bloc → il crée une section avec le SVG animé en fond
- Ajouter n'importe quel contenu à l'intérieur (titres, textes, images, boutons…)
- Utiliser l'alignement **Pleine largeur** pour couvrir toute la page

## Options (panneau latéral)

| Option               | Description                                             |
|----------------------|---------------------------------------------------------|
| Opacité du SVG       | Contrôle la transparence du fond (10–100 %)             |
| Échelle du SVG       | Zoom sur l'animation (50–200 %)                         |
| Vitesse d'animation  | Lente / Normale / Rapide                                |
| Bouton « Rejouer »   | Affiche un bouton en front pour relancer l'animation    |

## Fonctionnalités

- **Intersection Observer** : l'animation ne se déclenche que quand le bloc entre dans le viewport
- **Pas de build step** : JS vanilla, pas besoin de `npm` ni `wp-scripts`
- **Préfixé** : tous les IDs/classes SVG sont préfixés `abb-` pour éviter les collisions
- **Responsive** : s'adapte automatiquement
- **Accessible** : le SVG porte `aria-hidden="true"`, le bouton a un `aria-label`

## Structure

```
animated-bg-block/
├── animated-bg-block.php    # Point d'entrée plugin
├── README.md
└── src/
    ├── block.json           # Métadonnées du bloc
    ├── index.js             # Edit + Register (vanilla JS)
    ├── render.php           # Rendu serveur (front)
    ├── view.js              # Script front (replay + observer)
    ├── style.css            # Styles partagés front/éditeur
    ├── editor.css           # Styles éditeur uniquement
    └── svg/
        └── taches-peinture.svg
```

## Personnalisation

Pour modifier les couleurs ou les formes des taches, éditer `src/svg/taches-peinture.svg`  
et le SVG inline dans `src/index.js` (pour la prévisualisation éditeur).

## Licence

GPL-2.0-or-later
