---
title: "Prospection IA : 1 500 cabinets comptables en 45 minutes, et le piège que personne ne vous montre"
description: "Comment j'ai récupéré 1 500 cabinets comptables et plus de 800 emails professionnels en 45 minutes avec ChatGPT, Claude et Firecrawl. La méthode, les chiffres, et le piège juridique à éviter."
pubDate: 2026-12-19
author: "Julian Luneau"
tags: ["Prospection IA", "Firecrawl", "ChatGPT", "Claude", "MCP", "Brevo", "RGPD"]
image: "/images/blog/prospection-ia-1500-cabinets-comptables-45-minutes/prospection-ia-1500-cabinets.jpg"
---

**1 500 cabinets comptables. Entre 800 et 950 emails professionnels. 45 minutes.**

Pas une équipe de stagiaires. Pas un fichier acheté à prix d'or. Un modèle d'IA, un outil de scraping et un tableur.

J'ai fait ça pour remplir une formation à Marseille réservée aux cabinets comptables. Je vais vous montrer la mécanique, étape par étape. Mais je vais aussi vous montrer l'endroit où la plupart des gens vont se planter. Et il n'est pas technique.

## Dix places à remplir, pas une de plus

Tout part d'un message de Franck, qui dirige une agence Swiss Life à Marseille. Il suit mes vidéos et me propose d'organiser un événement ensemble, dans ses locaux. Le sujet : l'IA pour les cabinets comptables.

Dix places. C'est tout.

On s'est posé la question que tout le monde se pose : comment aller chercher ces cabinets, vite, sans y passer trois semaines ? Faisons un calcul simple. Sur 900 emails envoyés, 1 % de réponses positives, ça fait 9 participants. Quasiment la salle pleine.

**Attention** : ce 1 % est une hypothèse de travail, pas une promesse. Mais il montre la force du volume quand on sait le constituer proprement.

## La mécanique, en quatre temps

**Le périmètre.** J'ai demandé à ChatGPT de me lister les grandes villes dans un rayon de 1h30 en voiture autour de Marseille. Résultat : Marseille, Aix-en-Provence, Toulon, Nîmes, Avignon. Avec le nombre d'habitants, ce qui permet de ne garder que les villes de plus de 100 000 habitants.

**Le moteur de collecte.** Ensuite, j'ai branché Firecrawl à ChatGPT. Firecrawl est un outil de scraping : il visite des sites internet, récupère les informations utiles (téléphone, email, enseigne) et vous les livre. Le branchement se fait avec un MCP, c'est-à-dire un connecteur qui permet à l'IA de piloter un outil externe. Nous avons publié plusieurs vidéos sur le sujet si le terme vous est étranger.

**Le tableau.** Je demande ensuite à l'IA de remplir un tableur : enseigne, adresse, code postal, numéro de SIREN, téléphone, email. Elle me rend un fichier Excel que j'ouvre directement.

**Les chiffres**, pour ne pas rester dans le flou :

- 926 cabinets comptables récupérés sur Marseille seule
- Sur une autre ville, 124 lignes pour plus de 110 adresses email
- Sur les cinq villes, plus de 1 500 cabinets et entre 800 et 950 emails

**Le coût.** Ce run m'a consommé environ 1 500 crédits Firecrawl. L'offre gratuite donne un quota mensuel de crédits (vérifiez la grille actuelle, elle évolue). Vous n'irez peut-être pas aussi loin que moi. Mais récolter déjà 700 adresses, c'est puissant.

<figure>
  <a href="/images/blog/prospection-ia-1500-cabinets-comptables-45-minutes/tarifs-firecrawl.webp" target="_blank" rel="noopener"><img src="/images/blog/prospection-ia-1500-cabinets-comptables-45-minutes/tarifs-firecrawl.webp" alt="Page tarifs de Firecrawl avec 1 000 crédits gratuits par mois" width="1124" height="627" loading="lazy" decoding="async"></a>
  <figcaption>Firecrawl démarre à 0 €, avec 1 000 crédits par mois. Extrait de ma vidéo.</figcaption>
</figure>

## Le piège : « c'est public, donc c'est légal »

Aïe. C'est là que ça se gâte.

J'entends cette phrase à chaque formation : « Les adresses sont sur les sites internet ou dans des annuaires, donc c'est légal. » Permettez-moi de nuancer sérieusement. **Une adresse visible n'est pas une adresse libre de toute règle.**

Voilà ce que dit la CNIL, et c'est assez clair :

- Les données publiées en ligne ne peuvent être réutilisées que dans le respect du RGPD et des règles spécifiques à la prospection commerciale.
- Le scraping n'est pas interdit en soi. Mais la CNIL reçoit régulièrement des plaintes visant des sociétés qui l'utilisent pour de la prospection.
- Le scraping peut aussi être encadré par d'autres textes, par exemple les conditions générales d'utilisation des sites visités.

Et côté email ? En prospection B2B, le régime est celui de l'opposition (l'opt-out) : vous n'avez pas besoin d'un accord préalable, à condition que la personne ait été informée que son adresse serait utilisée pour de la prospection et puisse s'y opposer simplement et gratuitement, et que votre sollicitation ait un rapport avec sa profession.

Une formation sur l'IA pour cabinets comptables, envoyée à des cabinets comptables : le lien avec la profession est là. C'est la partie facile.

La partie difficile : vous ne pouvez pas informer quelqu'un « au moment de la collecte » quand c'est un robot qui collecte. En pratique, toute l'information passe donc par votre premier message. Et il doit être irréprochable.

Concrètement, dans chaque email :

- Qui vous êtes et pourquoi vous écrivez
- Où vous avez trouvé l'adresse
- Un lien de désinscription qui fonctionne en un clic

Et vous respectez les oppositions. Toutes. Tout de suite.

Un dernier point, que personne ne mentionne. Dans mon workflow, l'email est personnalisé avec le prénom du dirigeant. Un prénom associé à une adresse, c'est une donnée personnelle. Une adresse générique de type contact@ pose en pratique moins de questions qu'une adresse nominative. **Plus vous personnalisez, plus vous êtes dans le RGPD.**

Je ne suis pas juriste. Mon take personnel : avant de lancer une campagne de 900 emails, faites relire votre mécanique par un juriste ou un DPO. Une heure de conseil coûte moins cher qu'une plainte.

## L'envoi : pas depuis votre Gmail

Vous avez votre tableau. Vous êtes tenté de coller 900 adresses dans Gmail ou Outlook et d'envoyer en rafale ?

Et non.

Vos emails finiront en spam, et vous risquez d'abîmer la réputation de votre nom de domaine, celui que vos clients utilisent pour vous écrire. Pour ce volume, on passe par un outil d'emailing dédié. J'utilise Brevo, notamment pour ma newsletter. Les newsletters de 20 000, 40 000 ou 100 000 abonnés ne peuvent pas se permettre de tomber dans les indésirables : ces outils sont faits pour ça.

Soyons honnêtes : l'outil ne fait pas tout. L'authentification de votre domaine (SPF, DKIM, DMARC), le rythme d'envoi et la qualité du message comptent autant que la plateforme. Vérifiez aussi les conditions d'utilisation de votre outil sur les listes de prospection à froid : certaines plateformes n'aiment pas ça.

## Mon critère de choix : le connecteur

Tous les outils que je choisis aujourd'hui doivent avoir un connecteur MCP. Sans connecteur, je ne l'utilise pas. Point.

Prenez Brevo, Lemlist ou Mailchimp : tous les trois savent envoyer des emails sans finir dans les indésirables. Je regarde d'abord celui que je peux brancher à Claude ou à ChatGPT. Pourquoi ? Parce que je peux ensuite dire à l'IA : « Regarde mon tableau Excel, va dans Brevo, et prépare un email personnalisé pour chaque cabinet, avec le prénom du dirigeant, pour annoncer la formation à Marseille. »

Tout tourne autour d'un centre, Claude, et chaque outil connecté fait gagner un temps monstre.

Mais un conseil, qui vaut pour toute automatisation : relisez les dix premiers emails avant de laisser partir les 900. L'IA va vite. Une erreur aussi.

## 2027 : le fossé se creuse

Ma conviction, et elle vient du terrain. Les entreprises qui prospectent avec l'IA vont prendre des parts de marché à celles qui n'y touchent pas. Les évolutions sont tellement rapides que même en faisant de la veille 1h30 à 2h par jour, j'ai du mal à suivre. Mistral sort un modèle, OpenAI une fonctionnalité, Claude lance de nouveaux formats : ça ne s'arrête jamais.

Le professionnel qui se dit « c'est dépassé pour moi » ou « je préfère ma propre intelligence » ne perd pas dans cinq ans. **Il perd cette année, client par client.**

Brutal, mais libérateur : le problème n'est pas de tout suivre. C'est de savoir quoi mettre en place chez vous, maintenant.

## Ce qu'il faut retenir

1. **Ciblez étroit.** Une profession, un périmètre géographique, une offre précise. C'est ce qui rend le message pertinent, et ce qui rend la prospection défendable.
2. **Collectez avec un outil connecté.** Firecrawl branché à ChatGPT ou Claude via MCP : vous passez de la recherche manuelle à un tableau en quelques minutes.
3. **Respectez le cadre.** Information sur la source, désinscription en un clic, prospection en rapport avec la profession, oppositions respectées. Faites valider par un juriste.
4. **N'envoyez pas depuis votre boîte habituelle.** Un outil d'emailing dédié, un domaine authentifié, un rythme raisonnable.
5. **Relisez avant d'envoyer.** Les dix premiers emails au minimum.
6. **Faites auditer avant de former.** Une formation générique ne change rien. Il faut comprendre votre métier, vos clients, vos enjeux : plus de chiffre d'affaires, ou moins de temps passé à l'intérieur de votre entreprise pour piloter ?

## Et maintenant ?

Mon rôle est de vous apprendre à pêcher plutôt que de vous donner le poisson. Prospection, réponses automatisées aux emails, réponses aux appels d'offres : tout cela s'automatise, à condition de partir de votre réalité.

Si vous voulez voir ce que ça donnerait chez vous, parlons-en. 30 minutes, sans langue de bois, pour comprendre votre activité et voir si je peux vous accompagner : [prendre rendez-vous](https://thefrenchbot.com/rdv).

Et si vous préférez avancer à votre rythme, ma newsletter décrypte chaque semaine ce genre de cas concrets : [je m'abonne](https://thefrenchbot.com/newsletter).

Julian — The French Bot
