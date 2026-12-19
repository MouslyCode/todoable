# Todoable API server

## Install and run

From this directory, install dependencies and start the development server:

```sh
npm install
```

Set a JWT secret of at least 32 bytes. To create an admin for testing, also set
both bootstrap variables before starting the server. Bootstrap accounts are
created at startup and are not created through public registration.

PowerShell example:

```powershell
$env:JWT_SECRET = (node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))")
$env:BOOTSTRAP_ADMIN_EMAIL = "admin@example.com"
$env:BOOTSTRAP_ADMIN_PASSWORD = "AdminPassword123!"
npm run dev
```

The server listens on port `3000`. If the bootstrap variables are omitted, use
the public registration route to create a regular user.
The server requires Node.js 22.5 or later; todos and users are stored in the
`todoable.sqlite` file in this directory, created automatically on startup.

## Source structure

- `src/app.ts` configures Express and mounts the route modules.
- `src/routes/` defines auth, todo, and admin endpoints.
- `src/controllers/` contains endpoint handlers.
- `src/middleware/` contains authentication, authorization, and login rate limiting.
- `src/config/` initializes the SQLite database and authentication settings.
- `src/repositories/` contains database queries; `src/services/` contains token and
  bootstrap-admin logic.
- `src/index.ts` creates the bootstrap admin and starts the server.

## Endpoints

- `POST /auth/register` — JSON body: `{"email":"user@example.com","password":"Password123!"}`
- `POST /auth/login` — same JSON body; returns a one-hour JWT; after 5 failed
  attempts from an IP within 15 minutes, further attempts return `429` until
  the window expires. Successful logins do not count.
- `POST /auth/logout` — requires `Authorization: Bearer <token>` and revokes that token
- `GET /todos` — requires authentication
- `GET /admin/users` — requires an admin token; password hashes are never returned

New registrations always receive the `user` role. A bootstrap admin can be
created with `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD`.

## Test with curl

Register a regular user:

```sh
curl -X POST http://localhost:3000/auth/register -H "Content-Type: application/json" -d "{\"email\":\"user@example.com\",\"password\":\"Password123!\"}"
```

Log in and copy the returned `token`:

```sh
curl -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d "{\"email\":\"user@example.com\",\"password\":\"Password123!\"}"
```

Use that token to access todos:

```sh
curl http://localhost:3000/todos -H "Authorization: Bearer <token>"
```

Use the bootstrap admin's credentials to log in, then call the admin endpoint:

```sh
curl http://localhost:3000/admin/users -H "Authorization: Bearer <admin-token>"
```

Log out a token:

```sh
curl -X POST http://localhost:3000/auth/logout -H "Authorization: Bearer <token>"
```

Revoked tokens are held in memory and are cleared when the server restarts.
Login rate-limit counters are also held in memory and reset on restart. Set a
strong, private `JWT_SECRET` in deployment and do not reuse the example
credentials.
