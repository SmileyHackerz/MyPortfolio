# Portfolio de Mohamed Faye

Portfolio personnel de Mohamed Faye : développeur full-stack, étudiant en cycle ingénieur (DIC1 Informatique) à l’ESP de Dakar.

React 19, Vite 6, TypeScript, Tailwind CSS 4, Motion, Three.js (globe Internet 3D continu en arrière-plan, continents Natural Earth, arcs lumineux depuis Dakar et champ de particules GLSL). Site statique en français, thème sombre.

En ligne : https://mohamed-faye-portfolio.vercel.app/
Version créative 3D : https://mohamed-faye-creative.vercel.app/

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # dist/
npm run lint     # tsc --noEmit
```

## Structure des données

| Contenu | Fichier |
| --- | --- |
| Profil, langues, contact, réseaux | `src/data/profile.ts` |
| Projets (états, captures multi-vues, stack, récit) | `src/data/projects.ts` |
| Compétences et marquee technique | `src/data/skills.ts` |
| Parcours chronologique interactif | `src/data/journey.ts` |
| Diplômes et attestations | `src/data/credentials.ts` |
| Tokens visuels, typographie et micro-interactions | `src/index.css` |

En développement, `?section=skills` monte une seule section (`home`, `projects`, `skills`, `journey`, `credentials`, `about`, `contact`).
