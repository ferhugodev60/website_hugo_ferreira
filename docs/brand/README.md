# Hugo Ferreira — guide du logo

## 1. Le logo

**Pli** : un H droit et massif, dont les bras du F se plient vers le haut à 15°. Le H donne la stabilité, les bras qui montent donnent l'élan (la progression, le référencement). Sur fond sombre, les bras sont en vert néon.

| Fichier | Usage |
|---|---|
| `hf-symbole-neon.svg` | **Version principale sur le site** : H clair, bras du F en néon, sur fond sombre |
| `hf-symbole.svg` | Version une couleur (noir #0A0A0A) pour fonds clairs, documents, impression |
| `hf-symbole-petit.svg` | Version simplifiée pour 24 px et moins : sans la ligne de pli |
| `hf-logo-horizontal-neon.svg` / `hf-logo-horizontal.svg` | Symbole + nom sur une ligne : en-tête du site, signature mail, devis |
| `hf-logo-empile-neon.svg` / `hf-logo-empile.svg` | Symbole au-dessus du nom : formats carrés, couverture, affiche |
| `hf-tuile.svg` | Carré arrondi sombre avec le symbole néon : favicon, avatar, appli |
| `hf-tuile-noir.svg` | Même tuile en une couleur, lettres évidées |
| `variantes/` | Noir, blanc, une couleur (néon, clair), carré |
| `web/` | favicon.ico/.svg, icônes PNG, `site.webmanifest`, balises `<head>` (`head-snippet.html`) |
| `presentation.html`, `presentation/` | Planche de présentation et mises en situation |

### Construction

- Grille de 256. Deux angles seulement : verticales à 90°, bras du F à 15°.
- Jambes du H : 44 de large. Barre du H : 32 de haut. Bras du F : 36 et 32 de haut, longs de 64 et 48.
- Ligne de pli : 6 entre la jambe et les bras. Elle disparaît dans `hf-symbole-petit.svg`.

## 2. Zone de protection

Autour du logo, laisser un espace vide au moins égal à **la largeur d'une jambe du H** (≈ 1/4 de la hauteur du symbole).

## 3. Tailles minimales

- Symbole : 24 px à l'écran (en dessous, `hf-symbole-petit.svg` ou la tuile), 8 mm à l'impression.
- Logo horizontal : 120 px de large à l'écran, 30 mm à l'impression.

## 4. Couleurs

| Nom | HEX | RGB | Rôle |
|---|---|---|---|
| Noir studio | `#0A0A0A` | 10 10 10 | Fond du site, logo une couleur sur fond clair |
| Clair | `#E5E5E5` | 229 229 229 | H et nom sur fond sombre |
| Néon | `#39FF14` | 57 255 20 | **Uniquement les bras du F**, sur fond sombre |

- Le néon n'est pas lisible sur fond clair : sur fond clair, tout le logo passe en noir.
- Impression : le néon n'a pas d'équivalent exact en CMJN ; utiliser un Pantone fluo (802 C) ou la version noire.

## 5. Typographie

Nom en **Inter SemiBold (600)**, en capitales, interlettrage ≈ 0,15 em. Inter est sous licence SIL OFL : usage dans un logo autorisé.
⚠ Dans les SVG avec le nom, le texte est encore du texte (`<text>`) : il s'affiche en Inter seulement si la police est chargée. Avant impression, vectoriser le texte (Figma, Illustrator ou Inkscape : « Vectoriser le texte »).

## 6. À éviter

- Mettre le H en néon, ou tout le logo en néon.
- Pencher le H, ou changer l'angle des bras.
- Ajouter un élément qui part en bas à gauche (risque de lecture en croix).
- Ombre, dégradé, contour, effet lumineux.
- Écrire le nom dans une autre police.

## 7. À faire

- Vectoriser le texte des versions avec le nom avant impression.
- Recherche d'antériorité à l'INPI avant de déposer la marque.
