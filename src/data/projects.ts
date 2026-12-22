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

export interface ProjectArchNode {
  layer: string;
  tech: string;
  role: string;
  detail: string;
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
  architecture: ProjectArchNode[];
  interactiveDemo?: 'mci-workflow' | 'jammline-queue' | 'focus-opencv';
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
      "Pendant mon stage chez Autoroutes du Sénégal (ADS), j'ai remplacé la saisie papier des incidents autoroutiers par une application interne complète. Avant de démarrer le développement, j'ai observé le poste de contrôle pour coller au rythme réel des opérateurs.",
      "J'ai développé MCI de bout en bout : authentification par matricule, droits d'accès par rôle, suivi météo sur les axes A1 et A2, workflow verrouillé en quatre étapes et historique filtrable avec export Excel au format ADS.",
      "L'interface repose sur React, TypeScript et Tailwind CSS, le back-end sur NestJS, Prisma et PostgreSQL, et l'ensemble est déployé via Docker Compose.",
    ],
    category: 'fullstack',
    status: 'internal',
    tech: ['React', 'TypeScript', 'Tailwind CSS', 'NestJS', 'Prisma', 'PostgreSQL', 'Docker'],
    context: 'Autoroutes du Sénégal (ADS)',
    period: 'Mai à juillet 2026',
    role: 'Développeur full-stack, stage',
    highlights: [
      'Workflow verrouillé en 4 étapes sans saut possible',
      'Authentification par matricule et rôles opérateur / superviseur',
      'Moniteur météo et état réseau A1 / A2 en direct',
      'Export Excel conforme aux rapports internes ADS',
      'Déploiement complet sous Docker Compose',
    ],
    workflow: ['Déclaration', 'Suivi', 'Actions', 'Résolution'],
    architecture: [
      {
        layer: 'Interface Poste',
        tech: 'React · TypeScript',
        role: 'Tableau opérateur A1/A2',
        detail: 'Saisie rapide en salle de contrôle, synoptique des axes autoroutiers et alertes visuelles sans rechargement.',
      },
      {
        layer: 'API & Règles métier',
        tech: 'NestJS · Guards JWT',
        role: 'Workflow verrouillé & rôles',
        detail: 'Vérification côté serveur des transitions Déclaration → Suivi → Actions → Résolution et séparation opérateur / superviseur.',
      },
      {
        layer: 'Base de données',
        tech: 'PostgreSQL · Prisma',
        role: 'Historique & exports ADS',
        detail: 'Modèle relationnel horodaté des incidents, requêtes filtrées multi-critères et génération de rapports Excel conformes.',
      },
      {
        layer: 'Déploiement',
        tech: 'Docker Compose · Linux',
        role: 'Hébergement interne',
        detail: 'Conteneurisation front, API et base PostgreSQL pour un déploiement reproductible sur le serveur privé ADS.',
      },
    ],
    interactiveDemo: 'mci-workflow',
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
      "Application conçue pour le cabinet dentaire de la Docteure Ndiaye à Rufisque Ouest (Dakar). Les patients consultent le catalogue des soins et envoient leur demande de rendez-vous depuis mobile ou ordinateur.",
      "Côté cabinet, un espace sécurisé centralise les fiches patients, les actes réalisés, l'agenda et l'historique des consultations. Le projet combine React, TypeScript, Tailwind CSS et une API NestJS avec Prisma et JWT.",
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
    architecture: [
      {
        layer: 'Site Patient',
        tech: 'React · Tailwind CSS',
        role: 'Catalogue soins & RDV',
        detail: 'Parcours mobile pensé pour rassurer les familles, filtrer les spécialités dentaires et envoyer une demande en moins d’une minute.',
      },
      {
        layer: 'Back-office Cabinet',
        tech: 'React · TypeScript',
        role: 'Fiches patients & agenda',
        detail: 'Interface réservée au praticien pour suivre les consultations, les actes dentaires et l’historique médical.',
      },
      {
        layer: 'API Sécurisée',
        tech: 'NestJS · JWT',
        role: 'Contrôle d’accès strict',
        detail: 'Authentification par jetons signés et validation des formulaires pour protéger les données patients.',
      },
      {
        layer: 'Persistance',
        tech: 'Prisma · SQL',
        role: 'Dossiers structurés',
        detail: 'Relations propres entre patients, rendez-vous et actes pratiqués pour une recherche instantanée au cabinet.',
      },
    ],
    demo: 'https://cabinetdentairemamefary.com',
    images: ['/projects-cabinet-mame-fary-1.webp', '/projects-cabinet-mame-fary-2.webp'],
    screens: [
      {
        src: '/projects-cabinet-mame-fary-1.webp',
        label: 'Accueil & RDV',
        alt: "Page d'accueil du Cabinet Dentaire Mame Fary avec prise de rendez-vous",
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
      "Développé pour la boutique physique Amsa Shop aux Almadies (Dakar). La majorité des clientes arrivent depuis Instagram et TikTok sur téléphone : la navigation charge vite, présente les trois rayons et redirige vers WhatsApp pour finaliser la commande.",
      "Le front-end associe React, TypeScript, Tailwind CSS et Three.js avec un thème clair/sombre, relié à un catalogue NestJS, Prisma et PostgreSQL.",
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
    architecture: [
      {
        layer: 'Vitrine Éditoriale',
        tech: 'React · Three.js · Tailwind',
        role: 'Expérience mobile & thèmes',
        detail: 'Direction visuelle luxe en mode clair/sombre optimisée pour le trafic mobile issu d’Instagram et TikTok.',
      },
      {
        layer: 'Conversion Directe',
        tech: 'Deep-link WhatsApp',
        role: 'Commande sans friction',
        detail: 'Messages pré-remplis avec l’article choisi pour raccourcir le tunnel d’achat au Sénégal.',
      },
      {
        layer: 'API Catalogue',
        tech: 'NestJS · Prisma',
        role: 'Gestion des collections',
        detail: 'Endpoints typés pour organiser les trois rayons (vêtements, accessoires, parfums) et les nouveautés.',
      },
      {
        layer: 'Base Produits',
        tech: 'PostgreSQL',
        role: 'Stocks & catégories',
        detail: 'Stockage structuré des références, photos optimisées et disponibilités en boutique.',
      },
    ],
    demoPending: 'https://amsashop.com',
    images: ['/projects-amsa-shop-1.webp', '/projects-amsa-shop-2.webp'],
    screens: [
      {
        src: '/projects-amsa-shop-1.webp',
        label: 'Accueil boutique',
        alt: "Page d'accueil sombre de la boutique Amsa Shop aux Almadies",
        fit: 'cover',
      },
      {
        src: '/projects-amsa-shop-2.webp',
        label: 'Trois univers',
        alt: "Section présentant les rayons vêtements et accessoires d'Amsa Shop",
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
    summary: "Site d'actualités indépendant avec back-office éditorial sur mesure.",
    description: [
      "Pencc Mi réunit un portail public classé par rubriques (Culture, Éducation, Politique, Sport, Technologie) et un espace de rédaction interne pour publier, modifier ou archiver un article.",
      "Développé en PHP, JavaScript, HTML, CSS et MySQL, avec séparation nette entre les droits éditeur et administrateur.",
    ],
    category: 'web',
    status: 'code',
    tech: ['PHP', 'MySQL', 'JavaScript', 'HTML / CSS'],
    context: 'Projet académique',
    period: '2025',
    role: 'Développeur',
    highlights: [
      'Lecture par rubriques et recherche par mot-clé',
      'Back-office CRUD complet pour les articles',
      'Rôles éditeur et administrateur séparés en MySQL',
    ],
    architecture: [
      {
        layer: 'Portail Lecteur',
        tech: 'HTML · CSS · JavaScript',
        role: 'Rubriques & recherche',
        detail: 'Navigation rapide par catégories thématiques et filtrage instantané des articles publiés.',
      },
      {
        layer: 'Back-office Éditorial',
        tech: 'PHP · Sessions',
        role: 'Publication CRUD',
        detail: 'Tableau de bord pour créer, corriger ou retirer un article avec contrôle des droits par compte.',
      },
      {
        layer: 'Sécurité Accès',
        tech: 'Rôles PHP / SQL',
        role: 'Éditeur vs Admin',
        detail: 'Séparation des permissions entre rédaction d’articles et administration des utilisateurs.',
      },
      {
        layer: 'Base Relationnelle',
        tech: 'MySQL',
        role: 'Articles & catégories',
        detail: 'Schéma normalisé reliant auteurs, rubriques et contenus avec requêtes préparées.',
      },
    ],
    github: 'https://github.com/SmileyHackerz/Pencc-Mi',
    images: ['/projects-pencc-mi-1.webp', '/projects-pencc-mi-2.webp'],
    screens: [
      {
        src: '/projects-pencc-mi-1.webp',
        label: 'Page à la une',
        alt: "Page d'accueil de Pencc Mi avec recherche et rubriques d'actualités",
        fit: 'cover',
      },
      {
        src: '/projects-pencc-mi-2.webp',
        label: "Fil d'articles",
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
      "JammLine évite aux patients d'attendre debout devant un guichet sans visibilité. Chacun obtient un ticket numérique et suit sa position en direct depuis son téléphone.",
      "L'application propose trois interfaces dédiées : suivi mobile pour le patient, poste d'appel pour le médecin et supervision globale pour l'administrateur.",
    ],
    category: 'web',
    status: 'online',
    tech: ['React', 'Next.js', 'Tailwind CSS'],
    context: 'Projet académique',
    period: '2025',
    role: 'Développeur front-end',
    highlights: [
      "Suivi du ticket et estimation d'attente sur mobile patient",
      'Poste médecin pour démarrer ou annuler un passage',
      'Trois profils : Patient, Médecin et Administrateur',
    ],
    architecture: [
      {
        layer: 'Vue Mobile Patient',
        tech: 'Next.js · Tailwind CSS',
        role: 'Ticket & barre de progression',
        detail: 'Affichage clair du numéro de ticket, du nombre de personnes devant soi et du temps estimé.',
      },
      {
        layer: 'Poste Médecin',
        tech: 'React State / Actions',
        role: 'Appel & clôture',
        detail: 'Déclenchement en un clic du patient suivant, mise en consultation ou annulation sans latence.',
      },
      {
        layer: 'Supervision Admin',
        tech: 'Next.js Dashboard',
        role: 'Vue par service médical',
        detail: 'Suivi global des files par spécialité (Général, Pédiatrie, Cardiologie) pour équilibrer la charge.',
      },
      {
        layer: 'Déploiement',
        tech: 'Vercel',
        role: 'Accès démo publique',
        detail: 'Hébergement en ligne avec comptes de démonstration rapide pour tester les trois rôles.',
      },
    ],
    interactiveDemo: 'jammline-queue',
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
    summary: 'Script Python de suivi de concentration par webcam.',
    description: [
      "Un utilitaire Python qui tourne discrètement en arrière-plan pendant les sessions de révision. À chaque image capturée par la webcam, un classifieur en cascade Haar vérifie si le regard reste face à l'écran.",
      "Au bout de trois secondes sans détection des yeux, un thread dédié déclenche une alarme sonore et ouvre une fenêtre OpenCV jusqu'au retour de la concentration.",
    ],
    category: 'python',
    status: 'code',
    tech: ['Python', 'OpenCV', 'Vision par ordinateur'],
    context: 'Projet personnel',
    period: '2025',
    role: 'Développeur',
    highlights: [
      'Détection continue des yeux par classifieur Haar',
      'Exécution légère en arrière-plan',
      'Alarme asynchrone sur thread séparé au seuil de 3 secondes',
    ],
    architecture: [
      {
        layer: 'Capture Vidéo',
        tech: 'OpenCV VideoCapture',
        role: 'Flux webcam temps réel',
        detail: 'Lecture continue en niveaux de gris pour limiter la charge CPU pendant le travail.',
      },
      {
        layer: 'Détection Visuelle',
        tech: 'Haar Cascade Classifier',
        role: 'Repérage des yeux',
        detail: 'Analyse frame par frame pour vérifier la présence du regard devant l’écran.',
      },
      {
        layer: 'Chronomètre d’absence',
        tech: 'Logique Python',
        role: 'Seuil anti-faux positifs (3 s)',
        detail: 'Évite les alertes sur un simple clignement d’yeux et ne réagit qu’après 3 secondes continues.',
      },
      {
        layer: 'Alerte Asynchrone',
        tech: 'Python Threading',
        role: 'Son + fenêtre OpenCV',
        detail: 'Déclenchement sur un thread séparé afin de ne jamais bloquer la boucle de détection vidéo.',
      },
    ],
    interactiveDemo: 'focus-opencv',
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
