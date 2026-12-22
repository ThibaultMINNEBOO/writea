# Serre, le design de Writea

## Intention

Writea sert à écrire un roman, souvent pendant des heures. L'interface sépare donc deux choses : la **feuille**, où se trouve ce qui est écrit, et le **cadre** vert bouteille, où se trouvent les commandes. Le regard reste sur la feuille ; le cadre s'efface en mode focus.

Dial : ENERGY 2 / RHYTHM 2 / MOTION 1

Trois directions ont été comparées dans une maquette : Encre, Serre et Page blanche. Serre a été retenue. Elle remplace le « manuscrit enluminé » doré.

## Couleurs

Deux classes redéclarent les mêmes variables CSS : `.frame` et `.paper`. Un composant n'a pas à savoir où il se trouve, il utilise `bg-background`, `text-primary`, `border-input`. Les dialogues, menus et notifications sont toujours en papier.

| Variable | Feuille claire | Cadre clair | Feuille sombre | Cadre sombre |
|---|---|---|---|---|
| `background` | `#f4f7f3` | `#17382f` | `#13251f` | `#0b1b16` |
| `foreground` | `#16241f` | `#e9f1ec` | `#e4ece7` | `#e4ece7` |
| `muted-foreground` | `#4f6059` | `#a9c4b8` | `#9db3a8` | `#9db3a8` |
| `primary` | `#1c6049` | `#f0c3b0` | `#8fd0b3` | `#f0c3b0` |
| `remark` | `#9c3b26` | `#f0c3b0` | `#eda78f` | `#f0c3b0` |

- **Vert** : l'action principale sur la feuille.
- **Argile** : le seul accent du cadre. Elle marque le chapitre ouvert et l'action principale.
- **Rouge d'argile** (`remark`) : les remarques des relecteurs, le curseur d'écriture et les suppressions. Rien d'autre sur la feuille n'est rouge.

Le thème suit l'appareil par défaut. Les valeurs de référence sont dans `apps/web/src/index.css`.

## Typographie

- **Gloock** (`font-heading`) : titres d'œuvres, de chapitres et de dialogues. Une seule graisse, 400 : ne jamais ajouter `font-bold`.
- **Source Serif 4** (`font-serif`) : le manuscrit, les citations et les synonymes, donc les mots de l'auteur.
- **Schibsted Grotesk** (`font-sans`) : l'interface.

Les paragraphes ne sont ni indentés ni justifiés, et les retours à la ligne de l'auteur sont conservés.

## Éléments propres à Writea

- **La tranche** (`BookSpine`) : une bande où chaque chapitre occupe une largeur proportionnelle à son nombre de mots. Le chapitre ouvert est coloré et plus épais. Un clic ouvre le chapitre. Elle apparaît dans la bibliothèque et sur téléphone, où la liste des chapitres est repliée.
- **La marge** : à droite du texte, sur la même feuille, les synonymes puis les remarques de lecture. Les versions ont leur propre onglet.
- **La reprise** : la bibliothèque montre la dernière phrase écrite et un bouton qui ouvre ce chapitre.

## Composants

- Rayons : 14 px pour la feuille et les dialogues, 8 px pour les boutons et les champs. Seul le bouton principal est en pilule.
- Ombres : réservées à ce qui flotte (dialogues, menus, barre de passage).
- Transitions de 150 ms sur les couleurs, aucune animation décorative.
- Icônes Lucide pour les commandes, avec un nom accessible. Aucune icône décorative.
- Un état n'est jamais donné par la couleur seule : épaisseur, graisse, coche ou texte l'accompagnent.

## Règles

- Texte : contraste d'au moins 4,5:1. Bordures de champs et tranche : au moins 3:1, dans les quatre combinaisons.
- Cibles tactiles de 44 px sur écran tactile.
- Pas de dégradé, de halo, de verre dépoli ni de texture.
- Pas de carte dans une carte : sur la feuille, l'espace et un filet suffisent.
- Une nouvelle couleur se déclare dans les quatre combinaisons, jamais en dur dans un composant.
