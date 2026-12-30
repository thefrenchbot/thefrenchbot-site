---
title: "Un placard de 2,40 m sous un plafond de 2,45 m : ça ne passe pas"
description: "Placard, gaine de ventilation, douche sous les combles : trois erreurs de quelques centimètres repérées avec Claude 3D Builds, et quatre prompts à copier."
pubDate: 2026-12-29T19:00:00Z
author: "Julian Luneau"
tags: ["Claude", "3D", "BTP", "Artisans", "Prompts", "TPE/PME"]
image: "/images/blog/claude-3d-builds-placard-gaine-douche-combles/placard-5-cm-de-jeu.jpg"
---

Un placard de 2,40 m. Un plafond à 2,45 m. Cinq centimètres de marge.

Ça passe ?

**Non.** Debout, il tient. Mais il arrive couché, et il faut bien le redresser. En basculant, son coin monte à 2,50 m. Il manque 5 cm.

Si vous posez des placards toute l’année, vous l’aviez vu venir. Votre client, non. Votre nouvel apprenti, peut-être pas. Et si c’est votre fournisseur qui a livré le caisson déjà monté, bon courage.

<figure>
  <iframe src="https://www.youtube-nocookie.com/embed/cqeR17dv3_c" title="Démonstration vidéo : Claude 3D Builds sur un placard, une gaine et une douche sous les combles" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen style="display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:1rem"></iframe>
  <figcaption>Les trois démos en 5 minutes : le placard, la gaine, la douche.</figcaption>
</figure>

J’ai donné trois situations de ce genre à [Claude 3D Builds](https://claude.com/fr/changelog/design-3d-parts-in-claude). Un placard, une gaine de ventilation, une douche sous les combles. À chaque fois, une poignée de centimètres qui fait tout capoter.

**Soyons raccord :** les cotes de ces trois démos sont fictives. La salle de bain que vous verrez plus bas, elle, est bien réelle. C’est moi qui l’ai refaite.

## 1. Le placard : debout, tout va bien. C’est après que ça se gâte

Le caisson fait 2 400 mm de haut, 1 000 de large et 700 de profondeur. Il arrive couché sur le dos. Je demande à Claude de le redresser.

<figure>
  <a href="/images/blog/claude-3d-builds-placard-gaine-douche-combles/placard-touche-plafond.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-placard-gaine-douche-combles/placard-touche-plafond.webp" alt="Maquette 3D : un caisson orange en cours de redressement, son coin supérieur vient buter contre le plafond bleu." width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>Le moment où, sur un vrai chantier, quelqu’un dit « pousse un peu ».</figcaption>
</figure>

La réponse tient en une ligne : « Ça ne passe pas. Il te manque 50 mm. Debout, le caisson tient sous le plafond. C’est le basculement qui coince. »

<figure>
  <a href="/images/blog/claude-3d-builds-placard-gaine-douche-combles/placard-verdict-claude.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-placard-gaine-douche-combles/placard-verdict-claude.webp" alt="À gauche, la conversation avec Claude et son verdict : « Ça ne passe pas. Il te manque 50 mm ». À droite, le caisson couché sous le plafond, avec un bouton « Redresser »." width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>À gauche, la demande et le verdict. À droite, le caisson que vous redressez vous-même.</figcaption>
</figure>

### Le calcul à garder dans un coin de la tête

Ce qui compte, ce n’est pas la hauteur du meuble. C’est sa diagonale, vue de côté. Hauteur au carré, plus profondeur au carré, racine carrée. Merci Pythagore.

Pour un meuble de 2,40 m sous 2,45 m de plafond, ça donne :

- **70 cm de profondeur :** la diagonale fait 2,50 m. Ça coince.
- **60 cm de profondeur :** 2,474 m. Ça coince encore, de 2,4 cm.
- **40 cm de profondeur :** 2,433 m. Ça passe, avec 1,7 cm. Retenez votre souffle.

Une calculatrice suffit, on va pas se mentir. Alors pourquoi la 3D ? Parce que personne ne sort sa calculatrice pour un meuble qui fait 5 cm de moins que le plafond. Et parce qu’un client comprend une image, pas une racine carrée.

<figure>
  <a href="/images/blog/claude-3d-builds-placard-gaine-douche-combles/placard-cotes.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-placard-gaine-douche-combles/placard-cotes.webp" alt="Le caisson couché dans l’éditeur 3D avec ses trois cotes : 2 400 mm, 1 000 mm et 700 mm." width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>Dans l’éditeur, les cotes s’affichent sur la pièce. Vue éclatée, coupe et transparence sont à un clic.</figcaption>
</figure>

Voici le vrai prompt de la vidéo. Remplacez les dimensions par les vôtres.

> **Le placard à redresser**
>
> Utilise Claude 3D Builds. Modélise en millimètres un caisson de placard rigide monobloc de 2 400 de haut, 1 000 de large et 700 de profondeur hors tout. Représente séparément le sol fini horizontal à z = 0 et le plafond plat à z = 2 450. Laisse la place autour du caisson et garde une vue latérale dégagée.
>
> Il arrive couché sur le dos. Pour le redresser, on le fait pivoter de 90° autour de l’arête de 1 000 mm à la jonction du dos et de la base, qui reste au sol. Aucune autre rotation. Montre la position couchée puis, dans une deuxième version, la position la plus défavorable du mouvement. Si le pivot est difficile à simuler, crée deux poses statiques exactes. Utilise des couleurs distinctes pour le meuble et le plafond.
>
> Dans le chat, précise l’angle par rapport au sol où le point le plus haut culmine, la hauteur atteinte et l’écart au plafond. Justifie-les par une formule. Ne réduis aucune cote pour faire passer le caisson. Distingue les calculs des mesures réalisées sur le modèle.

La phrase à ne jamais supprimer : « Ne réduis aucune cote pour faire passer le caisson. » Vous voulez un contrôle, pas un complice.

### La solution : couper le problème en deux

Un caisson bas de 2 mètres, une rehausse de 40 cm posée dessus. Même meuble à l’arrivée. Sauf que le caisson bas, seul, ne monte plus qu’à 2,12 m pendant le redressement. Il reste 33 cm.

> **Le placard en deux parties**
>
> Conserve les dimensions hors tout et le plafond. Propose une variante composée d’un caisson bas de hauteur 2 000 mm et d’une rehausse indépendante de 400 mm, tous deux de profondeur 700 et de largeur 1 000. Montre la vue éclatée, puis la position finale. Calcule la hauteur maximale au redressement du caisson bas seul. Indique les contraintes de mise en place et de fixation de la rehausse à faire vérifier par le poseur, sans conclure que l’ensemble est installable.

**À vérifier :** le plafond réel, à plusieurs endroits. Un vieux plafond n’est jamais plat. Et le chemin jusqu’à la pièce, parce qu’il y a aussi la porte, le couloir et l’escalier.

### Vous pouvez aussi ajouter des volumes à la main

Pas besoin de repasser par un prompt pour tout. Dans l’éditeur, vous dessinez un rectangle ou un cercle, vous tirez, et vous avez un volume.

<figure>
  <a href="/images/blog/claude-3d-builds-placard-gaine-douche-combles/editeur-ajouter-volumes.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-placard-gaine-douche-combles/editeur-ajouter-volumes.webp" alt="L’éditeur de Claude 3D Builds avec le caisson orange, un bloc gris et un cylindre gris ajoutés à la main." width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>Un bloc pour un meuble, un cylindre pour un ballon d’eau chaude. C’est moche, et ça suffit pour savoir si ça rentre.</figcaption>
</figure>

## 2. La gaine : trois corps de métier, 50 mm de trop

Deuxième cas, et celui-là, il fâche les gens entre eux.

Une gaine de ventilation doit passer sous une poutre. Le plaquiste attend la cote du faux plafond. Chacun a son plan, chacun a raison dans son coin.

<figure>
  <a href="/images/blog/claude-3d-builds-placard-gaine-douche-combles/gaine-coupe.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-placard-gaine-douche-combles/gaine-coupe.webp" alt="Schéma en coupe : 220 mm disponibles entre la poutre et le faux plafond, une gaine de 270 mm avec isolant, et la mention « Il manque 50 mm »." width="1600" height="766" loading="lazy" decoding="async"></a>
  <figcaption>220 mm de disponible, 270 mm de gaine. Faites le calcul.</figcaption>
</figure>

Le dessous de la poutre est à 2 670 mm, le dessus du faux plafond à 2 450. Il reste 220 mm. La gaine en fait 270, **isolant compris**.

C’est souvent là que ça dérape. On note le diamètre de la gaine, on oublie ce qu’il y a autour.

<figure>
  <a href="/images/blog/claude-3d-builds-placard-gaine-douche-combles/gaine-chevauchement-50-mm.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-placard-gaine-douche-combles/gaine-chevauchement-50-mm.webp" alt="Coupe 3D de la gaine sous la poutre avec une bande rouge « Chevauchement 50 mm » et un panneau de résultats : 220 mm disponibles, 270 mm de gaine, informations manquantes à fournir." width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>En rouge, l’endroit où la gaine et le faux plafond veulent la même place.</figcaption>
</figure>

Regardez le bas du panneau. Poutre, gaine, faux plafond, pose : « à fournir ». Claude liste ce qui lui manque au lieu de l’inventer. Et il précise que son calcul ne compte « ni jeu, ni tolérance, ni support ».

Donc baisser le plafond de 50 mm ne suffit pas. À 50, la gaine touche la poutre ET le plafond. À 80, il vous reste 30 mm pour travailler. Est-ce assez ? Ça, c’est au poseur de le dire.

Voici une version prête à copier, avec les cotes de la démo.

> **La gaine sous la poutre**
>
> Utilise Claude 3D Builds. Modélise en millimètres une poutre dont le dessous est à 2 670, un faux plafond dont le dessus est à 2 450, et une gaine de ventilation de 270 de haut, isolant inclus, qui passe sous la poutre. Montre la coupe et colore en rouge toute zone où deux éléments se chevauchent. Donne l’écart exact. Compare ensuite un faux plafond abaissé de 50 mm, puis de 80 mm. Ne modifie aucune cote sans me le dire. Liste les informations qui te manquent sur la poutre, la gaine, le faux plafond et la pose.

**À vérifier :** les cotes prises sur place, les suspentes, les raccords, la pente éventuelle. Et on ne perce pas une poutre parce qu’une maquette dit que ça arrangerait tout le monde. Pour ça, il y a un bureau d’études.

Le vrai gain, c’est la date. Ce conflit, vous le voyez avant la commande. Pas un mardi matin, avec trois artisans au pied de l’escabeau qui se regardent.

## 3. La douche sous les combles : celle-là, je l’ai vécue

En 2024, j’ai rénové une maison en Bourgogne. La salle de bain est sous les combles. Voilà le résultat.

<figure>
  <a href="/images/blog/claude-3d-builds-placard-gaine-douche-combles/salle-de-bain-combles-bourgogne.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-placard-gaine-douche-combles/salle-de-bain-combles-bourgogne.webp" alt="Deux photos d’une salle de bain rénovée sous les combles : poutre apparente, fenêtre de toit, douche vitrée noire, miroir ovale lumineux et étagères en bois." width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>La vraie salle de bain. La poutre était là avant moi, et elle n’a pas négocié.</figcaption>
</figure>

Je dois avouer que je me suis cassé la tête dessus. La douche, les toilettes, le lavabo, les meubles en bois : sous une pente, chaque élément qu’on déplace en gêne un autre. J’ai fait appel à un architecte pour les plans 3D.

Avec Claude, j’aurais modélisé la pièce, placé chaque élément et testé mes idées avant de déplacer quoi que ce soit. Un architecte garde toute sa place sur un projet comme celui-là. Mais on arrive au premier rendez-vous avec des questions précises.

### Le client veut 2 mètres. Le toit, lui, s’en fiche

Pour la démo, j’ai pris un cas simple. Une pièce de 6 mètres de large, un toit à 45°, des murs bas de 1,10 m. Le client veut 2 mètres de hauteur sur toute la douche, un carré de 90 sur 90.

<figure>
  <a href="/images/blog/claude-3d-builds-placard-gaine-douche-combles/douche-coupe.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-placard-gaine-douche-combles/douche-coupe.webp" alt="Coupe des combles : douche de 90 cm à 600 mm du mur bas, point bas à 1,70 m, et une zone verte de 33,6 m² au-dessus de 2 m de hauteur." width="1600" height="766" loading="lazy" decoding="async"></a>
  <figcaption>En vert, la zone où vous avez 2 mètres : 33,6 m². Le reste, c’est pour les rangements.</figcaption>
</figure>

À 60 cm du mur, le côté gauche de la douche plafonne à 1,70 m. Il manque 30 cm. En 3D, ça donne un coin de douche qui sort par le toit.

<figure>
  <a href="/images/blog/claude-3d-builds-placard-gaine-douche-combles/douche-coin-dans-le-toit.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-placard-gaine-douche-combles/douche-coin-dans-le-toit.webp" alt="Maquette 3D des combles : le gabarit bleu de la douche dépasse du toit, le coin en conflit est coloré en rouge." width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>Le coin rouge dépasse de la toiture. Vue dégagée, mais fraîche en janvier.</figcaption>
</figure>

### Envoyez quelqu’un sous la douche

Mon moment préféré. Vous passez en mode « Essayer », vous déplacez la douche, et la hauteur se met à jour. À 90 cm du mur, vous avez pile 2 mètres. L’écart au souhait du client tombe à zéro.

<figure>
  <a href="/images/blog/claude-3d-builds-placard-gaine-douche-combles/douche-mode-essayer.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-placard-gaine-douche-combles/douche-mode-essayer.webp" alt="Mode Essayer : la douche placée à 900 mm du mur, un personnage à côté, et l’affichage « Hauteur sous rampant 2 000 mm, écart au souhait du client 0 mm »." width="1600" height="828" loading="lazy" decoding="async"></a>
  <figcaption>Position : 900 mm. Hauteur : 2 000 mm. Écart : 0.</figcaption>
</figure>

Et il y a un petit bonhomme. Vous le prenez, vous le mettez dans la douche.

<figure>
  <a href="/images/blog/claude-3d-builds-placard-gaine-douche-combles/douche-personnage.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-placard-gaine-douche-combles/douche-personnage.webp" alt="Le personnage 3D debout à l’intérieur du gabarit de la douche, sous la pente du toit." width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>Il se douche habillé. Personne n’est parfait.</figcaption>
</figure>

J’adore. « 1,70 m au point bas », ça ne parle à personne. Un bonhomme sous une pente, tout le monde comprend.

Trente centimètres de décalage. Sur l’écran, c’est un geste de la souris. Une fois le receveur posé et l’évacuation raccordée, c’est une autre histoire. Et une autre facture.

> **La douche sous les combles**
>
> Utilise Claude 3D Builds. Modélise en millimètres des combles de 6 000 de large et 8 000 de long, avec deux murs bas de 1 100 et un toit à 45° de chaque côté. Ce sont des hauteurs finies. Place une douche de 900 par 900 à 600 du mur bas gauche. Mon client veut 2 000 de hauteur sur toute la surface de la douche. Colore en rouge ce qui dépasse. Laisse-moi déplacer la douche et affiche la hauteur au point le plus bas. Ajoute un personnage à l’échelle, dont je te donnerai la taille. Donne-moi la première position qui convient, puis une position avec de la marge.

**À vérifier :** l’épaisseur de l’isolant et du placo, qui vous mange de la hauteur. L’évacuation. Le plancher. Et la taille de votre client : s’il mesure 1,95 m, deux mètres, c’est court.

## Ce que ces trois erreurs ont en commun

Tout le monde parle de l’IA qui dessine des maisons de rêve. Moi, ce qui m’intéresse, c’est l’IA qui vous dit NON.

Non, le placard ne se redresse pas. Non, la gaine ne passe pas. Non, on ne met pas la douche ici.

Dans les trois cas, chaque cote prise seule avait l’air correcte. 2,40 m, c’est bien plus petit que 2,45 m. C’est en les mettant ensemble que ça bloque. Et c’est exactement ce qu’on n’a pas le temps de faire quand on enchaîne les chantiers.

Claude ne remplace pas votre œil. Il vérifie ce que vous n’avez pas pris le temps de regarder.

## Par où commencer

1. **Reprenez votre dernière galère.** Un meuble qui n’est pas passé, une cote oubliée. Donnez-la à Claude et regardez s’il l’aurait vue.
2. **Donnez des cotes finies.** Avec l’isolant, le carrelage, le placo. Pas celles du plan d’origine.
3. **Interdisez-lui de tricher.** « Ne modifie aucune cote sans me le dire. » Mettez cette phrase partout.
4. **Demandez ce qui manque.** La liste des informations « à fournir », c’est votre liste de questions pour la visite.
5. **Montrez la maquette avant de commander.** Au client et aux autres corps de métier.

Si vous découvrez l’outil, commencez par [l’étagère, la tiny house et la cuisine](/blog/claude-3d-builds-debutant-etagere-tiny-house-cuisine/). Et pour parler argent et planning, il y a [les 11 panneaux qui coûtent 4 350 €](/blog/claude-3d-builds-chantier-banches-solaire-engrenage/).

La 3D, c’est une partie du travail. Les appels d’offres, les devis, les factures et la tonne de mails, c’est l’autre. On forme vos équipes et on branche l’IA sur tout ça. Avant, on fait un audit : je vous pose des questions, je regarde comment vous travaillez et ce que vous voulez gagner, du temps ou du chiffre d’affaires. [Prenez 30 minutes avec moi](https://calendly.com/thefrenchbot-coaching/30min).

Et mesurez la diagonale.
