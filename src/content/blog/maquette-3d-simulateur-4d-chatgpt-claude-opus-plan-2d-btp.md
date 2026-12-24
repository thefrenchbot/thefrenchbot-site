---
title: "Maquettes 3D, simulateur 4D, 5 000 simulations : j'ai mis ChatGPT et Claude Opus 5.5 face à un plan 2D de BTP"
description: "À partir d'un simple plan 2D, ChatGPT et Claude Opus 5.5 construisent une maquette 3D et un simulateur de chantier. Test comparatif, verdict et limites."
pubDate: 2026-11-20
author: "Julian Luneau"
tags: ["BTP", "ChatGPT", "Claude", "Maquette 3D", "IA"]
image: "/images/blog/maquette-3d-simulateur-4d-chatgpt-claude-opus-plan-2d-btp/maquette-3d-structure.jpg"
---

Un plan PDF en 2D. Un prompt. Quelques minutes.

Et en face, une structure métallique en 3D que je peux zoomer, tourner, déshabiller pièce par pièce.

Je vais être honnête : je ne suis pas du BTP. Je n'ai jamais monté d'opération immobilière à titre de promoteur. J'accompagne des entreprises du bâtiment sur leurs demandes, et c'est un client qui m'a un jour réclamé une maquette structurelle. Depuis, je teste. Et là, deux modèles viennent de sortir le grand jeu : le dernier de ChatGPT et Claude Opus 5.5.

**Verdict : ils se talonnent. Mais pas sur tout.**

<figure>
  <a href="/images/blog/maquette-3d-simulateur-4d-chatgpt-claude-opus-plan-2d-btp/plan-vers-maquette.webp" target="_blank" rel="noopener"><img src="/images/blog/maquette-3d-simulateur-4d-chatgpt-claude-opus-plan-2d-btp/plan-vers-maquette.webp" alt="Illustration : Du plan à la maquette : Plan structurel → Cotes et portiques → Maquette 3D" width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>Du plan structurel à la maquette. C'est là que les écarts se voient. Illustration.</figcaption>
</figure>

## Le test : un plan 2D, un prompt, deux modèles

Le protocole est simple. Je donne le même PDF aux deux : un plan structurel avec les implantations, les fondations et les portiques transversaux. Le même prompt, très complet, qui leur demande de se projeter et de développer une visualisation 3D à partir du plan.

Pas de logiciel de modélisation. Pas de BIM. Pas de dessinateur.

## Round 1 : la maquette 3D

ChatGPT livre une structure propre et maniable. Je peux la faire tourner, zoomer, dézoomer. Je peux masquer les semelles, retirer le dallage, enlever les diagonales de toiture ou de façade. Pour modéliser une structure métallique, c'est bien fait. Franchement.

Claude Opus 5.5 fait pareil, avec un cran de plus. Le zoom à la molette est plus fluide. Les cotes s'affichent quand on clique sur un élément. Je peux sélectionner chaque pièce au cas par cas et obtenir ses dimensions. Plus de détail, plus de contrôle.

Et il y a un point qui compte pour un chantier réel : je peux modifier la maquette de Claude à la main. Sur celle de ChatGPT, ça devient vite plus compliqué.

Petite précision, parce que la question revient : les couleurs que vous voyez sont celles de ma charte graphique. Claude la reprend à chaque fois qu'il crée un document. Ce ne sont pas les couleurs par défaut. Chez vous, ce serait le noir et l'orange de votre entreprise. C'est tout.

**Mon verdict du round : léger avantage Claude.**

<figure>
  <a href="/images/blog/maquette-3d-simulateur-4d-chatgpt-claude-opus-plan-2d-btp/maquettes-comparees.webp" target="_blank" rel="noopener"><img src="/images/blog/maquette-3d-simulateur-4d-chatgpt-claude-opus-plan-2d-btp/maquettes-comparees.webp" alt="Illustration : comparaison entre « ChatGPT » (Au coude à coude, Belle maquette) et « Claude Opus 5.5 » (Charte reprise, Cotes affichées, Léger avantage)" width="1600" height="900" loading="lazy" decoding="async"></a>
  <figcaption>Ils se talonnent. Ce round va à Claude, de peu. Illustration.</figcaption>
</figure>

## Round 2 : la visionneuse 4D, là où ça devient sérieux

Une maquette, c'est joli. Un chantier, c'est du temps.

Deuxième cas d'usage : une visionneuse 4D. La 3D, plus la dimension calendrier. Un diagramme de Gantt branché sur la maquette, qui montre l'avancée des travaux de l'approvisionnement jusqu'à la toiture.

ChatGPT s'en sort bien. Je peux filtrer par famille d'éléments, par type de pièce. Et le modèle affiche un retard estimé : 11 jours calendaires.

Claude me rend un fichier HTML que j'ouvre directement dans mon navigateur. Là, j'ai bondi. Panneau de tâches actives sur la droite, plan, vue 3D, vue en façade. Tout se recoupe.

**Je préfère nettement celui de Claude.** Mon avis, rien de plus.

Ce type d'outil, j'en ai déjà bâti un pour un client : un diagramme de Gantt qui permet de suivre l'avancée au jour le jour, de l'installation de chantier et du terrassement jusqu'aux structures béton, du rez-de-chaussée au R+6. On pilote le chantier avec une vue claire plutôt que dans un tableur que personne n'ouvre.

<figure>
  <a href="/images/blog/maquette-3d-simulateur-4d-chatgpt-claude-opus-plan-2d-btp/simulation-4d-chantier.webp" target="_blank" rel="noopener"><img src="/images/blog/maquette-3d-simulateur-4d-chatgpt-claude-opus-plan-2d-btp/simulation-4d-chantier.webp" alt="Simulation 4D des phases d&#x27;un chantier" width="1450" height="764" loading="lazy" decoding="async"></a>
  <figcaption>La simulation 4D : la maquette avance avec le planning. Projet fictif. Extrait de ma vidéo.</figcaption>
</figure>

## Round 3 : 5 000 simulations pour savoir si on livre à temps

Troisième test, plus poussé, que je détaille dans une autre vidéo. Je demande à l'IA de simuler 5 000 scénarios sur un chantier fictif et de me dire quelle est la probabilité d'être réceptionné au 30 avril 2027, date de clôture de l'opération.

Retenez l'idée : c'est un outil probabiliste. Il ne prédit pas l'avenir, il chiffre le risque de retard de livraison.

Résultat : Claude Opus 5.5 annonce lui aussi 11 jours de retard sur le calendrier. Exactement le même constat que ChatGPT.

Deux modèles différents. Deux méthodes. La même conclusion. Ça rassure sur la cohérence. Attention quand même : le chantier est fictif, et deux IA qui s'accordent ne valent pas validation par un conducteur de travaux.

## Ce que ça change vraiment pour une entreprise du BTP

Le discours dominant : "l'IA, c'est pour les gros, ou pour les développeurs." Le terrain dit l'inverse. Ce que je vois chez les entreprises du bâtiment, c'est que l'IA attaque les tâches qui bouffent des heures :

Répondre aux appels d'offres, qui prennent des jours.

Chercher des terrains.

Faire des métrés.

Sur les métrés, soyons clairs : ce n'est pas fiable à 100 %. Aujourd'hui, 60 à 70 % d'entre eux sont réalisables avec l'IA. Le reste, vous le vérifiez. Aïe, je sais, ça ne fait pas rêver. Mais 60 à 70 % de temps gagné sur une tâche pénible, ça se chiffre vite en marge.

Et un point de prudence que je ne vous cacherai pas : une maquette générée par IA n'est pas une note de calcul. Pour tout ce qui engage la stabilité d'un ouvrage, le bureau d'études et l'ingénieur structure gardent la main. L'IA vous fait gagner du temps sur la visualisation, la communication et la planification. Elle ne signe rien à votre place.

## Ce qu'il faut retenir

Un plan 2D suffit pour obtenir une maquette 3D exploitable en quelques minutes, avec ChatGPT comme avec Claude.

Claude Opus 5.5 prend l'avantage sur le détail, les cotes, la sélection élément par élément et la possibilité de modifier à la main.

La visionneuse 4D (maquette plus planning) est le cas d'usage qui parle le plus aux conducteurs de travaux.

La simulation probabiliste (5 000 scénarios) chiffre le risque de retard avant qu'il arrive.

**Vérifiez toujours. L'IA propose, vous validez.**

Le concurrent qui s'y met va répondre plus vite, chiffrer plus vite, livrer des visuels plus parlants. Et il prendra des parts de marché pendant que vous hésitez. C'est brutal, mais c'est libérateur : l'avance se prend maintenant.

## Et maintenant ?

Chez The French Bot, on ne vous livre pas le poisson. On vous apprend à pêcher. Nos formations ont un objectif : que vous soyez autonome sur ces outils, avec ChatGPT ou Claude, sans dépendre de nous.

Envie de voir ce que ça donnerait sur vos propres plans ? Prenons 30 minutes, sans langue de bois : [réserver un créneau](https://calendly.com/thefrenchbot-coaching/30min).

Et si vous préférez avancer à votre rythme, je décrypte ce genre de cas chaque semaine dans ma [newsletter](https://forms.gle/VFNEeBGGMBstm1py5). Sans spam, juste du concret.

Julian — The French Bot
