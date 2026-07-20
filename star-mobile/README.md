# Star Mobile

The student-facing mobile app for the Star Education Platform. Expo (React Native) +
TypeScript, talking to the same Laravel backend (`../star-backend-master`) that the
admin dashboard (`../star-frontend-main`) uses.

## Why this stack

React Native/Expo was chosen over Flutter to share language, data-fetching patterns
(Redux Toolkit + RTK Query), and eventually a generated API client with the existing
React admin — see the "Mobile stack" section of the project status report for the full
reasoning.

## What's built (thin slice)

- Email/password login against `POST /api/v1/login`, token persisted in
  `expo-secure-store` (falls back to `localStorage` on web).
- Auth-gated navigation using Expo Router's `Stack.Protected` — signed-out users only
  ever see `/login`; signed-in users only ever see the `(app)` tab group.
- **Home** tab — real dashboard metrics from `GET /api/v1/dashboard`.
- **Library** tab — Subjects → Topics → Content, three real screens reading
  `GET /api/v1/subjects`, `GET /api/v1/topics`, `GET /api/v1/content`. Read-only for
  now: no video playback or document viewer yet (that's Phase 7 in the roadmap —
  media streaming/DRM has to land first).
- **Profile** tab — `GET /api/v1/auth/profile` plus sign-out (`POST /api/v1/logout`,
  then clears the local token regardless of whether the network call succeeds).

Nothing here is faked or mocked — every screen calls the real backend. If the backend
has no subjects/topics/content seeded yet, you'll see real empty states, not placeholder
data.

## What's deliberately not here yet

Assessments, Circle Tasks, Partnerships, Live Classes, Mock Tests, Photocards, push
notifications, offline downloads, gamification. These wait on their backend phases
(see the roadmap) — building the screen before the API exists just means throwing it
away later.

## Running it

1. Start the Laravel backend first (from `star-backend-master/`):
   ```bash
   php artisan serve
   ```
   This serves the API at `http://localhost:8000/api/v1` by default.

2. Install and start the mobile app:
   ```bash
   npm install
   npx expo start
   ```

3. Point the app at your backend. The default in `src/constants/config.ts` assumes
   `localhost` (iOS Simulator/web) or `10.0.2.2` (Android Emulator, its alias for the
   host machine). Override it without editing code by creating `.env.local`:
   ```
   EXPO_PUBLIC_API_BASE_URL=http://192.168.1.23:8000/api/v1
   ```
   Use your machine's LAN IP (not `localhost`) when testing on a **physical device** —
   the phone can't resolve your laptop's `localhost` as itself.

4. You'll need a real user in the backend's database to log in with — run the
   backend's seeders first if you haven't (`php artisan migrate --seed`).

## Project layout

```
src/
├── app/                        Expo Router file-based routes
│   ├── index.tsx                Redirects to /login or /(app) once the token is known
│   ├── login.tsx
│   └── (app)/                   Auth-gated tab group
│       ├── _layout.tsx           Tabs: Home / Library / Profile
│       ├── index.tsx             Home (dashboard)
│       ├── profile.tsx
│       └── library/              Nested stack: Subjects -> Topics -> Content
├── services/api.ts             RTK Query — every backend call lives here
├── store/                       Redux store + auth slice
├── lib/token-storage.ts        SecureStore wrapper (web falls back to localStorage)
└── constants/config.ts         API base URL resolution
```

## Next screens to build, in order

Matches the project roadmap's priority: assessment engine + real roles ship on the
backend/admin side next, then their mobile screens (test-taking UI, role-aware
navigation) follow here.
