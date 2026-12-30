# Entrez chez vous

Prototype de page d'accueil pour une entreprise de rénovation haut de gamme.
Une seule scène 3D, pilotée par le défilement : le soulignement du titre devient un plan, le plan devient un salon.

- La page : `public/demos/entrez-chez-vous/`
- Sa fabrication (modèle, matières, lumière, essais) : ce dossier

`Aplomb` est un nom fictif.

## Voir la page

```sh
npm run dev      # puis http://localhost:4321/demos/entrez-chez-vous/index.html
```

Rien à compiler : n'importe quel serveur de fichiers convient (`npx serve public/demos/entrez-chez-vous`).
Ouvrir `index.html` depuis le disque ne marche pas, le navigateur bloque les modules et les textures. Pour ça, il y a la version en un seul fichier.

## En un seul fichier

```sh
node scripts/entrez-chez-vous/autonome.mjs      # écrit scripts/entrez-chez-vous/out/entrez-chez-vous.html
```

Toute la page dans un HTML de 5 Mo : il s'ouvre d'un double-clic, sans serveur ni connexion, et s'héberge tel quel.
Les retouches faites à la main dans ce fichier sont perdues au passage suivant. Pour les garder, changer la page puis relancer la commande.

## Changer quelque chose

Les fichiers sont dans `public/demos/entrez-chez-vous/`.

| Pour changer… | Fichier |
| --- | --- |
| Le titre, les légendes, le bouton, la marque | `index.html` (la 3D se cale seule sur le `<h1>`) |
| Le rythme de l'animation | `js/chronologie.js`, une timeline GSAP de 100 temps |
| L'entrée et la sortie des légendes | `LEGENDES` dans `js/interface.js` |
| La trajectoire de caméra | `js/camera.js`, un jeu de clés paysage et un jeu portrait |
| La course du soleil | `SOLEIL` dans `js/main.js` |
| Les couleurs et les matières | `js/maison.js` ; les shaders sont dans `js/matieres.js` et `js/shaders.js` |
| Ce que fait le bouton final | `CONTACT` dans `js/config.js` |
| La qualité par type d'appareil | `QUALITE` dans `js/config.js` |

## Avant une vraie mise en ligne

1. Remplacer `Aplomb`, dans `index.html`.
2. Brancher le formulaire. En mode `demo`, il n'envoie rien et le dit. `lien` ouvre une adresse, `post` envoie les réponses en JSON.
3. Retirer `<meta name="robots" content="noindex">`.
4. Tester sur de vrais téléphones et sur un PC sans carte graphique dédiée.

## Comment ça marche

- **Un état, une image.** GSAP ne modifie que les nombres de `js/etat.js` ; toute la scène se recalcule à partir d'eux. Même position de défilement, même image : on peut remonter à tout moment.
- **La page commande.** Le titre 3D mesure le `<h1>` et se pose dessus au pixel, puis prend le relais. À la fin, l'image se replie dans la mise en page.
- **Lumière.** L'éclairage indirect est précalculé sous Blender pour trois états (pièce vide, meublée, fermée), puis fondu. Le soleil est calculé en direct, avec une pénombre qui s'élargit avec la distance. Les voilages le filtrent par une formule.
- **Matières.** `MeshStandardMaterial` de Three.js et textures PBR générées par code. Aucune image de banque, aucun modèle acheté.
- **À l'arrêt, une pose.** L'image s'affine sur 24 vues décalées de moins d'un pixel (12 sur mobile), puis plus rien ne tourne.
- **En mouvement, une allure.** La page chronomètre la machine avant de s'afficher, puis l'allège par paliers si elle peine : ombres d'abord, définition ensuite.
- **Replis.** Sans WebGL ou sans JavaScript, le même récit en images fixes. Avec « réduire les animations », des tableaux reliés par un fondu.

## Refaire la pièce

Python 3.13 et Node 22. Blender est installé comme module Python, sans interface.

```sh
cd scripts/entrez-chez-vous
python3.13 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt && npm install
./refaire.sh 1      # brouillon
./refaire.sh        # qualité finale
```

| Étape | Fichiers |
| --- | --- |
| Textures | `textures.py`, `tex_web.py` |
| Modèle | `house.py` (la pièce et les meubles), `soft.py` (coussins, plaid, plantes), `kit.py` (outils), `build.py` (assemblage, UV) |
| Lumière | `bake.py`, `bake_mats.py`, `probe.py`, `lm_post.py`, `look.py` |
| Mise au format web | `optimise.mjs`, `vendor-entry.js` (`npm run bibliotheques`) |

Le modèle (`assets/salon.glb`) et ses éclairages (`assets/lum/`) vont ensemble : chaque passage les range autrement. Ne jamais remplacer l'un sans l'autre.
Les cotes de `js/config.js` doivent suivre celles de `house.py`.

## Vérifier

```sh
npm run dev                                              # à la racine, dans un autre terminal
node scripts/entrez-chez-vous/essais/essais.js           # tous les essais, OK ou ÉCHEC
node scripts/entrez-chez-vous/essais/essais.js molette   # un seul
SITE="file://$PWD/scripts/entrez-chez-vous/out/entrez-chez-vous.html" node scripts/entrez-chez-vous/essais/essais.js   # sur le fichier unique
```

`?p=0.6` ouvre la page à 60 % du récit. `?fige` coupe la parallaxe, l'affinage et l'allègement.

## Bibliothèques

Three.js 0.187 (MIT), GSAP et ScrollTrigger 3.15 (licence GSAP standard, sans frais), meshoptimizer (MIT), Inter (OFL).
Tout est servi depuis `vendor/` et `fonts/` : la page n'appelle aucun service extérieur.
