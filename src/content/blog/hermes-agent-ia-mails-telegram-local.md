---
title: "Hermes : l'agent IA qui lit vos mails, répond à votre place et tourne dans votre poche"
description: "J'ai testé Hermes, l'agent IA qui se branche à votre boîte mail et tourne depuis Telegram. Voici ce que ça fait vraiment — sans vous ménager."
pubDate: 2026-05-28
author: "Julian Luneau"
tags: ["Agent IA", "Hermes", "Telegram", "Automatisation", "TPE PME"]
image: "/images/blog/hermes-agent-ia-mails-telegram-local/hermes-telegram.jpg"
---

Un agent IA qui répond à vos emails pendant que vous dormez. Qui mémorise ce que vous lui apprenez. Qui tourne 24h/24 depuis votre téléphone.

Ça sonne comme une promesse de salesman en fin de conférence.

C'est pourtant exactement ce que j'ai testé cette semaine avec **Hermes** — et je vais vous dire ce que j'en pense, sans vous ménager.

---

## Ce qu'est Hermes, concrètement

Hermes, c'est un agent IA développé par News Research. Il tourne en local — sur votre PC ou sur un serveur distant comme Hostinger — et se branche à **Telegram** comme point d'entrée.

Vous lui donnez un moteur (Claude d'Anthropic, dans mon cas), des accès à vos outils, et il devient votre bras droit numérique : boîte mail, calendrier, Google Drive, Excel, PowerPoint. Le tout pilotable depuis votre smartphone, en vocal si vous le souhaitez.

Arf. J'entends déjà les sceptiques : "C'est pas nouveau, ça."

Non. Sauf que là, ça marche vraiment.

---

## Pourquoi Hermes fait parler de lui maintenant

Il y a quelques semaines, vous avez peut-être vu passer le nom **Open Clow**. Un agent similaire, qui a fait l'effet d'une bombe dans certaines communautés tech françaises. Des centaines de gens se sont mis à le configurer, à le tester, à en vanter les mérites.

Puis les mises à jour ont tout cassé.

À chaque nouvelle version d'Open Clow, la configuration repartait de zéro. Vous aviez passé des heures — parfois des jours — à paramétrer votre agent. Et paf : une mise à jour, et vous recommenciez. Pour un chef d'entreprise, c'est insupportable.

**Hermes n'a pas ce problème.** Il tourne en local, il est stable, et sa force principale, c'est sa mémoire. Pas une mémoire figée que vous devez gérer manuellement — une mémoire qui s'enrichit d'elle-même, en temps réel, à chaque conversation.

Je lui dis : "Mémorise le fait que je fais des formations sur l'IA."

Il répond : "Mémorisé."

Et il le retient. Sans que j'aie besoin de le répéter la prochaine fois.

C'est tout bête. Mais c'est exactement ce qui manquait.

---

<figure>
  <a href="/images/blog/hermes-agent-ia-mails-telegram-local/hermes-memoire.webp" target="_blank" rel="noopener"><img src="/images/blog/hermes-agent-ia-mails-telegram-local/hermes-memoire.webp" alt="Illustration : conversation avec Hermes sur téléphone" width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>Tout bête. Exactement ce qui manquait. Illustration.</figcaption>
</figure>

## Ce que ça fait dans la vraie vie

Voici ce que j'ai testé en live — pas une démo scénarisée, pas un use case idéal :

**"Hermes, liste-moi mes trois derniers mails."**

En quelques secondes, j'avais la liste. Un email d'un partenaire. Une mise à jour de calendrier. Une alerte sécurité à 2h28 du matin (oui, certains bossent la nuit).

**"Fais-moi une version HTML visuelle de ces trois mails."**

Il l'a fait. Un fichier propre, lisible, structuré. Pas parfait, mais bluffant pour une commande vocale lancée depuis mon téléphone.

**"Va dans mes brouillons et prépare des réponses aux trois emails."**

Là, j'ai précisé : des *brouillons*, pas des envois. Et il a exécuté. Les réponses étaient dans ma boîte, prêtes à être relues.

Vous savez quoi ? La partie qui m'a le plus impressionné, c'est le vocal. J'active Whisper — l'outil de transcription d'OpenAI — et je peux désormais piloter mon agent à la voix depuis Telegram. Je parle, il transcrit, il agit.

Pour quelqu'un qui est souvent en déplacement, entre deux rendez-vous, c'est un gain de temps réel.

---

## Ce qu'on ne vous dit pas (la partie honnête)

Parce que tout ça a un coût. Plusieurs, en fait.

**Le coût financier d'abord.** Hermes tourne avec un moteur IA derrière. Dans mon cas, j'utilise Claude d'Anthropic — le modèle Haiku (le plus rapide, le moins cher). Chaque requête consomme des crédits. Quelques centimes par échange simple. Mais si votre mémoire s'étoffe, si vos contextes deviennent longs, la facture grimpe.

À savoir : **vous ne pouvez pas utiliser votre abonnement Claude à 20$/mois pour faire tourner Hermes.** Anthropic a coupé l'accès à ses agents via les forfaits grand public après que des gens ont abusé du système avec Open Clow. Il vous faut un accès API avec recharge de crédits dédiée.

**Le coût en configuration ensuite.** Seul, comptez 2 à 3 jours minimum si vous êtes à l'aise avec l'informatique. Sinon, c'est du stress, des erreurs, des frustrations.

**Le coût en sécurité, enfin — et c'est le plus critique.** Des agents comme Open Clow ont été victimes de hackers. Des utilisateurs se sont fait vider leurs comptes parce qu'ils avaient mal sécurisé leurs clés API. Hermes n'est pas exempt de ce risque.

Règle absolue : **ne partagez jamais vos clés API dans un environnement non sécurisé.** Ni dans le chat, ni dans un document partagé, ni dans un environnement Telegram mal configuré. Ce n'est pas du pessimisme — c'est de l'hygiène numérique de base.

---

<figure>
  <a href="/images/blog/hermes-agent-ia-mails-telegram-local/securite-agent.webp" target="_blank" rel="noopener"><img src="/images/blog/hermes-agent-ia-mails-telegram-local/securite-agent.webp" alt="Illustration : liste « Hygiène de base » : Clés API dans le chat, Clés dans un document partagé, Environnement sécurisé" width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>Ce n'est pas du pessimisme. C'est de l'hygiène. Illustration.</figcaption>
</figure>

## Hermes ou Open Clow : lequel choisir ?

Si vous avez déjà Open Clow et qu'il tourne correctement : restez-y. Vous avez investi du temps, ça marche, ne changez pas pour changer.

Si vous démarrez de zéro : **allez sur Hermes.** La courbe d'apprentissage est plus douce, la stabilité est meilleure, et la mémoire active est un vrai différenciateur pour un usage quotidien en entreprise.

C'est d'ailleurs ce que préconise Shubam Sharma — l'un des meilleurs vulgarisateurs tech du moment — dans sa vidéo "Hermes vient de tuer Open Clow". Son verdict est clair : si vous commencez maintenant, Hermes est le bon choix.

Je partage son avis.

---

## Ce que j'en retiens pour vous (TPE/PME)

Je vais être direct.

Hermes n'est pas un gadget de geek. C'est un outil sérieux, avec des cas d'usage réels pour des profils précis : **dirigeants qui gèrent beaucoup d'emails, commerciaux en itinérance, consultants qui jonglent entre clients.**

Mais ce n'est pas non plus la solution miracle qu'on vend parfois. Il faut le configurer, le sécuriser, le comprendre. Et accepter qu'il ait un coût variable selon l'usage.

Mon take personnel : si vous avez une heure à perdre par jour à trier des mails et à chercher des informations dans votre calendrier, Hermes peut vous la rendre. C'est un ROI calculable. Et c'est ça qui compte.

Brutal, mais libérateur.

---

## Comment passer à l'action

Deux options s'offrent à vous.

**Option 1 — Vous faites seul.** Comptez 2-3 jours, un bon niveau de patience, et une solide documentation. C'est faisable. C'est chronophage.

**Option 2 — On le fait ensemble.** En demi-journée, votre agent est configuré, sécurisé, connecté à vos outils. Boîte mail, calendrier, Drive, vocaux — tout. Vous partez le soir avec quelque chose qui tourne.

Pour ça, on a une formation en cours à 299€ (promo jusqu'à fin mai). Le détail est sur le site.

Et si vous voulez qu'on en parle d'abord — vos cas d'usage, votre contexte, ce qui a du sens pour vous — **30 minutes suffisent** :

👉 [Réserver un créneau](https://calendly.com/thefrenchbot-coaching/30min)

Pas de discours. Du concret. C'est le seul engagement que je prends.

---

*Chaque semaine, je décrypte ce genre d'outil dans ma newsletter — avec ce que le terrain me remonte, pas ce que les éditeurs veulent que vous croyiez. [S'abonner ici](https://forms.gle/VFNEeBGGMBstm1py5)*
