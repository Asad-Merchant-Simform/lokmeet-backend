# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — run the API with `tsx watch src/server.ts`
- `npm run build` — `tsc` into `dist/`; `npm start` runs `dist/server.js`
- `npm run lint` / `npm run prettier` — ESLint / Prettier (a husky pre-commit hook runs `lint-staged`: eslint --fix + prettier on staged files)
- `npx prisma migrate dev` — create/apply migrations (`prisma.config.ts` imports `src/config/env.ts`, so a complete `.env` is needed even for Prisma CLI)
- `npx prisma generate` — required after cloning and after any `schema.prisma` change

There is no test framework configured.

## Architecture

Express 5 + TypeScript (ESM, `"type": "module"`) + Prisma 7 on PostgreSQL. Local imports must use the `.js` extension (e.g. `../utils/ApiError.js`).

- **Prisma client is generated into `src/generated/prisma`** (gitignored). Import from `../generated/prisma/client.js` / `enums.js`, not `@prisma/client`. The client uses the `@prisma/adapter-pg` driver adapter, constructed in `src/config/db.ts`.
- **Env** is validated with zod at import time in `src/config/env.ts`; the process exits if anything is missing. Always read config via `env`, not `process.env`.
- **Layering**: `routes` → `controllers` → `services` → `repository` (Prisma). Controllers are thin: map `req` to a typed input (`src/types/*.types.ts`) and respond with `ApiResponse`. Business rules throw `ApiError(message, status)`. Handlers are wrapped in `asyncHandler`, and `errorHandler` (last middleware) turns `ApiError` into JSON and everything else into a 500 (stack included only when `NODE_ENV=development`).
- **Validation**: zod schemas in `src/schemas/`, applied per route with `ZodBodyValidator` / `ZodQueryValidator`. These only validate — they do **not** replace `req.body`/`req.query` with the parsed result, so values stay raw strings (multipart fields are coerced manually in controllers, e.g. `Number(req.body.capacity)`).
- **Route mounting** (`src/app.ts`): `/api/auth` (public), `/api/user` (per-route `jwtMiddleware(Role.USER)`), `/api/admin` (`jwtMiddleware(Role.ADMIN)` at mount), `/api/event` (`jwtMiddleware(Role.USER)` at mount; mock create/update, create checks the venue belongs to the caller).
- **Auth**: JWT in httpOnly cookies (`accessToken`, `refreshToken`). `jwtMiddleware(Role)` in `src/middlewares/jwt.middleware.ts` is applied per mount in `app.ts` (`/api/admin` → ADMIN, `/api/event` → USER) or per route (`src/routes/user.route.ts`). It checks the user's role from the DB, and if the access token is invalid it falls back to the refresh token (compared against `User.refreshTokenHash`) and silently re-issues the access cookie. It sets `req.user = { id }` (typed in `src/types/express.d.ts`).
- **Uploads**: multer (`src/utils/multer.ts`) → temp file → Cloudinary (`src/utils/cloudinary.ts`). Multipart bodies must be parsed before zod validation, so keep multer ahead of `ZodBodyValidator`. In `/register-venue` multer also runs _before_ `jwtMiddleware` (unlike `/register-owner`); preserve that order. Registration is two-step: a User registers as an owner (creates `Owner` + `OwnerDoc`s + first `Venue`, sets `isOwner`), an admin approves (`OwnerStatus`, `DocStatus`, `VenueStatus`), then the owner may register more venues.
- **Avatar APIs are for demo purposes only**: `POST /api/user/avatar` (multipart field `avatar`) and `DELETE /api/user/avatar` are mocks. They do not touch Cloudinary or `User.avatarUrl`.
- **Chat APIs are for demo purposes of ship only**: `POST /api/chat/update` and `DELETE /api/chat/:id` (`jwtMiddleware(Role.USER)` at mount) are mocks. Nothing is stored.
- **Geospatial**: `Venue.location` is a PostGIS geometry, which Prisma can't write, so venue inserts use raw SQL (`$executeRaw` with `ST_SetSRID(ST_MakePoint(lng, lat), 4326)`; note the point order is longitude, latitude). See `OwnerService.registerOwner` (also the pattern for a multi-write `prisma.$transaction`) and `VenueRepository`.

## Conventions

Prettier with 4-space indent, double quotes, trailing commas. Strict TS including `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`. Validation errors go through `next(new ApiError(...))` so `errorHandler` is the single error serializer (`{message, data}`).
