// Cotes en mètres. Repère Three.js : x vers l'est, y vers le haut, z vers le sud.
// Ces valeurs doivent rester celles du modèle (scripts/entrez-chez-vous/house.py).

export const HAUTEUR = 3;                                   // sous plafond
export const MURS = { x0: -4.5, x1: 4.5, z0: -3.1, z1: 3.1 }; // nu extérieur
export const PIECE = { x0: -4.2, x1: 4.2, z0: -2.8, z1: 2.92 }; // nu intérieur
export const SOCLE = .18;                                   // hauteur du plateau au-dessus du sol
export const LIGNE = 5.6;                                   // rive sud de la terrasse = soulignement du titre
export const PORTE = { x0: -3.90, x1: -2.95 };
export const VERRIERE = 3.55;                               // début de la fente zénithale
export const VITRES = [                                     // trois vantaux, le premier coulisse
  { x0: -4.2, x1: -1.4, z: 2.99 },
  { x0: -1.4, x1: 1.4, z: 2.92 },
  { x0: 1.4, x1: 4.2, z: 2.92 },
];

// Le titre est lu dans le <h1> de la page : changez-le là-bas, la 3D suit.
export const TITRE = { corps: .82, base: 5.30, epaisseur: .044 };

export const ENCRE = 0x1d1d1f;

// Bouton final. Tant que rien n'est branché, le formulaire le dit clairement.
//   mode 'demo'  : aucun envoi, message explicite
//   mode 'lien'  : le bouton ouvre CONTACT.url (page contact, prise de rendez-vous…)
//   mode 'post'  : envoi JSON vers CONTACT.url (fonction serverless, CRM…)
export const CONTACT = { mode: 'demo', url: '' };

const q = new URLSearchParams(location.search);
export const MOBILE = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900;
export const SOBRE = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const FIGE = q.has('fige');                          // tests : ni parallaxe, ni affinage, ni allègement
export const TEST = FIGE || q.has('p') || q.has('test');    // expose window.__aplomb
export const QUALITE = MOBILE
  ? { dpr: 2, dprMin: 1, ombre: 2048, recherche: 10, filtre: 20, poses: 12, lumiere: .5, aniso: 4, expoDehors: .85, expoDedans: 3.2 }
  : { dpr: 2, dprMin: 1, ombre: 4096, recherche: 16, filtre: 40, poses: 24, lumiere: 1, aniso: 8, expoDehors: .85, expoDedans: 3.2 };
if (q.has('dpr')) QUALITE.dpr = +q.get('dpr');
