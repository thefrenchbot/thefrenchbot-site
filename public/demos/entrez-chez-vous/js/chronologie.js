// La partition. Une seule timeline GSAP, longue de 100 temps, que ScrollTrigger fait avancer ou reculer.
// Pas de déclencheur isolé, pas de callback qui change l'état : on peut remonter à tout moment.
import { S } from './etat.js';

export function composer(gsap) {
  const t = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  const va = (props, debut, duree, ease = 'none') => t.to(S, { ...props, duration: duree, ease }, debut);

  va({ cam: 1 }, 0, 100);

  // 1–2 · le trait
  va({ trait: 1 }, 3.5, 17, 'sine.inOut');
  va({ poche: 1 }, 17, 4, 'sine.inOut');                   // le plan est complet à 21, à l'instant où la caméra bouge

  // 3 · la caméra s'incline, le papier prend la lumière
  va({ jour: 1 }, 23, 9, 'sine.inOut');
  va({ socle: 1 }, 25.5, 8, 'power2.inOut');
  va({ notes: 0 }, 26, 5);

  // 4 · les lignes deviennent murs
  va({ murs: 1 }, 28.5, 14);
  va({ arbre: 1 }, 35, 12);
  va({ soleil: 1 }, 30, 40, 'sine.inOut');

  // 5 · chêne, béton, verre
  va({ parquet: 1 }, 42.5, 12.5);
  va({ beton: 1 }, 46, 10, 'sine.inOut');
  va({ terrasse: 1 }, 48, 9, 'sine.inOut');
  va({ porte: 1 }, 49, 8, 'sine.inOut');
  va({ verre: 1 }, 53, 6.5);

  // 6 · le mobilier
  va({ tapis: 1 }, 57, 6);
  va({ meubles: 1 }, 58.5, 12);
  va({ livres: 1 }, 62, 7);
  va({ objets: 1 }, 65.5, 6);
  va({ rideaux: 1 }, 67, 6);

  // 7 · on descend, le toit se pose, la baie s'ouvre
  va({ toit: 1 }, 74, 10);
  va({ ouvre: 1 }, 78, 9, 'sine.inOut');
  va({ soleil: 2 }, 72, 20, 'sine.inOut');
  va({ dedans: 1 }, 83, 9, 'sine.inOut');
  va({ fin: 1 }, 93.6, 4.4, 'power2.inOut');
  return t;
}
