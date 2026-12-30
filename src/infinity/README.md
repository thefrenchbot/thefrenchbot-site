# The Infinity Experience

Démo de page d'accueil immersive, servie sur `/infinity/`. Elle vit à côté du site actuel et n'en modifie aucune page.

## Lancer

```bash
npm install
npm run dev      # http://localhost:4321/infinity/
```

Forcer une version : `?version=immersive` ou `?version=allegee`.

## Où changer quoi

| Besoin | Fichier |
| --- | --- |
| Liens, prise de rendez-vous, formulaire | `config.ts` |
| Surface, prix au m² et limites de la démonstration | `config.ts` (`DEMO`) |
| Rendre la page visible dans Google | `config.ts` (`INDEXABLE`), puis retirer `/infinity` du filtre du plan du site dans `astro.config.mjs` |
| Textes, formations, cas clients, questions | `content.ts` |
| Témoignages | `../data/temoignages.json`, partagé avec le site actuel |
| Prochaine session affichée | `../data/events.ts` (`featuredEvent`), partagé avec le site actuel |
| Rythme du film | `experience/beats.ts` |

## Comment c'est fait

- `data/logo-path.ts` : le tracé du logo d'origine. Le ruban de verre, la traversée et la révélation finale en découlent.
- `experience/` : la scène Three.js. Une seule caméra. Tout dépend d'un temps `t` : remonter la page rejoue exactement la même image.
- `runtime/film.ts` : GSAP ScrollTrigger convertit le défilement en temps, et la définition s'adapte à la fluidité mesurée.
- `runtime/device.ts` : décide entre version immersive et version allégée. Mouvement réduit, absence de WebGL 2 ou carte graphique logicielle : version allégée.
- `components/`, `styles/` : la page elle-même. Elle est complète et lisible sans JavaScript ni 3D.

## Ce que la démonstration ne fait pas

Aucun mail n'est lu, aucun fichier Excel n'est ouvert. Les données sont fictives et affichées comme telles. Le calcul, lui, est réel.
