# Edemy – Learning Management System (Client)
Current Deployed Website Link :- https://marvelous-melomakarona-287360.netlify.app


**Phase 1: frontend only.** The app runs entirely in the browser with no server,
no database and no third-party auth. Phase 2 will plug in the real backend.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build
npm run lint
```

Optional `.env`: `VITE_CURRENCY=INR` (label shown before prices).

## How the mock backend works

| Concern            | Phase 1 (now)                                   | File(s)                                   |
| ------------------ | ----------------------------------------------- | ----------------------------------------- |
| Authentication     | Mock sign-in, session in `localStorage`         | `src/services/authService.js`, `src/context/AuthContext.jsx`, `src/components/common/*` |
| Courses, enrolment, progress, ratings, educator dashboard | `localStorage` + seed data | `src/services/courseService.js`, `src/data/seed.js` |
| Payments           | Demo checkout (enrols instantly)                | `enrollInCourse()`                        |
| Course thumbnails  | Resized to a JPEG data URL and stored locally   | `src/utils/image.js`                      |

All data lives in this browser under keys prefixed `lms:`. Use the avatar menu
→ **Reset demo data** to wipe it.

### Demo accounts

Click **Create Account** and use **Demo Student** (`student@demo.com`) or
**Demo Educator** (`educator@demo.com`), or enter any email to create a new
student account. Students can click **Become Educator** to publish courses.

## Phase 2 – integrating the backend

UI components never touch storage directly; they call the functions in
`src/services/`. Every function is `async` and returns plain data, so
integration means re-implementing those functions with real API calls
(e.g. `axios`/`fetch` + token from the real auth provider) and deleting
`src/data/seed.js`. Components and routes should need little or no change.
