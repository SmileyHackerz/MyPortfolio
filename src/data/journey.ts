export type JourneyType = 'education' | 'experience' | 'certification';

export interface JourneyItem {
  id: string;
  year: string;
  period: string;
  title: string;
  place: string;
  description: string;
  outcomes: string[];
  type: JourneyType;
  current?: boolean;
  projectLinkId?: string;
  certificateImage?: string;
}

/** Du plus récent au plus ancien pour une lecture directe par un recruteur, ou navigable dans les deux sens. */
export const journeyData: JourneyItem[] = [
  {
    id: 'dic1',
    year: '2026',
    period: '2026 à aujourd’hui',
    title: 'DIC1 Informatique (Cycle Ingénieur)',
    place: 'École Supérieure Polytechnique (ESP), Dakar',
    description:
      "J'ai intégré le cycle d'ingénieur de conception juste après mon DUT. On y travaille l'architecture logicielle, les systèmes distribués et la conception d'applications prévues pour tenir la charge.",
    outcomes: [
      'Génie logiciel et conception orientée objet',
      'Architectures systèmes et bases de données avancées',
      'Projets d’ingénierie menés en équipe',
    ],
    type: 'education',
    current: true,
  },
  {
    id: 'stage-ads',
    year: '2026',
    period: 'Mai à juillet 2026',
    title: 'Stage développeur full-stack',
    place: 'Autoroutes du Sénégal (ADS)',
    description:
      "J'ai conçu et développé seul MCI, la main courante informatisée des incidents autoroutiers. Après une visite terrain au poste de contrôle, j'ai livré l'application complète en React, NestJS, PostgreSQL et Docker, puis soutenu le projet devant jury.",
    outcomes: [
      'Analyse terrain et modélisation UML complète',
      'Authentification par matricule et contrôle par rôles',
      'Workflow verrouillé en 4 étapes, météo en direct et export Excel',
    ],
    type: 'experience',
    projectLinkId: 'mci',
  },
  {
    id: 'dut',
    year: '2026',
    period: '2024 à 2026',
    title: 'DUT Informatique (Diplômé)',
    place: 'École Supérieure Polytechnique (ESP), Dakar',
    description:
      "Deux années pratiques de technicien supérieur (Bac+2) : programmation en C, Java, PHP et TypeScript, développement web full-stack, SQL, Linux et bases d'administration réseau.",
    outcomes: [
      'Diplôme Universitaire de Technologie obtenu en 2026',
      'Plusieurs applications livrées en conditions réelles',
    ],
    type: 'education',
  },
  {
    id: 'hcia',
    year: '2025',
    period: 'Mai 2025',
    title: 'Certificat HCIA-Datacom V1.0',
    place: 'Huawei Talent Online',
    description:
      "Validation du cursus fondamentaux réseaux d'entreprise : adressage IP, routage, commutation, DHCP, DNS et sécurisation des accès.",
    outcomes: ['Attestation délivrée le 04 mai 2025 (code EBG20250504000231)'],
    type: 'certification',
    certificateImage: '/certificat-hcia-datacom.webp',
  },
  {
    id: 'bac',
    year: '2024',
    period: '2024',
    title: 'Baccalauréat S2, mention Bien',
    place: 'Lycée Ama School, Rufisque',
    description: 'Série scientifique : mathématiques, physique-chimie et sciences de la vie et de la terre.',
    outcomes: ['Mention Bien'],
    type: 'education',
  },
];
