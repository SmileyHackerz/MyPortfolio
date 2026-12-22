export interface Skill {
  name: string;
  logo?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  description: string;
  skills: Skill[];
}

export const skillsData: SkillCategory[] = [
  {
    id: 'frontend',
    title: 'Frontend & Motion',
    description: 'Interfaces rapides, typées et accessibles.',
    skills: [
      { name: 'React', logo: 'react' },
      { name: 'TypeScript', logo: 'typescript' },
      { name: 'Tailwind CSS', logo: 'tailwindcss' },
      { name: 'Vite', logo: 'vite' },
      { name: 'Three.js', logo: 'threedotjs' },
      { name: 'HTML', logo: 'html5' },
      { name: 'CSS', logo: 'css' },
    ],
  },
  {
    id: 'backend',
    title: 'Backend & API',
    description: 'Logique métier, authentification et contrôle des rôles.',
    skills: [
      { name: 'NestJS', logo: 'nestjs' },
      { name: 'Prisma', logo: 'prisma' },
      { name: 'JWT', logo: 'jsonwebtokens' },
      { name: 'PHP', logo: 'php' },
      { name: 'API REST' },
    ],
  },
  {
    id: 'database',
    title: 'Données & Modélisation',
    description: 'Schémas relationnels, requêtes et UML.',
    skills: [
      { name: 'PostgreSQL', logo: 'postgresql' },
      { name: 'MySQL', logo: 'mysql' },
      { name: 'SQL' },
      { name: 'UML' },
    ],
  },
  {
    id: 'languages',
    title: 'Langages',
    description: 'Du langage C jusqu’au web et à Python.',
    skills: [
      { name: 'TypeScript', logo: 'typescript' },
      { name: 'JavaScript', logo: 'javascript' },
      { name: 'Python', logo: 'python' },
      { name: 'Java', logo: 'openjdk' },
      { name: 'C', logo: 'c' },
      { name: 'PHP', logo: 'php' },
    ],
  },
  {
    id: 'tools',
    title: 'Outils & Production',
    description: 'Conteneurs, versioning et environnement Linux.',
    skills: [
      { name: 'Docker', logo: 'docker' },
      { name: 'Git', logo: 'git' },
      { name: 'GitHub', logo: 'github' },
      { name: 'Linux', logo: 'linux' },
      { name: 'Bash', logo: 'gnubash' },
      { name: 'GitLab' },
    ],
  },
];

export const marqueeSkills: Skill[] = [
  { name: 'React', logo: 'react' },
  { name: 'TypeScript', logo: 'typescript' },
  { name: 'NestJS', logo: 'nestjs' },
  { name: 'PostgreSQL', logo: 'postgresql' },
  { name: 'Docker', logo: 'docker' },
  { name: 'Prisma', logo: 'prisma' },
  { name: 'Tailwind CSS', logo: 'tailwindcss' },
  { name: 'Three.js', logo: 'threedotjs' },
  { name: 'Vite', logo: 'vite' },
  { name: 'Python', logo: 'python' },
  { name: 'PHP', logo: 'php' },
  { name: 'MySQL', logo: 'mysql' },
  { name: 'Linux', logo: 'linux' },
  { name: 'Git', logo: 'git' },
  { name: 'Java', logo: 'openjdk' },
  { name: 'C', logo: 'c' },
];
