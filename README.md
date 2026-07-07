# Campus Library Hub — Full-Stack (React + Vite / Express / MongoDB)

A student + admin library management system:

- **client/** — React frontend, built with **Vite**
- **server/** — Node/Express API backed by **MongoDB** (via Mongoose)
- Real accounts (signup/login) with JWT sessions and bcrypt-hashed passwords
- Students: search the catalog, check books out to themselves, return them, see their loan history
- Admins: full catalog CRUD, circulation desk (check out/return for anyone), member roster, dashboard

```
campus-library-hub/
├── server/     # Express API + MongoDB models
└── client/     # React app (Vite)
```

## 1. Prerequisites

- Node.js 18+
- A MongoDB database — either:
  - **Local**: install MongoDB Community Server and run `mongod`, or
  - **Atlas** (easiest, free tier): create a cluster at https://www.mongodb.com/atlas and copy its connection string

## 2. Backend setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env`:

```
MONGODB_URI=mongodb://127.0.0.1:27017/campus_library
# or your Atlas URI: mongodb+srv://user:password@cluster.mongodb.net/campus_library
JWT_SECRET=some-long-random-string
PORT=5000
ADMIN_SIGNUP_CODE=STAFF-2026
CLIENT_ORIGIN=http://localhost:5173
```

Seed the database with demo accounts and a starter catalog:

```bash
npm run seed
```

This creates:
- Admin login: `admin` / `admin123`
- Student login: `student` / `student123`
- 13 starter books and a sample loan

Start the API:

```bash
npm run dev
```

The API runs at `http://localhost:5000`. Check `http://localhost:5000/api/health` — it should return `{"ok":true}`.

## 3. Frontend setup (Vite)

In a second terminal:

```bash
cd client
npm install
cp .env.example .env
```

`client/.env` should point at your backend:

```
VITE_API_URL=http://localhost:5000/api
```

Run the Vite dev server:

```bash
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). Log in with the demo accounts above, or sign up (admin signup needs the staff code `STAFF-2026` from your `.env`).

## 4. Building the frontend for production (Vite)

```bash
cd client
npm run build
```

This outputs static files to `client/dist/` — an `index.html` plus hashed JS/CSS bundles. Deploy that folder to any static host:

- **Vercel / Netlify**: point the project at the `client` folder, build command `npm run build`, output directory `dist`, and set the `VITE_API_URL` environment variable in the host's dashboard to your deployed API's URL.
- **Any static host / CDN / Nginx**: just upload the contents of `client/dist/`.

You can preview the production build locally with:

```bash
npm run preview
```

## 5. Deploying the backend

The `server/` folder is a normal Express app — deploy it anywhere that runs Node (Render, Railway, Fly.io, an EC2 box, etc.):

1. Set the same environment variables from `.env` in your host's dashboard (`MONGODB_URI`, `JWT_SECRET`, `PORT`, `ADMIN_SIGNUP_CODE`, `CLIENT_ORIGIN`).
2. Set `CLIENT_ORIGIN` to your deployed frontend's URL so CORS allows it.
3. Start command: `npm start`.
4. Use MongoDB Atlas (rather than a local `mongod`) so the database is reachable from your host.
5. Run `npm run seed` once against the production database if you want the demo data there too (optional — remove/adjust the seed script for real data).

Once both are deployed, update `client/.env` (or the host's environment variable) `VITE_API_URL` to the live API URL and rebuild the frontend.

## Notes

- Passwords are hashed with bcrypt server-side; the frontend never sees or stores a plaintext password beyond the login form.
- JWTs are stored in `localStorage` on the client and sent as `Authorization: Bearer <token>` headers; tokens expire after 7 days.
- Admin signup is gated by `ADMIN_SIGNUP_CODE` — change this in your `.env` before sharing the app publicly.
- MongoDB collections: `users`, `books`, `members`, `checkouts` (Mongoose creates these automatically the first time you write to them, or immediately via the seed script).
