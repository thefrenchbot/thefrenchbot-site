---
title: "Étagère, tiny house, cuisine : 3 prompts simples pour débuter avec Claude 3D Builds"
description: "Une étagère modulable, une tiny house, une cuisine : trois projets en 3D avec Claude, trois prompts simples à copier et ce qu’il faut vérifier avant de fabriquer."
pubDate: 2026-12-27
author: "Julian Luneau"
tags: ["Claude", "3D", "Prompts", "Artisans", "BTP", "TPE/PME"]
image: "/images/blog/claude-3d-builds-debutant-etagere-tiny-house-cuisine/tiny-house-maquette.jpg"
---

« J’ai inventé tout l’arrière, que tes images ne montrent pas. »

C’est Claude qui me l’écrit, après avoir modélisé une maison entière à partir d’un croquis et d’une image.

Au moins, c’est honnête.

<figure>
  <iframe src="https://www.youtube-nocookie.com/embed/kL8OB6MKjTU" title="Démonstration vidéo : une étagère, une tiny house et une cuisine avec Claude 3D Builds" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen style="display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:1rem"></iframe>
  <figcaption>Les trois démos en 9 minutes : l’étagère, la tiny house, la cuisine.</figcaption>
</figure>

J’ai déjà poussé Claude 3D Builds assez loin, jusqu’à [une maison de 6 187 pièces](/blog/claude-3d-photo-maison-6187-pieces-btp/). Cette fois, on repart de zéro. Trois projets, trois prompts de quelques lignes, et ce que vous devez contrôler à chaque fois.

**Soyons raccord avant de commencer.** Mes démos viennent de prompts beaucoup plus longs. Ceux que je vous donne ici sont des points de départ. Vous n’aurez pas le même résultat du premier coup. Vous aurez une première maquette à corriger, et c’est comme ça qu’on apprend.

Il vous faut un abonnement Claude Pro, Max ou Ultra. [La fonctionnalité est en bêta](https://claude.com/fr/changelog/design-3d-parts-in-claude) depuis le 21 décembre 2026.

## 1. L’étagère : six caissons, trois meubles

Commencez par là. Un caisson, c’est une boîte. Si Claude se trompe, vous le voyez tout de suite.

Les miens mesurent 35 cm de large, 35 de haut et 30 de profondeur. On les empile, on les aligne, on les décale. La même série donne une bibliothèque, un meuble TV ou un escalier.

<figure>
  <a href="/images/blog/claude-3d-builds-debutant-etagere-tiny-house-cuisine/etagere-escalier.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-debutant-etagere-tiny-house-cuisine/etagere-escalier.webp" alt="Les six caissons en bois disposés en escalier, avec des réglages de largeur, hauteur, profondeur et épaisseur." width="1368" height="770" loading="lazy" decoding="async"></a>
  <figcaption>Ma préférée : la version escalier. Les curseurs du bas changent les dimensions.</figcaption>
</figure>

Les cotes s’affichent autour du meuble. Vous pouvez aussi mesurer d’un point à un autre.

<figure>
  <a href="/images/blog/claude-3d-builds-debutant-etagere-tiny-house-cuisine/etagere-cotes.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-debutant-etagere-tiny-house-cuisine/etagere-cotes.webp" alt="L’étagère en version bibliothèque basse avec ses cotes : 1 050 mm de large, 720 mm de haut, 300 mm de profondeur." width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>1 050 mm de large, 720 de haut, 300 de profondeur. Le ballon n’est pas fourni.</figcaption>
</figure>

Puis vient la vue éclatée. Un caisson se démonte sous vos yeux : les panneaux, le fond, les tourillons, les vis.

<figure>
  <a href="/images/blog/claude-3d-builds-debutant-etagere-tiny-house-cuisine/etagere-vue-eclatee.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-debutant-etagere-tiny-house-cuisine/etagere-vue-eclatee.webp" alt="Un caisson de l’étagère démonté en l’air : panneaux, fond, tourillons et vis séparés." width="1340" height="754" loading="lazy" decoding="async"></a>
  <figcaption>Pièce par pièce, avant d’avoir coupé la moindre planche.</figcaption>
</figure>

À vous.

> **L’étagère**
>
> Utilise 3D Builds pour créer une étagère composée de six caissons en bois. Je veux pouvoir changer leur disposition. Demande-moi les dimensions avant de commencer.

### Et si quelqu’un monte dessus ?

Personne n’est censé grimper sur une étagère. Bon. Une ampoule à changer, pas d’escabeau, une étagère en forme d’escalier. Vous voyez le tableau.

Claude a donc simulé une personne debout au bord. Environ 154 kilos répartis sur quatre appuis. La planche plie de 1,48 mm et le test affiche « Réussite estimée ».

<figure>
  <a href="/images/blog/claude-3d-builds-debutant-etagere-tiny-house-cuisine/etagere-test-charge.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-debutant-etagere-tiny-house-cuisine/etagere-test-charge.webp" alt="Simulation d’une personne debout au bord d’un panneau : flèche de 1,48 mm et coefficient de sécurité de 2,5." width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>En rouge, la zone la plus sollicitée. La flexion est exagérée à l’écran.</figcaption>
</figure>

**À vérifier :** ce calcul porte sur une seule planche. Il ne dit rien des vis, ni du meuble entier qui bascule. Et Claude le précise lui-même : la simulation « peut être erronée ». Fixez l’étagère au mur et gardez l’escabeau.

## 2. La tiny house : un croquis et trois cotes

On monte d’un étage. J’ai donné deux documents à Claude : une image de la maison terminée, face à la mer, et ce croquis.

<figure>
  <a href="/images/blog/claude-3d-builds-debutant-etagere-tiny-house-cuisine/tiny-house-croquis.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-debutant-etagere-tiny-house-cuisine/tiny-house-croquis.webp" alt="Croquis au trait d’une maison en A avec terrasse, et trois cotes : 9,00 m, 7,20 m et 7,30 m de haut." width="1428" height="1060" loading="lazy" decoding="async"></a>
  <figcaption>9 mètres, 7,20 mètres, 7,30 mètres de haut. « Tiny », façon de parler.</figcaption>
</figure>

Trois cotes. C’est tout. Et voilà ce qui en sort.

<figure>
  <a href="/images/blog/claude-3d-builds-debutant-etagere-tiny-house-cuisine/tiny-house-maquette.jpg" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-debutant-etagere-tiny-house-cuisine/tiny-house-maquette.jpg" alt="Maquette 3D de la maison en A : toit sombre, grandes baies vitrées, terrasse à l’étage et plancher bois sur poteaux." width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>La terrasse, les baies vitrées, le mobilier. Et des fondations que personne n’avait dessinées.</figcaption>
</figure>

Vous pouvez aussi la trancher en deux pour regarder dedans. La chambre à l’étage, la table en dessous, l’escalier entre les deux.

<figure>
  <a href="/images/blog/claude-3d-builds-debutant-etagere-tiny-house-cuisine/tiny-house-coupe.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-debutant-etagere-tiny-house-cuisine/tiny-house-coupe.webp" alt="Coupe de la maquette : un lit à l’étage, une table dressée au rez-de-chaussée, l’escalier et les poteaux sous le plancher." width="1166" height="954" loading="lazy" decoding="async"></a>
  <figcaption>La coupe montre l’intérieur. Elle ne dit pas si la charpente tient.</figcaption>
</figure>

Attention à ne pas tout mélanger. **Une coupe sert à voir, pas à mesurer une résistance.** Pour savoir si ça tient, il faut un calcul.

Le prompt pour essayer avec votre propre croquis :

> **La tiny house**
>
> Utilise 3D Builds pour créer une maquette de cette tiny house à partir de mon croquis. Dis-moi ce que tu as dû supposer.

La dernière phrase est la plus importante. Chez moi, Claude a reconnu que les sections de bois, les assemblages et les fondations étaient des hypothèses. Puis il a ajouté : « Aucun chantier sans bureau d’études. »

**À vérifier :** tout ce que votre croquis ne montre pas. Cette maquette sert à discuter d’un projet. Pour construire, vous passez par un professionnel, et par la mairie.

## 3. La cuisine : le frigo que personne n’avait dessiné

Troisième essai, une cuisine à l’italienne. Au départ, un simple croquis en perspective. À l’arrivée, une cuisine en L avec son îlot, dont on ouvre les portes et les tiroirs.

<figure>
  <a href="/images/blog/claude-3d-builds-debutant-etagere-tiny-house-cuisine/cuisine-maquette.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-debutant-etagere-tiny-house-cuisine/cuisine-maquette.webp" alt="Maquette 3D d’une cuisine en L avec îlot central, plaque, hotte, four encastré, deux tabourets et grandes fenêtres." width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>Cherchez le frigo.</figcaption>
</figure>

Vous ne le voyez pas ? Normal. Il n’était pas sur le croquis. Claude a supposé qu’il se cachait dans la colonne à gauche du four, et il me l’a signalé.

J’adore ce genre de détail. Parce que c’est exactement la question à poser au client. « Votre frigo, on l’encastre ici ? » Et là, il vous répond qu’il vient d’acheter un américain. Aïe. Mieux vaut l’apprendre maintenant qu’à la pose.

> **La cuisine**
>
> Utilise 3D Builds pour transformer ce croquis de cuisine en maquette 3D. Demande-moi les cotes manquantes.

**À vérifier :** les murs, les arrivées d’eau, l’électricité et l’évacuation de la hotte. Claude n’est jamais entré chez votre client. Vous, si.

## Ce que ça change quand vous vendez

Les plans demanderont sans doute des corrections. Et alors ?

Entre deux artisans au même prix, celui qui montre le résultat part avec une longueur d’avance. Le client se projette. Il sait ce qu’il va recevoir.

Surtout, il corrige AVANT de signer. Le frigo, la hauteur du plan de travail, l’étagère trop basse. Chaque remarque faite devant l’écran, c’est une reprise de moins sur le chantier.

## Par où commencer

1. **Prenez l’étagère.** Copiez le prompt et répondez aux questions de Claude.
2. **Changez une seule chose à la fois.** Une dimension, une couleur, une disposition. Vous comprendrez vite ce qu’il sait faire.
3. **Demandez toujours ce qu’il a supposé.** C’est votre liste de contrôle.
4. **Passez à un vrai projet.** Petit, avec des cotes prises au mètre. Pas une maison.

Dans les six mois, je vois deux types de professionnels. Ceux qui s’y mettent, qui répondent plus vite et qui signent. Et ceux qui attendent que ça passe.

Ça ne passera pas.

La 3D n’est qu’une porte d’entrée. Vos devis, vos factures, vos mails et vos appels d’offres peuvent aussi y passer. Vous ne savez pas par quoi commencer ? [Prenez 30 minutes avec moi](https://calendly.com/thefrenchbot-coaching/30min). Je vous pose un maximum de questions et je vous dis si je peux vous aider.
