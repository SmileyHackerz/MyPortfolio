export interface Credential {
  id: string;
  title: string;
  level: string;
  issuer: string;
  date: string;
  detail: string;
  current?: boolean;
  code?: string;
  image?: string;
}

export const credentialsData: Credential[] = [
  {
    id: 'dic1',
    title: 'DIC1 Informatique',
    level: 'Cycle Ingénieur de Conception',
    issuer: 'École Supérieure Polytechnique (ESP), Dakar',
    date: '2026 à aujourd’hui',
    detail:
      'Première année du cycle ingénieur en génie informatique : architectures logicielles, systèmes et conception de projets complexes.',
    current: true,
  },
  {
    id: 'dut',
    title: 'DUT Informatique',
    level: 'Diplôme Universitaire de Technologie (Bac+2)',
    issuer: 'École Supérieure Polytechnique (ESP), Dakar',
    date: '2024 à 2026',
    detail:
      'Formation technique en programmation, développement web full-stack, bases de données relationnelles et systèmes Linux.',
  },
  {
    id: 'hcia',
    title: 'HCIA-Datacom V1.0',
    level: 'Certificat de formation',
    issuer: 'Huawei Talent Online',
    date: 'Mai 2025',
    code: 'EBG20250504000231',
    detail:
      'Fondamentaux des réseaux IP, routage, commutation et services réseau (DHCP, DNS, sécurité de base).',
    image: '/certificat-hcia-datacom.webp',
  },
  {
    id: 'bac',
    title: 'Baccalauréat S2',
    level: 'Mention Bien',
    issuer: 'Lycée Ama School, Rufisque',
    date: '2024',
    detail: 'Série scientifique : mathématiques, physique-chimie et sciences de la vie et de la terre.',
  },
];
