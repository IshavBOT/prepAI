# PrepAI Frontend

Production-grade React SPA for the PrepAI interview preparation platform.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server on port 5173 |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |

## Architecture

```
src/
├── api/           # Axios instance + API modules
├── components/    # Reusable UI components
├── context/       # AuthContext (JWT)
├── hooks/         # Custom hooks
├── layouts/       # Page layouts
├── pages/         # Route pages
├── routes/        # Route config with lazy loading
└── utils/         # Constants, formatters
```

## Key Patterns

- **Auth**: JWT in localStorage, axios interceptor, ProtectedRoute
- **Data**: React Query for server state, Context API for auth
- **Forms**: React Hook Form + Zod schemas
- **UI**: Shadcn-style components in `components/Common/ui/`
