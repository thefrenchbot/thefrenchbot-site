#!/bin/bash
# Refait la pièce de A à Z et l'installe dans la page.
#   ./refaire.sh        qualité finale
#   ./refaire.sh 1      brouillon, pour juger une modification
# Prérequis : pip install -r requirements.txt && npm install
set -euo pipefail
cd "$(dirname "$0")"
Q=${1:-5}; PAGE=${PAGE:-../../public/demos/entrez-chez-vous}

echo "1/6 textures";            python textures.py > /dev/null
echo "2/6 modèle";              python build.py | grep TOTAL
echo "3/6 lumière, trois états de la pièce"
for etat in "A 1024" "B 1024" "C 2048"; do
  for passe in sky sun; do python bake.py ${etat% *} $passe $((16 * Q)) ${etat#* } 2>&1 | grep -E "^BAKE|Error"; done
done
echo "4/6 reflets";             python probe.py $((13 * Q)) 512 2>&1 | grep -E "^PROBE|Error"
echo "5/6 débruitage";          python lm_post.py
echo "6/6 installation"
mkdir -p "$PAGE/assets/tex" "$PAGE/assets/lum"
python tex_web.py "$PAGE/assets/tex"
cp out/lm/lm_*.webp out/lm/{contact,probe}.webp out/lm/{meta,probe}.json "$PAGE/assets/lum/"
node optimise.mjs out/scene_raw.glb "$PAGE/assets/salon.glb"
echo "Terminé. Si la pièce a changé, refaire aussi les images de repli : node essais/repli.js"
