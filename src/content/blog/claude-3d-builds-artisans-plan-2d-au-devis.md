---
title: "J’ai testé Claude 3D Builds. Voilà ce que je joindrais à un devis"
description: "J’ai testé Claude 3D Builds sur une maison, une poignée et un meuble sous escalier. Trois prompts pour montrer un projet à un client avant de signer le devis."
pubDate: 2026-12-22
author: "Julian Luneau"
tags: ["Claude", "BTP", "3D", "Devis"]
image: "/images/blog/claude-3d-builds-artisans-plan-2d-au-devis/maison-toit-amovible.jpg"
---

J’ai donné quatre pages de plans en 2D à Claude. Et je me suis retrouvé à soulever le toit d’une maison avec ma souris.

J’ai aussi pris deux photos de ma poignée de porte. Sa réplique en 3D, je peux l’actionner à l’écran.

Vous savez quoi ? Des trois essais que j’ai faits avec Claude 3D Builds, celui qui me ferait choisir un artisan plutôt qu’un autre, c’est le plus banal.

**Mon étagère sous l’escalier.**

Imaginons que je fasse venir deux menuisiers chez moi. Les deux prennent leurs cotes, me demandent ce que je veux ranger et repartent. À quelques euros près, ils me proposent le même prix.

Le premier m’envoie son devis. « Fabrication et pose d’un meuble sur mesure sous escalier, façades et quincaillerie comprises. » Bon. Je me rappelle qu’on a parlé de tiroirs. Il en a prévu combien, déjà ?

Le second m’envoie son devis et me montre le meuble à l’écran. Il ouvre les deux grandes portes à gauche, tire un tiroir au milieu et me demande ce que je compte mettre dans le petit espace tout en bas, à droite.

À votre avis, qui est-ce que je rappelle ?

Je sais ce que certains d’entre vous vont me dire. « Julian, ça fait quinze ans qu’on fait de la 3D en menuiserie. »

Et vous avez parfaitement raison. Mais sur vos dix derniers devis, combien étaient accompagnés d’une vue en 3D ?

Moi, je pense à celui que vous terminez le soir après le chantier. Vous connaissez le projet par cœur. Votre client, lui, essaie de se souvenir de ce que vous lui avez expliqué mardi dernier, quand vous étiez tous les deux accroupis sous son escalier.

C’est sur ce genre de dossier que je vous recommande d’essayer [Claude 3D Builds](https://claude.com/fr/changelog/design-3d-parts-in-claude), la fonctionnalité qu’Anthropic a lancée en bêta le 21 décembre 2026.

## Quatre pages de plans et un toit qui se soulève

Pour ma première démo, j’ai utilisé les plans d’une maison fictive. La maison de plain-pied mesure 12 m sur 7,50 m. Elle compte deux chambres et un séjour qui donne sur le jardin par une baie vitrée de 3 mètres.

Je demande à Claude de reproduire la maison au 1/50. Je veux pouvoir tourner autour, soulever la toiture et regarder comment les pièces communiquent entre elles.

À un moment, je clique sur « Build it ». Et là, Claude m’explique comment fabriquer la maquette.

C’est très gentil. Mais moi, je voulais rentrer dans la maison.

Je passe dans « Try it ». Je peux enfin manipuler la maquette, retirer le toit et regarder à l’intérieur. On retrouve les deux chambres sur la gauche, la cuisine à droite, l’îlot, les tabourets, jusqu’au petit meuble télé contre la cloison du séjour.

<figure>
  <a href="/images/blog/claude-3d-builds-artisans-plan-2d-au-devis/maquette-maison-3d.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-artisans-plan-2d-au-devis/maquette-maison-3d.webp" alt="Vue de dessus de la maquette, avec les deux chambres à gauche et le séjour ouvert sur la cuisine à droite." width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>Le toit est posé à gauche. Quant au petit personnage à côté de l’îlot, il a fini par terre.</figcaption>
</figure>

<figure>
  <a href="/images/blog/claude-3d-builds-artisans-plan-2d-au-devis/plan-maison.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-artisans-plan-2d-au-devis/plan-maison.webp" alt="Plan 2D coté de la maison de 12 m sur 7,50 m, avec une baie vitrée de 3 m côté jardin." width="2000" height="1414" loading="lazy" decoding="async"></a>
  <figcaption>Le plan de départ. La baie vitrée donne sur la terrasse, en bas à droite.</figcaption>
</figure>

Je dois avouer que j’ai passé un certain temps à jouer avec la toiture. En revanche, si j’avais le client en face de moi, je m’arrêterais sur la table de la salle à manger.

Sur le plan, quatre chaises entourent la table. Imaginez que le client vous annonce qu’il reçoit ses enfants et ses petits-enfants tous les dimanches. Ils sont huit.

Là, vous avez une bonne raison de rouvrir la conversation avec Claude. Demandez-lui de conserver la première version et d’en créer une deuxième avec une table pour huit, chaises reculées. Regardez ensemble la place qu’il reste pour passer quand tout le monde est assis.

Est-ce qu’on peut encore sortir sur la terrasse sans demander à la moitié de la famille de se lever ?

En revoyant la vidéo, j’ai remarqué un détail. La maison est déjà à l’écran. Le compteur affiche **29 minutes et 36 secondes** et Claude contrôle encore les cotes. Si vous comptez lancer la génération au début d’un rendez-vous et faire la visite avant le café, prévoyez un peu de marge.

Voilà le prompt que je vous conseille pour essayer avec votre propre plan.

> **La maison**
>
> Utilise 3D Builds pour créer une maquette au 1/50 de la maison figurant sur le plan joint. Je vais la présenter à un client sur écran. Commence par identifier les cotes lisibles et demande-moi celles qui manquent. Rends la toiture amovible. Montre-moi le trajet entre la cuisine et la terrasse. Indique séparément les dimensions lues sur le plan, celles que tu as déduites et celles que tu as pu vérifier sur la maquette.

Vous voulez faire un premier contrôle vous-même ? Prenez la baie vitrée de 3 mètres. Au 1/50, elle doit mesurer 60 millimètres sur la maquette. Dans l’éditeur, cliquez sur « Measure » et vérifiez la distance entre ses deux bords.

## Ce que mes deux photos de poignée ne disaient pas

Pour le deuxième essai, j’ai pris mon téléphone, photographié la poignée de ma porte sous deux angles et envoyé les photos à Claude.

Voici, mot pour mot, ce que je lui ai écrit.

> **La poignée**
>
> Utilise 3D Builds pour reproduire cette poignée à partir de mes photos. Demande-moi les mesures manquantes, modélise-la et prépare un fichier STL pour impression 3D.

<figure>
  <a href="/images/blog/claude-3d-builds-artisans-plan-2d-au-devis/poignee-photos-modele.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-artisans-plan-2d-au-devis/poignee-photos-modele.webp" alt="Les deux photos de ma poignée, les six mesures demandées par Claude et la poignée modélisée." width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>À gauche, mes photos et la liste des mesures à prendre. En bleu, la partie mobile de la poignée.</figcaption>
</figure>

Regardez la réponse à gauche de la capture. Claude me demande les dimensions de la plaque, l’écartement des deux vis, la distance entre l’axe de la poignée et le trou de serrure, la longueur de la poignée, sa saillie et la taille du carré métallique qui traverse la porte.

J’adore cette réponse.

Vous pouvez me faire la plus belle reproduction du monde, si les deux vis ne tombent pas en face des trous, je fais quoi de ma poignée ?

Une fois les cotes renseignées, j’ai pu isoler la partie mobile, la faire pivoter et l’actionner dans la simulation. Pour préparer une impression 3D, Claude permet d’exporter le modèle en STL ou en 3MF. Vous pouvez aussi récupérer la géométrie des pièces compatibles au format STEP pour la retravailler dans un logiciel de conception assistée par ordinateur.

Dans la vidéo, je parle de « point de friction » en vous montrant la zone rouge sur la poignée. Je suis allé un peu vite.

<figure>
  <a href="/images/blog/claude-3d-builds-artisans-plan-2d-au-devis/simulation-poignee.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-artisans-plan-2d-au-devis/simulation-poignee.webp" alt="Simulation de la contrainte sur la poignée avec une flèche indiquant la charge de 10,2 kg." width="1120" height="764" loading="lazy" decoding="async"></a>
  <figcaption>La flèche indique où s’exerce l’effort. Le rouge apparaît près du carré métallique.</figcaption>
</figure>

Les couleurs indiquent où la pièce est la plus sollicitée quand on simule un appui de 100 newtons, soit à peu près le poids d’un objet de 10,2 kg. **Les 10,2 kg, c’est le réglage du test.** À quelle charge ma poignée cassera-t-elle dans la vraie vie ? Je n’en sais rien.

[Anthropic le précise dans sa documentation](https://support.claude.com/fr/articles/19151300-commencer-avec-claude-3d-builds). Le test porte sur une pièce à la fois et laisse notamment de côté les assemblages et les chocs. Pour une pièce dont la rupture pourrait blesser quelqu’un, faites vérifier la conception par un professionnel qualifié et testez-la en conditions réelles.

## Ce que le client voit quand vous ouvrez le meuble

Revenons à mon escalier. J’ai donné les cotes à Claude pour qu’il me propose un rangement qui épouse la pente. Regardez le résultat, portes ouvertes.

<figure>
  <a href="/images/blog/claude-3d-builds-artisans-plan-2d-au-devis/meuble-sous-escalier.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-artisans-plan-2d-au-devis/meuble-sous-escalier.webp" alt="Meuble en bois sous un escalier avec deux portes vertes et un tiroir ouverts." width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>Deux portes et un tiroir ouverts. On distingue les tablettes et la profondeur du rangement.</figcaption>
</figure>

Vous voyez la tablette derrière la grande porte de gauche ?

Imaginez que vous soyez le menuisier qui vient de me présenter ce meuble. En découvrant cette tablette, je vous coupe tout de suite.

**« Attendez. Et mon aspirateur-balai, je le mets où ? »**

Je vous avais demandé un maximum de rangements. Vous m’avez mis des étagères partout. On était tous les deux persuadés de s’être compris.

Maintenant, on peut mesurer l’aspirateur sur son support, vérifier de quel côté se trouve la prise et décider ensemble à quelle hauteur remonter la tablette. Peut-être même qu’on la supprimera. Le reste du meuble me va très bien.

Voilà pourquoi je choisirais le deuxième artisan. **J’ai pu lui dire ce qui me gênait avant de signer.**

Et regardez ce qui se passe quand je reviens dans l’éditeur et que je sélectionne le bord gauche de la façade.

<figure>
  <a href="/images/blog/claude-3d-builds-artisans-plan-2d-au-devis/mesure-facade.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-3d-builds-artisans-plan-2d-au-devis/mesure-facade.webp" alt="L’outil Measure de Claude 3D Builds affiche 1 724,06 mm sur le bord gauche du meuble fermé." width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>La ligne bleue suit le bord de la façade. La hauteur disponible à l’intérieur reste à vérifier.</figcaption>
</figure>

1 724,06 mm. Deux chiffres après la virgule, s’il vous plaît.

Est-ce que je peux en déduire que mon aspirateur rentre ?

Eh non. Je viens de mesurer le bord de la façade. Ce qui m’intéresse, c’est la hauteur libre à l’intérieur, là où je vais fixer le support. Sous un escalier, vous vous décalez de vingt centimètres et vous n’avez déjà plus la même hauteur.

**L’outil de mesure vous donne la cote du modèle.** Pour celle du chantier, je garde mon mètre.

Concrètement, **je joindrais deux vues au devis**. La première montrerait le meuble fermé, dans l’entrée. Sur la seconde, on verrait le meuble ouvert et la hauteur utile de la colonne. Sur le devis, j’indiquerais la version chiffrée, avec le nombre de tiroirs et de tablettes.

Voici le prompt que j’utiliserais pour préparer ce rendez-vous.

> **Le meuble sous escalier**
>
> Utilise 3D Builds pour dessiner un rangement sous l’escalier à partir de mon relevé. Avant de dessiner, demande-moi les dimensions manquantes, ce que je veux ranger et où se trouvent les prises. Propose deux versions du même meuble. Dans la première, prévois des étagères. Dans la seconde, réserve une colonne pour mon aspirateur et son support de charge. Conserve les mêmes façades. Pour chacune, montre le meuble fermé, puis ouvert. Cote l’espace intérieur utile et liste les points à vérifier sur place avant fabrication.

## Sur quel devis essayer Claude 3D Builds ?

Sur le dernier qui vous a valu un coup de fil du genre « Je n’ai pas bien compris ce que vous aviez prévu pour… »

Vous en avez un en tête ? Reprenez-le. Enlevez les coordonnées du client et partez d’un croquis que vous pouvez partager. Si le doute portait sur l’ouverture d’un tiroir, concentrez-vous sur ce tiroir. Vous aurez tout le loisir de refaire le reste de la cuisine dimanche après-midi.

Au lancement de la bêta, il faut un abonnement Pro, Max ou Ultra pour utiliser 3D Builds. Sur ordinateur, ouvrez une conversation dans [Claude](https://claude.ai/) et commencez votre demande par « Utilise 3D Builds ». Si l’outil ne se lance pas, vérifiez dans les paramètres que l’exécution de code et la création de fichiers sont activées.

Faites un essai à l’agence ou à l’atelier. Chronométrez le temps que vous y passez réellement, corrections et vérifications comprises. Puis montrez le devis et la maquette à un collègue qui ne connaît pas le dossier. Demandez-lui de vous décrire ce qu’il s’attend à recevoir pour ce prix.

S’il vous décrit un meuble avec trois tiroirs alors que vous en avez chiffré deux, vous venez de trouver une excellente raison de corriger votre présentation avant l’envoi.

J’ai pour habitude de dire que l’intelligence artificielle, c’est un code de triche. Là, mon code de triche, c’est de pouvoir ouvrir un placard que je n’ai pas encore acheté et de dire au menuisier « Cette tablette-là, on l’enlève. »

Chez [The French Bot](https://www.thefrenchbot.com), on forme les équipes à utiliser l’IA sur leurs propres dossiers. En audit, on regarde aussi où vous perdez du temps. Chez vous, faut-il commencer par améliorer la présentation des projets ou par automatiser les relances ?

Apportez le dernier devis resté sans réponse.

[On prend 30 minutes ensemble ?](https://calendly.com/thefrenchbot-coaching/30min)
