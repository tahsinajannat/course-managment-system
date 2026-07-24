# Pathway — LMS Frontend

A full Next.js frontend for your Express/MySQL LMS backend (auth, courses, materials, quizzes, enrollments, progress, certificates).

Built with:
- **Next.js 16** (App Router, `src/` directory)
- **TypeScript**
- **Tailwind CSS v4**
- **shadcn/ui**-style components (Radix primitives + CVA, copied directly into `src/components/ui`, fully yours to edit)
- **Axios** for API calls
- **lucide-react** icons

All dependencies are pinned to their latest versions as of setup (Next 16.2, React 19.2, Tailwind 4).

## 1. Connect it to your backend

Copy the example env file and point it at your running API:

```bash
cp .env.local.example .env.local
```

```
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

Your backend already has `cors()` enabled with no origin restrictions and listens on port 8000 by default, so this works out of the box for local dev. Update the URL when you deploy the backend elsewhere.

## 2. Install & run

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

```bash
npm run build
npm run start   # production server
```

## 3. What's included

**Public pages**
- `/` — marketing homepage
- `/courses` — browse/search/filter all courses
- `/courses/[id]` — course detail, materials list, enroll button
- `/certificates/verify` — public certificate code verification
- `/login`, `/register`

**Student pages** (role: `student`)
- `/dashboard` — enrolled courses + stats
- `/courses/[id]/materials/[materialId]` — video/article viewer with "mark complete"
- `/courses/[id]/materials/[materialId]/quiz` — take a quiz, see graded results
- `/certificates` — list of earned certificates, generate certificate after completing a course
- `/profile` — update name/password

**Instructor pages** (role: `instructor`, also accessible to `admin`)
- `/dashboard` — courses they teach
- `/instructor/courses/new` — create a course
- `/instructor/courses/[id]/edit` — edit/delete a course
- `/instructor/courses/[id]/materials` — add/edit/delete videos, articles, quizzes
- `/instructor/courses/[id]/materials/[materialId]/questions` — manage quiz questions & options
- `/instructor/courses/[id]/enrollments` — see who's enrolled

**Admin pages** (role: `admin`)
- `/admin/users` — list/filter users, change roles, delete users

Route access is enforced client-side via `ProtectedRoute` (redirects unauthenticated users to `/login`, and redirects users without the right role to `/dashboard`). Your backend's `authenticate`/`authorize` middleware remains the real source of truth — the frontend just keeps people from landing on screens they can't use.

## 4. How auth works

- On login/register, the JWT returned by `POST /api/auth/login` is stored in `localStorage` and attached as `Authorization: Bearer <token>` to every request via an axios interceptor (`src/lib/api.ts`).
- A 401 response anywhere automatically clears the session and redirects to `/login`.
- `src/contexts/AuthContext.tsx` exposes `user`, `login`, `register`, `logout`, `updateProfile` to the whole app.

## 5. Project structure

```
src/
  app/                      # routes (App Router)
    (auth)/login, register
    courses/, courses/[id]/...
    dashboard/
    instructor/courses/...
    admin/users/
    certificates/
    profile/
  components/
    ui/                     # shadcn-style primitives (button, card, dialog, select, ...)
    layout/                 # Navbar, Footer
    shared/                 # ProtectedRoute, PageHeader, EmptyState
  contexts/AuthContext.tsx
  lib/api.ts                # axios instance + one function per backend endpoint
  lib/utils.ts               # cn() helper
  types/index.ts             # shared TS types matching your backend's response shapes
  hooks/use-toast.ts
```

## 6. Notes on the design

The UI uses a violet/indigo theme defined entirely with CSS variables in `src/app/globals.css` (`--primary`, `--accent`, `--border`, etc.), including a dark mode palette under `.dark`. Change those variables to re-theme the whole app without touching component code.

Fonts use the system font stack (no external Google Fonts fetch), so it builds and renders identically with or without internet access. If you'd like to use `next/font/google` (e.g. Inter, Lexend) instead, add it back into `src/app/layout.tsx` — the `--font-sans` / `--font-display` CSS variables are already wired up to receive it.

## 7. Adding shadcn components later

Since components were hand-copied rather than installed via the CLI, you can still use `npx shadcn@latest add <component>` going forward — it will detect the existing `components.json`-style structure (`src/components/ui`, `cn()` in `src/lib/utils.ts`) and slot new components in the same way.
