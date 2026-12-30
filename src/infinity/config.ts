/**
 * Réglages de la démo « The Infinity Experience ».
 * La page est isolée : elle ne modifie aucune page du site actuel.
 */

/** Passer à `true` le jour où la page doit apparaître dans Google. */
export const INDEXABLE = false;

export const SITE = 'https://thefrenchbot.com';

export const LINKS = {
  call: 'https://calendly.com/thefrenchbot-coaching/30min',
  mail: 'contact@thefrenchbot.com',
  form: 'https://formspree.io/f/xqewbpdp',
  instagram: 'https://www.instagram.com/media_machines',
  youtube: 'https://www.youtube.com/@thefrenchbot',
  linkedin: 'https://www.linkedin.com/in/julianluneau',
  newsletter: 'https://forms.gle/VFNEeBGGMBstm1py5',
} as const;

/** Lien vers une page du site actuel. */
export const page = (path: string): string => `${SITE}${path}`;

/** Données de la démonstration : fictives, et présentées comme telles. */
export const DEMO = { first: 48, second: 52, rate: 32, min: 10, max: 250 } as const;
