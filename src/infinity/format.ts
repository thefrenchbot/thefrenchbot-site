/** Nombres à la française. La police embarquée n'a pas l'espace fine : on la remplace par l'insécable. */
const fr = (n: number, digits: number): string => n.toLocaleString('fr-FR', { maximumFractionDigits: digits }).replace(/\u202f/g, '\u00a0');
export const euros = (n: number): string => `${fr(n, 2)}\u00a0€`;
export const metres = (n: number): string => `${fr(n, 1)}\u00a0m²`;
export const signed = (n: number): string => `${n < 0 ? '−' : '+'}\u00a0${euros(Math.abs(n))}`;
