# Portfolio de Hermann Richy

Next.js 16 (App Router), Tailwind CSS 4, GSAP et Three.js. Aucune base de données : tout le contenu est dans le dépôt.

```bash
pnpm install
pnpm dev
```

## Contenu

- **Projets** : `src/data/projects.ts`, images dans `public/projects`. `featured: true` place un projet dans la spirale 3D de l'accueil ; sa couleur est dans `src/components/home/worlds.ts`.
- **Parcours** : `src/data/journey.ts`.
- **Blog** : un article = `content/posts/<slug>.json` (titre, résumé, tags, date) + `content/posts/<slug>.md` (texte). `"draft": true` le masque.
- **Scènes 3D** : `src/components/three`. Un seul canvas ; sans WebGL, la page reste complète.
- **Contact** : chaque message est envoyé par e-mail avec Resend (variables dans `.env.example`). Rien n'est stocké.
