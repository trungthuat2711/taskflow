# TaskFlow

A Kanban-style task manager (workspaces, boards, lists, cards) built as a full-stack monorepo: a NestJS REST API and a Next.js web app.

> Status: the backend for the MVP is complete. The web app currently covers authentication, theming and the app shell; the workspace and Kanban screens are in progress.

<!-- Add a screenshot or GIF here, e.g. docs/screenshot-login.png -->

## Features

**Authentication and security**
- Email registration with one-time-code verification, login, password reset
- Google OAuth sign-in
- Access and refresh tokens in httpOnly cookies, refresh rotation with a short grace window, token blacklist
- Role-based access control (roles and permissions)
- Per-user ownership checks across the whole Workspace → Board → List → Card chain; foreign resources return `404`, not `403`
- Origin check on state-changing requests, rate limiting, whitelist validation, safe redirects

**Kanban domain**
- CRUD for workspaces, boards, lists and cards
- Card ordering with fractional positions; moving a card between lists computes its position on the server
- Card images: content-signature check (not just the declared MIME type), Cloudinary storage, old image removed on replace or delete

**Web app**
- Next.js App Router with light, dark and system themes (no flash on load)
- Typed API client with automatic session refresh and cross-tab login sync
- Accessible forms (react-hook-form + Zod), permission-aware UI

## Tech stack

| Area | Technology |
| --- | --- |
| API | NestJS, TypeORM, PostgreSQL, Redis, BullMQ, Passport (JWT, Google), Swagger |
| Web | Next.js 16, React 19, Tailwind CSS v4, TanStack Query, react-hook-form, Zod |
| Services | Cloudinary (images), SMTP (email) |

## Repository layout

```
backend/    NestJS API
frontend/   Next.js web app
```

## Getting started

Prerequisites: Node.js 20 or later, PostgreSQL, Redis, a Cloudinary account, an SMTP account, a Google OAuth client.

```bash
git clone https://github.com/trungthuat2711/taskflow.git
cd taskflow
```

**Backend**

```bash
cd backend
cp .env.example .env
npm install
npm run typeorm migration:run
npm run seed
npm run dev
```

Fill in `.env` first. The API runs on `http://localhost:4000/api`, Swagger is at `/api/docs`.

**Frontend**

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

The app runs on `http://localhost:3000`.

## Environment variables

See `backend/.env.example` and `frontend/.env.example`. Never commit real values.

## Roadmap

- [x] Authentication, RBAC, Kanban API, card images and ordering
- [x] Web app foundation, theming, authentication screens
- [ ] Vietnamese and English interface
- [ ] Workspace, board and Kanban screens
- [ ] Drag and drop
- [ ] Workspace members and roles

## License

Choose a license and add it here.
