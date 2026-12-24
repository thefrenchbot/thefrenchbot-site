---
title: "Google Forms et IA : arrêtez le copier-coller, faites générer vos questionnaires de A à Z"
description: "Créez un Google Form complet en quelques minutes avec Claude ou ChatGPT grâce à Google Apps Script. Méthode pas à pas, sans copier-coller, testée en audit de formation."
pubDate: 2026-12-05
author: "Julian Luneau"
tags: ["IA", "Automatisation", "Google Forms", "Formation"]
image: "/images/blog/google-forms-ia-arretez-copier-coller-generez-questionnaires/google-forms-resultats.jpg"
---

14 questions. 14 copier-coller. 14 allers-retours entre ChatGPT et Google Forms.

C'était ma routine avant chaque formation. Et je l'ai répétée pendant des mois sans me poser la moindre question.

Arf.

Aujourd'hui, le même questionnaire se crée en quelques minutes. Description, questions, message de remerciement, rangé dans mon Drive. Je ne touche plus à une seule question à la main.

Voici comment.

## Le questionnaire, nerf de la guerre d'une formation réussie

Avant de former une équipe, je dois savoir à qui j'ai affaire. Pas à peu près. Précisément.

Est-ce que le collaborateur utilise déjà l'IA ? Quel outil : Claude, ChatGPT, autre chose ? Est-il réfractaire ou plutôt enthousiaste ? Quelles tâches répète-t-il tous les jours ?

Chaque réponse me sert à cartographier les points où je peux réellement l'aider. Et chaque questionnaire est sur mesure. Le comptable ne reçoit pas les mêmes questions que l'avocat. La personne au service client non plus.

Une formation réussie, c'est une formation préparée au cordeau en amont. Le jour J, ce n'est que la partie visible.

Le questionnaire, lui, c'est le cœur du sujet.

## La méthode « copier-coller » : celle que vous utilisez probablement

Soyons honnêtes, voici comment je faisais. Et je parie que vous faites pareil.

Je sortais d'une visio avec un dirigeant. Je demandais à ChatGPT d'aller lire la transcription de l'échange et de me rédiger les questions du questionnaire. Jusque-là, parfait.

Puis j'ouvrais Google Forms. Je créais un formulaire vide. Et je copiais-collais les questions, une par une. Le type de réponse, une par une. Les options, une par une.

L'IA faisait 80 % du travail intellectuel. Et moi, je faisais le travail de stagiaire derrière.

Aïe.

C'est exactement le piège dans lequel tombent la plupart des dirigeants que j'accompagne. Ils utilisent l'IA pour produire du texte, puis ils redeviennent manutentionnaires pour le déplacer. Le gain de temps existe, mais il fuit par le copier-coller.

Un jour, je me suis posé la seule question qui compte : est-ce que je ne peux pas créer le Google Form directement depuis Claude ou ChatGPT ?

Réponse : oui.

## La méthode tout-en-un : faire écrire un script Google Apps Script

Le principe est simple. Au lieu de demander des questions en texte, vous demandez à l'IA du code.

Plus précisément, un script Google Apps Script. Ne fuyez pas tout de suite. Un script Google, c'est juste un bout de code que vous donnez à Google, et qui crée votre questionnaire de A à Z à votre place. Vous n'avez pas besoin de savoir le lire. Vous avez besoin de savoir le coller.

Ma demande ressemble à ça, souvent dictée à la voix :

> **Le questionnaire**
>
> Je veux que tu me fasses un script Google Apps Script qui crée un Google Form avec toutes ces questions. Ajoute une description en introduction et un message de remerciement à la fin.

C'est tout.

L'IA vous renvoie un bloc de code avec les questions, les types de réponses, la description et le message de fin. Il ne reste plus qu'à le faire exécuter par Google.

## Le pas à pas, en 6 étapes

1. Copiez le code généré par Claude ou ChatGPT.
2. Allez sur script.google.com et cliquez sur « Nouveau projet ». Oui, vous entrez dans la partie développeur. Non, ce n'est pas grave.
3. Supprimez le code déjà présent dans l'éditeur et collez celui de l'IA.
4. Enregistrez le projet dans votre Drive.
5. Cliquez sur « Exécuter ». Google vous demande l'autorisation d'accéder à votre Drive : c'est normal, il en a besoin pour créer le formulaire. Acceptez.
6. Lisez le journal d'exécution en bas de l'écran. Quelques instants plus tard, il vous donne trois liens : le lien du formulaire à envoyer, le lien de modification, et le lien vers le tableau des réponses.

Vous ouvrez le premier lien.

Les 14 questions sont là. La description en haut. Le remerciement à l'envoi.

<figure>
  <a href="/images/blog/google-forms-ia-arretez-copier-coller-generez-questionnaires/formulaire-audit-ia-genere.webp" target="_blank" rel="noopener"><img src="/images/blog/google-forms-ia-arretez-copier-coller-generez-questionnaires/formulaire-audit-ia-genere.webp" alt="Formulaire d&#x27;audit IA généré automatiquement dans Google Forms" width="433" height="493" loading="lazy" decoding="async"></a>
  <figcaption>Le questionnaire d'audit, généré et prêt à envoyer. Extrait de ma vidéo.</figcaption>
</figure>

J'adore.

## Pourquoi ça change vraiment la donne (et pas seulement pour 14 questions)

Soyons raccord : pour un formulaire de 14 questions sans section, le copier-coller restait supportable. Pénible, mais supportable.

Le vrai gain arrive quand ça se complique.

Dans mes audits, un dirigeant me dit souvent en visio : « Dans la formation, il y aura notre comptable, notre avocat et la personne du service client. » Trois profils. Trois questionnaires différents. Des sections, des sous-sections, des questions conditionnelles.

Avec l'ancienne méthode, c'est une demi-journée de manutention. Avec la nouvelle, c'est trois scripts. Un par profil. Chacun nourri par ce que le dirigeant m'a dit en visio, c'est-à-dire le brut, le nectar de l'échange.

Faites le calcul sur une année de missions.

Et ce n'est pas qu'une question de temps. Moins de manipulations, c'est aussi moins d'erreurs : pas de question oubliée, pas d'option mal recopiée, pas de formulaire envoyé à moitié fini.

## Ce que l'IA ne fait pas à votre place

Attendez. Avant de vous emballer.

L'IA crée le questionnaire. Elle ne décide pas des bonnes questions à votre place. Si vous lui donnez un brief flou, vous aurez un formulaire générique, propre, et inutile.

C'est la transcription de ma visio qui fait la qualité du questionnaire. Pas le script.

Et quand les réponses arrivent, c'est moi qui les analyse. Claude m'aide à les mettre en forme, à sortir des graphiques, à repérer des tendances. Mais la lecture finale, l'interprétation, la décision de ce qu'on met en place, ça reste mon boulot.

C'est là que l'audit prend tout son sens. Questionnaires plus visios avec les collaborateurs et le dirigeant : on cartographie ce dont l'entreprise a besoin. Quel outil mettre en place. Quelles configurations. Quelles automatisations. Et parfois, la réponse la plus utile : « Ne changez rien, votre outil actuel fait très bien le travail. »

Un consultant qui vous vend un outil à chaque problème ne vous rend pas service.

## Ce qu'il faut retenir

- Arrêtez de déplacer à la main ce que l'IA a produit. Si vous copiez-collez plus de trois fois la même chose, demandez-vous si un script ne peut pas le faire.
- Demandez du code, pas du texte, dès que le résultat doit atterrir dans un outil Google (Forms, Sheets, Docs, Agenda).
- Soignez le brief. Une transcription de réunion ou des notes précises valent mieux qu'une demande vague.
- Gardez la main sur l'analyse. L'IA prépare le terrain, vous prenez les décisions.

Pour commencer dès cette semaine : prenez le prochain questionnaire que vous deviez faire à la main, et demandez à Claude le script Apps Script correspondant. Vingt minutes la première fois. Cinq minutes ensuite.

Brutal, mais libérateur.

## On en parle ?

Si vous voulez cartographier ce que l'IA peut réellement changer dans votre entreprise, sans vous vendre un outil de plus, prenons 30 minutes. Je vous pose un maximum de questions, et vous repartez avec des pistes concrètes : [réserver un échange](https://thefrenchbot.com/contact).

Et si vous préférez recevoir ce genre de méthode chaque semaine, c'est par ici : [la newsletter The French Bot](https://thefrenchbot.com/newsletter). Du concret, pas de spam.

On vous promet pas la Wi-Fi. On vous promet une bonne connexion.

— Julian, The French Bot · [www.thefrenchbot.com](https://thefrenchbot.com)
