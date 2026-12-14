# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

`lokmeet-backend`: Express 5 + TypeScript (ESM, `module: nodenext`) API on PostgreSQL via Prisma 7. Users register as venue owners (with document uploads to Cloudinary); admins approve/reject owners, venues and documents.

## Commands

- `npm run dev` — run with `tsx watch src/server.ts`
- `npm run build` — `tsc` to `dist/`; `npm start` runs `dist/server.js`
- `npm run lint` / `npm run prettier`
- Prisma: `npx prisma migrate dev` (schema in `prisma/schema.prisma`), `npx prisma generate`
- No test runner is configured.

Pre-commit (husky) runs `lint-staged` (eslint --fix + prettier) on all staged files.

## Architecture

Layered: `routes → controllers → services → repository`, with `schemas/` (zod) and `types/` alongside. Repositories are static-method classes (`XRepository.method`) wrapping the shared `prisma` client from `src/config/db.ts`. Services own business logic and `prisma.$transaction` usage.

- **Prisma client is generated into `src/generated/prisma`** (gitignored). Run `npx prisma generate` after cloning or changing the schema, otherwise imports like `../generated/prisma/enums.js` fail. Imports use `.js` extensions (nodenext).
- **Env**: `src/config/env.ts` validates all env vars with zod at import and `process.exit(1)`s if any are missing (DB URL, JWT/access/refresh secrets, Cloudinary, Gmail, etc.). `prisma.config.ts` also imports it, so Prisma CLI commands need a complete `.env`.
- **Route mounting** (`src/app.ts`): `/api/auth` (public), `/api/user` (per-route `jwtMiddleware(Role.USER)`), `/api/admin` (`jwtMiddleware(Role.ADMIN)` applied at mount).
- **Auth** (`src/middlewares/jwt.middleware.ts`): tokens live in httpOnly cookies. It verifies `accessToken`; on failure it falls back to `refreshToken`, checks it against `user.refreshTokenHash` in the DB, and silently issues a new access-token cookie. Role is checked against the DB user, not the token. Sets `req.user` (typed in `src/types/express.d.ts`).
- **Errors**: throw `ApiError(message, status)` from services; wrap controllers with `asyncHandler` so rejections reach `errorHandler`. Success responses use `ApiResponse`.
- **Validation**: `ZodBodyValidator` / `ZodQueryValidator` only _validate_ — they do not replace `req.body`/`req.query` with the parsed result, so controllers must still coerce types themselves (e.g. `Number(req.body.capacity)` for multipart fields).
- **Uploads**: multer (`utils/multer.ts`) → Cloudinary (`utils/cloudinary.ts`). In `/register-venue`, multer runs _before_ `jwtMiddleware` (unlike `/register-owner`); multipart bodies must be parsed before zod validation, so keep multer ahead of `ZodBodyValidator`.
- Email via nodemailer (`utils/mail.ts`, `sendEmail.ts`, templates in `emailTemplates.ts`).

## Conventions

Prettier with 4-space indent, double quotes, trailing commas. Strict TS including `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`.
