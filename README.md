# PrepAI

AI-powered interview preparation platform. Upload your resume, analyze job descriptions, practice mock interviews, and get a personalized learning roadmap.

## Project Structure

```
prepAI/
├── prepAIBackend/   # Express + Prisma API (port 4000)
├── frontend/        # React + Vite SPA (port 5173)
└── README.md
```

## Quick Start

### Backend

```bash
cd prepAIBackend
npm install
# Configure .env (DATABASE_URL, JWT_SECRET, GEMINI_API_KEY)
npm run dev
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). API requests are proxied to `http://localhost:4000` in development.

## Frontend Stack

- React 18 + Vite
- Tailwind CSS + Shadcn UI components
- React Router DOM, Axios, React Query
- React Hook Form + Zod validation
- Framer Motion, Recharts, Sonner

## API Flow

1. **Register/Login** → JWT stored in localStorage
2. **Upload Resume** → PDF parsed, skills extracted
3. **Analyze Job** → Skill gap vs latest resume
4. **Generate Roadmap** → 4-week personalized plan
5. **Mock Interview** → AI questions with scored feedback
6. **Analytics** → Performance trends and weak areas

## Environment Variables

| Variable | Description |
|----------|-------------|
| `VITE_API_BASE_URL` | Backend URL (empty uses Vite proxy in dev) |
