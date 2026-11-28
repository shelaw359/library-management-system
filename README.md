# Library Management System

A NestJS + Prisma + PostgreSQL API for a library: book catalog with genres, JWT authentication, and role-based access control.

## Project Structure

| Path | Purpose |
|---|---|
| `api/prisma/schema.prisma` | `Role` enum and `User`, `Genre`, `Book` models |
| `api/prisma/migrations/` | Migration history |
| `api/prisma/seed.ts` | Idempotent seed: 4 genres, 16 books |
| `api/src/genres/` | Genre CRUD (controller, service, module, DTOs) |
| `api/src/books/` | Book CRUD with filtering, search and pagination |
| `api/src/auth/` | Register, login, JWT strategy, `JwtAuthGuard`, `@Roles()`, `RolesGuard` |
| `api/src/prisma/` | `PrismaService` and `PrismaModule` |
| `api/src/main.ts` | `ValidationPipe({ whitelist: true })` and `enableCors()` |
| `docs/postman_collection.json` | Postman collection with a request for every endpoint |
| `docs/api.http` | The same requests for the VS Code REST Client extension |

## Setup

```bash
cd api
npm install
cp .env.example .env
```

Edit `.env`:

```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/postgres"
JWT_SECRET="a-long-random-string"
```

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Then:

```bash
npx prisma migrate dev
npx prisma db seed
npm run start
```

The API runs on `http://localhost:3000`. Use `npx prisma studio` to browse the data.

## Endpoints

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Create a PATRON account (password hashed with bcrypt) |
| POST | `/auth/login` | Public | Returns a JWT `access_token` |
| GET | `/genres` | Public | List genres |
| GET | `/genres/:id` | Public | Get one genre |
| POST | `/genres` | Public | Create a genre |
| PATCH | `/genres/:id` | Public | Update a genre |
| DELETE | `/genres/:id` | Public | Delete a genre (blocked while it still has books) |
| GET | `/books` | Public | List books. Query: `genreId`, `search` (title/author), `page`, `limit` |
| GET | `/books/:id` | Public | Get one book |
| POST | `/books` | LIBRARIAN | Create a book |
| PATCH | `/books/:id` | LIBRARIAN | Update a book |
| DELETE | `/books/:id` | LIBRARIAN | Delete a book |

`GET /books` returns `{ data: [...], meta: { total, page, limit, totalPages } }`.

Protected routes need the header `Authorization: Bearer <access_token>`.
A missing or invalid token gives `401`; a valid token without the LIBRARIAN role gives `403`.

## Testing

- **Postman:** import `docs/postman_collection.json`. Run Auth first; tokens and ids are saved to collection variables automatically.
- **VS Code:** open `docs/api.http` with the REST Client extension.
- New accounts are always PATRON. To create a librarian, change a user's `role` to `LIBRARIAN` in Prisma Studio, then log in again (the role is stored inside the token).

## Schema Decisions

**Why Book references Genre instead of embedding it.**
PostgreSQL is a relational database, so relationships between entities are expressed with foreign keys. Each genre is stored once in the `Genre` table, and every `Book` points to it through `genreId` (declared with `@relation`). This gives us:

- **One source of truth:** renaming a genre means updating a single row, and every book reflects the change.
- **Integrity:** the foreign key stops a book from pointing to a genre that doesn't exist.
- **Easy querying:** fetching all books in a genre is a simple filter on `genreId`.

**Other decisions**

- `Role` is an enum (`PATRON`, `LIBRARIAN`) so the database rejects any other value. New users default to `PATRON`.
- `isbn` (Book), `email` (User), and `name`/`slug` (Genre) are `@unique`.
- `availableCopies` is tracked separately from `totalCopies` so borrowing can reduce availability without losing the total.
- `Book.genreId` is indexed because filtering books by genre is a core query.
- The seed script uses `upsert`, so it can be run repeatedly.

## Auth Decisions

- Passwords are hashed with bcrypt before saving and are never returned by the API.
- The role is never accepted from the registration request, so nobody can sign up as a librarian.
- Login returns the same error for an unknown email and a wrong password.
- `JwtStrategy` verifies tokens with `JWT_SECRET`. The app refuses to start if the secret is missing.
- `RolesGuard` reads the roles set by `@Roles()` and compares them with `req.user.role`.

## Reflection

**Prisma vs. a document database:** In a document database I would have been tempted to nest the genre inside each book document. Prisma pushed me to model genres as their own table and link to them, and the schema file became the single source of truth for the tables, the types, and the relationships.