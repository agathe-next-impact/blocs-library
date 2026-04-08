# Événements — CPT + Bloc Gutenberg + Inscription payante

Plugin WordPress monolithique qui ajoute :

- un **Custom Post Type** « Événement » géré depuis l'admin (titre, contenu, image, date, lieu, prix, capacité…)
- **deux taxonomies** : `Catégories d'événements` (hiérarchique) et `Étiquettes d'événements` (non-hiérarchique, type tags)
- un **bloc Gutenberg natif** « Liste d'événements » qui affiche les événements en **grille ou liste**, avec filtres par période / catégorie / étiquette
- des **templates** automatiques : `single`, `archive` et `taxonomy` (catégories & étiquettes)
- un **formulaire d'inscription** branché sur un plugin de formulaire **gratuit** qui gère les **paiements en ligne**

Compatible WordPress 6.4+ / PHP 8.0+. Pas de build step.

## Installation

1. Copier le dossier `events-plugin/` dans `/wp-content/plugins/`
2. Activer **Événements — CPT + Bloc + Inscription** dans `Extensions`
3. (Recommandé) Installer **Forminator** depuis `Extensions → Ajouter` — c'est gratuit, et il gère **Stripe** et **PayPal** dans sa version gratuite
4. Aller dans `Réglages → Permaliens` et cliquer sur « Enregistrer » (si nécessaire)

## Créer un événement

1. Menu `Événements → Ajouter`
2. Renseigner :
   - Titre, contenu (Gutenberg), image à la une, catégorie
   - **Date / horaire / lieu / adresse**
   - **Prix** (vide ou `0` = gratuit)
   - **Nombre de places**
3. Section « Formulaire d'inscription » :
   - Choisir le plugin source (`Forminator` recommandé, ou `Contact Form 7`, `WPForms`, ou un shortcode personnalisé)
   - Coller l'**ID du formulaire** créé dans Forminator
4. Publier

L'événement est automatiquement disponible :
- en single sur `/evenement/mon-evenement/`
- en archive sur `/evenements/`
- via le bloc Gutenberg dans n'importe quelle page

## Le bloc « Liste d'événements »

Dans l'éditeur Gutenberg, ajoutez le bloc **Liste d'événements** (catégorie *Widgets*).

Options dans la sidebar :

| Panneau          | Option            | Description                                          |
|------------------|-------------------|------------------------------------------------------|
| Affichage        | Disposition       | Grille ou liste                                      |
| Affichage        | Colonnes          | 1 à 4 (grille uniquement)                            |
| Affichage        | Nombre            | 1 à 24 événements                                    |
| Filtre & tri     | Période           | À venir / Passés / Tous                              |
| Filtre & tri     | Ordre             | Date croissante / décroissante                       |
| Filtre & tri     | Catégorie         | Filtre par catégorie d'événement                     |
| Filtre & tri     | Étiquette         | Filtre par étiquette d'événement                     |
| Contenu          | Image / date / lieu / prix / extrait / catégories / bouton | Toggles individuels |
| Contenu          | Libellé du bouton | Texte du bouton CTA                                  |

Le rendu est **server-side** (`render.php`) — aucun JS côté front, optimal pour la perf et le SEO.

## Le formulaire d'inscription payante

Le plugin ne réinvente pas la roue : il **délègue** l'affichage du formulaire à un plugin spécialisé.

### Pourquoi Forminator ?

[Forminator](https://wordpress.org/plugins/forminator/) est **gratuit** et inclut nativement :

- Champ `Stripe` (paiement par carte) ✅
- Champ `PayPal` ✅
- Calcul de totaux dynamiques (utile pour gérer plusieurs tarifs / nombre de places)
- Notifications email, stockage des soumissions, anti-spam

Aucun upgrade payant n'est nécessaire pour encaisser un paiement par carte.

### Étapes

1. Installer Forminator (`Extensions → Ajouter → "Forminator"`)
2. `Forminator → Forms → Create` : créer un formulaire « Inscription événement » avec les champs souhaités (Nom, Email, Nombre de places, **Stripe**…)
3. Publier le formulaire et noter son **ID** (visible dans la liste des formulaires)
4. Dans l'événement WordPress : **Plugin de formulaire = Forminator** + **ID du formulaire = N**
5. Le formulaire s'affiche automatiquement en bas de la page single de l'événement

### Alternatives supportées

- **Contact Form 7** (gratuit, paiement via add-on tiers payant)
- **WPForms Lite** (gratuit, paiement uniquement en version Pro)
- **Shortcode personnalisé** : permet de coller n'importe quel shortcode (Tickera, Event Tickets, etc.)

## Taxonomies

Deux taxonomies sont fournies :

| Taxonomie              | Slug                  | Type              | URL publique                          |
|------------------------|-----------------------|-------------------|----------------------------------------|
| Catégories d'événements | `evenement_categorie` | Hiérarchique      | `/categorie-evenement/nom-categorie/`  |
| Étiquettes d'événements | `evenement_etiquette` | Non-hiérarchique  | `/etiquette-evenement/nom-etiquette/`  |

Les deux sont exposées dans l'**éditeur Gutenberg** (sidebar) et dans la **REST API** (`/wp/v2/evenement_categorie`, `/wp/v2/evenement_etiquette`).

Les termes sont affichés automatiquement :
- sur les **cartes du bloc** (toggle « Afficher les catégories et étiquettes »)
- sur la **page single** (catégories sous forme de breadcrumb, étiquettes sous forme de chips)
- sur les **archives de taxonomie** via un template dédié (`taxonomy-evenement.php`)

## Surcharger les templates dans le thème

Le plugin charge ses propres templates uniquement si le thème n'en fournit pas. Pour personnaliser :

- `templates/single-evenement.php` → `single-evenement.php` à la racine du thème
- `templates/archive-evenement.php` → `archive-evenement.php`
- `templates/taxonomy-evenement.php` → `taxonomy-evenement_categorie.php` ou `taxonomy-evenement_etiquette.php`

## Tarifs multi-niveaux (jusqu'à 3)

Chaque événement peut définir **jusqu'à 3 tarifs** selon le profil du visiteur
(ex. *Plein tarif*, *Tarif réduit*, *Étudiant / -18 ans*). Dans la metabox :

- **Tarif 1** : requis si l'événement est payant — libellé libre + montant
- **Tarifs 2 et 3** : optionnels

Ces tarifs sont **automatiquement affichés** :

- sur les **cartes** du bloc et sur l'archive : fourchette (`25,00 €`, `De 10,00 € à 25,00 €`, ou `À partir de gratuit (jusqu'à X €)`)
- sur le **single**, dans la sidebar « Informations pratiques » : tableau complet des niveaux avec libellés et montants

### Configuration du formulaire Forminator

Le plugin WP est la **source de vérité** pour les tarifs affichés sur le site.
Dans Forminator, vous configurez un champ de type tarif *une seule fois*,
réutilisable pour tous les événements :

1. Dans le formulaire d'inscription, ajoutez un champ **Radio** « Type de tarif »
   avec une option par niveau — la **valeur** de chaque option doit être le **montant** (ex. `25.00`)
2. Ajoutez un champ **Calculations** nommé « Montant à payer » qui vaut simplement la valeur du radio
3. Dans le champ **Stripe**, réglez *Amount type* sur « Variable » et choisissez le champ Calculations

Quand plusieurs tarifs sont définis pour un événement, la metabox affiche
automatiquement un **rappel de configuration** avec les libellés et montants
exacts à coller dans Forminator.

**Rétro-compatibilité** : si vous aviez déjà renseigné l'ancien champ « Prix »
unique, il est automatiquement réutilisé comme Tarif 1 (« Plein tarif »).

## Helpers PHP exposés

```php
evp_format_event_date( $post_id );         // « samedi 5 juillet 2025 » ou « Du … au … »
evp_get_event_tiers( $post_id );           // array<['label','amount']> des tarifs définis
evp_format_amount( $amount );              // « 25,00 € » ou « Gratuit »
evp_format_event_price( $post_id );        // Montant minimum formaté (ou « Gratuit »)
evp_format_event_price_range( $post_id );  // Fourchette : « De X à Y € » / « 25,00 € » / « Gratuit »
evp_get_registration_form( $post_id );     // HTML du formulaire d'inscription
```

## Structure

```
events-plugin/
├── events-plugin.php
├── README.md
├── includes/
│   ├── cpt.php                 # CPT + taxonomie + colonnes admin
│   ├── meta-boxes.php          # Metabox admin
│   ├── single-template.php     # Loader des templates + helpers format
│   └── form-helper.php         # Détection & rendu du formulaire d'inscription
├── blocks/
│   └── events-list/
│       ├── block.json
│       ├── index.js            # Edit (vanilla JS, sans build)
│       ├── render.php          # Rendu serveur
│       ├── style.css
│       └── editor.css
├── templates/
│   ├── single-evenement.php
│   ├── archive-evenement.php
│   └── taxonomy-evenement.php  # Catégories + étiquettes
└── assets/
    └── css/
        ├── events.css          # Front (single + archive)
        └── admin.css           # Metabox admin
```

## Licence

GPL-2.0-or-later
