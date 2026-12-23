# BookLedger

**BookLedger** is a web app for managing a book library's ledger: cataloguing books (with authors, publishers, and categories), managing members, staff, and admins, and a role-based dashboard for approving or rejecting member verification applications.

> Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Prisma 8 (PostgreSQL), and Redux Toolkit. Authentication uses argon2 password hashing with JWT access/refresh tokens in httpOnly cookies.

## Features

- **Authentication** — sign up (`/sign-up`) and sign in (`/sign-in`); sessions are JWT access + refresh tokens stored in httpOnly cookies (`accessToken`, `refreshToken`), with a refresh endpoint and logout that clears tokens.
- **Role-based access** — `MEMBER`, `STAFF`, and `ADMIN` roles. The home page (`/`) renders the admin panel for `ADMIN` and the staff panel for `STAFF`.
- **Member verification workflow** — new users apply for a role (`apply-verification`); staff/admins review pending applications and approve or reject them (`approve-user`, `reject-user`). Users without a role are prompted via toast to verify their account.
- **Book management** — cataloguing books on the `/books` panel: browse the catalog (`get-books`), add books (`create-book`, with author/publisher/category created on demand), and edit books (`edit-book`, PATCH). Book-removal UI exists but is not wired to a backend endpoint yet.
- **Books panel** — dedicated `/books` page where staff manage the catalog.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | [Next.js](https://nextjs.org) 16.5.1 (App Router) |
| UI | [React](https://react.dev) 19.3.1, [Tailwind CSS](https://tailwindcss.com) 4.3.3 (via `@tailwindcss/turbopack`) |
| Icons / Animation | [Lucide React](https://lucide.dev), [Framer Motion](https://www.framer.com/motion) |
| Client state | [Redux Toolkit](https://redux-toolkit.js.org) + React Redux (user session) |
| Database | [PostgreSQL](https://www.postgresql.org) ≥ 15 via [Prisma](https://www.prisma.io) 8 RC (`@prisma/orm-postgres`) |
| Auth | [argon2](https://github.com/ranisalt/node-argon2) password hashing, [jose](https://github.com/panva/jose) JWT |
| Language / Tooling | [TypeScript](https://www.typescriptlang.org) 5, [ESLint](https://eslint.org) 10, [pnpm](https://pnpm.io) (packageManager `pnpm@12.26.0`) |

## Project Structure

```
src/
├── app/
│   ├── api/v1/
│   │   ├── (user)/   # create-user, login-user, get-user, logout-user,
│   │   │             # refresh-tokens, apply-verification,
│   │   │             # user-application-check, get-role-pending-applications
│   │   ├── (staff)/  # approve-user, reject-user
│   │   └── (book)/   # create-book, edit-book (PATCH), get-books,
│   │                 # get-authors, get-categories, get-publishers,
│   │                 # create-auther, create-category, create-publisher
│   ├── components/   # shared UI: Toast, HeaderDropdown, books panel,
│   │                 # verifyUser modal, adminPanel, staffPanel, …
│   ├── hooks/        # useToast, apiFetch helper
│   ├── actions/user.ts
│   ├── pages:        # / (role-based dashboard), /books, /sign-in, /sign-up
│   ├── layout.tsx    # root layout: StoreProvider, ToastProvider, header
│   └── globals.css
├── prisma/
│   ├── contract.prisma  # Prisma 8 data contract (PSL source)
│   ├── contract.json    # emitted contract (loaded by the ORM client)
│   ├── contract.d.ts    # emitted types
│   └── db.ts            # @prisma/orm-postgres client
├── store/              # Redux store, storeProvider, userSlice
└── utils/              # ApiError/ApiResponse, argon2 hashing, JWT
                        # generation/verification, user verification
migrations/             # Prisma 8 on-disk migrations + contract snapshots
prisma.config.ts        # Prisma config: contract path + DATABASE_URL
```

## Data Model

Defined in [`src/prisma/contract.prisma`](src/prisma/contract.prisma):

- **User** — phone (unique), email, name, address, role (`MEMBER`/`STAFF`/`ADMIN` or null), argon2 password, refreshToken
- **Book** — title, author (required), optional publisher/category, quantity, ISBN, language, publication year
- **Author / Publisher / Category** — named reference entities (unique names), linked to books
- **Member / Staff / Admin** — profile records linked to a User; Member adds card number, course, and renewal/registration dates
- **BorrowRecord** — checkout, due, and return dates linking a borrower to a book
- **VerificationRequest** — role applications with `PENDING`/`APPROVED`/`REJECTED` status, rejection reason, and reviewer

## Prerequisites

- Node.js 20+
- [pnpm](https://pnpm.io)
- PostgreSQL 15+

## Local Setup

```bash
# 1. Install dependencies
pnpm install

# 2. Configure environment
cp .env.example .env   # then set your real values (see below)

# 3. Initialize the database from the contract
#    (creates the schema and signs the DB so the ORM can query it)
npx prisma db init
```

`prisma db init` reads `prisma.config.ts`, which points at `src/prisma/contract.prisma` and connects via `DATABASE_URL`.

To apply on-disk migrations instead, use `npx prisma migration plan` to author a migration and `npx prisma db migrate` to apply it; run `npx prisma contract emit` (the `pnpm contract:emit` script) after editing the contract so the emitted JSON/types in `src/prisma/` stay current.

## Environment Variables

Configured in `.env` (see [.env.example](.env.example)):

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string, e.g. `postgresql://user:password@localhost:5432/mydb` |
| `ACCESS_TOKEN_KEY` | HMAC secret for access JWTs (use a long random string) |
| `ACCESS_TOKEN_EXP` | Access token lifetime (default example: `1h`) |
| `REFRESH_TOKEN_KEY` | HMAC secret for refresh JWTs (separate from the access key) |
| `REFRESH_TOKEN_EXP` | Refresh token lifetime (default example: `7d`) |

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start the dev server (Turbopack), then open <http://localhost:3000> |
| `pnpm build` | Production build |
| `pnpm start` | Run the production build |
| `pnpm lint` | ESLint |
| `pnpm contract:emit` | Emit Prisma contract artifacts (`contract.json`, `contract.d.ts`) |

There is no test script or CI configuration in the repo.

## Deployment Notes

No deployment config (Dockerfile, CI/CD, hosting config) is present in the repo. The app is a standard Next.js deployment target; set the five environment variables above on the host, point `DATABASE_URL` at a running PostgreSQL instance, and apply migrations with Prisma 8 CLI commands before first run.

## Known Limitations / Verification Needed

- **Prisma 8 is on an RC channel** (`8.0.0-rc.x` packages) — CLI behavior and command names can still shift; verify workflow commands against the installed release before automating.
- **API typo in the codebase** — the author-creation route is named `create-auther` (sic) at `src/app/api/v1/(book)/create-auther/`; not "create-author".
- **BorrowRecord endpoints are not implemented** — the model exists in the contract, but no API routes or UI for issuing/returning books are present yet.
- **`pnpm-workspace.yaml` disables install scripts** for `argon2`, `esbuild`, `sharp`, and `unrs-resolver`; verify argon2 loads its prebuilt binary correctly on your platform.
- [VERIFY] No license file is present in the repository, so licensing terms are undefined.
- [VERIFY] No `.env.example` guidance for where `ACCESS_TOKEN_KEY` / `REFRESH_TOKEN_KEY` should come from (any sufficiently random secret works; there is no key-rotation mechanism).

## Reference

- [`library_roles.md`](library_roles.md) — earlier role/permission design notes (describes an older MongoDB schema; the implemented system uses PostgreSQL/Prisma and a `MEMBER`/`STAFF`/`ADMIN` role model).
- [`prisma-8.md`](prisma-8.md) — working notes for the Prisma 8 migration workflow.
