# Smart Timetable

## Stack

- **Language / Runtime**: TypeScript, Node 20
- **Framework**: React 19, Vite, Expo (React Native), Convex backend
- **Key dependencies**: convex, expo, react, zod, typescript
- **Package manager**: npm

## Build approach

- **Facade**, UI first shell, then wire the real behavior behind it (prototype led)

## Commands

```bash
# Install
npm install

# Dev server (Admin Web)
npm run dev:admin

# Dev server (Mobile App)
npm run dev:mobile

# Dev server (Convex Backend)
npm run convex:dev
```

## Specs

Stored in `docs/specs/`. Format: `docs/specs/NNNN-title.md`.

## Rules

- Build UI pages with mock data first, verify them visually, then wire database queries.
- Keep the scheduling engine in a shared library under packages/scheduling. It must be pure TypeScript code with no React or database dependencies.
- Verify user sessions and roles on the backend for every Convex function.
- Do not use assertions or any type fallback in the codebase.
- Declare Zod validation schemas in packages/validation to share them between the web frontend and Convex backend.
- Styling in the web portal uses Tailwind CSS v4 variables. Mobile app styling uses NativeWind mapping to shared design tokens.

## Agent skills

Declined: convex, tailwind-4, react-native, react

## Context files

- [apps/admin/AGENTS.md](apps/admin/AGENTS.md) (Admin portal using React and Vite)
- [apps/mobile/AGENTS.md](apps/mobile/AGENTS.md) (Mobile portal using Expo and React Native)
- [packages/constants/AGENTS.md](packages/constants/AGENTS.md) (Shared constants package)
- [packages/scheduling/AGENTS.md](packages/scheduling/AGENTS.md) (Timetable scheduling engine)
- [packages/types/AGENTS.md](packages/types/AGENTS.md) (Shared TypeScript definitions)
- [packages/utils/AGENTS.md](packages/utils/AGENTS.md) (Shared utility functions)
- [packages/validation/AGENTS.md](packages/validation/AGENTS.md) (Shared Zod schemas)
- [convex/AGENTS.md](convex/AGENTS.md) (Serverless Convex backend functions)

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
