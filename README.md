# BookLedger

**BookLedger** is an open-source book library management system. It helps libraries keep track of books, members, staff, and book loans — from cataloguing titles and authors to issuing and returning books, with role-based access for members, staff, and admins.

> Built with Next.js 16, React 19, TypeScript, Tailwind CSS, Prisma (PostgreSQL), Redux Toolkit, and JWT authentication.

## Features

- **Authentication** — Sign up, sign in, and sign out with phone/email and password (argon2 hashing, JWT access + refresh tokens in httpOnly cookies).
- **Role-based access** — MEMBER, STAFF, and ADMIN roles with permissions for managing users, books, and loans.
- **Book management** — Add, edit, and remove books with title, author, publisher, category, ISBN, language, publication year, and quantity.
- **Member management** — Register members with unique card numbers, courses, and renewal dates.
- **Issue & Return** — Check books out to borrowers and record returns with due dates.
- **Inventory & Logs** — Track book records and overdue status.
- **Search** — Search across books and users.
- **Toast notifications** — Animated success, danger, and info toasts throughout the app.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | [Next.js](https://nextjs.org) 16.5.1 (App Router) |
| UI | [React](https://react.dev) 19.3.1, [Tailwind CSS](https://tailwindcss.com) 4.3.3 |
| Icons | [Lucide React](https://lucide.dev) |
| Animations | [Framer Motion](https://www.framer.com/motion) |
| State | [Redux Toolkit](https://redux-toolkit.js.org) + React Redux |
| Database | [PostgreSQL](https://www.postgresql.org) via [Prisma](https://www.prisma.io) ORM |
| Auth | [argon2](https://github.com/ranisalt/node-argon2) password hashing, [jose](https://github.com/panva/jose) JWT |
| Package manager | [pnpm](https://pnpm.io) 12.26.0 |
| Language | [TypeScript](https://www.typescriptlang.org) 5 |

## Getting Started

### Prerequisites

- Node.js (v20+)
- [pnpm](https://pnpm.io/installation)
- A PostgreSQL database (local or hosted)

### Install

```bash
# Clone the repository
git clone https://github.com/surajit-si/BookLedger.git
cd BookLedger

# Install dependencies
pnpm install
```

### Set up environment

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
```

> Copy from `.env.example` if one exists, and adjust the credentials to match your database.

### Set up the database

```bash
# Push the Prisma schema to your database
npx prisma db push
```

### Run the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Other scripts

```bash
pnpm build   # Build for production
pnpm start   # Start the production server
pnpm lint    # Run ESLint
```

## Project Structure

```
src/
├── app/                 # Next.js App Router (pages, API routes, components)
│   ├── api/v1/          # REST API routes (create-user, login-user, get-user, logout-user)
│   ├── components/      # Shared UI components (HeaderDropdown, LayoutSearch, Toast, ActionSection, …)
│   ├── hooks/           # Custom React hooks (useToast)
│   ├── sign-in/         # Sign-in page
│   ├── sign-up/         # Sign-up page
│   ├── text-toast/      # Toast demo page
│   ├── actions/         # Server actions (user creation, role assignment, …)
│   ├── globals.css      # Global styles
│   ├── layout.tsx       # Root layout with providers and header
│   └── page.tsx         # Home page
├── prisma/              # Prisma schema, contract, and generated types
│   ├── contract.prisma  # Data model (Book, Member, User, BorrowRecord, …)
│   ├── db.ts            # Prisma Postgres client
│   └── contract.json
├── store/               # Redux store and user slice
│   ├── store.ts
│   ├── storeProvider.tsx
│   └── slice/userSlice.ts
└── utils/               # Password hashing, token generation, verification, API helpers
```

## Data Models

- **User** — name, phone, email, address, role (MEMBER/STAFF/ADMIN), password
- **Book** — title, author, publisher, category, quantity, ISBN, language, publication year
- **Author / Publisher / Category** — reference data for books
- **Member** — card number, course, renewal/registration dates (linked to a User)
- **Staff / Admin** — staff and admin profiles (linked to a User)
- **BorrowRecord** — checkout, due, and return dates (links a borrower to a book)

## Contributing

BookLedger is open source and contributions are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m "Add your feature"`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

Please make sure your changes follow the existing code style and pass `pnpm lint` before submitting.

## License

This project is open source. See the repository for license details.

---

Built with [Next.js](https://nextjs.org) · Hosted ready for [Vercel](https://vercel.com)
