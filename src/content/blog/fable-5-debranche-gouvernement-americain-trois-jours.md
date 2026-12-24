---
title: "La fête aura duré trois jours"
description: "Claude Fable 5, le modèle IA le plus puissant jamais ouvert au public, coupé par le gouvernement américain en 72h. Contrôle des exportations, rétention des données, souveraineté : ce que ça change pour vous."
pubDate: 2026-06-13
author: "Julian Luneau"
tags: ["Claude", "Anthropic", "IA", "Fable 5", "Souveraineté", "RGPD"]
image: "/images/blog/fable-5-debranche-gouvernement-americain-trois-jours/fable-5-debranche.jpg"
---

Trois jours. C'est le temps qu'aura tenu le modèle d'IA le plus puissant jamais ouvert au public avant que le gouvernement américain ne le débranche.

Le 9 juin, Anthropic sort Claude Fable 5. Le 12 juin à 17h21 heure de l'Est, le Department of Commerce envoie une lettre à Dario Amodei. Le 13 au matin, plus personne sur Terre n'y a accès. Ni vous, ni moi, ni les salariés étrangers d'Anthropic eux-mêmes.

Pas une panne. Pas une mise à jour ratée. Une **directive de contrôle des exportations** au nom de la sécurité nationale.

Le jour où un modèle d'IA devient un sujet d'État, ça change tout. Et pas dans le sens que vous croyez.

## Ce qui s'est réellement passé

Reprenons dans l'ordre, parce que l'histoire est plus retorse qu'un simple "l'IA était dangereuse".

Fable 5 n'est pas un modèle comme les autres. C'est la version grand public d'une famille bien plus musclée appelée Mythos. Mythos, lui, n'a jamais été commercialisé librement : Anthropic l'a réservé à une poignée d'entreprises triées sur le volet dans le cadre d'un programme de cybersécurité baptisé Project Glasswing. La raison ? Mythos est le modèle le plus capable d'Anthropic, gardé sous clé depuis sa présentation en avril à cause de sa capacité exceptionnelle à trouver des failles de sécurité dans les logiciels.

Traduction : ce truc trouve des vulnérabilités informatiques mieux que la plupart des humains. Mozilla, qui faisait partie des testeurs, a corrigé des centaines de bugs grâce à lui.

Fable 5, c'était Mythos avec des garde-fous. Une version de Mythos équipée de barrières qui bloquent les réponses dans les domaines à haut risque comme la cybersécurité et la biologie, suffisamment sûre pour une sortie publique, selon l'entreprise. C'était immédiatement le modèle le plus capable accessible au public.

Et puis quelqu'un a trouvé la faille dans les garde-fous.

Un responsable de l'administration a déclaré que le Department of Commerce avait pris cette décision après qu'une autre entreprise a affirmé être capable de jailbreaker Mythos, alarmant l'administration sur de possibles risques pour la sécurité nationale. Un jailbreak, pour ceux qui débarquent, c'est une technique pour contourner les protections d'un modèle et lui faire faire ce qu'il n'est pas censé faire.

Sauf qu'Anthropic n'est pas d'accord. Du tout.

## Anthropic conteste, et le bras de fer commence

C'est là que ça devient intéressant. Parce qu'Anthropic n'a pas baissé la tête en s'excusant. Ils ont publié un communiqué qui dit, en substance : vous vous trompez.

La lettre ne donnait aucun détail spécifique sur la préoccupation de sécurité nationale. Notre compréhension est que le gouvernement pense avoir découvert une méthode pour contourner, ou "jailbreaker" Fable 5. Et l'entreprise enfonce le clou sur ses tests : aucun testeur n'a encore réussi à trouver un jailbreak universel — une méthode capable de contourner largement les protections du modèle. Nous soupçonnons qu'une résistance parfaite aux jailbreaks n'est aujourd'hui possible pour aucun fournisseur de modèle.

La position d'Anthropic tient en une phrase : le jailbreak existe, mais il est étroit. L'entreprise pensait que le jailbreak cité débloquerait les capacités cyber de Mythos dans un seul cas précis, et non de manière universelle qui ferait tomber toutes les protections de Fable 5.

Bref, une fissure, pas un effondrement. Et ils travaillent à restaurer l'accès dès que possible, convaincus qu'il s'agit d'un malentendu.

Maintenant, posez-vous la vraie question. Pourquoi couper l'accès au monde entier pour une faille que l'éditeur juge mineure ?

## Le détail que personne ne lit : c'est une mesure d'export, pas une interdiction

Voilà le piège dans lequel il ne faut pas tomber. La presse titre "l'IA dangereuse débranchée". C'est faux.

L'ordre du gouvernement ne dit pas "ce modèle est interdit". Il dit : interdiction d'usage par tout ressortissant étranger, qu'il soit à l'intérieur ou à l'extérieur des États-Unis. Un contrôle d'exportation classique, comme on en applique sur les armes ou les puces électroniques. Sauf qu'ici, le "produit exporté", c'est de l'intelligence.

Alors pourquoi tout le monde est puni, y compris les Américains ? Parce qu'Anthropic ne peut pas trier. L'entreprise affirme ne pas pouvoir séparer de manière fiable les utilisateurs étrangers du reste de sa base en temps réel. Le résultat pratique est une coupure mondiale des deux modèles. Impossible de vérifier la nationalité de chaque utilisateur à la volée. Donc on coupe tout pour être sûr d'être en règle.

Retenez bien cette phrase, parce qu'elle résume les cinq prochaines années de l'IA :

**Les meilleurs modèles ne seront plus seulement vendus. Ils seront autorisés.**

Demain, la question ne sera plus "quel modèle est le plus puissant", mais "quel modèle a le droit de tourner chez moi, en tant qu'entreprise française, sous juridiction américaine". On passe d'un marché à une affaire géopolitique. Et vous, courtier à Dijon ou cabinet RH à Bordeaux, vous êtes au bout de la chaîne de décision. Tout en bas.

## Le vrai sujet pour vous : la rétention des données

Pendant qu'on parlait jailbreak et Trump, un autre problème est passé sous les radars. Et celui-là vous concerne directement si vous manipulez des données sensibles.

Fable 5 traînait une casserole depuis sa sortie. Contrairement aux autres modèles Claude, Claude Fable 5 exige une rétention des données pour faire tourner le classificateur de sécurité d'Anthropic. Les prompts et les sorties sont conservés par Anthropic pendant 30 jours, après quoi ils sont supprimés. Tous les autres modèles Claude, y compris Opus 4.8, Sonnet 4.5 et Haiku 4.5, continuent de fonctionner sous une politique de zéro rétention de données.

Lisez bien. Tous les autres modèles sont en zéro rétention. Fable 5, non. Et ce n'était pas un bug caché — c'était une politique annoncée, assumée, obligatoire pour toute la famille Mythos.

Anthropic se défend en disant que c'est pour la sécurité : cette rétention de 30 jours des données client avec Fable est une politique qui a un coût réel avec les clients, mais qui permet de rechercher et neutraliser les jailbreaks. Soit. L'intention est défendable.

Mais le problème n'est pas l'intention. Le souci pour les utilisateurs en entreprise n'est pas ce qu'Anthropic dit qu'il va faire. C'est ce que la politique exige structurellement. Microsoft, pas vraiment une PME paniquée, a immédiatement compris : Microsoft a dit à ses employés d'éviter Claude Fable 5, un seul jour après le lancement du modèle, ses juristes n'étant pas à l'aise avec le stockage des prompts et sorties pendant 30 jours.

Et là, le drapeau rouge pour la France. Les engagements de zéro rétention en entreprise ne couvrent pas Fable 5, ce qui crée de sérieuses préoccupations de conformité. L'accès humain en revue rend Fable 5 risqué pour les workflows juridiques, réglementés et confidentiels.

Je le dis sans détour : si vous êtes médecin, avocat, expert-comptable, ou que vous touchez à des données de santé ou à du secret professionnel — vous n'aviez rien à faire sur Fable 5. Avec ou sans l'intervention du gouvernement américain.

Pas de zéro rétention = pas de RGPD propre = amende potentielle. C'est aussi mécanique que ça.

## Ce que cette histoire révèle : votre dépendance

On y arrive. Au truc qui me travaille vraiment depuis vendredi soir.

<figure>
  <a href="/images/blog/fable-5-debranche-gouvernement-americain-trois-jours/reduire-dependance.webp" target="_blank" rel="noopener"><img src="/images/blog/fable-5-debranche-gouvernement-americain-trois-jours/reduire-dependance.webp" alt="Illustration : liste « La leçon » : Vérifier le modèle utilisé, Lire la rétention des données, Garder une solution de repli" width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>Les meilleurs modèles ne seront plus seulement vendus. Ils seront autorisés. Illustration.</figcaption>
</figure>

Cette affaire n'est pas une anecdote tech. C'est une démonstration grandeur nature de votre dépendance. Un État, à l'autre bout du monde, peut décider du jour au lendemain de vous couper l'accès à un outil que vous utilisiez la veille. Vous n'avez pas votre mot à dire. Vous l'apprenez sur X.

Et ne croyez pas que les Européens vont jouer les spectateurs gentils. Anthropic vient de reléguer beaucoup d'entreprises européennes dans une sous-classe permanente. L'Union européenne va répliquer, et elle ne fait pas dans la dentelle quand il s'agit de données.

Alors qu'est-ce qu'on fait ? On panique ? Non.

On regarde ce qui se passe sur le terrain. Et ce que je vois, dans mes audits d'entreprise, c'est de plus en plus de dirigeants qui posent LA question : "Et si on hébergeait l'IA chez nous ?"

C'est l'open source en local. Un modèle qui tourne sur vos propres machines. Vous payez les puces, vous payez l'électricité, vous payez l'installation. Le coût de départ pique, je ne vais pas vous mentir. Mais au bout du compte, personne ne peut vous débrancher. Ni Anthropic, ni Trump, ni Bruxelles.

C'est pas pour tout le monde. Une TPE de cinq personnes n'a pas besoin de ça. Mais un cabinet qui brasse des données médicales ou des dossiers juridiques sensibles ? La question mérite d'être posée. Sérieusement.

## Ce qu'il faut retenir, concrètement

Pas de conclusion vague. Voici ce que vous faites lundi matin.

**Un.** Vous n'avez rien perdu. Opus 4.8 est sorti il y a deux semaines et reste en tête de quasiment tous les classements. Vous gardez Sonnet, Haiku, toute l'infrastructure Claude pour vos automatisations. Claude, c'est le ChatGPT des professionnels — et ça, ça n'a pas bougé d'un millimètre.

**Deux.** Si vous touchez à des données sensibles, vérifiez sous quel modèle vous travaillez et quelle est sa politique de rétention. Si vous n'avez pas signé de DPA avec votre fournisseur d'IA, vous prenez un risque. Réglez ça avant que l'Europe vous le rappelle à coups d'amende.

**Trois.** Comprenez la leçon de fond. La puissance d'un modèle ne suffit plus. Ce qui va compter, c'est sa conformité, sa souveraineté, et votre capacité à ne pas dépendre d'un seul fournisseur sous juridiction étrangère.

**Quatre.** Vous prenez le train en marche. Ces outils vont vite — trois jours entre une sortie historique et un retrait par décret, c'est tout dire. Celui qui attend que "ça se stabilise" attendra toujours. Pendant ce temps, son concurrent a pris de l'avance.

Restez éveillés. Ne tombez pas dans le panneau de la panique. Mais ne dormez pas non plus.

---

C'est exactement ce genre d'actu qu'on décrypte ensemble dans mes formations Claude. Les prochaines sessions, c'est le 17 juin et le 22 juillet : créer des présentations avec Claude, l'utiliser dans Excel pour les métiers de la finance, monter des petites applications. Du pratico-pratique, rien d'autre.

Vous avez 30 minutes à mes côtés pour qu'on voie si c'est fait pour vous, sans langue de bois : [Réserver un créneau](https://calendly.com/thefrenchbot-coaching/30min)

Et chaque semaine, je passe ce genre de nouvelle au tamis dans ma newsletter. Pas de spam, juste du concret : [S'inscrire à la newsletter](https://forms.gle/VFNEeBGGMBstm1py5)
