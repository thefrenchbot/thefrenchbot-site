// L'état complet de la scène. GSAP ne modifie que ces nombres ; tout le reste en découle.
// Même progression = même image : l'animation est donc réversible par construction.
export const S = {
  cam: 0,          // avancée sur la trajectoire de caméra
  trait: 0,        // le soulignement devient plan
  poche: 0,        // les murs du plan se remplissent d'encre
  notes: 1,        // cotes et nom de la pièce
  jour: 0,         // du papier à la lumière
  socle: 0,        // le sol s'efface, le plateau apparaît
  murs: 0,         // extrusion
  parquet: 0, beton: 0, terrasse: 0, verre: 0,
  tapis: 0, meubles: 0, objets: 0, livres: 0, rideaux: 0, arbre: 0, porte: 0,
  toit: 0,         // la dalle descend
  dedans: 0,       // l'œil s'habitue à la pénombre
  ouvre: 0,        // le vantail coulisse
  soleil: 0,       // 0 matin, 1 milieu de journée, 2 fin d'après-midi
  fin: 0,          // l'image se pose sur la page, comme un tableau
};

export const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const lisse = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// Part d'une animation échelonnée : l'élément i/n commence plus tard que le précédent.
export const etape = (p, i, n, recouvrement = .5) => {
  const d = 1 / (1 + (n - 1) * (1 - recouvrement));
  return borne((p - i * d * (1 - recouvrement)) / d);
};
export const sortie = (t, n = 3) => 1 - Math.pow(1 - t, n);
