# Shahzod Islomov — Portfolio

A dark, cinematic personal portfolio built with React 19, TypeScript, Vite and
Tailwind CSS 4. The site is fully static: no backend, auth, or database calls are
required to render it.

## Stack

- [React 19](https://react.dev) + TypeScript
- [Vite 7](https://vite.dev)
- [Tailwind CSS 4](https://tailwindcss.com)
- [wouter](https://github.com/molefrog/wouter) for routing
- [shadcn/ui](https://ui.shadcn.com) primitives (Radix + Tailwind)
- [lucide-react](https://lucide.dev) icons
- [Geist](https://vercel.com/font) variable fonts

## Getting started

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

### Build

```bash
pnpm build     # type-check + production build into dist/
pnpm preview   # preview the production build
pnpm check     # type-check only
```

## Project structure

```
client/
  index.html            # HTML shell + metadata
  public/               # static assets
  src/
    App.tsx             # routes (Home, 404)
    main.tsx            # entry point
    index.css           # Tailwind theme + global styles
    pages/Home.tsx      # the portfolio
    pages/NotFound.tsx
    components/ui/      # shadcn/ui components
    components/ErrorBoundary.tsx
    contexts/ThemeContext.tsx
    hooks/useMobile.tsx
    lib/utils.ts
drizzle/                # optional schema + migrations (not used by the site)
```

## Deployment

The build output is a static site in `dist/`. Deploy it to any static host
(Vercel, Netlify, Cloudflare Pages, GitHub Pages). Build command: `pnpm build`,
output directory: `dist`.

## Notes

- The page content (projects, stack, contact) lives in `client/src/pages/Home.tsx`.
- `drizzle/` and `drizzle.config.ts` are kept for future full-stack work but are
  not required by the static site. `pnpm db:*` needs a `DATABASE_URL`.
- Update the title and social metadata in `client/index.html`.

## License

MIT
