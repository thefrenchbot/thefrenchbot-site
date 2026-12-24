---
title: "Claude Code : Les 4 Routines Qui Tournent Pendant Que Vous Dormez"
description: "Veille immobilière, articles de blog automatiques, préparation de rendez-vous, assistant opérationnel — voici les 4 routines Claude Code que j'ai réellement mises en place, sans écrire une ligne de code."
pubDate: 2026-05-18
author: "Julian Luneau"
tags: ["Claude Code", "Routines", "Automatisation", "Productivité", "TPE"]
image: "/images/blog/claude-code-4-routines-pendant-que-vous-dormez/routines-claude-code.jpg"
---

Vous savez ce qui me saoule dans la plupart des articles sur l'IA ?

Ils vous parlent de "productivité" et d'"automatisation" avec des mots creux. Aucun exemple concret. Aucune démonstration réelle. Juste du bla-bla formaté pour plaire à l'algorithme de Google.

Moi, je vais vous montrer ce que j'ai réellement mis en place. Ce qui tourne chaque semaine dans mon quotidien. Et spoiler : **je ne sais pas écrire une ligne de code.** Pas une. Zéro.

Alors si vous pensiez que Claude Code c'est réservé aux développeurs, vous êtes à la mauvaise fête.

---

## Ce que sont les routines — et pourquoi c'est différent de tout ce que vous avez testé

Avant qu'on aille plus loin, un point de vocabulaire.

Dans Claude Code, il y a trois grandes zones : le **Chat** (là où on discute avec l'IA), **Cowork** (le mode semi-autonome pour les projets longs), et **Claude Code** (le mode le plus puissant, avec les routines).

Les routines, c'est quoi exactement ? Ce sont des tâches programmées qui s'exécutent automatiquement. Vous définissez ce que vous voulez, vous programmez le moment, et c'est parti. Lundi à 9h, boum, ça tourne.

La différence fondamentale avec d'autres outils d'automatisation comme n8n ou Zapier ? Claude Code est **branché directement à votre ordinateur.** Il accède à vos fichiers, vos mails, votre calendrier, votre CRM. Pas juste des API déclenchées dans le vide — une vraie intelligence qui navigue dans votre environnement réel.

Et là, ça change tout.

---

<figure>
  <a href="/images/blog/claude-code-4-routines-pendant-que-vous-dormez/routines-connectees.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-code-4-routines-pendant-que-vous-dormez/routines-connectees.webp" alt="Illustration : Claude Code relié à Agenda, Gmail, CRM, Drive" width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>Pas des alertes dans le vide. Votre vrai environnement. Illustration.</figcaption>
</figure>

## Mes 4 routines en production — ce qui tourne vraiment

Permettez-moi de rire une seconde quand j'entends des gens dire "l'IA c'est une tendance passagère". Voici ce qui tourne dans mon quotidien, en ce moment, sans que j'aie à lever le petit doigt.

### 1. La veille immobilière hebdomadaire

J'investis dans l'immobilier en parallèle de mon activité de conseil. Et j'ai connecté un outil qui s'appelle Pappers, couplé à Data Gouv, pour surveiller ce qui se passe sur le marché.

Chaque lundi matin à 8h, la routine tourne. Elle regarde les créations de SCI, les nouveaux permis de construire, et surtout — les biens qui passent en **DPE F ou G.** Ces logements ne peuvent plus être mis en location. Le propriétaire est coincé. Moi, j'arrive avec une offre.

Je vais pas vous mentir : j'ai débranché l'API Pappers depuis parce que ça coûtait cher. Mais le principe, lui, est intact. Et pour vous, si vous êtes agent immobilier, courtier ou investisseur, ce cas d'usage vaut de l'or.

### 2. La machine à articles de blog (via Notebook LM)

Voilà un truc que peu de créateurs de contenu font, et ça me donne un avantage réel.

Quand je filme une vidéo YouTube ou un contenu LinkedIn, je l'importe dans **Notebook LM** — l'outil de Google qui agrège des sources et les analyse. Notebook LM me génère un transcript mot à mot.

Ensuite ? Ma routine Claude Code prend ce transcript, en fait un article de blog structuré, et le pousse directement dans Google Drive.

D'une vidéo YouTube, je tire un article de blog prêt à publier sur mon site. Automatiquement. Sans relire 40 fois. Un seul livrable qui multiplie ma présence en ligne.

C'est tout.

### 3. La préparation de rendez-vous

Vous avez des rendez-vous dans la semaine. On en a tous. La question c'est : est-ce que vous arrivez préparé, ou est-ce que vous improvisez à la dernière minute ?

Ma routine analyse mon calendrier. Quand elle détecte un rendez-vous à venir, elle va fouiller dans mes **mails** pour voir si j'ai déjà échangé avec cette personne. Et elle me fait un brief consolidé.

Exemple réel : un matin, elle m'a sorti ça. "Julian, tu as une visio lundi à 13h. Cette personne t'a demandé de lui préparer un outil d'automatisation. La deadline, c'est jeudi. Ne reporte pas à mercredi."

Arf. Brutal. Mais c'est exactement ça dont j'ai besoin.

### 4. L'assistant opérationnel — le plus puissant de tous

Celui-là, c'est le chef d'orchestre.

Chaque matin, il se connecte à tout : mon calendrier Calendly où les gens bookent des appels, mon CRM HubSpot, mon Google Drive, Airtable. Il fait une synthèse globale de ma journée et me dit quoi faire en premier.

Résultat concret d'un matin récent : il a regardé mes priorités, scanné mon calendrier, croisé avec mes mails, et m'a dit — "Si tu ne fais que l'essentiel aujourd'hui, publie un post LinkedIn. Ça va pas te prendre 8h comme tu le crois."

J'avais effectivement surestimé le temps. Il a recadré.

C'est pas de la magie. C'est une machine qui a accès à toutes mes données et qui raisonne dessus pour moi.

---

<figure>
  <a href="/images/blog/claude-code-4-routines-pendant-que-vous-dormez/synthese-operationnelle.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-code-4-routines-pendant-que-vous-dormez/synthese-operationnelle.webp" alt="Illustration : liste « Synthèse du matin » : Priorité du jour, Relance client, Temps estimé corrigé" width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>Il a recadré mon planning. Il avait raison. Illustration.</figcaption>
</figure>

## Local vs. distance — le détail qui change tout

Une précision technique importante avant que vous lanciez vos premières routines.

Il y a deux modes de déploiement :

**En local** : la routine s'exécute depuis votre ordinateur. Si votre PC est fermé ou en veille, rien ne tourne. Pratique pour les tests, inutile pour une vraie automatisation.

**À distance** : la routine tourne sur les serveurs de Claude, indépendamment de votre machine. Votre ordi peut être éteint — elle tourne quand même.

Pour tout ce qui est surveillance continue et veille, **allez systématiquement sur le mode distant.** Pas de débat.

---

## Les avantages sont réels — les inconvénients aussi

Je ne vais pas vous faire le coup du "c'est parfait, adoptez ça tout de suite". Ce serait vous mentir.

**Les avantages, concrets :**
- Gain de temps mesurable sur les tâches répétitives
- Moins d'oublis — la machine ne fatigue pas, ne zappe pas
- Veille continue que vous ne pourriez pas assurer manuellement

**Les inconvénients, réels :**
- **Ça consomme des crédits.** Les routines complexes avec beaucoup de connecteurs peuvent accélérer votre consommation. Certains plans deviennent nécessaires.
- **Vous êtes dépendant des connexions.** Parfois un connecteur se débranche. Il faut le remettre. C'est de la maintenance légère mais réelle.
- **La mise en place prend du temps.** Une bonne routine, ça se construit avec un prompt soigné. Si vous bâclez le prompt, la routine bâcle le travail.

Le ratio reste largement positif. Mais soyez lucides sur ce que ça demande.

---

<figure>
  <a href="/images/blog/claude-code-4-routines-pendant-que-vous-dormez/creer-une-routine.webp" target="_blank" rel="noopener"><img src="/images/blog/claude-code-4-routines-pendant-que-vous-dormez/creer-une-routine.webp" alt="Illustration : Créer sa routine : Section Routines → À distance → Prompt → Horaire → Outils" width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>Quinze minutes. Bâclez le prompt, vous bâclez la routine. Illustration.</figcaption>
</figure>

## Comment créer votre première routine en moins de 15 minutes

Voici la méthode que je recommande à mes clients :

**Étape 1 — Allez dans la section Routines de Claude Code** (en haut à gauche de l'interface). Cliquez sur "Nouvelle routine".

**Étape 2 — Choisissez "À distance"** si vous voulez que ça tourne même quand votre ordinateur est éteint.

**Étape 3 — Rédigez votre prompt.** Pas dans la routine directement. Allez d'abord dans le Chat, et dites à Claude : "Aide-moi à rédiger un prompt pour une routine qui fait [votre objectif]." Itérez jusqu'à avoir quelque chose de précis. *Ensuite* collez-le dans la routine.

**Étape 4 — Planifiez.** Hebdomadaire, quotidienne, à l'heure que vous voulez. Lundi à 9h ? Lundi à 9h.

**Étape 5 — Connectez seulement les outils nécessaires.** Ne branchez pas Canva et Airtable si votre routine fait de la veille concurrentielle. Moins de connecteurs = moins de crédits consommés.

Et c'est tout. La routine est active.

---

## Ce que ça change vraiment dans une semaine de travail

Attendez. Je vais être direct avec vous.

Ce n'est pas la technologie qui est impressionnante. Ce sont les **décisions que vous prenez en ayant l'information au bon moment.**

Avant, je commençais ma semaine sans avoir préparé mes rendez-vous. Sans avoir fait de veille sur mon marché. Sans avoir priorisé mes actions du jour.

Maintenant, le lundi matin, j'ai un brief complet qui attend dans ma boîte. Mon assistant opérationnel m'a déjà digéré la semaine. Je peux passer directement à l'action.

Ce n'est pas du gadget. C'est une réorganisation de l'attention.

Et l'attention, c'est la ressource la plus rare d'un entrepreneur.

---

## Ce que vous pouvez faire maintenant

Si vous gérez une TPE, un cabinet de courtage, une agence immobilière ou n'importe quelle activité indépendante — il y a au moins une routine qui peut tourner pour vous dès cette semaine.

Une veille sur vos concurrents. Une préparation automatique de vos rendez-vous. Un résumé hebdomadaire de votre pipeline commercial.

Le tout, sans savoir coder. Sans recruter un développeur. Juste avec Claude Code et une heure pour configurer.

Si vous voulez qu'on regarde ça ensemble pour votre activité spécifique, 30 minutes suffisent pour trouver vos deux ou trois premières routines à valeur immédiate. [Réservez un créneau ici.](https://calendly.com/thefrenchbot-coaching/30min)

Et si vous préférez avancer seul, chaque semaine dans ma newsletter je décortique ce genre d'outils avec des exemples concrets et zéro bullshit. [C'est par ici.](https://forms.gle/VFNEeBGGMBstm1py5)

---

*Julian — The French Bot*
*"Automatisation oui, abdication non."*
