/**
 * Textes de la page. Tout ce qui est factuel (prix, durées, témoignages, cas, réponses)
 * vient du site actuel : src/data/*, src/pages/formations, cas-clients, experts, agent-ia, a-propos.
 * Les témoignages sont repris mot pour mot depuis src/data/temoignages.json.
 */
import letters from '../data/temoignages.json';
import { LINKS, page } from './config';

export const META = {
  title: 'The French Bot — Votre temps vaut mieux qu’un copier-coller',
  description:
    'Formation IA et automatisation pour TPE et PME. Nous formons vos équipes à l’IA et automatisons leurs tâches répétitives dans les outils qu’elles utilisent déjà.',
};

export const NAV = [
  { label: 'Expertises', href: '#expertises' },
  { label: 'Formations', href: '#formations' },
  { label: 'Clients', href: '#clients' },
  { label: 'Questions', href: '#questions' },
];

export interface Expertise {
  id: 'former' | 'accompagner' | 'automatiser' | 'agents';
  title: string;
  text: string;
  facts: string[];
  link: { label: string; href: string };
}

export const EXPERTISES: Expertise[] = [
  {
    id: 'former',
    title: 'Former mon équipe',
    text: 'On ouvre vos vrais dossiers, pas une présentation. À la fin, tout le monde parle la même langue et partage les mêmes modèles.',
    facts: ['De 2 à 8 personnes', 'En direct avec Julian', '3 à 5 cas tirés de votre métier'],
    link: { label: 'Voir les formations', href: '#formations' },
  },
  {
    id: 'accompagner',
    title: 'Être accompagné dans mon utilisation de l’IA',
    text: 'Vos tâches, vos outils, vos contraintes. Pas un programme standard. Le but est simple : que vous n’ayez plus besoin de nous.',
    facts: ['100 % personnalisé', 'Suivi par message', 'Réponse sous 24 h'],
    link: { label: 'Découvrir l’accompagnement', href: page('/coaching-ia/') },
  },
  {
    id: 'automatiser',
    title: 'Automatiser mes tâches',
    text: 'Vous montrez la tâche qui vous épuise. On la branche une bonne fois, dans les outils que vous avez déjà. Ensuite, elle se fait sans vous.',
    facts: ['Construit en 1 à 5 jours', 'Make, n8n ou Zapier selon le cas', 'Un mois d’ajustements inclus'],
    link: { label: 'Voir des cas réels', href: '#clients' },
  },
  {
    id: 'agents',
    title: 'Créer des agents IA',
    text: 'Un chatbot parle. Un agent agit. Il lit, il décide, il exécute. Et quand c’est délicat, il vous passe la main.',
    facts: ['En texte ou en vocal, depuis Telegram', 'Accès limité au strict nécessaire', 'Vous gardez la main'],
    link: { label: 'Découvrir l’agent IA', href: page('/agent-ia/') },
  },
];

export interface Course {
  name: string;
  text: string;
  time: string;
  price: string;
  href: string;
  cta: string;
}

export const COURSES: Course[] = [
  { name: 'Maîtriser Claude', text: 'Excel, PowerPoint, artefacts, Claude Code. Packs Starter, Pro et VIP.', time: '7 h en direct + 14 h en ligne', price: 'Sur demande', href: '#rendez-vous', cta: 'En parler' },
  { name: 'Prompt Engineering Pro', text: 'Des consignes précises, des résultats que l’on peut reproduire.', time: '24 h', price: '899 €', href: page('/formations/prompt-engineering/'), cta: 'Voir le programme' },
  { name: 'No-Code x IA', text: 'Make, n8n et des assistants qui travaillent, sans une ligne de code.', time: '18 h', price: '650 €', href: page('/formations/no-code-ia/'), cta: 'Voir le programme' },
  { name: 'Product Manager IA', text: 'Piloter un produit augmenté par l’IA, de l’idée à la mesure.', time: '32 h', price: '1 250 €', href: page('/formations/product-manager-ia/'), cta: 'Voir le programme' },
  { name: 'IA Éthique & Responsable', text: 'Le cadre, la sécurité et les garde-fous à poser avant de déployer.', time: '16 h', price: '540 €', href: page('/formations/ia-ethique/'), cta: 'Voir le programme' },
  { name: 'Agent IA sur Telegram', text: 'Vos mails, votre agenda et vos automatisations, depuis votre téléphone.', time: '1 h 30 de vidéo', price: '299 €', href: page('/agent-ia/'), cta: 'Voir le programme' },
  { name: 'Sur mesure', text: 'Seul ou à plusieurs, sur vos dossiers, à votre rythme.', time: 'Selon votre cas', price: 'Sur devis', href: '#rendez-vous', cta: 'En parler' },
];

export const STEPS = [
  { big: '30 min', title: 'Un appel', text: 'On cherche ensemble votre plus grande perte de temps. C’est gratuit et sans engagement. Vous repartez avec au moins une piste concrète.' },
  { big: '1 à 5 jours', title: 'Un chantier', text: 'Formation, automatisation, ou les deux. Sur vos vrais cas, jamais sur un exemple générique.' },
  { big: '30 jours', title: 'Un suivi', text: 'Vos questions, nos ajustements, une réponse sous 24 h. L’objectif : que vous n’ayez plus besoin de nous.' },
];

const letter = (id: string) => letters.find((x) => x.id === id)!;
const client = (id: string, trade: string, before: string, after: string, result: string) => ({ ...letter(id), trade, before, after, result });

export const CLIENTS = [
  client('t4', 'Bâtiment', '45 minutes sur chaque devis : rassembler, rédiger, calculer, mettre en forme.', 'Une formation à Claude et un modèle taillé pour le BTP. Quelques infos clés, une base de devis complète.', 'Un devis en 5 minutes au lieu de 45'),
  client('t1', 'Restauration', 'Mails fournisseurs, comptes rendus d’équipe, réponses clients. Tous les soirs.', 'Une formation à Claude en deux sessions, avec le ton de la maison et des modèles réutilisables.', '3 h récupérées par semaine'),
  client('t2', 'Immobilier', '45 minutes par jour à copier les mêmes données d’un logiciel métier vers Excel.', 'Une automatisation avec Make entre l’outil métier et les tableaux de suivi.', 'La double saisie, réglée en une demi-journée'),
  client('t3', 'Patrimoine', 'Les mêmes informations clients ressaisies dans trois outils différents.', 'Un flux qui synchronise les trois outils dès qu’une fiche est créée ou modifiée.', 'Zéro double saisie'),
  client('t6', 'Recrutement', 'Des dizaines de candidatures par semaine à trier, à suivre, avec une réponse à chacune.', 'Réception, tri par poste, accusé de réception et suivi automatisés. Claude prépare les réponses.', '2 h libérées par jour'),
  client('t5', 'Services', 'Chacun utilisait l’IA à sa façon. Aucune cohérence dans l’équipe.', 'Une formation de groupe sur deux jours, avec les vrais cas de l’entreprise et des modèles partagés.', '4 personnes autonomes en 2 jours'),
];

export const EXPERTS = [
  { role: 'Automatisation', name: 'Spécialiste no-code et workflows', text: 'Make, n8n, Zapier et intégrations API. Des automatisations sur mesure pour les PME et les indépendants.' },
  { role: 'Stratégie IA', name: 'Consultant en transformation digitale', text: 'Accompagne les dirigeants pour définir, puis mettre en œuvre, l’adoption de l’IA dans toute l’entreprise.' },
];

export const QUESTIONS = [
  { q: 'Je ne suis pas un geek. C’est pour moi ?', a: 'Oui. C’est même fait pour vous. Nous avons formé des gens qui n’avaient jamais utilisé autre chose qu’Excel. La seule condition : venir avec un vrai problème à régler.' },
  { q: 'Vous formez, ou vous construisez à ma place ?', a: 'Les deux. Soit on vous forme pour que vous soyez autonome, soit on construit l’automatisation dans vos outils. Souvent, on construit, on explique en faisant, et vous reprenez la main.' },
  { q: 'Combien ça coûte ?', a: 'Ça dépend : formation individuelle, équipe, automatisation sur mesure. On en parle pendant 30 minutes, gratuitement. Vous repartez avec une formule adaptée et un tarif clair. Et vous décidez.' },
  { q: 'La formation peut-elle être financée ?', a: 'Dans la plupart des cas, oui : OPCO si vous avez des salariés, AGEFICE si vous êtes commerçant ou artisan, ou CPF. On monte le dossier avec vous.' },
  { q: 'Vous êtes à Dijon. Et si je suis ailleurs ?', a: 'Aucun problème. Appel, formation, automatisation, suivi : tout se fait en visio. On voit votre écran, on travaille directement dans vos outils.' },
  { q: 'Je peux commencer petit ?', a: 'C’est souvent la meilleure méthode. Une seule tâche précise, un résultat sur votre vraie activité, puis vous décidez de la suite.' },
  { q: 'Je m’engage pour combien de temps ?', a: 'Pour le projet défini. Rien de plus. Pas d’abonnement caché, pas de renouvellement automatique, pas de contrat à rallonge.' },
  { q: 'Et si mon outil métier change ?', a: 'Ça peut demander un réglage, souvent l’affaire de 15 à 30 minutes. On préfère vous le dire plutôt que de vous vendre une solution « pour toujours ».' },
  { q: 'Mes données sont-elles à l’abri avec un agent IA ?', a: 'Un agent n’accède qu’à ce que vous lui donnez. Pour les données sensibles : accès limité au strict nécessaire, anonymisation quand c’est possible, et relais à un humain pour les cas délicats.' },
];

export const CALL = [
  { min: 10, text: 'Votre activité, et ce qui vous fait perdre le plus de temps.' },
  { min: 15, text: 'Ce qu’on peut faire pour vous, concrètement.' },
  { min: 5, text: 'Si on avance ensemble, et comment.' },
];

export const FOOT = {
  pages: [
    { label: 'Formations', href: page('/formations/') },
    { label: 'Coaching IA', href: page('/coaching-ia/') },
    { label: 'Agent IA', href: page('/agent-ia/') },
    { label: 'Cas clients', href: page('/cas-clients/') },
    { label: 'Experts', href: page('/experts/') },
    { label: 'À propos', href: page('/a-propos/') },
    { label: 'Blog', href: page('/blog/') },
    { label: 'Ressources gratuites', href: page('/ressources-gratuites/') },
  ],
  social: [
    { label: 'LinkedIn', href: LINKS.linkedin },
    { label: 'YouTube', href: LINKS.youtube },
    { label: 'Instagram', href: LINKS.instagram },
    { label: 'Newsletter', href: LINKS.newsletter },
  ],
  legal: [
    { label: 'Mentions légales', href: page('/mentions-legales/') },
    { label: 'Confidentialité', href: page('/confidentialite/') },
  ],
};
