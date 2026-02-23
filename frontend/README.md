# Secret Frontend (Next.js)

This is the Next.js frontend for Secret.
All content is live API-driven (no local fallback mock data).

## Routes migrated

- `/` feed (posts + comments wired to API)
- `/signin` and `/register` (auth forms wired to API)
- `/discover`
- `/notification`
- `/settings`
- `/settings/profile`
- `/settings/notification`
- `/settings/privacy`
- `/settings/account` (legacy settings update wired to API)
- `/about`
- `/logout`
- `/kristine`
- `/:handle` for legacy profile paths like `/eli-follow` and `/eli-followed`
- Legacy redirects:
  - `/secret-main` -> `/`
  - `/register-main` -> `/register`
  - `/sign-in` and `/login` -> `/signin`
  - `/profile`, `/account`, `/privacy`, `/notification-settings` -> settings subroutes

## API config

Create `.env.local` in this folder:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api
```

If omitted, the app defaults to `http://127.0.0.1:8000/api`.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000.
