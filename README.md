# Todo App — React + Express + MongoDB (JWT Auth)

A full-stack todo application with user accounts. Sign up, log in, and manage
a private todo list. Each user only sees their own todos.

**Stack**

- **Frontend:** React 18 + Vite, React Router v6, Tailwind CSS v4, axios
- **Backend:** Express, MongoDB via Mongoose, JWT auth (`jsonwebtoken`), password hashing (`bcryptjs`)
- **Auth:** JSON Web Tokens. The token is stored in the browser's `localStorage` and sent as a `Bearer` header on every API request.

```
todo-app/
├── server/            # Express API
│   └── src/
│       ├── index.js           # app entry: connect to Mongo, then listen
│       ├── config.js          # env-driven config (port, JWT secret, Mongo URI)
│       ├── db.js              # Mongoose connection helper
│       ├── models/            # Mongoose schemas
│       │   ├── User.js
│       │   └── Todo.js
│       ├── middleware/auth.js # verifies the JWT on protected routes
│       └── routes/
│           ├── auth.js        # POST /register, POST /login, GET /me
│           └── todos.js       # GET/POST/PATCH/DELETE /todos (protected)
└── client/            # React app
    └── src/
        ├── main.jsx
        ├── App.jsx            # routes + guards
        ├── api.js             # axios instance + JWT interceptor
        ├── context/AuthContext.jsx
        ├── components/        # Navbar, TodoItem
        └── pages/             # Login, Signup, Dashboard
```

## Prerequisites

- **Node.js 18 or newer.** All backend dependencies are pure JavaScript, so any
  modern Node version works — no native build tools required.
- **A MongoDB database.** Either a local MongoDB server or a free MongoDB Atlas
  cluster (see "Getting a MongoDB" below).

## Getting a MongoDB

You need a Mongo instance for the API to connect to. Pick one:

**Option A — MongoDB Atlas (no install, recommended if you don't already have Mongo):**

1. Create a free cluster at https://www.mongodb.com/cloud/atlas
2. Add a database user and allow your IP (or `0.0.0.0/0` for local testing).
3. Copy the connection string and set it as `MONGODB_URI` in `server/.env`, e.g.
   `mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/todoapp`

**Option B — Local MongoDB:**

- Install MongoDB Community Server, or run it in Docker:
  `docker run -d -p 27017:27017 --name mongo mongo:7`
- The default `MONGODB_URI` (`mongodb://127.0.0.1:27017/todoapp`) will just work.

## Setup & Run

You'll run **two processes** — the API and the web app — in **two terminals**.

### 1. Backend (Terminal 1)

```bash
cd todo-app/server
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev               # starts on http://localhost:4000
```

On startup the server connects to MongoDB and logs `Connected to MongoDB`,
then `API server listening on http://localhost:4000`. The database and
collections are created automatically the first time you sign up.

> **Upgrading from the older SQLite version of this project?** Delete the old
> install first so the removed `better-sqlite3` package is gone, then reinstall:
> ```bash
> # stop the dev server first (Ctrl+C)
> rm -rf node_modules package-lock.json          # Windows PowerShell:
> #   Remove-Item -Recurse -Force node_modules, package-lock.json
> npm install
> ```

### 2. Frontend (Terminal 2)

```bash
cd todo-app/client
npm install
npm run dev               # starts on http://localhost:5173
```

Open **http://localhost:5173**, click **Sign up**, create an account, and start
adding todos.

During development the Vite dev server proxies any `/api/*` request to the
Express server on port 4000 (see `client/vite.config.js`), so there's no CORS
configuration to fuss with.

## How authentication works

1. **Sign up / Log in** → the server validates credentials, hashes the password
   with bcrypt (on signup), and returns a signed JWT plus the user record.
2. The React app saves the token in `localStorage` and attaches it as
   `Authorization: Bearer <token>` to every request via an axios interceptor.
3. Protected routes (`/api/todos/*`, `/api/auth/me`) run through `requireAuth`,
   which verifies the token and attaches the user's id to the request.
4. Every todo query is scoped to the authenticated user's id, so users can only
   read and modify their own todos.
5. If a token is missing or expired, the API responds `401` and the app returns
   the user to the login screen.

## API reference

| Method | Endpoint             | Auth | Body                          | Description                 |
| ------ | -------------------- | ---- | ----------------------------- | --------------------------- |
| POST   | `/api/auth/register` | —    | `{ email, password }`         | Create account, return JWT  |
| POST   | `/api/auth/login`    | —    | `{ email, password }`         | Log in, return JWT          |
| GET    | `/api/auth/me`       | ✔    | —                             | Current user                |
| GET    | `/api/todos`         | ✔    | —                             | List your todos             |
| POST   | `/api/todos`         | ✔    | `{ title }`                   | Create a todo               |
| PATCH  | `/api/todos/:id`     | ✔    | `{ title?, completed? }`      | Update a todo               |
| DELETE | `/api/todos/:id`     | ✔    | —                             | Delete a todo               |

Ids are MongoDB ObjectId strings. Passwords must be at least 6 characters.
Emails are stored lowercased and must be unique.

## Notes for production

- Set a strong `JWT_SECRET` in `server/.env`. The app **refuses to start** with
  the default secret when `NODE_ENV=production`. Generate one with:
  `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
- Use a managed MongoDB (e.g. Atlas) and set `MONGODB_URI` accordingly.
- Build the frontend with `npm run build` (outputs to `client/dist/`) and serve
  those static files behind your web server, pointing `VITE_API_URL` at the
  deployed API.
- `localStorage` JWT storage is simple and fine for learning; for higher
  security against XSS, consider httpOnly-cookie sessions instead.

## Troubleshooting

- **Server logs "Failed to connect to MongoDB" / `ECONNREFUSED`** → MongoDB
  isn't reachable. Start a local `mongod` (or the Docker command above), or set
  `MONGODB_URI` to your Atlas connection string in `server/.env`.
- **Atlas: connection times out** → make sure your current IP is allowed in the
  Atlas Network Access settings, and that the URI includes your db user/password.
- **Frontend loads but API calls fail** → make sure the backend terminal is
  running on port 4000 and shows "API server listening".
- **Tailwind classes not applying** → confirm `npm install` finished in
  `client/` and that you started it with `npm run dev`.
