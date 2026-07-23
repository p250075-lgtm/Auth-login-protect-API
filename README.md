# Auth Login & Protect API

A secure Node.js/Express REST API demonstrating modern authentication and route
protection using **Supabase Auth** as the Identity Provider (IdP), JSON Web
Tokens (JWTs), reusable middleware, and interactive **Swagger UI**
documentation.

This project builds the classic "trust triangle":

```
Client  <---->  Backend Server (this project)  <---->  Supabase (Identity Provider)
```

1. The client signs up / logs in — credentials go to Supabase via this server.
2. Supabase validates credentials and issues a signed JWT (access token).
3. The client attaches that JWT to future requests via the `Authorization`
   header.
4. This server verifies the JWT with Supabase before opening any protected
   route.

---

## Features

- ✅ Email/password signup and login via `supabase.auth.signUp()` and
  `supabase.auth.signInWithPassword()`
- ✅ Stateless Bearer-token authentication (no server-side sessions)
- ✅ Reusable Express middleware that verifies tokens with
  `supabase.auth.getUser(token)`
- ✅ Protected routes (`/protected/profile`, `/protected/dashboard`) and a
  public route (`/public/info`)
- ✅ Proper HTTP status codes (`201`, `200`, `204`, `400`, `401`)
- ✅ Full Swagger / OpenAPI 3.0 documentation at `/docs` with a working
  "Authorize" padlock button
- ✅ Environment variables kept out of source control (`.env` is git-ignored)
- ✅ Clean, commented, layered folder structure

---

## Tech Stack

| Layer            | Technology                     |
|-------------------|--------------------------------|
| Runtime           | Node.js                        |
| Web framework     | Express.js                     |
| Identity Provider | Supabase Auth (`@supabase/supabase-js`) |
| API docs          | swagger-ui-express (OpenAPI 3.0) |
| Config            | dotenv                         |

> **Note on framework choice:** the assignment's JavaScript lane lists both
> Node.js and Next.js as acceptable tools, but the required architecture
> (Express-style middleware, `routes → service` layering, and
> `swagger-ui-express` serving `/docs`) maps directly onto a plain
> **Node.js + Express** server. That is the implementation used here.

---

## Folder Structure

```
auth-api/
├── server.js                     # App entry point: wires everything together
├── package.json
├── .env.example                  # Template for required environment variables
├── .gitignore                    # Ignores .env, node_modules, etc.
├── README.md
└── src/
    ├── config/
    │   └── supabaseClient.js     # Single shared Supabase client instance
    ├── middleware/
    │   └── authMiddleware.js     # requireAuth: verifies Bearer tokens
    ├── routes/
    │   ├── auth.routes.js        # /auth/signup, /auth/login, /auth/logout
    │   ├── public.routes.js      # /public/info
    │   └── protected.routes.js   # /protected/profile, /protected/dashboard
    └── swagger/
        ├── openapi.json          # OpenAPI 3.0 spec (source of truth for docs)
        └── swagger.js            # Wires swagger-ui-express to serve /docs
```

---

## Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/<your-username>/auth-login-protect-api.git
   cd auth-login-protect-api
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Create a Supabase project**

   - Go to [supabase.com](https://supabase.com) and create a free account.
   - Create a new project (e.g., "Auth-Practice").
   - Go to **Project Settings → API** and copy your **Project URL** and
     **anon public key**.

4. **Configure environment variables**

   Copy the example file and fill in your real credentials:

   ```bash
   cp .env.example .env
   ```

   `.env`:

   ```
   SUPABASE_URL=your_project_url
   SUPABASE_KEY=your_anon_key
   PORT=3000
   ```

   > ⚠️ `.env` is listed in `.gitignore` — never commit it.

---

## Running Locally

```bash
npm start
```

You should see:

```
Server running and connected to Supabase
Listening on http://localhost:3000
Swagger docs available at http://localhost:3000/docs
```

For auto-restart during development:

```bash
npm run dev
```

---

## Environment Variables

| Variable       | Description                                   |
|----------------|------------------------------------------------|
| `SUPABASE_URL` | Your Supabase project URL                       |
| `SUPABASE_KEY` | Your Supabase anon/public API key               |
| `PORT`         | Port the local Express server listens on        |

---

## API Reference

| Method | Endpoint               | Auth Required? | Description                          | Success Status |
|--------|-------------------------|:--------------:|---------------------------------------|:---------------:|
| POST   | `/auth/signup`          | ❌ No          | Create a new user account             | `201`           |
| POST   | `/auth/login`           | ❌ No          | Authenticate and receive a JWT        | `200`           |
| POST   | `/auth/logout`          | ✅ Yes         | Terminate the current session         | `204`           |
| GET    | `/public/info`          | ❌ No          | Public, unprotected data               | `200`           |
| GET    | `/protected/profile`    | ✅ Yes         | Read the authenticated user's profile | `200`           |
| GET    | `/protected/dashboard`  | ✅ Yes         | Read the authenticated user's dashboard | `200`         |

### Error status codes

| Status | Meaning                                                   |
|--------|------------------------------------------------------------|
| `400`  | Missing required fields (e.g., email/password)             |
| `401`  | Missing, malformed, invalid, or expired token / bad login credentials |

---

## Authentication Flow

1. **Sign up** — `POST /auth/signup` with `{ email, password }`. Supabase
   creates the account and returns the user object.
2. **Log in** — `POST /auth/login` with `{ email, password }`. Supabase
   validates the credentials and this server returns an `access_token`
   (JWT) and `refresh_token`.
3. **Access a protected route** — the client sends
   `Authorization: Bearer <access_token>` on requests to
   `/protected/*` or `/auth/logout`.
4. **Verification** — the `requireAuth` middleware extracts the token,
   calls `supabase.auth.getUser(token)`, and either attaches the verified
   user to `req.user` (success) or returns `401` (failure).
5. **Log out** — `POST /auth/logout` (with a valid Bearer token) calls
   `supabase.auth.signOut(token)` to terminate the session.

---

## Testing with curl

### 1. Sign up

```bash
curl -i -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com", "password":"password123"}'
```

Expected: `201 Created` with the new user object.

### 2. Log in

```bash
curl -i -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com", "password":"password123"}'
```

Expected: `200 OK` with an `access_token` in the response body. Copy this
token for the next steps.

### 3. Public info (no auth needed)

```bash
curl -i http://localhost:3000/public/info
```

Expected: `200 OK`.

### 4. Protected profile — no token (should fail)

```bash
curl -i http://localhost:3000/protected/profile
```

Expected: `401 Unauthorized`, `{"error":"Access token required"}`.

### 5. Protected profile — with a valid token

```bash
curl -i http://localhost:3000/protected/profile \
  -H "Authorization: Bearer <PASTE_YOUR_ACCESS_TOKEN_HERE>"
```

Expected: `200 OK` with your user's `id`, `email`, and `created_at`.

### 6. Protected dashboard

```bash
curl -i http://localhost:3000/protected/dashboard \
  -H "Authorization: Bearer <PASTE_YOUR_ACCESS_TOKEN_HERE>"
```

Expected: `200 OK` with a personalized welcome message.

### 7. Tampered token (should fail)

```bash
curl -i http://localhost:3000/protected/profile \
  -H "Authorization: Bearer <PASTE_YOUR_ACCESS_TOKEN_HERE>X"
```

Expected: `401 Unauthorized`, `{"error":"Invalid or expired token"}`.

### 8. Log out

```bash
curl -i -X POST http://localhost:3000/auth/logout \
  -H "Authorization: Bearer <PASTE_YOUR_ACCESS_TOKEN_HERE>"
```

Expected: `204 No Content`.

---

## Swagger UI Usage

1. Start the server: `npm start`.
2. Open [http://localhost:3000/docs](http://localhost:3000/docs) in your
   browser.
3. You'll see all six endpoints grouped under **Auth**, **Public**, and
   **Protected** tags. The protected endpoints display a 🔒 lock icon.
4. Click the green **Authorize** button at the top of the page, paste in
   an `access_token` obtained from `POST /auth/login`, and click
   **Authorize**.
5. Expand any protected endpoint, click **Try it out**, then **Execute** —
   the request will automatically include your Bearer token.

> 📸 *Add your own screenshot of the Swagger UI here showing the lock
> icons and a successful authorized request, as required by the
> assignment.*

```
![Swagger UI Screenshot](./docs/swagger-screenshot.png)
```

---

## GitHub Setup

```bash
git init
git add .
git commit -m "Stage 0: setup server and supabase client"
git branch -M main
git remote add origin https://github.com/<your-username>/auth-login-protect-api.git
git push -u origin main
```

Recommended commit history (mirrors the assignment's stages):

1. `Stage 0: setup server and supabase client`
2. `Stage 1: signup and login routes working`
3. `Stage 2: public route and unverified protected route`
4. `Stage 3: profile route token verification`
5. `Stage 4: auth middleware and logout endpoint`
6. `Stage 5: Swagger UI documentation with bearer auth`
7. `Stage 6: publish to GitHub and write README`

Before your **first** commit, double-check `.env` is not tracked:

```bash
git status   # .env should NOT appear in the list of files to be committed
```

---

## Security Notes

- The anon/public Supabase key is safe to use client-side and server-side
  for auth flows — Supabase enforces authorization rules independently of
  this key.
- This server never stores passwords, sessions, or tokens itself — all of
  that responsibility is delegated to Supabase, which follows industry
  best practices for password hashing and JWT signing.
- Tokens are verified on **every** protected request via
  `supabase.auth.getUser(token)` — there is no local trust cache, so a
  revoked/expired token is rejected immediately.
- `.env` is excluded from version control via `.gitignore` to prevent
  credential leaks.
- CORS is currently open (`cors()` with default settings) for local
  development/testing convenience; restrict `origin` in production.

---

## Future Improvements

- Add refresh-token rotation so clients can silently renew expired access
  tokens without forcing a re-login.
- Add role-based authorization (e.g., "admin-only" routes) using Supabase
  custom claims or a `roles` table.
- Add rate limiting on `/auth/login` and `/auth/signup` to mitigate brute
  force / credential-stuffing attacks.
- Add automated tests (Jest + Supertest) covering every status code path.
- Add request logging/observability (e.g., pino or morgan) for production
  monitoring.
- Containerize with Docker for consistent deployment across environments.

---

## License

MIT
