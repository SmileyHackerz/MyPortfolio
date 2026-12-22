export type ProjectCategory = 'fullstack' | 'web' | 'python';

export type ProjectStatus = 'online' | 'internal' | 'soon' | 'code';

export const statusLabel: Record<ProjectStatus, string> = {
  online: 'En ligne',
  internal: 'Projet interne',
  soon: 'Bientôt en ligne',
  code: 'Code public',
};

export interface ProjectMedia {
  src: string;
  label: string;
  alt: string;
  fit: 'cover' | 'contain-light' | 'mobile-phone';
}

export interface Project {
  id: string;
  code: string;
  title: string;
  short: string;
  urlLabel: string;
  summary: string;
  description: string[];
  category: ProjectCategory;
  status: ProjectStatus;
  tech: string[];
  context: string;
  period: string;
  role: string;
  highlights?: string[];
  workflow?: string[];
  github?: string;
  demo?: string;
  demoPending?: string;
  images: string[];
  screens: ProjectMedia[];
  diagram?: { label: string; steps: string[] };
  video?: string;
  scene: { a: string; b: string; focal?: { x: string; y: string } };
}

export const projectCategories: { id: ProjectCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'Tous (6)' },
  { id: 'fullstack', label: 'Full-stack' },
  { id: 'web', label: 'Web' },
  { id: 'python', label: 'Python' },
];

export const projectsData: Project[] = [
  {
    id: 'mci',
    code: '01',
    title: 'MCI, Main Courante Informatisée',
    short: 'MCI · ADS',
    urlLabel: 'ads-control-room · mci',
    summary: 'Suivi informatisé des incidents autoroutiers pour Autoroutes du Sénégal.',
    description: [
      "Pendant mon stage de fin d'études chez Autoroutes du Sénégal (ADS), j'ai remplacé la saisie papier des incidents autoroutiers par une application interne complète. Avant d'écrire le code, je suis allé observer le poste de contrôle pour coller aux habitudes des opérateurs.",
      "J'ai développé MCI seul : connexion par matricule, droits d'accès par rôle, moniteur météo sur les axes A1 et A2, workflow verrouillé en quatre étapes et historique filtrable avec export Excel au format ADS.",
      "Le front tourne sous React, TypeScript et Tailwind CSS, le back sous NestJS, Prisma et PostgreSQL, et l'ensemble est packagé dans Docker Compose.",
    ],
    category: 'fullstack',
    status: 'internal',
    tech: ['React', 'TypeScript', 'Tailwind CSS', 'NestJS', 'Prisma', 'PostgreSQL', 'Docker'],
    context: 'Autoroutes du Sénégal (ADS)',
    period: 'Mai à juillet 2026',
    role: "Développeur full-stack, stage de fin d'études",
    highlights: [
      'Workflow verrouillé en 4 étapes sans saut possible',
      'Authentification par matricule et rôles opérateur / superviseur',
      'Moniteur météo et état réseau A1 / A2 en direct',
      'Export Excel conforme aux rapports internes ADS',
      'Déploiement complet sous Docker Compose',
    ],
    workflow: ['Déclaration', 'Suivi', 'Actions', 'Résolution'],
    images: ['/projects-mci-2.webp', '/projects-mci-1.webp', '/projects-mci-3.webp'],
    screens: [
      {
        src: '/projects-mci-2.webp',
        label: 'Tableau de bord',
        alt: 'Tableau de bord ADS Control Room avec météo, synoptique A1/A2 et incidents en direct',
        fit: 'contain-light',
      },
      {
        src: '/projects-mci-1.webp',
        label: 'Connexion Agent',
        alt: 'Écran de connexion ADS Traffic Control par matricule opérateur',
        fit: 'cover',
      },
      {
        src: '/projects-mci-3.webp',
        label: 'Historique Excel',
        alt: 'Historique filtrable des incidents MCI avec export Excel',
        fit: 'contain-light',
      },
    ],
    scene: { a: '#3B82F6', b: '#38BDF8', focal: { x: '18%', y: '30%' } },
  },
  {
    id: 'cabinet-mame-fary',
    code: '02',
    title: 'Cabinet Dentaire Mame Fary',
    short: 'Cabinet Mame Fary',
    urlLabel: 'cabinetdentairemamefary.com',
    summary: 'Prise de rendez-vous en ligne et gestion complète des dossiers patients.',
    description: [
      "Application réalisée pour le cabinet dentaire de la Docteure Ndiaye à Rufisque Ouest (Dakar). Les patients consultent les soins proposés et envoient leur demande de rendez-vous depuis leur téléphone ou ordinateur.",
      "Côté cabinet, l'espace sécurisé centralise les fiches patients, les actes réalisés, l'agenda et l'historique des consultations. Le tout repose sur React, TypeScript, Tailwind CSS et une API NestJS avec Prisma et JWT.",
    ],
    category: 'fullstack',
    status: 'online',
    tech: ['React', 'TypeScript', 'Tailwind CSS', 'NestJS', 'Prisma', 'JWT'],
    context: 'Client, cabinet dentaire',
    period: '2026',
    role: 'Développeur full-stack',
    highlights: [
      'Demande de rendez-vous en ligne et catalogue des soins',
      'Fiches patients, actes pratiqués et historique',
      'API NestJS sécurisée par jetons JWT',
    ],
    demo: 'https://cabinetdentairemamefary.com',
    images: ['/projects-cabinet-mame-fary-1.webp', '/projects-cabinet-mame-fary-2.webp'],
    screens: [
      {
        src: '/projects-cabinet-mame-fary-1.webp',
        label: 'Accueil & RDV',
        alt: 'Page d’accueil du Cabinet Dentaire Mame Fary avec prise de rendez-vous',
        fit: 'cover',
      },
      {
        src: '/projects-cabinet-mame-fary-2.webp',
        label: 'Catalogue soins',
        alt: 'Catalogue filtrable des soins et spécialités dentaires',
        fit: 'cover',
      },
    ],
    scene: { a: '#6366F1', b: '#38BDF8', focal: { x: '30%', y: '70%' } },
  },
  {
    id: 'amsa-shop',
    code: '03',
    title: 'Amsa Shop',
    short: 'Amsa Shop',
    urlLabel: 'amsashop.com · almadies',
    summary: 'Site catalogue pour une boutique de vêtements, accessoires et parfums aux Almadies.',
    description: [
      "Créé pour la boutique physique Amsa Shop aux Almadies (Dakar). La plupart des clientes arrivent depuis Instagram et TikTok sur téléphone : le site charge vite, présente les trois rayons et renvoie directement vers WhatsApp pour commander.",
      "J'ai monté le frontend en React, TypeScript, Tailwind CSS et Three.js avec un mode clair/sombre, connecté à un catalogue NestJS, Prisma et PostgreSQL.",
    ],
    category: 'fullstack',
    status: 'soon',
    tech: ['React', 'TypeScript', 'Tailwind CSS', 'Three.js', 'NestJS', 'Prisma', 'PostgreSQL'],
    context: 'Client, boutique Amsa Shop',
    period: '2026',
    role: 'Développeur full-stack',
    highlights: [
      'Trois rayons : prêt-à-porter, accessoires et parfums',
      'Parcours mobile rapide relié à WhatsApp',
      'Mode clair/sombre et catalogue NestJS / PostgreSQL',
    ],
    demoPending: 'https://amsashop.com',
    images: ['/projects-amsa-shop-1.webp', '/projects-amsa-shop-2.webp'],
    screens: [
      {
        src: '/projects-amsa-shop-1.webp',
        label: 'Accueil boutique',
        alt: 'Page d’accueil sombre de la boutique Amsa Shop aux Almadies',
        fit: 'cover',
      },
      {
        src: '/projects-amsa-shop-2.webp',
        label: 'Trois univers',
        alt: 'Section présentant les rayons vêtements et accessoires d’Amsa Shop',
        fit: 'cover',
      },
    ],
    scene: { a: '#F59E0B', b: '#3B82F6', focal: { x: '70%', y: '35%' } },
  },
  {
    id: 'pencc-mi',
    code: '04',
    title: 'Pencc Mi',
    short: 'Pencc Mi',
    urlLabel: 'pencc-mi · média',
    summary: "Site d'actualités indépendant avec back-office éditorial maison.",
    description: [
      "Pencc Mi combine un site public de lecture classé par rubriques (Culture, Éducation, Politique, Sport, Technologie) avec un outil de gestion interne pour publier, corriger ou retirer un article.",
      "Développé en PHP, JavaScript, HTML, CSS et MySQL, avec séparation stricte entre les comptes éditeur et administrateur.",
    ],
    category: 'web',
    status: 'code',
    tech: ['PHP', 'MySQL', 'JavaScript', 'HTML / CSS'],
    context: 'Projet académique',
    period: '2025',
    role: 'Développeur',
    highlights: [
      'Lecture par rubriques et moteur de recherche par mot-clé',
      'Back-office CRUD complet pour les articles',
      'Rôles éditeur et administrateur séparés en MySQL',
    ],
    github: 'https://github.com/SmileyHackerz/Pencc-Mi',
    images: ['/projects-pencc-mi-1.webp', '/projects-pencc-mi-2.webp'],
    screens: [
      {
        src: '/projects-pencc-mi-1.webp',
        label: 'Page à la une',
        alt: 'Page d’accueil de Pencc Mi avec recherche et rubriques d’actualités',
        fit: 'cover',
      },
      {
        src: '/projects-pencc-mi-2.webp',
        label: 'Fil d’articles',
        alt: 'Grille de lecture des articles publiés sur Pencc Mi',
        fit: 'cover',
      },
    ],
    scene: { a: '#EF4444', b: '#3B82F6', focal: { x: '82%', y: '75%' } },
  },
  {
    id: 'jammline',
    code: '05',
    title: 'JammLine',
    short: 'JammLine',
    urlLabel: 'jammline-app.vercel.app',
    summary: "Gestion de files d'attente hospitalières en temps réel.",
    description: [
      "JammLine évite aux patients de rester debout devant un guichet sans savoir quand vient leur tour. Chacun prend son ticket et suit sa position depuis son téléphone.",
      "L'application propose trois vues distinctes : mobile pour le patient, tableau d'appel pour le médecin et supervision globale pour l'administrateur.",
    ],
    category: 'web',
    status: 'online',
    tech: ['React', 'Next.js', 'Tailwind CSS'],
    context: 'Projet académique',
    period: '2025',
    role: 'Développeur frontend',
    highlights: [
      'Suivi du ticket et estimation d’attente sur mobile patient',
      'Poste médecin pour démarrer ou annuler un passage',
      'Trois profils : Patient, Médecin et Administrateur',
    ],
    github: 'https://github.com/SmileyHackerz/JammLine',
    demo: 'https://jammline-app.vercel.app/',
    images: ['/projects-jammline-2.webp', '/projects-jammline-1.webp', '/projects-jammline-3.webp'],
    screens: [
      {
        src: '/projects-jammline-2.webp',
        label: 'Espace Médecin',
        alt: 'Tableau de bord médecin JammLine avec patients en attente et terminés',
        fit: 'cover',
      },
      {
        src: '/projects-jammline-1.webp',
        label: 'Connexion Rôles',
        alt: 'Écran de connexion JammLine permettant de choisir Patient, Médecin ou Admin',
        fit: 'cover',
      },
      {
        src: '/projects-jammline-3.webp',
        label: 'Mobile Patient',
        alt: 'Vue mobile patient JammLine affichant le ticket T010 et sa progression',
        fit: 'mobile-phone',
      },
    ],
    scene: { a: '#10B981', b: '#38BDF8', focal: { x: '45%', y: '20%' } },
  },
  {
    id: 'focus-bot',
    code: '06',
    title: 'Focus Bot',
    short: 'Focus Bot',
    urlLabel: 'focus-bot.py · opencv',
    summary: 'Script Python de surveillance de concentration via webcam.',
    description: [
      "Un petit programme Python qui tourne sans fenêtre en arrière-plan pendant les sessions de révision. À chaque image capturée par la webcam, un classifieur Haar vérifie si les yeux sont face à l'écran.",
      "Après trois secondes sans regard détecté, un thread dédié lance une alarme sonore et affiche une fenêtre OpenCV jusqu'au retour de l'attention.",
    ],
    category: 'python',
    status: 'code',
    tech: ['Python', 'OpenCV', 'Vision par ordinateur'],
    context: 'Projet personnel',
    period: '2025',
    role: 'Développeur',
    highlights: [
      'Détection continue des yeux par classifieur en cascade Haar',
      'Fonctionnement discret en arrière-plan',
      'Alarme asynchrone sur thread séparé au bout de 3 secondes',
    ],
    github: 'https://github.com/SmileyHackerz/Focus-Bot',
    images: [],
    screens: [],
    diagram: {
      label: 'Boucle temps réel OpenCV',
      steps: [
        'Flux webcam continu',
        'Détection des yeux (Haar)',
        'Seuil : 3 s sans regard',
        'Alarme sonore + fenêtre OpenCV',
      ],
    },
    scene: { a: '#10B981', b: '#3B82F6', focal: { x: '15%', y: '80%' } },
  },
];

export const findProject = (id: string) => projectsData.find((p) => p.id === id);
